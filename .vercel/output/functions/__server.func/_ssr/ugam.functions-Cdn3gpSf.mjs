import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ugam.functions-Cdn3gpSf.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var _0002_ugam_default = "-- UGAM dashboard schema (preview). Sin puntos criticos ni firmas.\n\ncreate table if not exists ingeniero (\n  id serial primary key,\n  nombres text not null,\n  apellidos text not null\n);\n\ncreate table if not exists contrato (\n  id serial primary key,\n  id_ingeniero integer not null references ingeniero(id),\n  numero_contrato text not null unique,\n  fecha_inicio date not null,\n  fecha_fin date not null\n);\n\ncreate table if not exists cat_tipo (\n  id serial primary key,\n  nombre text not null unique\n);\n\ncreate table if not exists predio (\n  id serial primary key,\n  nombre text not null,\n  id_tipo integer not null references cat_tipo(id),\n  municipio text,\n  latitud numeric(10,7),\n  longitud numeric(10,7)\n);\n\ncreate table if not exists visita (\n  id serial primary key,\n  id_contrato integer not null references contrato(id),\n  id_predio integer references predio(id),\n  fecha_visita date not null,\n  objeto text not null,\n  beneficiario text,\n  lugar text,\n  descripcion text,\n  recomendaciones text,\n  latitud numeric(10,7),\n  longitud numeric(10,7)\n);\n\ncreate table if not exists evidencia (\n  id serial primary key,\n  id_visita integer not null references visita(id) on delete cascade,\n  nombre text not null,\n  data_url text not null\n);\n\ncreate index if not exists visita_fecha_idx on visita (fecha_visita);\ncreate index if not exists visita_contrato_idx on visita (id_contrato);\n\ninsert into cat_tipo (nombre) values\n  ('Lavadero'), ('Montallantas'), ('Restaurante'), ('Otro');\n\ninsert into ingeniero (nombres, apellidos) values\n  ('Laura', 'Mendoza'),\n  ('Camilo', 'Rojas');\n\ninsert into contrato (id_ingeniero, numero_contrato, fecha_inicio, fecha_fin) values\n  (1, 'UGAM-2026-014', '2026-01-15', '2026-11-15'),\n  (2, 'UGAM-2026-021', '2026-02-01', '2026-12-01');\n\ninsert into predio (nombre, id_tipo, municipio, latitud, longitud) values\n  ('Lavadero El Manantial', 1, 'Yopal', 5.3378, -72.3959),\n  ('Montallantas Río Cravo', 2, 'Yopal', 5.3481, -72.3884),\n  ('Restaurante La Palma', 3, 'Aguazul', 5.1726, -72.5472),\n  ('Lavadero Brisas', 1, 'Villanueva', 4.6089, -72.9284),\n  ('Acompañamiento vereda El Tiestal', 4, 'Tauramena', 5.0174, -72.7468),\n  ('Montallantas La 40', 2, 'Monterrey', 4.8742, -72.8961);\n\ninsert into visita (id_contrato, id_predio, fecha_visita, objeto, beneficiario, lugar, descripcion, recomendaciones, latitud, longitud) values\n  (1, 1, '2026-02-04', 'Inspección de vertimientos', 'Pedro Alvarado', 'Yopal', 'Revisión de trampa de grasas y caudal.', 'Instalar caja de inspección antes del 30 de marzo.', 5.3378, -72.3959),\n  (1, 2, '2026-02-18', 'Control de residuos peligrosos', 'Taller Río Cravo', 'Yopal', 'Se verificó almacenamiento de aceites usados.', 'Rotular canecas y llevar registro de entrega.', 5.3481, -72.3884),\n  (1, 3, '2026-03-06', 'Acompañamiento de manejo de grasas', 'María Duarte', 'Aguazul', 'Capacitación al personal de cocina.', 'Llevar bitácora semanal de limpieza.', 5.1726, -72.5472),\n  (1, 4, '2026-03-21', 'Inspección de lavadero', 'Cooperativa Brisas', 'Villanueva', 'Punto de vertimiento sin tratamiento.', 'Presentar plan de manejo en 20 días.', 4.6089, -72.9284),\n  (1, 5, '2026-04-09', 'Acompañamiento comunitario', 'Junta El Tiestal', 'Tauramena', 'Recorrido por zona de disposición.', 'Concertar jornada de recolección.', 5.0174, -72.7468),\n  (1, 1, '2026-05-12', 'Seguimiento de compromisos', 'Pedro Alvarado', 'Yopal', 'Caja de inspección instalada. Persiste olor.', 'Medir pH la próxima visita.', 5.3378, -72.3959),\n  (1, 6, '2026-06-03', 'Inspección de montallantas', 'Hernán Páez', 'Monterrey', 'Aceite usado mezclado con agua lluvia.', 'Techar el área de almacenamiento.', 4.8742, -72.8961),\n  (1, 3, '2026-07-16', 'Seguimiento restaurante', 'María Duarte', 'Aguazul', 'Bitácora al día. Trampa requiere limpieza.', 'Programar mantenimiento mensual.', 5.1726, -72.5472),\n  (2, 2, '2026-03-11', 'Visita de apertura de contrato', 'Taller Río Cravo', 'Yopal', 'Levantamiento inicial del establecimiento.', 'Actualizar permiso de vertimiento.', 5.3481, -72.3884),\n  (2, 4, '2026-04-22', 'Inspección de lavadero', 'Cooperativa Brisas', 'Villanueva', 'Se constató avance parcial del plan.', 'Enviar evidencias fotográficas del cerramiento.', 4.6089, -72.9284),\n  (2, 5, '2026-06-19', 'Acompañamiento rural', 'Junta El Tiestal', 'Tauramena', 'Se identificó quema de residuos a cielo abierto.', 'Suspender la quema y usar punto acordado.', 5.0174, -72.7468),\n  (2, 6, '2026-08-07', 'Seguimiento de residuos', 'Hernán Páez', 'Monterrey', 'Área techada. Falta gestor autorizado.', 'Contratar gestor antes de septiembre.', 4.8742, -72.8961),\n  (2, 1, '2026-09-14', 'Inspección de lavadero', 'Pedro Alvarado', 'Yopal', 'Parámetros visuales dentro de lo esperado.', 'Mantener registro fotográfico mensual.', 5.3378, -72.3959),\n  (1, 2, '2026-10-02', 'Cierre de seguimiento', 'Taller Río Cravo', 'Yopal', 'Registros de entrega completos.', 'Continuar con gestor actual.', 5.3481, -72.3884);\n";
/**
* Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
* (deploy, `readdir`) and `src/lib/db.ts` (PGLite preview, `import.meta.glob`).
*
* Applied files are keyed by BASENAME, so the same file applies once no matter
* which directory it is globbed from. That is what makes the auth schema safe to
* copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
* a database that already has `0001_auth.sql` will not re-run it.
*
* Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
* out of scope for both until it is copied up.
*/
/**
* The `_migrations` key for a migration path (or bare filename).
* @param {string} path
* @returns {string}
*/
function migrationName(path) {
	return path.split("/").pop() ?? path;
}
/**
* @param {string} path
* @returns {boolean}
*/
function isMigrationFile(path) {
	return path.endsWith(".sql");
}
/**
* Migrations in `paths` that are not yet in `applied`, in apply order.
* Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
* @param {Iterable<string>} paths
* @param {Iterable<string>} applied
* @returns {Array<{ name: string, path: string }>}
*/
function pendingMigrations(paths, applied) {
	const done = new Set(applied);
	return [...paths].filter(isMigrationFile).map((path) => ({
		name: migrationName(path),
		path
	})).sort((a, b) => a.name.localeCompare(b.name)).filter(({ name }) => !done.has(name));
}
var rawDatabaseUrl = typeof process !== "undefined" ? process.env.DATABASE_URL : void 0;
var databaseUrl = rawDatabaseUrl && rawDatabaseUrl.trim() ? rawDatabaseUrl : void 0;
/**
* Active backend: real **Neon** when `DATABASE_URL` is set (deployed / configured
* sandbox), otherwise a local embedded **PGLite** (Postgres compiled to WASM) so
* the app has a working database even with nothing configured — the live preview
* included. Swap in Neon later by just setting `DATABASE_URL`; no code changes.
*/
var dbSource = databaseUrl ? "neon" : "pglite";
/**
* Init state lives on globalThis as promises: dev HMR creates new instances of
* this module, and two instances racing module-level state would open a second
* pool or run two concurrent PGLite migration passes (whose duplicate
* `_migrations` insert rejects — and would get memoized, poisoning every later
* `getSql()`). A failed init clears its slot so the next call retries.
*/
var globalRef = globalThis;
/**
* Result-type parity: Postgres sends every value as text plus a type OID — the
* JS value is the DRIVER's parsing choice, and pg and PGLite disagree (pg:
* int8 -> string, date -> local-midnight Date; PGLite: int8 -> BigInt, which
* JSON.stringify rejects, date -> UTC Date). Normalize both so preview and
* production return identical, JSON-safe shapes:
*   int8/bigint (incl. count(*)) -> number (past 2^53 loses precision — cast
*                                   `::text` if you ever need huge integers)
*   date                         -> 'YYYY-MM-DD' string
*   interval                     -> Postgres interval text
* numeric already comes back as a string on both (arbitrary precision).
*/
var OID_INT8 = 20;
var OID_DATE = 1082;
var OID_INTERVAL = 1186;
var identity = (v) => v;
/** Wrap a query runner in the tagged-template + `.query()` `Sql` surface. */
function toSql(run) {
	const sql = (async (strings, ...values) => {
		let text = strings[0];
		for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
		return run(text, values);
	});
	sql.query = (text, params = []) => run(text, params);
	return sql;
}
function createNeonSql() {
	globalRef.__pgSqlPromise__ ??= (async () => {
		const { Pool, types } = await import("../_libs/pg.mjs").then((n) => n.t);
		types.setTypeParser(OID_INT8, Number);
		types.setTypeParser(OID_DATE, identity);
		types.setTypeParser(OID_INTERVAL, identity);
		const pool = new Pool({ connectionString: databaseUrl });
		return toSql(async (text, params) => {
			return (await pool.query(text, params)).rows;
		});
	})().catch((err) => {
		globalRef.__pgSqlPromise__ = void 0;
		throw err;
	});
	return globalRef.__pgSqlPromise__;
}
async function createPgliteSql() {
	globalRef.__pgliteInstance__ ??= (async () => {
		const { PGlite } = await import("../_libs/electric-sql__pglite.mjs").then((n) => n.t);
		const pg = new PGlite({ parsers: {
			[OID_INT8]: Number,
			[OID_DATE]: identity,
			[OID_INTERVAL]: identity
		} });
		await pg.waitReady;
		await pg.exec("create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())");
		return pg;
	})().catch((err) => {
		globalRef.__pgliteInstance__ = void 0;
		throw err;
	});
	const pg = await globalRef.__pgliteInstance__;
	const migrate = async () => {
		const migrations = /* #__PURE__ */ Object.assign({ "/migrations/0002_ugam.sql": _0002_ugam_default });
		const done = (await pg.query("select name from _migrations")).rows.map((r) => r.name);
		for (const { name, path } of pendingMigrations(Object.keys(migrations), done)) await pg.transaction(async (tx) => {
			await tx.exec(migrations[path]);
			await tx.query("insert into _migrations (name) values ($1)", [name]);
		});
	};
	const pass = (globalRef.__pgliteMigrateChain__ ?? Promise.resolve()).catch(() => void 0).then(migrate);
	globalRef.__pgliteMigrateChain__ = pass;
	await pass;
	return toSql(async (text, params) => {
		return (await pg.query(text, params)).rows;
	});
}
var sqlPromise = null;
async function createSql() {
	if (typeof window !== "undefined") throw new Error("@/lib/db is server-only — call getSql() from a createServerFn handler or a server route loader, never from client code.");
	return dbSource === "neon" ? createNeonSql() : createPgliteSql();
}
/**
* Get the shared, **server-only** SQL client. Neon when `DATABASE_URL` is set,
* otherwise the local PGLite fallback. Memoized — safe to call per request.
*
* Schema comes from `migrations/*.sql`, auto-applied before the first query on
* both backends — define tables there, never inline in server functions.
*/
function getSql() {
	sqlPromise ??= createSql().catch((err) => {
		sqlPromise = null;
		throw err;
	});
	return sqlPromise;
}
/**
* Finish DB bootstrap before the server handles traffic.
*
* - **PGLite** (preview / no `DATABASE_URL`): open the in-memory DB and apply
*   `migrations/*.sql`. Idempotent — concurrent callers share one promise.
* - **Neon**: no-op (pool is created lazily on first query).
*
* Vite `configureServer` awaits this at dev startup; production imports of this
* module kick it off immediately (see bottom of file).
*/
function ensureDbReady() {
	if (dbSource !== "pglite") return Promise.resolve();
	return getSql().then(() => void 0);
}
var globalBoot = globalThis;
if (typeof window === "undefined" && dbSource === "pglite") globalBoot.__pgBootstrapPromise__ ??= ensureDbReady().catch((err) => {
	globalBoot.__pgBootstrapPromise__ = void 0;
	console.error("[db] PGLite bootstrap failed:", err);
	throw err;
});
function num(value) {
	if (value == null || value === "") return null;
	const n = Number(value);
	return Number.isFinite(n) ? n : null;
}
var loadPanel_createServerFn_handler = createServerRpc({
	id: "84f4dd6f38e57ad3b109a6a7755a50945069518e5a9a9553d6fcbac249dcfb9f",
	name: "loadPanel",
	filename: "src/lib/ugam.functions.ts"
}, (opts) => loadPanel.__executeServer(opts));
var loadPanel = createServerFn({ method: "GET" }).handler(loadPanel_createServerFn_handler, async () => {
	const sql = await getSql();
	const contratos = await sql`
    select c.id, c.numero_contrato as numero,
           i.nombres || ' ' || i.apellidos as ingeniero
    from contrato c
    join ingeniero i on i.id = c.id_ingeniero
    order by c.numero_contrato
  `;
	const predios = await sql`
    select p.id, p.nombre, t.nombre as tipo, p.municipio
    from predio p
    join cat_tipo t on t.id = p.id_tipo
    order by p.nombre
  `;
	const tipos = await sql`select nombre from cat_tipo order by id`;
	const visitas = (await sql`
    select v.id,
           v.fecha_visita::text as fecha,
           v.objeto,
           v.beneficiario,
           v.lugar,
           v.descripcion,
           v.recomendaciones,
           v.latitud::text as latitud,
           v.longitud::text as longitud,
           p.nombre as predio,
           t.nombre as tipo,
           p.municipio,
           c.id as id_contrato,
           c.numero_contrato,
           i.nombres || ' ' || i.apellidos as ingeniero,
           (select count(*)::int from evidencia e where e.id_visita = v.id) as fotos,
           (select e.data_url from evidencia e where e.id_visita = v.id order by e.id desc limit 1) as foto
    from visita v
    join contrato c on c.id = v.id_contrato
    join ingeniero i on i.id = c.id_ingeniero
    left join predio p on p.id = v.id_predio
    left join cat_tipo t on t.id = p.id_tipo
    order by v.fecha_visita desc, v.id desc
  `).map((v) => {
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
			idContrato: v.id_contrato,
			numeroContrato: v.numero_contrato,
			ingeniero: v.ingeniero,
			fotos: Number(v.fotos) || 0,
			foto: v.foto
		};
	});
	const porMesMap = /* @__PURE__ */ new Map();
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
				fotos: 0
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
	return {
		contratos,
		predios,
		tipos: tipos.map((t) => t.nombre),
		visitas,
		porMes: [...porMesMap.values()].sort((a, b) => a.anioMes < b.anioMes ? -1 : a.anioMes > b.anioMes ? 1 : a.numeroContrato.localeCompare(b.numeroContrato))
	};
});
var crearVisita_createServerFn_handler = createServerRpc({
	id: "7dbc8e5fe1a60a825169413bbaecd9914baf1d2ac157b36c5a2ac4e210011755",
	name: "crearVisita",
	filename: "src/lib/ugam.functions.ts"
}, (opts) => crearVisita.__executeServer(opts));
var crearVisita = createServerFn({ method: "POST" }).validator((input) => {
	if (!input.idContrato || !input.fecha || !input.objeto.trim()) throw new Error("Faltan contrato, fecha u objeto de la visita.");
	if (!/^\d{4}-\d{2}-\d{2}$/.test(input.fecha)) throw new Error("La fecha no es válida.");
	if (input.fotoData && !input.fotoData.startsWith("data:image/")) throw new Error("La evidencia debe ser una imagen.");
	if (input.fotoData && input.fotoData.length > 9e5) throw new Error("La foto supera el tamaño permitido (unos 600 KB).");
	return input;
}).handler(crearVisita_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	let predioId = data.idPredio;
	const lat = data.latitud.trim() ? Number(data.latitud) : null;
	const lng = data.longitud.trim() ? Number(data.longitud) : null;
	if (!predioId) {
		const nombre = data.predioNuevo.trim();
		if (!nombre) throw new Error("Indica el predio o crea uno nuevo.");
		const tipo = await sql`
        select id from cat_tipo where nombre = ${data.tipoNuevo} limit 1
      `;
		if (!tipo[0]) throw new Error("Tipo de establecimiento no válido.");
		predioId = (await sql`
        insert into predio (nombre, id_tipo, municipio, latitud, longitud)
        values (${nombre}, ${tipo[0].id}, ${data.municipioNuevo.trim() || null}, ${lat}, ${lng})
        returning id
      `)[0].id;
	}
	const visita = await sql`
      insert into visita (
        id_contrato, id_predio, fecha_visita, objeto, beneficiario, lugar,
        descripcion, recomendaciones, latitud, longitud
      ) values (
        ${data.idContrato},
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
      returning id
    `;
	if (data.fotoData) await sql`
        insert into evidencia (id_visita, nombre, data_url)
        values (${visita[0].id}, ${data.fotoNombre || "evidencia.jpg"}, ${data.fotoData})
      `;
	return { id: visita[0].id };
});
//#endregion
export { crearVisita_createServerFn_handler, loadPanel_createServerFn_handler };
