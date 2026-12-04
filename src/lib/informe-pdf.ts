import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { VisitaRow } from "@/lib/ugam.functions";

function bytes(dataUrl: string) {
  const base = dataUrl.split(",")[1] ?? "";
  const bin = atob(base);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function descargarInformeMes(visitas: VisitaRow[], anioMes: string) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page = pdf.addPage([595, 842]);
  let y = 800;
  const draw = (text: string, size = 11, strong = false) => {
    const clean = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const words = clean.split(/\s+/).filter(Boolean);
    let line = "";
    const paint = (chunk: string) => {
      if (y < 70) {
        page = pdf.addPage([595, 842]);
        y = 800;
      }
      page.drawText(chunk.slice(0, 90), { x: 40, y, size, font: strong ? bold : font, color: rgb(0.11, 0.17, 0.14) });
      y -= size + 6;
    };
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (next.length > 88 && line) {
        paint(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) paint(line);
  };
  const ordenTipos = ["Lavadero", "Montallantas", "Restaurante", "Otro"];
  const porContrato = new Map<string, VisitaRow[]>();
  for (const v of [...visitas].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id)) {
    const key = `${v.numeroContrato} · ${v.ingeniero}`;
    const lista = porContrato.get(key) ?? [];
    lista.push(v);
    porContrato.set(key, lista);
  }
  draw(`UGAM Tame - Informe general ${anioMes}`, 16, true);
  draw(`Visitas del mes: ${visitas.length}`, 12);
  y -= 8;
  for (const [contrato, lista] of porContrato) {
    draw(contrato, 14, true);
    for (const tipo of ordenTipos) {
      const grupo = lista.filter((v) => (v.tipo ?? "Otro") === tipo);
      if (!grupo.length) continue;
      draw(`${tipo} (${grupo.length})`, 12, true);
      for (let i = 0; i < grupo.length; i++) {
        const v = grupo[i];
        draw(`${i + 1}. ${v.fecha} - ${v.predio ?? "Sin predio"}${v.zona ? ` (${v.zona})` : ""}${v.municipio ? `, ${v.municipio}` : ""}`);
        draw(`Actividad: ${v.objeto}`);
        if (v.descripcion) draw(`Detalle: ${v.descripcion}`);
        if (v.recomendaciones) draw(`Recomendacion: ${v.recomendaciones}`);
        const imagenes = v.fotosLista?.length ? v.fotosLista : v.foto ? [{ src: v.foto, descripcion: null }] : [];
        for (const foto of imagenes) {
          if (foto.descripcion) draw(`Foto: ${foto.descripcion}`);
          if (foto.src && foto.src.startsWith("data:image/")) {
            try {
              const raw = bytes(foto.src);
              const img = foto.src.startsWith("data:image/png") ? await pdf.embedPng(raw) : await pdf.embedJpg(raw);
              const maxW = 240;
              const scale = Math.min(maxW / img.width, 140 / img.height);
              const w = img.width * scale;
              const h = img.height * scale;
              if (y < h + 40) {
                page = pdf.addPage([595, 842]);
                y = 800;
              }
              y -= h;
              page.drawImage(img, { x: 56, y, width: w, height: h });
              y -= 12;
            } catch {
              draw("(Foto no incluida)");
            }
          }
        }
        y -= 4;
      }
      y -= 6;
    }
    y -= 8;
  }
  const file = await pdf.save();
  const blob = new Blob([file], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `informe-ugam-${anioMes}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
