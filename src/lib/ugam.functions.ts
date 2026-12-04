import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";

export type ContratoOpt = {
  id: number;
  numero: string;
  ingeniero: string;
};

export type PredioOpt = {
  id: number;
  nombre: string;
  tipo: string;
  municipio: string | null;
  zona: string | null;
};

export type FotoItem = {
  id: number;
  src: string;
  descripcion: string | null;
};

export type VisitaRow = {
  id: number;
  fecha: string;
  anio: number;
  mes: number;
  anioMes: string;
  objeto: string;
  beneficiario: string | null;
  lugar: string | null;
  descripcion: string | null;
  recomendaciones: string | null;
  latitud: number | null;
  longitud: number | null;
  predio: string | null;
  tipo: string | null;
  municipio: string | null;
  zona: string | null;
  numeroContrato: string;
  ingeniero: string;
  fotos: number;
  foto: string | null;
  fotosLista: FotoItem[];
};

export type MesRow = {
  anioMes: string;
  anio: number;
  mes: number;
  idContrato: number;
  numeroContrato: string;
  ingeniero: string;
  total: number;
  lavaderos: number;
  montallantas: number;
  restaurantes: number;
  otros: number;
  fotos: number;
};

export type PanelData = {
  contratos: ContratoOpt[];
  predios: PredioOpt[];
  tipos: string[];
  visitas: VisitaRow[];
  porMes: MesRow[];
  esSupervisor: boolean;
  cargo: string;
};

const MESES = [
  "",
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

export function etiquetaMes(anioMes: string) {
  const [y, m] = anioMes.split("-");
  return `${MESES[Number(m)] ?? m} ${y}`;
}

function num(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export const consultarCodigo = createServerFn({ method: "POST" })
  .validator((codigo: string) => {
    const limpio = (codigo ?? "").trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9-]{2,29}$/.test(limpio)) {
      throw new Error("Escribe el código asignado al ingeniero.");
    }
    return limpio;
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    const contratos = await sql<{ id: number }>`
      select id_contrato as id from contrato where upper(numero_contrato) = ${data} limit 1
    `;
    const personas = await sql<{ id: number }>`
      select id_ingeniero as id from ingeniero where upper(documento) = ${data} limit 1
    `;
    return { disponible: !contratos[0] && !personas[0] };
  });

async function asegurarContrato(sql: Sql, userId: string, codigo?: string | null, rolCodigo: "INGENIERO" | "SUPERVISOR" = "INGENIERO") {
  const existente = await sql<{ id: number }>`
    select c.id_contrato as id
    from contrato c
    join ingeniero i on i.id_ingeniero = c.id_ingeniero
    where i.user_auth_id = ${userId}
    limit 1
  `;
  if (existente[0]) return existente[0].id;

  const asignado = (codigo ?? "").trim().toUpperCase();
  if (asignado) {
    const ocupado = await sql<{ dueno: string | null }>`
      select i.user_auth_id as dueno
      from contrato c
      join ingeniero i on i.id_ingeniero = c.id_ingeniero
      where upper(c.numero_contrato) = ${asignado}
      limit 1
    `;
    if (ocupado[0] && ocupado[0].dueno !== userId) {
      throw new Error("Ese código ya está asignado a otro ingeniero.");
    }
  }

  const persona = await sql<{ name: string | null; email: string | null }>`
    select name, email from "user" where id = ${userId} limit 1
  `;
  const nombre = (persona[0]?.name || "Ingeniero UGAM").trim();
  const partes = nombre.split(/\s+/);
  const nombres = partes[0] || "Ingeniero";
  const apellidos = partes.slice(1).join(" ") || "UGAM";
  const doc = asignado && asignado.length <= 20
    ? asignado
    : `CC${userId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 16)}`;
  const correo = persona[0]?.email || `${doc.toLowerCase()}@ugam.local`;
  const ing = await sql<{ id: number }>`
    insert into ingeniero (documento, nombres, apellidos, email, user_auth_id)
    values (${doc}, ${nombres}, ${apellidos}, ${correo}, ${userId})
    returning id_ingeniero as id
  `;
  const numero = asignado || `UGAM-${userId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase()}`;
  const creado = await sql<{ id: number }>`
    insert into contrato (id_ingeniero, numero_contrato, objeto, fecha_inicio, fecha_fin)
    values (
      ${ing[0].id},
      ${numero},
      'Acompañamiento ambiental UGAM',
      current_date,
      date '2099-12-31'
    )
    returning id_contrato as id
  `;
  const cuenta = await sql<{ id: number }>`
    insert into usuario (username, email, password_hash, nombres, apellidos, id_ingeniero, debe_cambiar_password)
    values (${doc.toLowerCase()}, ${correo}, 'better-auth', ${nombres}, ${apellidos}, ${ing[0].id}, false)
    returning id_usuario as id
  `;
  await sql`
    insert into usuario_rol (id_usuario, id_rol)
    select ${cuenta[0].id}, id_rol from rol where codigo = ${rolCodigo}
  `;
  await auditarRol(sql, cuenta[0].id, null, rolCodigo);
  return creado[0].id;
}

async function auditarRol(sql: Sql, idUsuario: number, anterior: string | null, nuevo: string) {
  if (anterior === nuevo) return;
  await sql`
    insert into auditoria_accion (id_usuario, accion, tabla_afectada, id_registro, datos_anteriores, datos_nuevos)
    values (
      ${idUsuario},
      ${anterior ? "CAMBIO_ROL" : "ASIGNAR_ROL"},
      'usuario_rol',
      ${idUsuario},
      ${anterior ? JSON.stringify({ rol: anterior }) : null}::jsonb,
      ${JSON.stringify({ rol: nuevo })}::jsonb
    )
  `;
}

async function esJefe(sql: Sql, userId: string) {
  const rows = await sql<{ es: boolean }>`
    select exists (
      select 1
      from ingeniero i
      join usuario u on u.id_ingeniero = i.id_ingeniero
      join usuario_rol ur on ur.id_usuario = u.id_usuario
      join rol r on r.id_rol = ur.id_rol
      where i.user_auth_id = ${userId}
        and r.codigo in ('SUPERVISOR', 'ADMIN')
    ) as es
  `;
  return Boolean(rows[0]?.es);
}

export const loadPanel = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
  const sql = await getSql();
  await asegurarContrato(sql, context.userId);
  const activo = await sql<{ activo: boolean }>`
    select u.activo
    from usuario u
    join ingeniero i on i.id_ingeniero = u.id_ingeniero
    where i.user_auth_id = ${context.userId}
    limit 1
  `;
  if (activo[0] && activo[0].activo === false) throw new Error("Esta cuenta está dada de baja.");
  const esSupervisor = await esJefe(sql, context.userId);
  const contratos = await sql<{ id: number; numero: string; ingeniero: string }>`
    select c.id_contrato as id, c.numero_contrato as numero,
           i.nombres || ' ' || i.apellidos as ingeniero
    from contrato c
    join ingeniero i on i.id_ingeniero = c.id_ingeniero
    left join usuario u on u.id_ingeniero = i.id_ingeniero
    where (${esSupervisor} or i.user_auth_id = ${context.userId})
      and coalesce(u.activo, true) = true
    order by c.numero_contrato
  `;
  const predios = await sql<PredioOpt>`
    select p.id_predio as id, p.nombre, t.nombre as tipo, u.municipio, z.nombre as zona
    from predio p
    join cat_tipo_establecimiento t on t.id_tipo_establecimiento = p.id_tipo_establecimiento
    left join ubicacion u on u.id_ubicacion = p.id_ubicacion
    left join cat_zona z on z.id_zona = p.id_zona
    order by p.nombre
  `;
  const tipos = await sql<{ nombre: string }>`
    select nombre from cat_tipo_establecimiento order by id_tipo_establecimiento
  `;
  const raw = await sql<{
    id: number;
    fecha: string;
    objeto: string;
    beneficiario: string | null;
    lugar: string | null;
    descripcion: string | null;
    recomendaciones: string | null;
    latitud: string | null;
    longitud: string | null;
    predio: string | null;
    tipo: string | null;
    municipio: string | null;
    zona: string | null;
    id_contrato: number;
    numero_contrato: string;
    ingeniero: string;
    fotos: number;
    foto: string | null;
  }>`
    select v.id_visita as id,
           v.fecha_visita::text as fecha,
           v.objeto_actividad as objeto,
           v.nombre_beneficiario as beneficiario,
           v.lugar,
           v.descripcion_actividades as descripcion,
           v.recomendaciones_compromisos as recomendaciones,
           v.latitud::text as latitud,
           v.longitud::text as longitud,
           p.nombre as predio,
           t.nombre as tipo,
           u.municipio,
           z.nombre as zona,
           c.id_contrato,
           c.numero_contrato,
           i.nombres || ' ' || i.apellidos as ingeniero,
           (select count(*)::int from evidencia e where e.id_visita = v.id_visita) as fotos,
           (select e.ruta_archivo from evidencia e where e.id_visita = v.id_visita order by e.id_evidencia desc limit 1) as foto
    from visita v
    join contrato c on c.id_contrato = v.id_contrato
    join ingeniero i on i.id_ingeniero = c.id_ingeniero
    left join predio p on p.id_predio = v.id_predio
    left join cat_tipo_establecimiento t on t.id_tipo_establecimiento = p.id_tipo_establecimiento
    left join ubicacion u on u.id_ubicacion = coalesce(v.id_ubicacion, p.id_ubicacion)
    left join cat_zona z on z.id_zona = p.id_zona
    where (${esSupervisor} or i.user_auth_id = ${context.userId})
    order by v.fecha_visita desc, v.id_visita desc
  `;

  const fotosRaw = raw.length
    ? await sql<{ idVisita: number; id: number; src: string; descripcion: string | null }>`
        select id_visita as "idVisita", id_evidencia as id, ruta_archivo as src, descripcion
        from evidencia
        where id_visita = any(${raw.map((v) => v.id)}::int[])
        order by id_evidencia
      `
    : [];
  const fotosPorVisita = new Map<number, FotoItem[]>();
  for (const foto of fotosRaw) {
    const lista = fotosPorVisita.get(foto.idVisita) ?? [];
    lista.push({ id: foto.id, src: foto.src, descripcion: foto.descripcion });
    fotosPorVisita.set(foto.idVisita, lista);
  }

  const visitas: VisitaRow[] = raw.map((v) => {
    const [y, m] = v.fecha.slice(0, 10).split("-");
    return {
      id: v.id,
      fecha: v.fecha.slice(0, 10),
      anio: Number(y),
      mes: Number(m),
      anioMes: `${y}-${m}`,
      objeto: v.objeto,
      beneficiario: v.beneficiario,
      lugar: v.lugar,
      descripcion: v.descripcion,
      recomendaciones: v.recomendaciones,
      latitud: num(v.latitud),
      longitud: num(v.longitud),
      predio: v.predio,
      tipo: v.tipo,
      municipio: v.municipio,
      zona: v.zona,
      idContrato: v.id_contrato,
      numeroContrato: v.numero_contrato,
      ingeniero: v.ingeniero,
      fotos: Number(v.fotos) || 0,
      foto: v.foto,
      fotosLista: fotosPorVisita.get(v.id) ?? (v.foto ? [{ id: 0, src: v.foto, descripcion: null }] : []),
    };
  });

  const porMesMap = new Map<string, MesRow>();
  for (const v of visitas) {
    const key = `${v.anioMes}|${v.idContrato}`;
    let row = porMesMap.get(key);
    if (!row) {
      row = {
        anioMes: v.anioMes,
        anio: v.anio,
        mes: v.mes,
        idContrato: v.idContrato,
        numeroContrato: v.numeroContrato,
        ingeniero: v.ingeniero,
        total: 0,
        lavaderos: 0,
        montallantas: 0,
        restaurantes: 0,
        otros: 0,
        fotos: 0,
      };
      porMesMap.set(key, row);
    }
    row.total += 1;
    row.fotos += v.fotos;
    if (v.tipo === "Lavadero") row.lavaderos += 1;
    else if (v.tipo === "Montallantas") row.montallantas += 1;
    else if (v.tipo === "Restaurante") row.restaurantes += 1;
    else row.otros += 1;
  }

  const data: PanelData = {
    contratos,
    predios,
    tipos: tipos.map((t) => t.nombre),
    visitas,
    porMes: [...porMesMap.values()].sort((a, b) =>
      a.anioMes < b.anioMes ? -1 : a.anioMes > b.anioMes ? 1 : a.numeroContrato.localeCompare(b.numeroContrato),
    ),
    esSupervisor,
    cargo: esSupervisor ? "Jefe" : "Ingeniero",
  };
  return data;
});

type NuevaVisita = {
  idContrato: number;
  idPredio: number | null;
  predioNuevo: string;
  tipoNuevo: string;
  municipioNuevo: string;
  zona: string;
  fecha: string;
  objeto: string;
  beneficiario: string;
  lugar: string;
  descripcion: string;
  recomendaciones: string;
  latitud: string;
  longitud: string;
  fotos: { nombre: string; data: string; descripcion: string }[];
};

export const crearVisita = createServerFn({ method: "POST" })
  .validator((input: NuevaVisita) => {
    if (!input?.idContrato || !input?.fecha || String(input?.objeto ?? "").trim().length < 1) {
      throw new Error("Faltan contrato, fecha u objeto de la visita.");
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.fecha)) {
      throw new Error("La fecha no es válida.");
    }
    if (!Array.isArray(input.fotos)) input.fotos = [];
    input.beneficiario = String(input.beneficiario ?? "");
    input.lugar = String(input.lugar ?? "");
    input.descripcion = String(input.descripcion ?? "");
    input.recomendaciones = String(input.recomendaciones ?? "");
    input.latitud = String(input.latitud ?? "").replace(",", ".");
    input.longitud = String(input.longitud ?? "").replace(",", ".");
    input.objeto = String(input.objeto ?? "").slice(0, 255);
    const zona = input.zona === "Urbana" ? "Urbana" : input.zona === "Rural" ? "Rural" : "";
    if (!zona) throw new Error("Indica si la zona es rural o urbana.");
    input.zona = zona;
    if (input.fotos.length > 8) throw new Error("Puedes agregar hasta 8 fotos por visita.");
    for (const foto of input.fotos) {
      if (!foto.data?.startsWith("data:image/")) throw new Error("Cada evidencia debe ser una imagen.");
      if (foto.data.length > 1_500_000) throw new Error("Una foto sigue siendo muy pesada.");
      foto.descripcion = (foto.descripcion ?? "").trim().slice(0, 255);
      foto.nombre = foto.nombre || "evidencia.jpg";
    }
    return input;
  })
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const propio = await asegurarContrato(sql, context.userId);
    let predioId = data.idPredio;
    const lat = data.latitud.trim() ? Number(data.latitud) : null;
    const lng = data.longitud.trim() ? Number(data.longitud) : null;
    if (!predioId) {
      const nombre = data.predioNuevo.trim();
      if (!nombre) throw new Error("Indica el predio o crea uno nuevo.");
      const tipo = await sql<{ id: number }>`
        select id_tipo_establecimiento as id
        from cat_tipo_establecimiento where nombre = ${data.tipoNuevo} limit 1
      `;
      if (!tipo[0]) throw new Error("Tipo de establecimiento no válido.");
      let ubicacionId: number | null = null;
      const municipio = data.municipioNuevo.trim();
      if (municipio) {
        const ubic = await sql<{ id: number }>`
          insert into ubicacion (departamento, municipio, vereda_zona, area_punto_afectado)
          values ('Arauca', ${municipio}, '', '')
          on conflict (departamento, municipio, vereda_zona, area_punto_afectado)
          do update set municipio = excluded.municipio
          returning id_ubicacion as id
        `;
        ubicacionId = ubic[0].id;
      }
      const created = await sql<{ id: number }>`
        insert into predio (nombre, id_tipo_establecimiento, id_ubicacion, latitud, longitud, id_zona)
        values (
          ${nombre},
          ${tipo[0].id},
          ${ubicacionId},
          ${lat},
          ${lng},
          (select id_zona from cat_zona where nombre = ${data.zona})
        )
        returning id_predio as id
      `;
      predioId = created[0].id;
    } else {
      await sql`
        update predio
        set id_zona = (select id_zona from cat_zona where nombre = ${data.zona})
        where id_predio = ${predioId}
      `;
    }
    const visita = await sql<{ id: number }>`
      insert into visita (
        id_contrato, id_predio, fecha_visita, objeto_actividad, nombre_beneficiario, lugar,
        descripcion_actividades, recomendaciones_compromisos, latitud, longitud
      ) values (
        ${propio},
        ${predioId},
        ${data.fecha},
        ${data.objeto.trim()},
        ${data.beneficiario.trim() || null},
        ${data.lugar.trim() || null},
        ${data.descripcion.trim() || null},
        ${data.recomendaciones.trim() || null},
        ${lat},
        ${lng}
      )
      returning id_visita as id
    `;
    for (const foto of data.fotos) {
      const mime = foto.data.slice(5, foto.data.indexOf(";")) || "image/jpeg";
      await sql`
        insert into evidencia (id_visita, nombre_archivo, ruta_archivo, tipo_mime, descripcion)
        values (${visita[0].id}, ${foto.nombre}, ${foto.data}, ${mime}, ${foto.descripcion || null})
      `;
    }
    return { id: visita[0].id };
  });

export const editarVisita = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    id: number;
    fecha: string;
    objeto: string;
    beneficiario: string;
    lugar: string;
    descripcion: string;
    recomendaciones: string;
    latitud: string;
    longitud: string;
    fotosNuevas: { nombre: string; data: string; descripcion: string }[];
    eliminarIds: number[];
    textos: { id: number; descripcion: string }[];
  }) => {
    if (!input?.id || !/^\d{4}-\d{2}-\d{2}$/.test(input.fecha ?? "")) {
      throw new Error("La fecha no es válida.");
    }
    if ((input.objeto ?? "").trim().length < 5) throw new Error("Describe el objeto con al menos 5 caracteres.");
    input.objeto = String(input.objeto ?? "").trim().slice(0, 255);
    input.beneficiario = String(input.beneficiario ?? "").slice(0, 150);
    input.lugar = String(input.lugar ?? "").slice(0, 150);
    input.descripcion = String(input.descripcion ?? "");
    input.recomendaciones = String(input.recomendaciones ?? "");
    input.latitud = String(input.latitud ?? "").replace(",", ".");
    input.longitud = String(input.longitud ?? "").replace(",", ".");
    input.fotosNuevas = Array.isArray(input.fotosNuevas) ? input.fotosNuevas : [];
    input.eliminarIds = Array.isArray(input.eliminarIds) ? input.eliminarIds.map(Number) : [];
    input.textos = Array.isArray(input.textos) ? input.textos : [];
    if (input.fotosNuevas.length > 8) throw new Error("Puedes agregar hasta 8 fotos por visita.");
    for (const foto of input.fotosNuevas) {
      if (!foto.data?.startsWith("data:image/")) throw new Error("Cada evidencia debe ser una imagen.");
      if (foto.data.length > 1_500_000) throw new Error("Una foto sigue siendo muy pesada.");
      foto.descripcion = (foto.descripcion ?? "").trim().slice(0, 255);
      foto.nombre = foto.nombre || "evidencia.jpg";
    }
    return input;
  })
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const propia = await sql<{ id: number }>`
      select v.id_visita as id
      from visita v
      join contrato c on c.id_contrato = v.id_contrato
      join ingeniero i on i.id_ingeniero = c.id_ingeniero
      where v.id_visita = ${data.id} and i.user_auth_id = ${context.userId}
      limit 1
    `;
    if (!propia[0]) throw new Error("Solo puedes editar las visitas de tu contrato.");
    const lat = data.latitud.trim() ? Number(data.latitud) : null;
    const lng = data.longitud.trim() ? Number(data.longitud) : null;
    await sql`
      update visita set
        fecha_visita = ${data.fecha},
        objeto_actividad = ${data.objeto.trim()},
        nombre_beneficiario = ${data.beneficiario.trim() || null},
        lugar = ${data.lugar.trim() || null},
        descripcion_actividades = ${data.descripcion.trim() || null},
        recomendaciones_compromisos = ${data.recomendaciones.trim() || null},
        latitud = ${lat},
        longitud = ${lng}
      where id_visita = ${data.id}
    `;
    if (data.eliminarIds.length) {
      for (const fotoId of data.eliminarIds) {
        await sql`delete from evidencia where id_visita = ${data.id} and id_evidencia = ${fotoId}`;
      }
    }
    for (const texto of data.textos) {
      const nota = String(texto?.descripcion ?? "").trim().slice(0, 255) || null;
      await sql`
        update evidencia set descripcion = ${nota}
        where id_visita = ${data.id} and id_evidencia = ${Number(texto.id)}
      `;
    }
    for (const foto of data.fotosNuevas) {
      const mime = foto.data.slice(5, foto.data.indexOf(";")) || "image/jpeg";
      await sql`
        insert into evidencia (id_visita, nombre_archivo, ruta_archivo, tipo_mime, descripcion)
        values (${data.id}, ${foto.nombre}, ${foto.data}, ${mime}, ${foto.descripcion || null})
      `;
    }
    return { ok: true };
  });

export const guardarRol = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { rol?: string; codigo?: string }) => {
    const rol = input?.rol === "supervisor" ? "supervisor" : "ingeniero";
    const codigo = (input?.codigo ?? "").trim().toUpperCase();
    if (rol === "ingeniero" && !/^[A-Z0-9][A-Z0-9-]{2,29}$/.test(codigo)) {
      throw new Error("Escribe el código asignado al ingeniero.");
    }
    return { rol, codigo };
  })
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    await asegurarContrato(sql, context.userId, data.rol === "ingeniero" ? data.codigo : null, data.rol === "supervisor" ? "SUPERVISOR" : "INGENIERO");
    const codigo = data.rol === "supervisor" ? "SUPERVISOR" : "INGENIERO";
    const cuenta = await sql<{ id: number }>`
      select u.id_usuario as id
      from usuario u
      join ingeniero i on i.id_ingeniero = u.id_ingeniero
      where i.user_auth_id = ${context.userId}
      limit 1
    `;
    if (!cuenta[0]) throw new Error("No se encontró el usuario.");
    const previo = await sql<{ codigo: string }>`
      select r.codigo
      from usuario_rol ur
      join rol r on r.id_rol = ur.id_rol
      where ur.id_usuario = ${cuenta[0].id}
      limit 1
    `;
    const anterior = previo[0]?.codigo ?? null;
    if (anterior === codigo) return { rol: data.rol };
    await sql`delete from usuario_rol where id_usuario = ${cuenta[0].id}`;
    await sql`
      insert into usuario_rol (id_usuario, id_rol)
      select ${cuenta[0].id}, id_rol from rol where codigo = ${codigo}
    `;
    await auditarRol(sql, cuenta[0].id, anterior, codigo);
    return { rol: data.rol };
  });

async function borrarVisitaPorId(sql: Sql, id: number) {
  await sql`delete from evidencia where id_visita = ${id}`;
  await sql`delete from acta_persona where id_acta in (select id_acta from acta where id_visita = ${id})`;
  await sql`delete from acta where id_visita = ${id}`;
  await sql`delete from enfoque_diferencial where id_visita = ${id}`;
  await sql`delete from informe_mensual_visita where id_visita = ${id}`;
  await sql`delete from visita where id_visita = ${id}`;
}

export const eliminarVisita = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: number) => {
    const n = Number(id);
    if (!Number.isInteger(n) || n < 1) throw new Error("Visita no válida.");
    return n;
  })
  .handler(async ({ data: id, context }) => {
    const sql = await getSql();
    if (!(await esJefe(sql, context.userId))) throw new Error("Solo el jefe puede eliminar visitas.");
    await borrarVisitaPorId(sql, id);
    return { ok: true };
  });

export const eliminarInforme = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { idContrato: number; anioMes: string }) => {
    if (!input?.idContrato || !/^\d{4}-\d{2}$/.test(input.anioMes ?? "")) {
      throw new Error("Informe no válido.");
    }
    return input;
  })
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    if (!(await esJefe(sql, context.userId))) throw new Error("Solo el jefe puede eliminar informes.");
    const [anio, mes] = data.anioMes.split("-").map(Number);
    const visitas = await sql<{ id: number }>`
      select id_visita as id from visita
      where id_contrato = ${data.idContrato}
        and extract(year from fecha_visita)::int = ${anio}
        and extract(month from fecha_visita)::int = ${mes}
    `;
    for (const visita of visitas) await borrarVisitaPorId(sql, visita.id);
    const informes = await sql<{ id: number }>`
      select id_informe_mensual as id from informe_mensual
      where id_contrato = ${data.idContrato} and anio = ${anio} and mes = ${mes}
    `;
    for (const inf of informes) {
      await sql`delete from evidencia where id_informe_mensual = ${inf.id} or id_informe_parcial in (select id_informe_parcial from informe_parcial where id_informe_mensual = ${inf.id})`;
      await sql`delete from informe_parcial where id_informe_mensual = ${inf.id}`;
      await sql`delete from informe_mensual_visita where id_informe_mensual = ${inf.id}`;
      await sql`delete from informe_mensual where id_informe_mensual = ${inf.id}`;
    }
    return { ok: true };
  });

export type Opcion = { id: number; nombre: string };

export type EnfoqueRegistro = {
  id: number;
  idVisita: number;
  fechaVisita: string;
  predio: string | null;
  ingeniero: string;
  numeroContrato: string;
  idContrato: number;
  anioMes: string;
  tipo: string | null;
  tipoActividad: string | null;
  fecha: string | null;
  hora: string | null;
  tipoDocumento: string | null;
  numeroDocumento: string | null;
  nombres: string | null;
  apellidos: string | null;
  edad: number | null;
  sexo: string | null;
  identidadGenero: string | null;
  orientacion: string | null;
  zona: string | null;
  sisben: string | null;
  aseguramiento: string | null;
  eps: string | null;
  pueblo: string | null;
  comunidad: string | null;
  identidadCultural: string | null;
  gestante: boolean;
  hecho: string | null;
  cabezaFamilia: boolean;
  estatus: string | null;
  habitanteCalle: boolean;
  mujerLactante: boolean;
  discapacidad: string | null;
  direccion: string | null;
  telefono: string | null;
  observaciones: string | null;
  idSexo: number | null;
  idIdentidadGenero: number | null;
  idOrientacion: number | null;
  idZona: number | null;
  idSisben: number | null;
  idAseguramiento: number | null;
  idPueblo: number | null;
  idComunidad: number | null;
  idCultural: number | null;
  idHecho: number | null;
  idEstatus: number | null;
  idDiscapacidad: number | null;
};

export type EnfoqueData = {
  sexo: Opcion[];
  identidad: Opcion[];
  orientacion: Opcion[];
  zona: Opcion[];
  sisben: Opcion[];
  aseguramiento: Opcion[];
  pueblo: Opcion[];
  comunidad: Opcion[];
  cultural: Opcion[];
  hecho: Opcion[];
  estatus: Opcion[];
  discapacidad: Opcion[];
  registros: EnfoqueRegistro[];
};

function entero(valor: unknown) {
  if (valor === null || valor === undefined || valor === "") return null;
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export const loadEnfoque = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<EnfoqueData> => {
    const sql = await getSql();
    const jefe = await esJefe(sql, context.userId);
    const [sexo, identidad, orientacion, zona, sisben, aseguramiento, pueblo, comunidad, cultural, hecho, estatus, discapacidad, registros] = await Promise.all([
      sql<Opcion>`select id_sexo as id, nombre from cat_sexo order by id`,
      sql<Opcion>`select id_identidad_genero as id, nombre from cat_identidad_genero order by id`,
      sql<Opcion>`select id_orientacion_sexual as id, nombre from cat_orientacion_sexual order by id`,
      sql<Opcion>`select id_zona as id, nombre from cat_zona order by id`,
      sql<Opcion>`select id_grupo_sisben as id, codigo || ' · ' || descripcion as nombre from cat_grupo_sisben order by id`,
      sql<Opcion>`select id_tipo_aseguramiento as id, nombre from cat_tipo_aseguramiento order by id`,
      sql<Opcion>`select id_pueblo_indigena as id, nombre from cat_pueblo_indigena order by id`,
      sql<Opcion>`select id_comunidad_indigena as id, nombre from cat_comunidad_indigena order by id`,
      sql<Opcion>`select id_identidad_cultural as id, nombre from cat_identidad_cultural order by id`,
      sql<Opcion>`select id_hecho_victimizante as id, nombre from cat_hecho_victimizante order by id`,
      sql<Opcion>`select id_estatus_migratorio as id, nombre from cat_estatus_migratorio order by id`,
      sql<Opcion>`select id_tipo_discapacidad as id, nombre from cat_tipo_discapacidad order by id`,
      sql<EnfoqueRegistro>`
        select e.id_enfoque as id, e.id_visita as "idVisita",
               v.fecha_visita::text as "fechaVisita", p.nombre as predio,
               i.nombres || ' ' || i.apellidos as ingeniero,
               c.numero_contrato as "numeroContrato", c.id_contrato as "idContrato",
               to_char(v.fecha_visita, 'YYYY-MM') as "anioMes", t.nombre as tipo,
               e.tipo_actividad as "tipoActividad", e.fecha::text as fecha, e.hora::text as hora,
               e.tipo_documento as "tipoDocumento", e.numero_documento as "numeroDocumento",
               e.nombres, e.apellidos, e.edad,
               sx.nombre as sexo, ig.nombre as "identidadGenero", os.nombre as orientacion,
               zn.nombre as zona, gs.codigo || ' · ' || gs.descripcion as sisben,
               ta.nombre as aseguramiento, e.eps,
               pi.nombre as pueblo, ci.nombre as comunidad, ic.nombre as "identidadCultural",
               e.gestante, hv.nombre as hecho, e.madre_padre_cabeza_familia as "cabezaFamilia",
               em.nombre as estatus, e.habitante_calle as "habitanteCalle",
               e.mujer_lactante as "mujerLactante", td.nombre as discapacidad,
               e.direccion, e.telefono_celular as telefono, e.observaciones,
               e.id_sexo as "idSexo", e.id_identidad_genero as "idIdentidadGenero",
               e.id_orientacion_sexual as "idOrientacion", e.id_zona as "idZona",
               e.id_grupo_sisben as "idSisben", e.id_tipo_aseguramiento as "idAseguramiento",
               e.id_pueblo_indigena as "idPueblo", e.id_comunidad_indigena as "idComunidad",
               e.id_identidad_cultural as "idCultural", e.id_hecho_victimizante as "idHecho",
               e.id_estatus_migratorio as "idEstatus", e.id_tipo_discapacidad as "idDiscapacidad"
        from enfoque_diferencial e
        join visita v on v.id_visita = e.id_visita
        join contrato c on c.id_contrato = v.id_contrato
        join ingeniero i on i.id_ingeniero = c.id_ingeniero
        left join predio p on p.id_predio = v.id_predio
        left join cat_tipo_establecimiento t on t.id_tipo_establecimiento = p.id_tipo_establecimiento
        left join cat_sexo sx on sx.id_sexo = e.id_sexo
        left join cat_identidad_genero ig on ig.id_identidad_genero = e.id_identidad_genero
        left join cat_orientacion_sexual os on os.id_orientacion_sexual = e.id_orientacion_sexual
        left join cat_zona zn on zn.id_zona = e.id_zona
        left join cat_grupo_sisben gs on gs.id_grupo_sisben = e.id_grupo_sisben
        left join cat_tipo_aseguramiento ta on ta.id_tipo_aseguramiento = e.id_tipo_aseguramiento
        left join cat_pueblo_indigena pi on pi.id_pueblo_indigena = e.id_pueblo_indigena
        left join cat_comunidad_indigena ci on ci.id_comunidad_indigena = e.id_comunidad_indigena
        left join cat_identidad_cultural ic on ic.id_identidad_cultural = e.id_identidad_cultural
        left join cat_hecho_victimizante hv on hv.id_hecho_victimizante = e.id_hecho_victimizante
        left join cat_estatus_migratorio em on em.id_estatus_migratorio = e.id_estatus_migratorio
        left join cat_tipo_discapacidad td on td.id_tipo_discapacidad = e.id_tipo_discapacidad
        where (${jefe} or i.user_auth_id = ${context.userId})
        order by v.fecha_visita desc, e.id_enfoque desc
      `,
    ]);
    return { sexo, identidad, orientacion, zona, sisben, aseguramiento, pueblo, comunidad, cultural, hecho, estatus, discapacidad, registros };
  });

type EnfoqueInput = {
  idVisita: number;
  tipoActividad: string;
  fecha: string;
  hora: string;
  tipoDocumento: string;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  edad: string;
  idSexo: string;
  idIdentidadGenero: string;
  idOrientacion: string;
  idZona: string;
  idSisben: string;
  idAseguramiento: string;
  eps: string;
  idPueblo: string;
  idComunidad: string;
  idCultural: string;
  gestante: boolean;
  idHecho: string;
  cabezaFamilia: boolean;
  idEstatus: string;
  habitanteCalle: boolean;
  mujerLactante: boolean;
  idDiscapacidad: string;
  direccion: string;
  telefono: string;
  observaciones: string;
};

export const guardarEnfoque = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: EnfoqueInput) => {
    if (!Number.isInteger(Number(input?.idVisita))) throw new Error("Elige la visita.");
    const edad = input.edad?.trim() ? Number(input.edad) : null;
    if (edad !== null && (!Number.isInteger(edad) || edad < 0 || edad > 120)) {
      throw new Error("La edad debe estar entre 0 y 120.");
    }
    if (input.fecha && !/^\d{4}-\d{2}-\d{2}$/.test(input.fecha)) throw new Error("La fecha no es válida.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const jefe = await esJefe(sql, context.userId);
    const propia = await sql<{ id: number }>`
      select v.id_visita as id
      from visita v
      join contrato c on c.id_contrato = v.id_contrato
      join ingeniero i on i.id_ingeniero = c.id_ingeniero
      where v.id_visita = ${Number(data.idVisita)}
        and (${jefe} or i.user_auth_id = ${context.userId})
      limit 1
    `;
    if (!propia[0]) throw new Error("No puedes registrar el enfoque de esa visita.");
    const edad = data.edad.trim() ? Number(data.edad) : null;
    const texto = (v: string) => v.trim() || null;
    await sql`
      insert into enfoque_diferencial (
        id_visita, tipo_actividad, fecha, hora, tipo_documento, numero_documento,
        nombres, apellidos, edad, id_sexo, id_identidad_genero, id_orientacion_sexual,
        id_zona, id_grupo_sisben, id_tipo_aseguramiento, eps, id_pueblo_indigena,
        id_comunidad_indigena, id_identidad_cultural, gestante, id_hecho_victimizante,
        madre_padre_cabeza_familia, id_estatus_migratorio, habitante_calle, mujer_lactante,
        id_tipo_discapacidad, direccion, telefono_celular, observaciones
      ) values (
        ${Number(data.idVisita)}, ${texto(data.tipoActividad)}, ${data.fecha || null}, ${data.hora || null},
        ${texto(data.tipoDocumento)}, ${texto(data.numeroDocumento)}, ${texto(data.nombres)}, ${texto(data.apellidos)},
        ${edad}, ${entero(data.idSexo)}, ${entero(data.idIdentidadGenero)}, ${entero(data.idOrientacion)},
        ${entero(data.idZona)}, ${entero(data.idSisben)}, ${entero(data.idAseguramiento)}, ${texto(data.eps)},
        ${entero(data.idPueblo)}, ${entero(data.idComunidad)}, ${entero(data.idCultural)}, ${Boolean(data.gestante)},
        ${entero(data.idHecho)}, ${Boolean(data.cabezaFamilia)}, ${entero(data.idEstatus)}, ${Boolean(data.habitanteCalle)},
        ${Boolean(data.mujerLactante)}, ${entero(data.idDiscapacidad)}, ${texto(data.direccion)},
        ${texto(data.telefono)}, ${texto(data.observaciones)}
      )
      on conflict (id_visita) do update set
        tipo_actividad = excluded.tipo_actividad, fecha = excluded.fecha, hora = excluded.hora,
        tipo_documento = excluded.tipo_documento, numero_documento = excluded.numero_documento,
        nombres = excluded.nombres, apellidos = excluded.apellidos, edad = excluded.edad,
        id_sexo = excluded.id_sexo, id_identidad_genero = excluded.id_identidad_genero,
        id_orientacion_sexual = excluded.id_orientacion_sexual, id_zona = excluded.id_zona,
        id_grupo_sisben = excluded.id_grupo_sisben, id_tipo_aseguramiento = excluded.id_tipo_aseguramiento,
        eps = excluded.eps, id_pueblo_indigena = excluded.id_pueblo_indigena,
        id_comunidad_indigena = excluded.id_comunidad_indigena, id_identidad_cultural = excluded.id_identidad_cultural,
        gestante = excluded.gestante, id_hecho_victimizante = excluded.id_hecho_victimizante,
        madre_padre_cabeza_familia = excluded.madre_padre_cabeza_familia,
        id_estatus_migratorio = excluded.id_estatus_migratorio, habitante_calle = excluded.habitante_calle,
        mujer_lactante = excluded.mujer_lactante, id_tipo_discapacidad = excluded.id_tipo_discapacidad,
        direccion = excluded.direccion, telefono_celular = excluded.telefono_celular,
        observaciones = excluded.observaciones
    `;
    return { ok: true };
  });

export const consultarCorreo = createServerFn({ method: "POST" })
  .validator((correo: string) => {
    const limpio = (correo ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) throw new Error("El correo no es válido.");
    return limpio;
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    const auth = await sql<{ id: string }>`select id from "user" where lower(email) = ${data} limit 1`;
    const cuenta = await sql<{ id: number }>`select id_usuario as id from usuario where lower(email) = ${data} limit 1`;
    return { existe: Boolean(auth[0] || cuenta[0]) };
  });

export type AuditoriaRol = {
  fecha: string;
  usuario: string;
  correo: string;
  accion: string;
  anterior: string;
  nuevo: string;
};

export type TablaVista = { nombre: string; columnas: string[]; filas: string[][] };
export type CuentaUsuario = {
  id: number;
  email: string;
  nombre: string;
  rol: string;
  activo: boolean;
  propia: boolean;
};

function celdaTabla(valor: unknown) {
  if (valor == null) return "";
  const texto = typeof valor === "object" ? "" : String(valor);
  if (texto.startsWith("data:") || texto.length > 80) return "archivo guardado";
  return texto;
}

export const loadTablas = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    if (!(await esJefe(sql, context.userId))) throw new Error("Solo el jefe puede ver las tablas.");
    const nombres = await sql<{ nombre: string }>`
      select table_name as nombre
      from information_schema.tables
      where table_schema = 'public' and table_type = 'BASE TABLE' and table_name <> '_migrations'
      order by table_name
    `;
    const ocultas = /password|token|ruta_archivo|hash|secret/i;
    const tablas: TablaVista[] = [];
    for (const item of nombres) {
      if (!/^[a-z0-9_]+$/.test(item.nombre) || item.nombre === "account") continue;
      const rows = await sql.query<Record<string, unknown>>(`select * from "${item.nombre}" limit 40`);
      const columnas = rows[0] ? Object.keys(rows[0]).filter((c) => !ocultas.test(c)) : [];
      tablas.push({
        nombre: item.nombre,
        columnas,
        filas: rows.map((row) => columnas.map((c) => celdaTabla(row[c]))),
      });
    }
    const usuarios = await sql<{ id: number; email: string; nombre: string; rol: string; activo: boolean; authId: string | null }>`
      select u.id_usuario as id, u.email, u.nombres || ' ' || u.apellidos as nombre,
             coalesce(r.nombre, 'Sin rol') as rol, u.activo, i.user_auth_id as "authId"
      from usuario u
      left join ingeniero i on i.id_ingeniero = u.id_ingeniero
      left join usuario_rol ur on ur.id_usuario = u.id_usuario
      left join rol r on r.id_rol = ur.id_rol
      order by u.nombres
    `;
    const auditoria = await sql<AuditoriaRol>`
      select a.fecha::text as fecha,
             u.nombres || ' ' || u.apellidos as usuario,
             u.email as correo,
             a.accion,
             coalesce(a.datos_anteriores->>'rol', 'Sin rol') as anterior,
             coalesce(a.datos_nuevos->>'rol', '') as nuevo
      from auditoria_accion a
      left join usuario u on u.id_usuario = a.id_usuario
      where a.tabla_afectada = 'usuario_rol'
      order by a.fecha desc
      limit 50
    `;
    return {
      tablas,
      auditoria,
      usuarios: usuarios.map((u) => ({
        id: u.id,
        email: u.email,
        nombre: u.nombre,
        rol: u.rol,
        activo: Boolean(u.activo),
        propia: u.authId === context.userId,
      })),
    };
  });

async function cuentaDelJefe(sql: Sql, userId: string, idUsuario: number) {
  if (!(await esJefe(sql, userId))) throw new Error("Solo el jefe puede modificar usuarios.");
  const cuenta = await sql<{ id: number; authId: string | null; activo: boolean }>`
    select u.id_usuario as id, i.user_auth_id as "authId", u.activo
    from usuario u
    left join ingeniero i on i.id_ingeniero = u.id_ingeniero
    where u.id_usuario = ${idUsuario}
    limit 1
  `;
  if (!cuenta[0]) throw new Error("No se encontró el usuario.");
  if (cuenta[0].authId === userId) throw new Error("No puedes modificar tu propia cuenta.");
  return cuenta[0];
}

export const darDeBajaUsuario = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: number) => {
    const n = Number(id);
    if (!Number.isInteger(n) || n < 1) throw new Error("Usuario no válido.");
    return n;
  })
  .handler(async ({ data: id, context }) => {
    const sql = await getSql();
    const cuenta = await cuentaDelJefe(sql, context.userId, id);
    await sql`update usuario set activo = false, fecha_actualizacion = now() where id_usuario = ${id}`;
    if (cuenta.authId) await sql`delete from "session" where "userId" = ${cuenta.authId}`;
    return { ok: true };
  });

export const eliminarUsuario = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: number) => {
    const n = Number(id);
    if (!Number.isInteger(n) || n < 1) throw new Error("Usuario no válido.");
    return n;
  })
  .handler(async ({ data: id, context }) => {
    const sql = await getSql();
    const cuenta = await cuentaDelJefe(sql, context.userId, id);
    const visitas = await sql<{ total: number }>`
      select count(*)::int as total
      from visita v
      join contrato c on c.id_contrato = v.id_contrato
      join ingeniero i on i.id_ingeniero = c.id_ingeniero
      join usuario u on u.id_ingeniero = i.id_ingeniero
      where u.id_usuario = ${id}
    `;
    if ((visitas[0]?.total ?? 0) > 0) {
      throw new Error("Este usuario tiene visitas. Solo se puede dar de baja.");
    }
    const dueno = await sql<{ ing: number | null }>`
      select id_ingeniero as ing from usuario where id_usuario = ${id} limit 1
    `;
    const ing = dueno[0]?.ing ?? null;
    if (ing) {
      const contratos = await sql<{ id: number }>`
        select id_contrato as id from contrato where id_ingeniero = ${ing}
      `;
      for (const contrato of contratos) {
        await sql`delete from informe_mensual_visita where id_informe_mensual in (select id_informe_mensual from informe_mensual where id_contrato = ${contrato.id})`;
        await sql`delete from evidencia where id_informe_mensual in (select id_informe_mensual from informe_mensual where id_contrato = ${contrato.id}) or id_informe_parcial in (select id_informe_parcial from informe_parcial where id_contrato = ${contrato.id})`;
        await sql`delete from informe_parcial where id_contrato = ${contrato.id}`;
        await sql`delete from informe_mensual where id_contrato = ${contrato.id}`;
        await sql`delete from contrato where id_contrato = ${contrato.id}`;
      }
    }
    await sql`update usuario_rol set asignado_por = null where asignado_por = ${id}`;
    await sql`delete from auditoria_accion where id_usuario = ${id}`;
    await sql`delete from auditoria_acceso where id_usuario = ${id}`;
    if (cuenta.authId) await sql`delete from "user" where id = ${cuenta.authId}`;
    await sql`delete from usuario_rol where id_usuario = ${id}`;
    await sql`delete from usuario where id_usuario = ${id}`;
    if (ing) await sql`delete from ingeniero where id_ingeniero = ${ing}`;
    return { ok: true };
  });

