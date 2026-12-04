import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Camera,
  ClipboardList,
  Database,
  Download,
  FolderOpen,
  Image as ImageIcon,
  MapPin,
  Pencil,
  Plus,
  LayoutDashboard,
  Trash2,
  Users,
  Check,
  X,
} from "lucide-react";
import { crearVisita, darDeBajaUsuario, editarVisita, eliminarInforme, eliminarUsuario, eliminarVisita, etiquetaMes, guardarEnfoque, guardarRol, loadEnfoque, loadPanel, loadTablas, type AuditoriaRol, type CuentaUsuario, type EnfoqueData, type EnfoqueRegistro, type PanelData, type TablaVista, type VisitaRow } from "@/lib/ugam.functions";
import { descargarInformeMes } from "@/lib/informe-pdf";
import { descargarEnfoqueMes } from "@/lib/enfoque-pdf";
import { mensajeApi } from "@/lib/errores";
import { SignedIn, SignedOut, RedirectToSignIn, UserButton } from "@/lib/auth/gates";
import { signOut } from "@/lib/auth/client";
import "leaflet/dist/leaflet.css";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <>
      <SignedIn>
        <PanelApp />
      </SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
}

type Vista = "panel" | "registrar" | "informe" | "enfoque" | "contratos" | "evidencias" | "registros";

function PanelApp() {
  const cargar = useServerFn(loadPanel);
  const cargarEnfoque = useServerFn(loadEnfoque);
  const fijarRol = useServerFn(guardarRol);
  const borrarVisita = useServerFn(eliminarVisita);
  const borrarInforme = useServerFn(eliminarInforme);
  const [data, setData] = useState<PanelData | null>(null);
  const [enfoque, setEnfoque] = useState<EnfoqueData | null>(null);
  const [vista, setVista] = useState<Vista>("panel");
  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  const [anio, setAnio] = useState("todos");
  const [seleccion, setSeleccion] = useState<VisitaRow | null>(null);
  const [error, setError] = useState("");

  async function refrescar() {
    const [panel, diferencial] = await Promise.all([cargar(), cargarEnfoque()]);
    setData(panel);
    setEnfoque(diferencial);
  }

  useEffect(() => {
    const pendiente = sessionStorage.getItem("ugam-rol");
    const codigo = sessionStorage.getItem("ugam-codigo") ?? "";
    const listo = pendiente
      ? fijarRol({ data: { rol: pendiente, codigo } }).then(() => {
          sessionStorage.removeItem("ugam-rol");
          sessionStorage.removeItem("ugam-codigo");
        })
      : Promise.resolve();
    listo.then(() => refrescar()).catch(async (err) => {
      const msg = mensajeApi(err, "No se pudo cargar.");
      if (msg.includes("dada de baja")) await signOut("/login").catch(() => undefined);
      setError(msg);
    });
  }, []);

  const todas = data?.visitas ?? [];
  const anios = useMemo(() => {
    const ahora = new Date().getFullYear();
    const lista = new Set<number>();
    for (let y = ahora - 8; y <= ahora + 5; y += 1) lista.add(y);
    for (const visita of todas) if (visita.anio) lista.add(visita.anio);
    for (const registro of enfoque?.registros ?? []) {
      const y = Number(String(registro.anioMes ?? "").slice(0, 4));
      if (y >= 1990 && y <= 2100) lista.add(y);
    }
    return [...lista].sort((a, b) => b - a);
  }, [todas, enfoque]);
  const visitas = anio === "todos" ? todas : todas.filter((v) => String(v.anio) === anio);
  const porMes = useMemo(() => seriePorMes(visitas, anio), [visitas, anio]);
  const porIngeniero = useMemo(() => {
    const nombres = [...new Set(visitas.map((v) => v.ingeniero))].sort((a, b) => a.localeCompare(b));
    return nombres.map((nombre) => ({ nombre, datos: seriePorMes(visitas.filter((v) => v.ingeniero === nombre), anio) }));
  }, [visitas, anio]);
  const ranking = useMemo(() => {
    const cuenta = new Map<string, number>();
    for (const visita of visitas) cuenta.set(visita.ingeniero, (cuenta.get(visita.ingeniero) ?? 0) + 1);
    return [...cuenta.entries()]
      .map(([nombre, total]) => ({ nombre, visitas: total }))
      .sort((a, b) => b.visitas - a.visitas || a.nombre.localeCompare(b.nombre));
  }, [visitas]);
  const zonas = useMemo(() => {
    const cuenta = new Map<string, number>();
    for (const visita of visitas) {
      const zona = visita.zona === "Rural" || visita.zona === "Urbana" ? visita.zona : "Sin zona";
      cuenta.set(zona, (cuenta.get(zona) ?? 0) + 1);
    }
    return ["Rural", "Urbana", "Sin zona"]
      .filter((nombre) => cuenta.has(nombre))
      .map((nombre) => ({ nombre, visitas: cuenta.get(nombre) ?? 0 }));
  }, [visitas]);

  const conteo = (tipo: string) => visitas.filter((v) => (v.tipo ?? "Otro") === tipo).length;
  const contrato = data?.contratos[0];

  if (!data) {
    return (
      <main className="p-8">
        {error ? (
          <div role="alert" className="ugam-aviso ugam-aviso-error mx-auto max-w-lg">
            <span className="ugam-aviso-icono"><X size={18} /></span>
            <p>
              <span className="ugam-aviso-titulo">Alerta</span>
              <span className="ugam-aviso-texto">{error}</span>
            </p>
          </div>
        ) : (
          <p className="text-muted">Cargando tu contrato…</p>
        )}
      </main>
    );
  }

  const visibles = filtroTipo === "todos" ? visitas : visitas.filter((v) => (v.tipo ?? "Otro") === filtroTipo);

  return (
    <div className="min-h-screen">
      <header className="border-b border-accent bg-primary text-primary-ink">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/ugam-logo.jpg"
              alt=""
              className="h-14 w-14 rounded-full border-2 border-surface object-cover"
            />
            <div>
              <p className="text-xs font-semibold tracking-wide text-primary-ink/80">UGAM · Tame</p>
              <h1 className="text-2xl leading-tight sm:text-3xl">Unidad de Gestión Ambiental Municipal</h1>
            </div>
          </div>
          <div className="text-right text-sm text-primary-ink">
            <p className="font-semibold">{data.cargo}</p>
            {!data.esSupervisor && contrato?.numero && (
              <p className="text-primary-ink/80">Código {contrato.numero}</p>
            )}
            <label className="mt-2 block text-xs font-semibold">
              Año
              <select
                value={anio}
                onChange={(e) => setAnio(e.target.value)}
                className="mt-1 h-10 rounded-xl border border-surface/40 bg-surface px-3 text-sm text-ink"
              >
                <option value="todos">Todos los años</option>
                {anios.map((y) => (
                  <option key={y} value={String(y)}>{y}</option>
                ))}
              </select>
            </label>
            <div className="mt-2 flex justify-end">
              <UserButton />
            </div>
          </div>
        </div>
      </header>

      <nav className="sticky top-0 z-10 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3">
          <Tab icon={<LayoutDashboard size={18} />} active={vista === "panel"} onClick={() => setVista("panel")}>
            Panel
          </Tab>
          {data.esSupervisor ? null : (
            <Tab icon={<Plus size={18} />} active={vista === "registrar"} onClick={() => setVista("registrar")}>
              Nueva visita
            </Tab>
          )}
          <Tab icon={<ClipboardList size={18} />} active={vista === "informe"} onClick={() => setVista("informe")}>
            Informe
          </Tab>
          <Tab icon={<Users size={18} />} active={vista === "enfoque"} onClick={() => setVista("enfoque")}>
            Enfoque diferencial
          </Tab>
          {data.esSupervisor && (
            <Tab icon={<FolderOpen size={18} />} active={vista === "contratos"} onClick={() => setVista("contratos")}>
              Contratos
            </Tab>
          )}
          <Tab icon={<ImageIcon size={18} />} active={vista === "evidencias"} onClick={() => setVista("evidencias")}>
            Evidencias
          </Tab>
          {data.esSupervisor && (
            <Tab icon={<Database size={18} />} active={vista === "registros"} onClick={() => setVista("registros")}>
              Registros
            </Tab>
          )}
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {vista === "panel" && (
          <section className="space-y-6">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <Kpi label="Visitas" value={visitas.length} activo={filtroTipo === "todos"} onClick={() => setFiltroTipo("todos")} />
              <Kpi label="Otro" value={conteo("Otro")} activo={filtroTipo === "Otro"} onClick={() => setFiltroTipo("Otro")} />
              <Kpi label="Lavaderos" value={conteo("Lavadero")} activo={filtroTipo === "Lavadero"} onClick={() => setFiltroTipo("Lavadero")} />
              <Kpi label="Montallantas" value={conteo("Montallantas")} activo={filtroTipo === "Montallantas"} onClick={() => setFiltroTipo("Montallantas")} />
              <Kpi label="Restaurantes" value={conteo("Restaurante")} activo={filtroTipo === "Restaurante"} onClick={() => setFiltroTipo("Restaurante")} />
            </div>

            <div className="grid gap-4 lg:grid-cols-5">
              <GraficaTipos titulo={anio === "todos" ? "Visitas por mes" : `Visitas por mes · ${anio}`} datos={porMes} amplia />
              <Mapa visitas={visibles} onPick={setSeleccion} />
            </div>
            {data.esSupervisor && ranking.length > 0 && <ComparacionIngenieros zonas={zonas} datos={ranking} />}
            {data.esSupervisor && <TableroEnfoque registros={enfoque?.registros ?? []} />}
            {data.esSupervisor && porIngeniero.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-xl">Por ingeniero</h2>
                <div className="grid gap-4 lg:grid-cols-2">
                  {porIngeniero.map((item) => (
                    <GraficaTipos key={item.nombre} titulo={item.nombre} datos={item.datos} />
                  ))}
                </div>
              </div>
            )}

            <Lista
              visitas={visibles}
              onPick={setSeleccion}
              puedeBorrar={data.esSupervisor}
              onBorrar={async (id) => {
                await borrarVisita({ data: id });
                if (seleccion?.id === id) setSeleccion(null);
                await refrescar();
              }}
            />
          </section>
        )}

        {vista === "registrar" && !data.esSupervisor && (
          <Formulario
            data={data}
            contratoFijo={contrato?.id ?? null}
            onSaved={async () => {
              await refrescar();
            }}
          />
        )}

        {vista === "informe" && (
          <Informe
            visitas={visitas}
            porMes={anio === "todos" ? data.porMes : data.porMes.filter((r) => String(r.anio) === anio)}
            anio={anio}
            esSupervisor={data.esSupervisor}
            onBorrar={async (idContrato, anioMes) => {
              await borrarInforme({ data: { idContrato, anioMes } });
              await refrescar();
            }}
            onBorrarVisita={async (id) => {
              await borrarVisita({ data: id });
              await refrescar();
            }}
            onEditada={async () => {
              await refrescar();
            }}
          />
        )}

        {vista === "enfoque" && enfoque && (
          <EnfoqueDiferencial data={enfoque} visitas={visitas} anio={anio} esSupervisor={data.esSupervisor} onSaved={refrescar} />
        )}

        {vista === "contratos" && data.esSupervisor && (
          <Contratos contratos={data.contratos} visitas={visitas} onPick={setSeleccion} />
        )}

        {vista === "evidencias" && (
          <Evidencias visitas={visitas} esSupervisor={data.esSupervisor} onPick={setSeleccion} />
        )}

        {vista === "registros" && data.esSupervisor && <Registros onChanged={refrescar} />}
      </main>

      {seleccion && <Detalle visita={seleccion} onClose={() => setSeleccion(null)} />}
    </div>
  );
}

function Tab({
  children,
  active,
  onClick,
  icon,
}: {
  children: string;
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${
        active ? "bg-primary text-primary-ink" : "bg-surface text-ink border border-line"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function Kpi({
  label,
  value,
  activo,
  onClick,
}: {
  label: string;
  value: number;
  activo?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[var(--radius-card)] border px-4 py-3 text-left ${activo ? "border-primary bg-primary text-primary-ink" : "border-line bg-surface"}`}
    >
      <p className={`text-sm ${activo ? "text-primary-ink/80" : "text-muted"}`}>{label}</p>
      <p className="font-display text-3xl tabular-nums leading-none">{value}</p>
    </button>
  );
}

function Lista({
  visitas,
  onPick,
  puedeBorrar,
  onBorrar,
}: {
  visitas: VisitaRow[];
  onPick: (v: VisitaRow) => void;
  puedeBorrar?: boolean;
  onBorrar?: (id: number) => Promise<void>;
}) {
  if (visitas.length === 0) {
    return <p className="text-muted">No hay visitas para este contrato.</p>;
  }
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="bg-bg text-muted">
          <tr>
            <th className="px-4 py-3 font-semibold">Foto</th>
            <th className="px-4 py-3 font-semibold">Fecha</th>
            <th className="px-4 py-3 font-semibold">Actividad</th>
            <th className="hidden px-4 py-3 font-semibold md:table-cell">Tipo</th>
            <th className="hidden px-4 py-3 font-semibold sm:table-cell">Contrato</th>
            {puedeBorrar && <th className="px-4 py-3 font-semibold"> </th>}
          </tr>
        </thead>
        <tbody>
          {visitas.map((v) => (
            <tr key={v.id} className="border-t border-line">
              <td className="px-4 py-3">
                {v.foto ? (
                  <img src={v.foto} alt="" className="h-12 w-12 rounded-lg object-cover" />
                ) : (
                  <span className="text-muted">Sin foto</span>
                )}
              </td>
              <td className="px-4 py-3 tabular-nums">{v.fecha}</td>
              <td className="px-4 py-3">
                <button type="button" className="text-left font-semibold text-primary" onClick={() => onPick(v)}>
                  {v.objeto}
                </button>
                <p className="text-muted">{v.predio ?? v.beneficiario}</p>
              </td>
              <td className="hidden px-4 py-3 md:table-cell">{v.tipo ?? "Otro"}</td>
              <td className="hidden px-4 py-3 sm:table-cell">{v.numeroContrato}</td>
              {puedeBorrar && (
                <td className="px-4 py-3">
                  <button
                    type="button"
                    aria-label="Eliminar visita"
                    className="grid h-11 w-11 place-items-center rounded-xl text-danger"
                    onClick={() => {
                      if (window.confirm("¿Eliminar esta visita?")) void onBorrar?.(v.id);
                    }}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const COLORES_ZONA: Record<string, string> = { Rural: "#1f6b4a", Urbana: "#2a6f8f", "Sin zona": "#d4a017" };
const COLORES_INGENIERO = ["#1f6b4a", "#e25b2a", "#2a6f8f", "#d4a017", "#6b4c9a", "#c43b5a", "#3d8b6e", "#8a6a2f"];

function ComparacionIngenieros({
  zonas,
  datos,
}: {
  zonas: { nombre: string; visitas: number }[];
  datos: { nombre: string; visitas: number }[];
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <article className="rounded-[var(--radius-card)] border border-line bg-surface p-4">
        <h2 className="text-xl">Zona rural y urbana</h2>
        <div className="mt-3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={zonas} dataKey="visitas" nameKey="nombre" innerRadius={52} outerRadius={90} paddingAngle={2}>
                {zonas.map((fila) => (
                  <Cell key={fila.nombre} fill={COLORES_ZONA[fila.nombre] ?? "#8a6a2f"} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </article>
      <article className="rounded-[var(--radius-card)] border border-line bg-surface p-4">
        <h2 className="text-xl">Quién lleva más visitas</h2>
        <div className="mt-3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datos} layout="vertical" margin={{ left: 8, right: 12 }}>
              <CartesianGrid stroke="#e3dccf" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fill: "#5c6b63", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="nombre" width={128} tick={{ fill: "#5c6b63", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "rgba(31,107,74,0.08)" }} />
              <Bar dataKey="visitas" name="Visitas" radius={[0, 6, 6, 0]}>
                {datos.map((fila, i) => (
                  <Cell key={fila.nombre} fill={COLORES_INGENIERO[i % COLORES_INGENIERO.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </div>
  );
}

function contarEnfoque(registros: EnfoqueRegistro[], campo: "sexo" | "sisben" | "hecho") {
  const cuenta = new Map<string, number>();
  for (const registro of registros) {
    const nombre = registro[campo]?.trim() || "No registra";
    cuenta.set(nombre, (cuenta.get(nombre) ?? 0) + 1);
  }
  return [...cuenta.entries()]
    .map(([nombre, total]) => ({ nombre, total }))
    .sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre));
}

function TableroEnfoque({ registros }: { registros: EnfoqueRegistro[] }) {
  const grupos = [
    { titulo: "Por sexo", filas: contarEnfoque(registros, "sexo") },
    { titulo: "Por Sisbén", filas: contarEnfoque(registros, "sisben") },
    { titulo: "Por hecho victimizante", filas: contarEnfoque(registros, "hecho") },
  ];
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-xl">Enfoque diferencial</h2>
        <p className="text-sm text-muted">{registros.length} persona{registros.length === 1 ? "" : "s"} registrada{registros.length === 1 ? "" : "s"}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {grupos.map((grupo) => (
          <article key={grupo.titulo} className="rounded-[var(--radius-card)] border border-line bg-surface p-4">
            <h3 className="text-lg">{grupo.titulo}</h3>
            {grupo.filas.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Todavía no hay registros.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {grupo.filas.map((fila) => (
                  <li key={fila.nombre}>
                    <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                      <span>{fila.nombre}</span>
                      <span className="tabular-nums font-semibold">{fila.total}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-bg">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${(fila.total / registros.length) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function seriePorMes(visitas: VisitaRow[], anio = "todos") {
  const map = new Map<string, { mes: string; lavaderos: number; montallantas: number; restaurantes: number; otros: number }>();
  const claveDe = (visita: VisitaRow) => `${visita.anio}-${String(visita.mes).padStart(2, "0")}`;
  for (const visita of visitas) {
    const clave = claveDe(visita);
    const cur = map.get(clave) ?? { mes: etiquetaMes(clave), lavaderos: 0, montallantas: 0, restaurantes: 0, otros: 0 };
    const tipo = visita.tipo ?? "Otro";
    if (tipo === "Lavadero") cur.lavaderos += 1;
    else if (tipo === "Montallantas") cur.montallantas += 1;
    else if (tipo === "Restaurante") cur.restaurantes += 1;
    else cur.otros += 1;
    map.set(clave, cur);
  }
  if (/^\d{4}$/.test(anio)) {
    for (let mes = 1; mes <= 12; mes += 1) {
      const clave = `${anio}-${String(mes).padStart(2, "0")}`;
      if (!map.has(clave)) {
        map.set(clave, { mes: etiquetaMes(clave), lavaderos: 0, montallantas: 0, restaurantes: 0, otros: 0 });
      }
    }
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, fila]) => fila);
}

function GraficaTipos({
  titulo,
  datos,
  amplia = false,
}: {
  titulo: string;
  datos: { mes: string; lavaderos: number; montallantas: number; restaurantes: number; otros: number }[];
  amplia?: boolean;
}) {
  return (
    <article className={`rounded-[var(--radius-card)] border border-line bg-surface p-4 ${amplia ? "lg:col-span-3" : ""}`}>
      <h2 className="text-xl">{titulo}</h2>
      <div className="mt-3 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} barGap={3} barCategoryGap="18%">
            <CartesianGrid stroke="#e3dccf" vertical={false} />
            <XAxis dataKey="mes" tick={{ fill: "#5c6b63", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: "#5c6b63", fontSize: 12 }} axisLine={false} tickLine={false} width={28} />
            <Tooltip cursor={{ fill: "rgba(31,107,74,0.08)" }} />
            <Legend />
            <Bar dataKey="lavaderos" name="Lavaderos" fill="#1f6b4a" radius={[4, 4, 0, 0]} />
            <Bar dataKey="montallantas" name="Montallantas" fill="#e25b2a" radius={[4, 4, 0, 0]} />
            <Bar dataKey="restaurantes" name="Restaurantes" fill="#2a6f8f" radius={[4, 4, 0, 0]} />
            <Bar dataKey="otros" name="Otro" fill="#d4a017" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

function Mapa({ visitas, onPick }: { visitas: VisitaRow[]; onPick: (v: VisitaRow) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const elegir = useRef(onPick);
  elegir.current = onPick;
  const puntos = visitas.filter((v) => v.latitud != null && v.longitud != null);
  const firma = puntos.map((p) => `${p.id}:${p.latitud}:${p.longitud}`).join("|");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let map: import("leaflet").Map | undefined;
    let vivo = true;
    void import("leaflet").then((mod) => {
      const L = ("map" in mod ? mod : mod.default) as typeof import("leaflet");
      if (!vivo || !host.current) return;
      map = L.map(host.current, { scrollWheelZoom: false }).setView([6.4603, -71.7364], 12);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 18,
      }).addTo(map);
      const icono = L.divIcon({
        className: "ugam-pin",
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      const marcas = puntos.map((p) => {
        const marca = L.marker([p.latitud as number, p.longitud as number], { icon: icono }).addTo(map!);
        marca.bindTooltip(p.predio ?? p.objeto);
        marca.on("click", () => elegir.current(p));
        return marca;
      });
      if (!vivo) {
        map.remove();
        return;
      }
      if (marcas.length === 1) {
        map.setView(marcas[0].getLatLng(), 14);
      } else if (marcas.length > 1) {
        map.fitBounds(L.featureGroup(marcas).getBounds().pad(0.3));
      }
    });
    return () => {
      vivo = false;
      map?.remove();
    };
    // firma representa las coordenadas; puntos se lee al abrir el efecto
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firma]);

  return (
    <article className="rounded-[var(--radius-card)] border border-line bg-surface p-4 lg:col-span-2">
      <h2 className="flex items-center gap-2 text-xl">
        <MapPin size={18} /> Mapa
      </h2>
      <div ref={host} className="ugam-map mt-3 overflow-hidden rounded-xl border border-line" />
      <p className="mt-2 text-sm text-muted">
        {puntos.length === 0
          ? "Aún no hay visitas con coordenadas. Al registrar latitud y longitud, el punto aparece aquí."
          : `${puntos.length} visita${puntos.length === 1 ? "" : "s"} en el mapa. Toca un punto para ver el récord.`}
      </p>
    </article>
  );
}

function EnfoqueDiferencial({
  data,
  visitas,
  anio,
  esSupervisor,
  onSaved,
}: {
  data: EnfoqueData;
  visitas: VisitaRow[];
  anio: string;
  esSupervisor: boolean;
  onSaved: () => Promise<void>;
}) {
  const guardar = useServerFn(guardarEnfoque);
  const [base, setBase] = useState<EnfoqueRegistro | null>(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [busy, setBusy] = useState(false);
  const [modo, setModo] = useState<"mes" | "fecha">("mes");
  const [fecha, setFecha] = useState("");
  const [mesPdf, setMesPdf] = useState(new Date().toISOString().slice(0, 7));
  const [pdfError, setPdfError] = useState("");
  const [abierto, setAbierto] = useState<string | null>(null);

  useEffect(() => {
    if (/^\d{4}$/.test(anio) && !mesPdf.startsWith(`${anio}-`)) setMesPdf(`${anio}-01`);
  }, [anio, mesPdf]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    setAviso("");
    try {
      await guardar({
        data: {
          idVisita: Number(f.get("idVisita")),
          tipoActividad: base?.tipoActividad ?? "",
          fecha: String(f.get("fecha") ?? ""),
          hora: base?.hora?.slice(0, 5) ?? "",
          tipoDocumento: String(f.get("tipoDocumento") ?? ""),
          numeroDocumento: String(f.get("numeroDocumento") ?? ""),
          nombres: String(f.get("nombres") ?? ""),
          apellidos: String(f.get("apellidos") ?? ""),
          edad: String(f.get("edad") ?? ""),
          idSexo: String(f.get("idSexo") ?? ""),
          idIdentidadGenero: String(f.get("idIdentidadGenero") ?? ""),
          idOrientacion: String(f.get("idOrientacion") ?? ""),
          idZona: String(f.get("idZona") ?? ""),
          idSisben: String(f.get("idSisben") ?? ""),
          idAseguramiento: String(f.get("idAseguramiento") ?? ""),
          eps: String(f.get("eps") ?? ""),
          idPueblo: String(f.get("idPueblo") ?? ""),
          idComunidad: String(f.get("idComunidad") ?? ""),
          idCultural: String(f.get("idCultural") ?? ""),
          gestante: f.get("gestante") === "si",
          idHecho: String(f.get("idHecho") ?? ""),
          cabezaFamilia: f.get("cabezaFamilia") === "si",
          idEstatus: String(f.get("idEstatus") ?? ""),
          habitanteCalle: f.get("habitanteCalle") === "si",
          mujerLactante: f.get("mujerLactante") === "si",
          idDiscapacidad: String(f.get("idDiscapacidad") ?? ""),
          direccion: String(f.get("direccion") ?? ""),
          telefono: String(f.get("telefono") ?? ""),
          observaciones: String(f.get("observaciones") ?? ""),
        },
      });
      setAviso("ok");
      setBase(null);
      await onSaved();
    } catch (err) {
      setError(mensajeApi(err, "No se pudo guardar."));
    } finally {
      setBusy(false);
    }
  }

  if (esSupervisor) {
    const registros = /^\d{4}$/.test(anio)
      ? data.registros.filter((r) => String(r.anioMes).startsWith(`${anio}-`))
      : data.registros;
    const grupos = new Map<string, EnfoqueRegistro[]>();
    for (const r of registros) {
      const clave = `${r.anioMes}-${r.idContrato}`;
      const lista = grupos.get(clave) ?? [];
      lista.push(r);
      grupos.set(clave, lista);
    }
    const filas = [...grupos.entries()]
      .map(([clave, lista]) => {
        const cuenta = (tipo: string) => lista.filter((r) => (r.tipo ?? "Otro") === tipo).length;
        return {
          clave,
          anioMes: lista[0].anioMes,
          numero: lista[0].numeroContrato,
          ingeniero: lista[0].ingeniero,
          total: lista.length,
          lavaderos: cuenta("Lavadero"),
          montallantas: cuenta("Montallantas"),
          restaurantes: cuenta("Restaurante"),
          otros: cuenta("Otro"),
          lista,
        };
      })
      .sort((a, b) => b.anioMes.localeCompare(a.anioMes) || a.numero.localeCompare(b.numero));
    const delDia = registros.filter((r) => r.fechaVisita.slice(0, 10) === fecha);
    const bajar = (lista: EnfoqueRegistro[], mes: string) => {
      setPdfError(lista.length ? "" : "Ese periodo no tiene enfoques diferenciales.");
      if (!lista.length) return;
      descargarEnfoqueMes(lista, mes).catch(() => setPdfError("No se pudo crear el PDF."));
    };

    return (
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl">Enfoque diferencial</h2>
          <p className="text-sm text-muted">Registros hechos por los ingenieros. Elige el mes o el día y descarga el PDF.</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex rounded-full border border-line bg-surface p-1">
            <button type="button" className={`h-10 rounded-full px-4 text-sm font-semibold ${modo === "mes" ? "bg-primary text-primary-ink" : ""}`} onClick={() => setModo("mes")}>Por mes</button>
            <button type="button" className={`h-10 rounded-full px-4 text-sm font-semibold ${modo === "fecha" ? "bg-primary text-primary-ink" : ""}`} onClick={() => setModo("fecha")}>Por fecha</button>
          </div>
          {modo === "fecha" ? (
            <label className="text-sm">
              <span className="mb-1 block text-muted">Día</span>
              <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3" />
            </label>
          ) : (
            <div className="flex flex-wrap items-end gap-2">
              <label className="text-sm">
                <span className="mb-1 block text-muted">Mes del PDF</span>
                <input type="month" value={mesPdf} onChange={(e) => setMesPdf(e.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3" />
              </label>
              <button type="button" className="inline-flex h-11 items-center gap-1 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink" onClick={() => bajar(registros.filter((r) => r.anioMes === mesPdf), mesPdf)}>
                <Download size={16} /> Descargar enfoque general
              </button>
            </div>
          )}
        </div>
        {pdfError && <p className="text-sm text-danger">{pdfError}</p>}
        {modo === "mes" ? (
          <>
            <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface">
              <table className="w-full text-left text-sm">
                <thead className="bg-bg text-muted">
                  <tr>
                    {["Mes", "Contrato", "Ingeniero", "Registros", "Lavaderos", "Montallantas", "Restaurantes", "Otros", ""].map((h) => (
                      <th key={h || "accion"} className="px-2 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filas.map((r) => (
                    <tr key={r.clave} className="border-t border-line">
                      <td className="px-2 py-3">{etiquetaMes(r.anioMes)}</td>
                      <td className="px-2 py-3">{r.numero}</td>
                      <td className="px-2 py-3">{r.ingeniero}</td>
                      <td className="px-2 py-3 tabular-nums">{r.total}</td>
                      <td className="px-2 py-3 tabular-nums">{r.lavaderos}</td>
                      <td className="px-2 py-3 tabular-nums">{r.montallantas}</td>
                      <td className="px-2 py-3 tabular-nums">{r.restaurantes}</td>
                      <td className="px-2 py-3 tabular-nums">{r.otros}</td>
                      <td className="px-2 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button type="button" className="inline-flex h-10 items-center gap-1 rounded-xl border border-primary px-3 text-sm font-semibold text-primary" onClick={() => setAbierto(abierto === r.clave ? null : r.clave)}>
                            Seleccionar
                          </button>
                          <button type="button" className="inline-flex h-10 items-center gap-1 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-ink" onClick={() => bajar(r.lista, r.anioMes)}>
                            <Download size={16} /> Descargar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filas.length === 0 && (
                    <tr><td colSpan={9} className="px-3 py-4 text-muted">Todavía no hay enfoques diferenciales.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {abierto && (
              <div className="space-y-3">
                <h3 className="text-xl">Enfoques del periodo</h3>
                {filas.find((r) => r.clave === abierto)?.lista.map((r) => (
                  <article key={r.id} className="rounded-[var(--radius-card)] border border-line bg-surface p-4">
                    <p className="text-sm text-muted">{r.fechaVisita.slice(0, 10)} · {r.tipo ?? "Otro"} · {r.ingeniero}</p>
                    <p className="font-semibold">{[r.nombres, r.apellidos].filter(Boolean).join(" ") || "Sin nombre"}</p>
                    <p className="text-sm">{r.predio ?? "Sin predio"} · {r.tipoDocumento ?? ""} {r.numeroDocumento ?? ""}</p>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted">{delDia.length} registro{delDia.length === 1 ? "" : "s"} el {fecha || "día elegido"}</p>
            {delDia.map((r) => (
              <article key={r.id} className="rounded-[var(--radius-card)] border border-line bg-surface p-4">
                <p className="text-sm text-muted">{r.numeroContrato} · {r.ingeniero}</p>
                <h3 className="text-xl">{[r.nombres, r.apellidos].filter(Boolean).join(" ") || "Sin nombre"}</h3>
                <p>{r.predio ?? "Sin predio"} · {r.tipo ?? "Otro"} · {r.zona ?? "Sin zona"}</p>
              </article>
            ))}
            {fecha && delDia.length > 0 && (
              <button type="button" className="inline-flex h-11 items-center gap-1 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink" onClick={() => bajar(delDia, fecha)}>
                <Download size={16} /> Descargar este día
              </button>
            )}
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl">Enfoque diferencial</h2>
        <p className="text-sm text-muted">Se guarda uno por visita. Elige la visita y completa los campos.</p>
      </div>
      {data.registros.some((r) => !/^\d{4}$/.test(anio) || String(r.anioMes).startsWith(`${anio}-`)) && (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-bg text-muted">
              <tr>
                {["Visita", "Persona", "Documento", "Sexo", "Zona", ""].map((h) => (
                  <th key={h || "accion"} className="border border-line px-3 py-2 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.registros.filter((r) => !/^\d{4}$/.test(anio) || String(r.anioMes).startsWith(`${anio}-`)).map((r) => (
                <tr key={r.id}>
                  <td className="border border-line px-3 py-2">{r.fechaVisita?.slice(0, 10)} · {r.predio ?? "Sin predio"}</td>
                  <td className="border border-line px-3 py-2">{[r.nombres, r.apellidos].filter(Boolean).join(" ") || "Sin nombre"}</td>
                  <td className="border border-line px-3 py-2">{r.tipoDocumento} {r.numeroDocumento}</td>
                  <td className="border border-line px-3 py-2">{r.sexo ?? ""}</td>
                  <td className="border border-line px-3 py-2">{r.zona ?? ""}</td>
                  <td className="border border-line px-3 py-2">
                    <button type="button" className="h-10 rounded-xl border border-primary px-3 text-sm font-semibold text-primary" onClick={() => setBase(r)}>Editar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <form key={base?.id ?? "nuevo"} onSubmit={onSubmit} className="space-y-4 rounded-[var(--radius-card)] border border-line bg-surface p-4">
        <h3 className="text-xl">{base ? "Editar registro" : "Nuevo registro"}</h3>
        <label className="block text-sm font-semibold">
          Visita
          <select name="idVisita" required defaultValue={base?.idVisita ?? ""} className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3">
            <option value="">Selecciona la visita</option>
            {visitas.map((v) => (
              <option key={v.id} value={v.id}>{v.fecha} · {v.predio ?? v.objeto} · {v.ingeniero}</option>
            ))}
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo label="Fecha" name="fecha" type="date" defaultValue={base?.fecha?.slice(0, 10) ?? ""} />
          <label className="block text-sm font-semibold">
            Tipo de documento
            <select name="tipoDocumento" defaultValue={base?.tipoDocumento ?? ""} className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3">
              <option value="">No registra</option>
              {["CC", "TI", "CE", "PA", "RC", "PEP"].map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <Campo label="Número de documento" name="numeroDocumento" defaultValue={base?.numeroDocumento ?? ""} />
          <Campo label="Nombres" name="nombres" defaultValue={base?.nombres ?? ""} />
          <Campo label="Apellidos" name="apellidos" defaultValue={base?.apellidos ?? ""} />
          <Campo label="Edad" name="edad" inputMode="numeric" defaultValue={base?.edad ?? ""} />
          <ListaCat label="Sexo" name="idSexo" opciones={data.sexo} valor={base?.idSexo} />
          <ListaCat label="Identidad de género" name="idIdentidadGenero" opciones={data.identidad} valor={base?.idIdentidadGenero} />
          <ListaCat label="Orientación sexual" name="idOrientacion" opciones={data.orientacion} valor={base?.idOrientacion} />
          <ListaCat label="Zona" name="idZona" opciones={data.zona} valor={base?.idZona} />
          <ListaCat label="Grupo Sisbén" name="idSisben" opciones={data.sisben} valor={base?.idSisben} />
          <ListaCat label="Tipo de aseguramiento" name="idAseguramiento" opciones={data.aseguramiento} valor={base?.idAseguramiento} />
          <Campo label="EPS" name="eps" defaultValue={base?.eps ?? ""} />
          <ListaCat label="Pueblo indígena" name="idPueblo" opciones={data.pueblo} valor={base?.idPueblo} />
          <ListaCat label="Comunidad indígena" name="idComunidad" opciones={data.comunidad} valor={base?.idComunidad} />
          <ListaCat label="Identidad cultural" name="idCultural" opciones={data.cultural} valor={base?.idCultural} />
          <SiNo label="Gestante" name="gestante" valor={base?.gestante} />
          <ListaCat label="Hecho victimizante" name="idHecho" opciones={data.hecho} valor={base?.idHecho} />
          <SiNo label="Madre o padre cabeza de familia" name="cabezaFamilia" valor={base?.cabezaFamilia} />
          <ListaCat label="Estatus migratorio" name="idEstatus" opciones={data.estatus} valor={base?.idEstatus} />
          <SiNo label="Habitante de calle" name="habitanteCalle" valor={base?.habitanteCalle} />
          <SiNo label="Mujer lactante" name="mujerLactante" valor={base?.mujerLactante} />
          <ListaCat label="Tipo de discapacidad" name="idDiscapacidad" opciones={data.discapacidad} valor={base?.idDiscapacidad} />
          <Campo label="Dirección" name="direccion" defaultValue={base?.direccion ?? ""} />
          <Campo label="Teléfono celular" name="telefono" defaultValue={base?.telefono ?? ""} />
        </div>
        <Campo label="Observaciones" name="observaciones" as="textarea" defaultValue={base?.observaciones ?? ""} />
        {aviso === "ok" && <AvisoPantalla tipo="ok" texto="" onCerrar={() => setAviso("")} />}
        {error && <AvisoPantalla tipo="error" texto={error} onCerrar={() => setError("")} />}
        <button type="submit" disabled={busy} className="h-12 rounded-xl bg-primary px-5 font-semibold text-primary-ink disabled:opacity-60">
          {busy ? "Guardando…" : "Guardar enfoque"}
        </button>
      </form>
    </section>
  );
}

function ListaCat({ label, name, opciones, valor }: { label: string; name: string; opciones: { id: number; nombre: string }[]; valor?: number | null }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select name={name} defaultValue={valor ?? ""} className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3">
        <option value="">No registra</option>
        {opciones.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}
      </select>
    </label>
  );
}

function SiNo({ label, name, valor }: { label: string; name: string; valor?: boolean }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select name={name} defaultValue={valor ? "si" : "no"} className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3">
        <option value="no">No</option>
        <option value="si">Sí</option>
      </select>
    </label>
  );
}

function Registros({ onChanged }: { onChanged: () => Promise<void> }) {
  const cargar = useServerFn(loadTablas);
  const baja = useServerFn(darDeBajaUsuario);
  const quitar = useServerFn(eliminarUsuario);
  const [tablas, setTablas] = useState<TablaVista[]>([]);
  const [usuarios, setUsuarios] = useState<CuentaUsuario[]>([]);
  const [auditoria, setAuditoria] = useState<AuditoriaRol[]>([]);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  async function leer() {
    const data = await cargar();
    setTablas(data.tablas);
    setUsuarios(data.usuarios);
    setAuditoria(data.auditoria);
  }

  useEffect(() => {
    leer().catch((err) => setError(mensajeApi(err, "No se pudieron leer las tablas.")));
  }, []);

  async function accion(tipo: "baja" | "eliminar", id: number) {
    const texto = tipo === "baja" ? "¿Dar de baja esta cuenta? No podrá ingresar." : "¿Eliminar esta cuenta? Solo si no tiene visitas.";
    if (!window.confirm(texto)) return;
    setError("");
    setAviso("");
    try {
      if (tipo === "baja") await baja({ data: id });
      else await quitar({ data: id });
      setAviso(tipo === "baja" ? "La cuenta quedó dada de baja." : "La cuenta y su contrato fueron eliminados.");
      await leer();
      await onChanged();
    } catch (err) {
      setError(mensajeApi(err, "No se pudo modificar el usuario."));
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl">Tablas de la base</h2>
        <p className="mt-1 text-sm text-muted">Cada recuadro es una tabla. Desliza a la derecha para ver todas las columnas.</p>
      </div>
      <article className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface">
        <h3 className="border-b border-line px-4 py-3 font-mono text-sm font-semibold">usuario</h3>
        {error && (
          <div role="alert" className="ugam-aviso ugam-aviso-error m-3 shadow-none">
            <span className="ugam-aviso-icono"><X size={18} /></span>
            <p>
              <span className="ugam-aviso-titulo">Alerta</span>
              <span className="ugam-aviso-texto">{error}</span>
            </p>
          </div>
        )}
        {aviso && (
          <div role="status" className="ugam-aviso ugam-aviso-ok m-3 shadow-none">
            <span className="ugam-aviso-icono"><Check size={18} /></span>
            <p>
              <span className="ugam-aviso-titulo">Éxito</span>
              <span className="ugam-aviso-texto">{aviso}</span>
            </p>
          </div>
        )}
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="bg-bg text-muted">
              {["Nombre", "Correo", "Rol", "Estado", ""].map((c) => (
                <th key={c || "accion"} className="whitespace-nowrap border border-line px-3 py-2 font-semibold">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td className="border border-line px-3 py-2">{u.nombre}</td>
                <td className="border border-line px-3 py-2">{u.email}</td>
                <td className="border border-line px-3 py-2">{u.rol}</td>
                <td className="border border-line px-3 py-2">{u.activo ? "Activo" : "De baja"}</td>
                <td className="border border-line px-3 py-2">
                  {!u.propia && (
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className="h-10 rounded-xl border border-line px-3 text-sm font-semibold" onClick={() => void accion("baja", u.id)} disabled={!u.activo}>
                        Dar de baja
                      </button>
                      <button type="button" className="inline-flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold text-danger" onClick={() => void accion("eliminar", u.id)}>
                        <Trash2 size={16} /> Eliminar
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
      <article className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface">
        <h3 className="border-b border-line px-4 py-3 font-mono text-sm font-semibold">auditoría de rol</h3>
        {auditoria.length === 0 ? (
          <p className="px-4 py-4 text-sm text-muted">Todavía no hay cambios de rol.</p>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-bg text-muted">
                {["Fecha", "Usuario", "Correo", "Qué pasó", "Rol anterior", "Rol nuevo"].map((c) => (
                  <th key={c} className="whitespace-nowrap border border-line px-3 py-2 font-semibold">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {auditoria.map((a, i) => (
                <tr key={`${a.fecha}-${i}`}>
                  <td className="whitespace-nowrap border border-line px-3 py-2">{a.fecha.replace("T", " ").slice(0, 16)}</td>
                  <td className="border border-line px-3 py-2">{a.usuario}</td>
                  <td className="border border-line px-3 py-2">{a.correo}</td>
                  <td className="border border-line px-3 py-2">{a.accion === "CAMBIO_ROL" ? "Cambió de rol" : "Rol asignado"}</td>
                  <td className="border border-line px-3 py-2">{nombreRol(a.anterior)}</td>
                  <td className="border border-line px-3 py-2">{nombreRol(a.nuevo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>
      {tablas.map((tabla) => (
        <Tabla key={tabla.nombre} titulo={tabla.nombre} vacio="Esta tabla no tiene filas." columnas={tabla.columnas} filas={tabla.filas} />
      ))}
    </section>
  );
}

function AvisoPantalla({ tipo, texto, onCerrar }: { tipo: "ok" | "error"; texto: string; onCerrar?: () => void }) {
  const exito = tipo === "ok";
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;
  useEffect(() => {
    const reloj = window.setTimeout(() => cerrar.current?.(), 4500);
    return () => window.clearTimeout(reloj);
  }, [tipo, texto]);
  return (
    <div role={exito ? "status" : "alert"} className={`ugam-aviso ugam-aviso-fijo ${exito ? "ugam-aviso-ok" : "ugam-aviso-error"}`}>
      <span className="ugam-aviso-icono">{exito ? <Check size={18} /> : <X size={18} />}</span>
      <p className="min-w-0 flex-1">
        <span className="ugam-aviso-titulo">{exito ? "Éxito" : "Alerta"}</span>
        <span className="ugam-aviso-texto">{exito ? "Los datos se guardaron correctamente." : texto}</span>
      </p>
      {onCerrar && (
        <button type="button" onClick={onCerrar} aria-label="Cerrar aviso" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

function nombreRol(codigo: string) {
  if (codigo === "SUPERVISOR") return "Jefe";
  if (codigo === "INGENIERO") return "Ingeniero";
  if (codigo === "ADMIN") return "Administrador";
  return codigo || "Sin rol";
}

function Tabla({ titulo, vacio, columnas, filas }: { titulo: string; vacio: string; columnas: string[]; filas: string[][] }) {
  return (
    <article className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface">
      <h3 className="border-b border-line px-4 py-3 font-mono text-sm font-semibold">{titulo}</h3>
      {filas.length === 0 ? (
        <p className="px-4 py-4 text-sm text-muted">{vacio}</p>
      ) : (
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="bg-bg text-muted">
              {columnas.map((c) => (
                <th key={c} className="whitespace-nowrap border border-line px-3 py-2 font-semibold">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((fila, i) => (
              <tr key={i}>
                {fila.map((celda, j) => (
                  <td key={j} className="whitespace-nowrap border border-line px-3 py-2">{celda}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </article>
  );
}

function Contratos({
  contratos,
  visitas,
  onPick,
}: {
  contratos: PanelData["contratos"];
  visitas: VisitaRow[];
  onPick: (v: VisitaRow) => void;
}) {
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      {contratos.map((c) => {
        const propias = visitas.filter((v) => v.idContrato === c.id);
        return (
          <article key={c.id} className="rounded-[var(--radius-card)] border border-line bg-surface p-4">
            <p className="text-sm text-muted">Contrato</p>
            <h2 className="text-2xl">{c.numero}</h2>
            <p className="text-ink">{c.ingeniero}</p>
            <p className="mt-2 text-sm text-muted">
              {propias.length} visitas · {propias.filter((v) => v.tipo === "Lavadero").length} lavaderos ·{" "}
              {propias.filter((v) => v.tipo === "Montallantas").length} montallantas ·{" "}
              {propias.filter((v) => v.tipo === "Restaurante").length} restaurantes
            </p>
            <ul className="mt-3 space-y-2">
              {propias.slice(0, 4).map((v) => (
                <li key={v.id}>
                  <button type="button" className="text-left text-sm font-semibold text-primary" onClick={() => onPick(v)}>
                    {v.fecha} · {v.objeto}
                  </button>
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </section>
  );
}

function Evidencias({
  visitas,
  esSupervisor,
  onPick,
}: {
  visitas: VisitaRow[];
  esSupervisor: boolean;
  onPick: (v: VisitaRow) => void;
}) {
  const tarjetas = visitas.flatMap((v) => {
    const lista = v.fotosLista?.length ? v.fotosLista : v.foto ? [{ id: 0, src: v.foto, descripcion: null }] : [];
    return lista.map((f) => ({
      key: `${v.id}-${f.id}`,
      src: f.src,
      texto: f.descripcion,
      visita: v,
    }));
  });
  const Carta = ({ item }: { item: (typeof tarjetas)[number] }) => (
    <button type="button" onClick={() => onPick(item.visita)} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface text-left">
      <img src={item.src} alt={item.texto || item.visita.objeto} className="h-40 w-full object-cover" />
      <div className="p-3">
        <p className="text-sm font-semibold text-primary">Informe {etiquetaMes(item.visita.anioMes)}</p>
        <p className="font-semibold">{item.visita.predio ?? item.visita.objeto}</p>
        <p className="text-sm text-muted">{item.visita.fecha} · {item.visita.tipo ?? "Otro"}</p>
        {item.texto && <p className="mt-1 text-sm">{item.texto}</p>}
      </div>
    </button>
  );
  if (tarjetas.length === 0) {
    return <p className="text-muted">Todavía no hay evidencias.</p>;
  }
  if (!esSupervisor) {
    const meses = [...new Set(tarjetas.map((t) => t.visita.anioMes))];
    return (
      <section className="space-y-6">
        {meses.map((mes) => (
          <div key={mes}>
            <h2 className="text-xl">Informe {etiquetaMes(mes)}</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tarjetas.filter((t) => t.visita.anioMes === mes).map((item) => (
                <Carta key={item.key} item={item} />
              ))}
            </div>
          </div>
        ))}
      </section>
    );
  }
  const ingenieros = [...new Set(tarjetas.map((t) => t.visita.ingeniero))];
  return (
    <section className="space-y-8">
      {ingenieros.map((ingeniero) => {
        const suyas = tarjetas.filter((t) => t.visita.ingeniero === ingeniero);
        const meses = [...new Set(suyas.map((t) => t.visita.anioMes))];
        return (
          <article key={ingeniero} className="space-y-4">
            <h2 className="text-2xl">{ingeniero}</h2>
            {meses.map((mes) => (
              <div key={mes}>
                <h3 className="text-lg">Informe {etiquetaMes(mes)}</h3>
                <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {suyas.filter((t) => t.visita.anioMes === mes).map((item) => (
                    <Carta key={item.key} item={item} />
                  ))}
                </div>
              </div>
            ))}
          </article>
        );
      })}
    </section>
  );
}

function Informe({
  visitas,
  porMes,
  anio,
  esSupervisor,
  onBorrar,
  onBorrarVisita,
  onEditada,
}: {
  visitas: VisitaRow[];
  porMes: PanelData["porMes"];
  anio: string;
  esSupervisor: boolean;
  onBorrar: (idContrato: number, anioMes: string) => Promise<void>;
  onBorrarVisita: (id: number) => Promise<void>;
  onEditada: () => Promise<void>;
}) {
  const guardarEdicion = useServerFn(editarVisita);
  const [modo, setModo] = useState<"mes" | "fecha">("mes");
  const [fecha, setFecha] = useState("");
  const [mesPdf, setMesPdf] = useState(new Date().toISOString().slice(0, 7));
  const [pdfError, setPdfError] = useState("");
  const [editando, setEditando] = useState<VisitaRow | null>(null);
  const [guardado, setGuardado] = useState(false);
  const [abierto, setAbierto] = useState<string | null>(null);
  const meses = porMes;
  const delDia = visitas.filter((v) => v.fecha === fecha);

  useEffect(() => {
    if (/^\d{4}$/.test(anio) && !mesPdf.startsWith(`${anio}-`)) setMesPdf(`${anio}-01`);
  }, [anio, mesPdf]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex rounded-full border border-line bg-surface p-1">
          <button
            type="button"
            className={`h-10 rounded-full px-4 text-sm font-semibold ${modo === "mes" ? "bg-primary text-primary-ink" : ""}`}
            onClick={() => setModo("mes")}
          >
            Por mes
          </button>
          <button
            type="button"
            className={`h-10 rounded-full px-4 text-sm font-semibold ${modo === "fecha" ? "bg-primary text-primary-ink" : ""}`}
            onClick={() => setModo("fecha")}
          >
            Por fecha
          </button>
        </div>
        {modo === "fecha" && (
          <label className="text-sm">
            <span className="mb-1 block text-muted">Día</span>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="h-11 rounded-xl border border-line bg-surface px-3"
            />
          </label>
        )}
        {esSupervisor && (
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-sm">
              <span className="mb-1 block text-muted">Mes del PDF</span>
              <input type="month" value={mesPdf} onChange={(e) => setMesPdf(e.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3" />
            </label>
            <button
              type="button"
              className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink"
              onClick={() => {
                const delMes = visitas.filter((v) => v.anioMes === mesPdf);
                setPdfError(delMes.length ? "" : "Ese mes no tiene visitas.");
                if (!delMes.length) return;
                descargarInformeMes(delMes, mesPdf).catch(() => setPdfError("No se pudo crear el PDF."));
              }}
            >
              Descargar informe general
            </button>
          </div>
        )}
      </div>
      {pdfError && <p className="text-sm text-danger">{pdfError}</p>}

      {modo === "mes" ? (
        <>
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg text-muted">
              <tr>
                {(esSupervisor
                  ? ["Mes", "Contrato", "Visitas", "Lavaderos", "Montallantas", "Restaurantes", "Otros", "Fotos", ""]
                  : ["Mes", "Visitas", "Lavaderos", "Montallantas", "Restaurantes", "Otros", "Fotos", ""]
                ).map((h) => (
                  <th key={h || "accion"} className="px-2 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {meses.map((r) => (
                <tr key={`${r.anioMes}-${r.idContrato}`} className="border-t border-line">
                  <td className="px-2 py-3">{etiquetaMes(r.anioMes)}</td>
                  {esSupervisor && <td className="px-2 py-3">{r.numeroContrato}</td>}
                  <td className="px-2 py-3 tabular-nums">{r.total}</td>
                  <td className="px-2 py-3 tabular-nums">{r.lavaderos}</td>
                  <td className="px-2 py-3 tabular-nums">{r.montallantas}</td>
                  <td className="px-2 py-3 tabular-nums">{r.restaurantes}</td>
                  <td className="px-2 py-3 tabular-nums">{r.otros}</td>
                  <td className="px-2 py-3 tabular-nums">{r.fotos}</td>
                  <td className="px-2 py-3">
                    <div className="flex flex-wrap gap-2">
                      {!esSupervisor && (
                        <>
                          <button
                            type="button"
                            className="inline-flex h-10 items-center gap-1 rounded-xl border border-primary px-3 text-sm font-semibold text-primary"
                            onClick={() => setAbierto(abierto === `${r.anioMes}-${r.idContrato}` ? null : `${r.anioMes}-${r.idContrato}`)}
                          >
                            <Pencil size={16} /> Editar
                          </button>
                          <button
                            type="button"
                            className="inline-flex h-10 items-center gap-1 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-ink"
                            onClick={() => {
                              const delMes = visitas.filter((v) => v.anioMes === r.anioMes && v.idContrato === r.idContrato);
                              descargarInformeMes(delMes, r.anioMes).catch(() => setPdfError("No se pudo crear el PDF."));
                            }}
                          >
                            <Download size={16} /> Descargar
                          </button>
                        </>
                      )}
                      {esSupervisor && (
                        <>
                          <button
                            type="button"
                            className="inline-flex h-10 items-center gap-1 rounded-xl border border-primary px-3 text-sm font-semibold text-primary"
                            onClick={() => setAbierto(abierto === `${r.anioMes}-${r.idContrato}` ? null : `${r.anioMes}-${r.idContrato}`)}
                          >
                            Seleccionar
                          </button>
                          <button
                            type="button"
                            className="inline-flex h-10 items-center gap-1 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-ink"
                            onClick={() => {
                              const delMes = visitas.filter((v) => v.anioMes === r.anioMes && v.idContrato === r.idContrato);
                              descargarInformeMes(delMes, r.anioMes).catch(() => setPdfError("No se pudo crear el PDF."));
                            }}
                          >
                            <Download size={16} /> Descargar
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {abierto && (
          <div className="space-y-3">
            <h3 className="text-xl">Visitas del informe</h3>
            {visitas
              .filter((v) => `${v.anioMes}-${v.idContrato}` === abierto)
              .map((v) => (
                <article key={v.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-4">
                  <div>
                    <p className="text-sm text-muted">{v.fecha} · {v.tipo ?? "Otro"} · {v.ingeniero}</p>
                    <p className="font-semibold">{v.predio ?? "Sin predio"}</p>
                    <p className="text-sm">{v.objeto}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {!esSupervisor && (
                      <button type="button" className="inline-flex h-10 items-center gap-1 rounded-xl border border-primary px-3 text-sm font-semibold text-primary" onClick={() => setEditando(v)}>
                        <Pencil size={16} /> Editar
                      </button>
                    )}
                    {esSupervisor && (
                      <button
                        type="button"
                        className="inline-flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold text-danger"
                        onClick={() => {
                          if (!window.confirm("¿Eliminar solo esta visita? El resto del informe se conserva.")) return;
                          void onBorrarVisita(v.id).then(() => setGuardado(true));
                        }}
                      >
                        <Trash2 size={16} /> Eliminar
                      </button>
                    )}
                    <button type="button" className="inline-flex h-10 items-center gap-1 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-ink" onClick={() => { descargarInformeMes([v], v.anioMes).catch(() => setPdfError("No se pudo crear el PDF.")); }}>
                      <Download size={16} /> Descargar
                    </button>
                  </div>
                </article>
              ))}
          </div>
        )}
        {editando && (
          <EditorVisita
            visita={editando}
            onCancel={() => setEditando(null)}
            onSave={async (payload) => {
              await guardarEdicion({ data: payload });
              setEditando(null);
              setGuardado(true);
              try {
                await onEditada();
              } catch {
                setGuardado(true);
              }
            }}
          />
        )}
      </>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted">
            {delDia.length} visita{delDia.length === 1 ? "" : "s"} el {fecha}
          </p>
          {delDia.map((v) => (
            <article key={v.id} className="rounded-[var(--radius-card)] border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm text-muted">{v.numeroContrato} · {v.ingeniero}</p>
                {!esSupervisor && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="inline-flex h-10 items-center gap-1 rounded-xl border border-primary px-3 text-sm font-semibold text-primary" onClick={() => setEditando(v)}>
                      <Pencil size={16} /> Editar
                    </button>
                    <button type="button" className="inline-flex h-10 items-center gap-1 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-ink" onClick={() => { descargarInformeMes([v], v.anioMes).catch(() => setPdfError("No se pudo crear el PDF.")); }}>
                      <Download size={16} /> Descargar
                    </button>
                  </div>
                )}
                {esSupervisor && (
                  <button
                    type="button"
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold text-danger"
                    onClick={() => {
                      if (!window.confirm("¿Eliminar solo esta visita? El resto del informe se conserva.")) return;
                      void onBorrarVisita(v.id).then(() => setGuardado(true));
                    }}
                  >
                    <Trash2 size={16} /> Eliminar
                  </button>
                )}
              </div>
              <h3 className="text-xl">{v.objeto}</h3>
              <p>{v.predio} · {v.tipo} · {v.municipio}</p>
              <p className="mt-2 text-pretty">{v.descripcion}</p>
              {v.recomendaciones && <p className="mt-1 text-sm text-muted">Recomendación: {v.recomendaciones}</p>}
            </article>
          ))}
        </div>
      )}
      {guardado && <AvisoPantalla tipo="ok" texto="" onCerrar={() => setGuardado(false)} />}
    </section>
  );
}

type NuevaFoto = { clave: string; nombre: string; data: string; descripcion: string };

function leerImagen(file: File) {
  return new Promise<string>((resolve, reject) => {
    const imagen = new Image();
    const url = URL.createObjectURL(file);
    imagen.onload = () => {
      const max = 1280;
      const escala = Math.min(1, max / Math.max(imagen.width, imagen.height));
      const lienzo = document.createElement("canvas");
      lienzo.width = Math.max(1, Math.round(imagen.width * escala));
      lienzo.height = Math.max(1, Math.round(imagen.height * escala));
      const ctx = lienzo.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("No se pudo leer la imagen."));
        return;
      }
      ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      URL.revokeObjectURL(url);
      resolve(lienzo.toDataURL("image/jpeg", 0.72));
    };
    imagen.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen."));
    };
    imagen.src = url;
  });
}

function GaleriaFotos({
  fotos,
  onChange,
}: {
  fotos: NuevaFoto[];
  onChange: (fotos: NuevaFoto[]) => void;
}) {
  const entrada = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-3">
      {fotos.map((foto) => (
        <article key={foto.clave} className="grid grid-cols-[5.5rem_1fr] gap-3 rounded-xl border border-line bg-bg p-3">
          <img src={foto.data} alt="" className="h-20 w-full rounded-lg object-cover" />
          <div className="space-y-2">
            <input
              value={foto.descripcion}
              placeholder="Descripción de esta foto"
              onChange={(e) => onChange(fotos.map((f) => (f.clave === foto.clave ? { ...f, descripcion: e.target.value } : f)))}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
            />
            <button
              type="button"
              className="inline-flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold text-danger"
              onClick={() => onChange(fotos.filter((f) => f.clave !== foto.clave))}
            >
              <Trash2 size={16} /> Quitar
            </button>
          </div>
        </article>
      ))}
      <button
        type="button"
        onClick={() => entrada.current?.click()}
        className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink"
      >
        <Camera size={16} /> Agregar foto
      </button>
      <input
        ref={entrada}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file || !file.type.startsWith("image/") || fotos.length >= 8) return;
          void leerImagen(file).then((data) => {
            onChange([...fotos, { clave: `${Date.now()}`, nombre: file.name.replace(/\.\w+$/, ".jpg"), data, descripcion: "" }]);
          });
        }}
      />
    </div>
  );
}

function EditorVisita({
  visita,
  onCancel,
  onSave,
}: {
  visita: VisitaRow;
  onCancel: () => void;
  onSave: (payload: {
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
  }) => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [guardadas, setGuardadas] = useState(visita.fotosLista ?? []);
  const [quitar, setQuitar] = useState<number[]>([]);
  const [nuevas, setNuevas] = useState<NuevaFoto[]>([]);
  const [busy, setBusy] = useState(false);
  const visibles = guardadas.filter((f) => !quitar.includes(f.id));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await onSave({
        id: visita.id,
        fecha: String(form.get("fecha") ?? ""),
        objeto: String(form.get("objeto") ?? ""),
        beneficiario: String(form.get("beneficiario") ?? ""),
        lugar: String(form.get("lugar") ?? ""),
        descripcion: String(form.get("descripcion") ?? ""),
        recomendaciones: String(form.get("recomendaciones") ?? ""),
        latitud: String(form.get("latitud") ?? ""),
        longitud: String(form.get("longitud") ?? ""),
        fotosNuevas: nuevas.map((f) => ({ nombre: f.nombre, data: f.data, descripcion: f.descripcion })),
        eliminarIds: quitar,
        textos: visibles.map((f) => ({ id: f.id, descripcion: f.descripcion ?? "" })),
      });
    } catch (err) {
      setError(mensajeApi(err, "No se pudo guardar los cambios de la visita."));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-[var(--radius-card)] border border-primary bg-surface p-4">
      <h3 className="text-xl">Editar visita</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo label="Fecha" name="fecha" type="date" required defaultValue={visita.fecha} />
        <Campo label="Beneficiario" name="beneficiario" defaultValue={visita.beneficiario ?? ""} />
      </div>
      <Campo label="Objeto de la actividad" name="objeto" required defaultValue={visita.objeto} />
      <Campo label="Lugar" name="lugar" defaultValue={visita.lugar ?? ""} />
      <Campo label="Actividades desarrolladas" name="descripcion" as="textarea" defaultValue={visita.descripcion ?? ""} />
      <Campo label="Recomendaciones" name="recomendaciones" as="textarea" defaultValue={visita.recomendaciones ?? ""} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo label="Latitud" name="latitud" defaultValue={visita.latitud ?? ""} />
        <Campo label="Longitud" name="longitud" defaultValue={visita.longitud ?? ""} />
      </div>
      <div className="space-y-3">
        <p className="text-sm font-semibold">Fotos de esta visita</p>
        {visibles.length === 0 && <p className="text-sm text-muted">Esta visita no tiene fotos guardadas.</p>}
        {visibles.map((foto) => (
          <article key={foto.id} className="grid grid-cols-[5.5rem_1fr] gap-3 rounded-xl border border-line bg-bg p-3">
            <img src={foto.src} alt="" className="h-20 w-full rounded-lg object-cover" />
            <div className="space-y-2">
              <input
                value={foto.descripcion ?? ""}
                placeholder="Descripción de esta foto"
                onChange={(e) => setGuardadas((prev) => prev.map((f) => (f.id === foto.id ? { ...f, descripcion: e.target.value } : f)))}
                className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
              />
              <button type="button" className="inline-flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold text-danger" onClick={() => setQuitar((prev) => [...prev, foto.id])}>
                <Trash2 size={16} /> Quitar
              </button>
            </div>
          </article>
        ))}
        <GaleriaFotos fotos={nuevas} onChange={setNuevas} />
      </div>
      {error && <AvisoPantalla tipo="error" texto={error} onCerrar={() => setError("")} />}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink disabled:opacity-60">
          {busy ? "Guardando…" : "Guardar cambios"}
        </button>
        <button type="button" onClick={onCancel} className="h-11 rounded-xl border border-line px-4 text-sm font-semibold">
          Cancelar
        </button>
      </div>
    </form>
  );
}

function Formulario({
  data,
  contratoFijo,
  onSaved,
}: {
  data: PanelData;
  contratoFijo: number | null;
  onSaved: () => Promise<void>;
}) {
  const guardar = useServerFn(crearVisita);
  const [predioModo, setPredioModo] = useState<"existente" | "nuevo">(data.predios.length ? "existente" : "nuevo");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [fotos, setFotos] = useState<NuevaFoto[]>([]);
  const [tipoElegido, setTipoElegido] = useState("");
  const [predioSel, setPredioSel] = useState("");
  const [zona, setZona] = useState("");
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const prediosTipo = data.predios.filter((p) => p.tipo === tipoElegido);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setAviso(null);
    const form = new FormData(e.currentTarget);
    const fecha = String(form.get("fecha") ?? "");
    const objeto = String(form.get("objeto") ?? "");
    const predioNuevo = String(form.get("predioNuevo") ?? "");
    const municipioNuevo = String(form.get("municipioNuevo") ?? "");
    const latitud = String(form.get("latitud") ?? "").replace(",", ".");
    const longitud = String(form.get("longitud") ?? "").replace(",", ".");
    const predio = String(form.get("predio") ?? "");
    const fallos: Record<string, string> = {};
    const restoActivo = predioModo === "nuevo" || tipoElegido !== "";
    if (zona !== "Rural" && zona !== "Urbana") fallos.zona = "Elige si la zona es rural o urbana.";
    if (predioModo === "nuevo" || data.predios.length === 0) {
      if (predioNuevo.trim().length < 3) fallos.predioNuevo = "Escribe el nombre del predio.";
      if (!String(form.get("tipoNuevo") ?? "").trim()) fallos.tipo = "Elige el tipo de predio.";
      if (municipioNuevo.trim().length < 3) fallos.municipioNuevo = "Indica el municipio.";
    } else if (!tipoElegido) {
      fallos.tipo = "Elige el tipo de predio.";
    } else if (!predio) {
      fallos.predio = "Elige un predio de ese tipo.";
    }
    if (restoActivo && !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) fallos.fecha = "Indica la fecha de la visita.";
    if (restoActivo && objeto.trim().length < 5) fallos.objeto = "Describe el objeto con al menos 5 caracteres.";
    const latLlena = latitud.trim() !== "";
    const lngLlena = longitud.trim() !== "";
    if (latLlena || lngLlena) {
      const la = Number(latitud);
      const ln = Number(longitud);
      if (!latLlena || !lngLlena || !Number.isFinite(la) || !Number.isFinite(ln)) {
        fallos.latitud = "Escribe latitud y longitud juntas, con punto decimal.";
      } else if (la < -90 || la > 90) {
        fallos.latitud = "La latitud va entre -90 y 90.";
      } else if (ln < -180 || ln > 180) {
        fallos.longitud = "La longitud va entre -180 y 180.";
      }
    }
    if (fotos.some((f) => !f.data.startsWith("data:image/"))) fallos.foto = "Cada evidencia debe ser una imagen.";
    setErrores(fallos);
    if (Object.keys(fallos).length) {
      setAviso({ tipo: "error", texto: `Falta información. ${Object.values(fallos).join(" ")}` });
      return;
    }
    setBusy(true);
    const formulario = e.currentTarget;
    try {
      await guardar({
        data: {
          idContrato: Number(form.get("contrato")),
          idPredio: predioModo === "existente" ? Number(predio) : null,
          predioNuevo: String(form.get("predioNuevo") ?? ""),
          tipoNuevo: String(form.get("tipoNuevo") ?? "Otro"),
          municipioNuevo: String(form.get("municipioNuevo") ?? ""),
          zona,
          fecha: String(form.get("fecha") ?? ""),
          objeto: String(form.get("objeto") ?? ""),
          beneficiario: String(form.get("beneficiario") ?? ""),
          lugar: String(form.get("lugar") ?? ""),
          descripcion: String(form.get("descripcion") ?? ""),
          recomendaciones: String(form.get("recomendaciones") ?? ""),
          latitud: String(form.get("latitud") ?? "").replace(",", "."),
          longitud: String(form.get("longitud") ?? "").replace(",", "."),
          fotos: fotos.map((f) => ({ nombre: f.nombre, data: f.data, descripcion: f.descripcion })),
        },
      });
      formulario.reset();
      setTipoElegido("");
      setPredioSel("");
      setZona("");
      setFotos([]);
      setErrores({});
      setAviso({ tipo: "ok", texto: "Los datos se guardaron correctamente." });
      try {
        await onSaved();
      } catch {
        setAviso({ tipo: "ok", texto: "Los datos se guardaron correctamente." });
      }
    } catch (err) {
      setAviso({ tipo: "error", texto: mensajeApi(err, "No se pudo guardar la visita.") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-4 rounded-[var(--radius-card)] border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        <img src="/ugam-logo.jpg" alt="" className="h-12 w-12 rounded-full border border-line object-cover" />
        <div>
          <h2 className="text-2xl">Registrar récord</h2>
        </div>
      </div>
      {contratoFijo ? (
        <input type="hidden" name="contrato" value={contratoFijo} />
      ) : (
        <Campo label="Contrato" name="contrato" as="select">
          {data.contratos.map((c) => (
            <option key={c.id} value={c.id}>
              {c.numero} · {c.ingeniero}
            </option>
          ))}
        </Campo>
      )}
      <div className="flex gap-2">
        <button type="button" className={`h-10 rounded-full px-4 text-sm font-semibold ${predioModo === "existente" ? "bg-primary text-primary-ink" : "border border-line"}`} onClick={() => { setPredioModo("existente"); setTipoElegido(""); setPredioSel(""); }}>Predio existente</button>
        <button type="button" className={`h-10 rounded-full px-4 text-sm font-semibold ${predioModo === "nuevo" ? "bg-primary text-primary-ink" : "border border-line"}`} onClick={() => { setPredioModo("nuevo"); setTipoElegido(""); setPredioSel(""); }}>Predio nuevo</button>
      </div>
      {predioModo === "existente" ? (
        <div className="space-y-3">
          <label className="block text-sm font-semibold">
            Tipo de predio
            <select
              value={tipoElegido}
              onChange={(e) => {
                setTipoElegido(e.target.value);
                setPredioSel("");
              }}
              className={`mt-1 h-11 w-full rounded-xl border bg-bg px-3 ${errores.tipo ? "border-danger" : "border-line"}`}
            >
              <option value="">Selecciona el tipo</option>
              {data.tipos.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {errores.tipo && <span className="mt-1 block font-normal text-danger">{errores.tipo}</span>}
          </label>
          {tipoElegido && (
            prediosTipo.length > 0 ? (
              <label className="block text-sm font-semibold">
                Predio
                <select
                  name="predio"
                  value={predioSel}
                  onChange={(e) => {
                    const id = e.target.value;
                    setPredioSel(id);
                    const elegido = prediosTipo.find((p) => String(p.id) === id);
                    if (elegido?.zona === "Rural" || elegido?.zona === "Urbana") setZona(elegido.zona);
                  }}
                  className={`mt-1 h-11 w-full rounded-xl border bg-bg px-3 ${errores.predio ? "border-danger" : "border-line"}`}
                >
                  <option value="">Selecciona el predio</option>
                  {prediosTipo.map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre}{p.municipio ? ` · ${p.municipio}` : ""}{p.zona ? ` · ${p.zona}` : ""}</option>
                  ))}
                </select>
                {errores.predio && <span className="mt-1 block font-normal text-danger">{errores.predio}</span>}
              </label>
            ) : (
              <p className="text-sm text-muted">No hay predios de tipo {tipoElegido}. Regístralo como predio nuevo.</p>
            )
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo label="Nombre del predio" name="predioNuevo" error={errores.predioNuevo} />
          <Campo label="Tipo" name="tipoNuevo" as="select">
            {data.tipos.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Campo>
          <Campo label="Municipio" name="municipioNuevo" error={errores.municipioNuevo} />
        </div>
      )}
      <label className="block text-sm font-semibold">
        Zona
        <select
          value={zona}
          onChange={(e) => setZona(e.target.value)}
          className={`mt-1 h-11 w-full rounded-xl border bg-bg px-3 ${errores.zona ? "border-danger" : "border-line"}`}
        >
          <option value="">Selecciona la zona</option>
          <option value="Rural">Rural</option>
          <option value="Urbana">Urbana</option>
        </select>
        {errores.zona && <span className="mt-1 block font-normal text-danger">{errores.zona}</span>}
      </label>
      <fieldset disabled={predioModo === "existente" && !tipoElegido} className="space-y-4 disabled:opacity-50">
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo label="Fecha" name="fecha" type="date" required error={errores.fecha} />
        <Campo label="Beneficiario" name="beneficiario" />
      </div>
      <Campo label="Objeto de la actividad" name="objeto" required error={errores.objeto} />
      <Campo label="Lugar" name="lugar" />
      <Campo label="Actividades desarrolladas" name="descripcion" as="textarea" />
      <Campo label="Recomendaciones" name="recomendaciones" as="textarea" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo label="Latitud" name="latitud" placeholder="6.4603" inputMode="decimal" error={errores.latitud} />
        <Campo label="Longitud" name="longitud" placeholder="-71.7364" inputMode="decimal" error={errores.longitud} />
      </div>
      <div>
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Camera size={16} /> Evidencias fotográficas</p>
        <GaleriaFotos fotos={fotos} onChange={setFotos} />
      </div>
      </fieldset>
      {aviso && <AvisoPantalla tipo={aviso.tipo} texto={aviso.texto} onCerrar={() => setAviso(null)} />}
      {errores.foto && <p className="text-sm text-danger">{errores.foto}</p>}
      {error && <p className="text-sm text-danger">{error}</p>}
      <button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-primary font-semibold text-primary-ink disabled:opacity-60">
        {busy ? "Guardando…" : "Guardar visita"}
      </button>
    </form>
  );
}

function Campo({
  label,
  name,
  as,
  error,
  children,
  ...rest
}: {
  label: string;
  name: string;
  as?: "select" | "textarea";
  error?: string;
  children?: ReactNode;
} & InputHTMLAttributes<HTMLInputElement>) {
  const cls = `mt-1 w-full rounded-xl border bg-bg px-3 py-2 ${error ? "border-danger" : "border-line"}`;
  return (
    <label className="block text-sm font-semibold">
      {label}
      {as === "select" ? (
        <select name={name} aria-invalid={Boolean(error)} className={`${cls} h-11`}>{children}</select>
      ) : as === "textarea" ? (
        <textarea name={name} rows={3} aria-invalid={Boolean(error)} defaultValue={rest.defaultValue} className={cls} />
      ) : (
        <input name={name} aria-invalid={Boolean(error)} className={`${cls} h-11`} {...rest} />
      )}
      {error && <span className="mt-1 block font-normal text-danger">{error}</span>}
    </label>
  );
}

function Detalle({ visita, onClose }: { visita: VisitaRow; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-ink/40 p-3 sm:items-center" onClick={onClose}>
      <article className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-[var(--radius-card)] bg-surface p-5" onClick={(e) => e.stopPropagation()}>
        <p className="text-sm text-muted">{visita.fecha} · {visita.numeroContrato}</p>
        <h2 className="text-2xl">{visita.objeto}</h2>
        <p className="mt-1">{visita.predio} · {visita.tipo}{visita.zona ? ` · ${visita.zona}` : ""}</p>
        <p className="mt-3 text-pretty">{visita.descripcion}</p>
        {visita.recomendaciones && <p className="mt-2 text-sm text-muted">{visita.recomendaciones}</p>}
        {visita.fotosLista?.length ? visita.fotosLista.map((foto) => (
          <figure key={foto.id} className="mt-4">
            <img src={foto.src} alt={foto.descripcion || "Evidencia de la visita"} className="w-full rounded-xl" />
            {foto.descripcion && <figcaption className="mt-1 text-sm text-muted">{foto.descripcion}</figcaption>}
          </figure>
        )) : visita.foto && <img src={visita.foto} alt="Evidencia de la visita" className="mt-4 w-full rounded-xl" />}
        <button type="button" onClick={onClose} className="mt-4 h-11 rounded-xl border border-line px-4 font-semibold">Cerrar</button>
      </article>
    </div>
  );
}
