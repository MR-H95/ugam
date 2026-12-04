import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { EnfoqueRegistro } from "@/lib/ugam.functions";

const ORDEN = ["Lavadero", "Montallantas", "Restaurante", "Otro"];

function limpio(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function siNo(valor: boolean) {
  return valor ? "Si" : "No";
}

export async function descargarEnfoqueMes(registros: EnfoqueRegistro[], anioMes: string) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page = pdf.addPage([842, 595]);
  let y = 560;

  const nueva = () => {
    page = pdf.addPage([842, 595]);
    y = 560;
  };
  const hueco = (alto: number) => {
    if (y < alto + 36) nueva();
  };
  const titulo = (texto: string, size = 11) => {
    hueco(size + 8);
    page.drawText(limpio(texto).slice(0, 110), { x: 28, y, size, font: bold, color: rgb(0.12, 0.24, 0.18) });
    y -= size + 8;
  };

  const tabla = (columnas: { titulo: string; ancho: number }[], filas: string[][]) => {
    const alto = 16;
    const x0 = 28;
    const pintar = (valores: string[], fuerte: boolean, fondo: boolean) => {
      hueco(alto);
      let x = x0;
      const ancho = columnas.reduce((s, c) => s + c.ancho, 0);
      if (fondo) page.drawRectangle({ x, y: y - 4, width: ancho, height: alto, color: rgb(0.93, 0.96, 0.94) });
      page.drawRectangle({ x, y: y - 4, width: ancho, height: alto, borderColor: rgb(0.75, 0.78, 0.74), borderWidth: 0.4 });
      valores.forEach((valor, i) => {
        page.drawText(limpio(valor || "—").slice(0, Math.floor(columnas[i].ancho / 4.6)), {
          x: x + 3,
          y,
          size: 7,
          font: fuerte ? bold : font,
          color: rgb(0.11, 0.17, 0.14),
        });
        x += columnas[i].ancho;
      });
      y -= alto;
    };
    pintar(columnas.map((c) => c.titulo), true, true);
    filas.forEach((fila, i) => pintar(fila, false, i % 2 === 1));
    y -= 8;
  };

  const detalle = (fila: [string, string][]) => {
    const alto = 14;
    const ancho = 786;
    hueco(alto * fila.length + 8);
    for (const [campo, valor] of fila) {
      page.drawRectangle({ x: 28, y: y - 3, width: ancho, height: alto, borderColor: rgb(0.82, 0.84, 0.8), borderWidth: 0.3 });
      page.drawText(limpio(campo), { x: 32, y, size: 7, font: bold, color: rgb(0.2, 0.28, 0.24) });
      page.drawText(limpio(valor || "No registra").slice(0, 120), { x: 190, y, size: 7, font, color: rgb(0.11, 0.17, 0.14) });
      y -= alto;
    }
    y -= 8;
  };

  const lista = [...registros].sort((a, b) => a.fechaVisita.localeCompare(b.fechaVisita) || a.id - b.id);
  titulo(`UGAM Tame - Enfoque diferencial ${anioMes}`, 16);
  page.drawText(limpio(`Registros del periodo: ${lista.length}`), { x: 28, y, size: 10, font, color: rgb(0.2, 0.28, 0.24) });
  y -= 18;

  const porContrato = new Map<string, EnfoqueRegistro[]>();
  for (const r of lista) {
    const clave = `${r.numeroContrato} · ${r.ingeniero}`;
    const grupo = porContrato.get(clave) ?? [];
    grupo.push(r);
    porContrato.set(clave, grupo);
  }

  const resumen = [...porContrato.entries()].map(([clave, grupo]) => {
    const [contrato, ingeniero] = clave.split(" · ");
    const cuenta = (tipo: string) => grupo.filter((r) => (r.tipo ?? "Otro") === tipo).length;
    return [contrato, ingeniero, String(grupo.length), String(cuenta("Lavadero")), String(cuenta("Montallantas")), String(cuenta("Restaurante")), String(cuenta("Otro"))];
  });
  titulo("Resumen por contrato", 12);
  tabla(
    [
      { titulo: "Contrato", ancho: 120 },
      { titulo: "Ingeniero", ancho: 170 },
      { titulo: "Total", ancho: 60 },
      { titulo: "Lavaderos", ancho: 90 },
      { titulo: "Montallantas", ancho: 100 },
      { titulo: "Restaurantes", ancho: 100 },
      { titulo: "Otros", ancho: 70 },
    ],
    resumen,
  );

  for (const [contrato, grupo] of porContrato) {
    titulo(contrato, 13);
    for (const tipo of ORDEN) {
      const delTipo = grupo.filter((r) => (r.tipo ?? "Otro") === tipo);
      if (!delTipo.length) continue;
      titulo(`${tipo} (${delTipo.length})`, 11);
      tabla(
        [
          { titulo: "#", ancho: 24 },
          { titulo: "Fecha", ancho: 70 },
          { titulo: "Predio", ancho: 120 },
          { titulo: "Persona", ancho: 140 },
          { titulo: "Documento", ancho: 90 },
          { titulo: "Sexo", ancho: 70 },
          { titulo: "Zona", ancho: 60 },
          { titulo: "Sisben", ancho: 90 },
          { titulo: "Telefono", ancho: 80 },
        ],
        delTipo.map((r, i) => [
          String(i + 1),
          r.fechaVisita.slice(0, 10),
          r.predio ?? "Sin predio",
          [r.nombres, r.apellidos].filter(Boolean).join(" ") || "Sin nombre",
          `${r.tipoDocumento ?? ""} ${r.numeroDocumento ?? ""}`.trim(),
          r.sexo ?? "",
          r.zona ?? "",
          r.sisben ?? "",
          r.telefono ?? "",
        ]),
      );
      delTipo.forEach((r, i) => {
        titulo(`${i + 1}. ${[r.nombres, r.apellidos].filter(Boolean).join(" ") || "Sin nombre"}`, 10);
        detalle([
          ["Edad", r.edad == null ? "" : String(r.edad)],
          ["Identidad de genero", r.identidadGenero ?? ""],
          ["Orientacion sexual", r.orientacion ?? ""],
          ["Aseguramiento", r.aseguramiento ?? ""],
          ["EPS", r.eps ?? ""],
          ["Pueblo indigena", r.pueblo ?? ""],
          ["Comunidad indigena", r.comunidad ?? ""],
          ["Identidad cultural", r.identidadCultural ?? ""],
          ["Gestante", siNo(r.gestante)],
          ["Hecho victimizante", r.hecho ?? ""],
          ["Cabeza de familia", siNo(r.cabezaFamilia)],
          ["Estatus migratorio", r.estatus ?? ""],
          ["Habitante de calle", siNo(r.habitanteCalle)],
          ["Mujer lactante", siNo(r.mujerLactante)],
          ["Discapacidad", r.discapacidad ?? ""],
          ["Direccion", r.direccion ?? ""],
          ["Observaciones", r.observaciones ?? ""],
        ]);
      });
    }
  }

  const file = await pdf.save();
  const blob = new Blob([file], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `enfoque-diferencial-${anioMes}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
