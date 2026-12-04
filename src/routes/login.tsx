import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";
import { consultarCodigo, consultarCorreo } from "@/lib/ugam.functions";
import { mensajeApi } from "@/lib/errores";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [{ title: "UGAM Tame · Unidad de Gestión Ambiental Municipal" }],
  }),
  component: Login,
});

function Login() {
  const [modo, setModo] = useState<"entrar" | "crear">("entrar");
  const [rol, setRol] = useState("ingeniero");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const revisarCodigo = useServerFn(consultarCodigo);
  const revisarCorreo = useServerFn(consultarCorreo);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim();
    const fallos: Record<string, string> = {};
    const codigo = String(form.get("codigo") ?? "").trim();
    const rolElegido = String(form.get("rol") ?? rol);
    if (modo === "crear" && name.length < 3) fallos.name = "Escribe el nombre completo.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fallos.email = "El correo no es válido.";
    if (password.length < 8) fallos.password = "La contraseña debe tener al menos 8 caracteres.";
    if (modo === "crear" && rolElegido !== "jefe" && !/^[A-Za-z0-9][A-Za-z0-9-]{2,29}$/.test(codigo)) {
      fallos.codigo = "Escribe el código asignado. Usa letras, números o guion.";
    }
    setErrores(fallos);
    if (Object.keys(fallos).length) return;
    setBusy(true);
    try {
      if (modo === "crear") {
        const ya = await revisarCorreo({ data: email.toLowerCase() });
        if (ya.existe) {
          setErrores({ email: "Ese correo ya tiene una cuenta. Entra con Ya tengo cuenta." });
          return;
        }
      }
      if (modo === "crear" && rolElegido !== "jefe") {
        const revision = await revisarCodigo({ data: codigo.toUpperCase() });
        if (!revision.disponible) {
          setErrores({ codigo: "Ese código ya está registrado. Usa el código asignado solo a este ingeniero." });
          return;
        }
      }
      if (modo === "entrar") {
        const ya = await revisarCorreo({ data: email.toLowerCase() });
        if (!ya.existe) {
          setError("Este usuario no existe. Revisa el correo o crea una cuenta.");
          return;
        }
      }
      const result =
        modo === "crear"
          ? await authClient.signUp.email({ email, password, name, callbackURL: "/" })
          : await authClient.signIn.email({ email, password, callbackURL: "/" });
      if (result.error) {
        const mensaje = result.error.message ?? "";
        if (modo === "entrar") {
          setError(/not found|no existe|user not/i.test(mensaje)
            ? "Este usuario no existe. Revisa el correo o crea una cuenta."
            : "Los datos son incorrectos. Revisa el correo y la contraseña.");
          return;
        }
        setError(/exist/i.test(mensaje) ? "Ese correo ya tiene una cuenta." : mensaje || "No se pudo crear la cuenta.");
        return;
      }
      if (modo === "crear") {
        sessionStorage.setItem("ugam-rol", rolElegido === "jefe" ? "supervisor" : "ingeniero");
        if (rolElegido !== "jefe") sessionStorage.setItem("ugam-codigo", codigo.toUpperCase());
      }
      window.location.assign("/");
    } catch (err) {
      setError(mensajeApi(err, "Los datos son incorrectos. Revisa el correo y la contraseña."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative min-h-screen">
      <div className="login-fondo absolute inset-0 scale-110 blur-md" aria-hidden />
      <div className="absolute inset-0 bg-ink/55" aria-hidden />
      <div className="relative grid min-h-screen lg:grid-cols-2">
        <div className="hidden items-center justify-center p-10 lg:flex">
          <img
            src="/ugam-logo.jpg"
            alt="Escudo de la Unidad de Gestión Ambiental Municipal de Tame"
            className="max-h-[80vh] w-full max-w-xl rounded-[var(--radius-card)] border border-line object-contain"
          />
        </div>
        <div className="flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-md rounded-[var(--radius-card)] border border-line bg-surface p-6">
            <img
              src="/ugam-logo.jpg"
              alt=""
              className="mx-auto mb-4 h-28 w-28 rounded-full border border-line object-cover lg:hidden"
            />
            <p className="text-sm font-semibold tracking-wide text-primary">UGAM · Tame</p>
            <h1 className="mt-1 text-3xl leading-tight">Unidad de Gestión Ambiental Municipal</h1>
            {modo === "entrar" && (
              <p className="mt-2 text-sm text-muted">
                Ingresa para registrar visitas, evidencias e informes de tu contrato.
              </p>
            )}
            {authEnabled ? (
              <form onSubmit={onSubmit} className="mt-5 space-y-3">
                {modo === "crear" && (
                  <label className="block text-sm font-semibold">
                    Nombre
                    <input name="name" required aria-invalid={Boolean(errores.name)} className={`mt-1 h-11 w-full rounded-xl border bg-bg px-3 ${errores.name ? "border-danger" : "border-line"}`} />
                    {errores.name && <span className="mt-1 block font-normal text-danger">{errores.name}</span>}
                  </label>
                )}
                <label className="block text-sm font-semibold">
                  Correo
                  <input name="email" type="email" required autoComplete="email" aria-invalid={Boolean(errores.email)} className={`mt-1 h-11 w-full rounded-xl border bg-bg px-3 ${errores.email ? "border-danger" : "border-line"}`} />
                  {errores.email && <span className="mt-1 block font-normal text-danger">{errores.email}</span>}
                </label>
                <label className="block text-sm font-semibold">
                  Contraseña
                  <input name="password" type="password" required minLength={8} autoComplete={modo === "crear" ? "new-password" : "current-password"} aria-invalid={Boolean(errores.password)} className={`mt-1 h-11 w-full rounded-xl border bg-bg px-3 ${errores.password ? "border-danger" : "border-line"}`} />
                  {errores.password && <span className="mt-1 block font-normal text-danger">{errores.password}</span>}
                </label>
                {modo === "crear" && (
                  <label className="block text-sm font-semibold">
                    Asignar rol
                    <select
                      name="rol"
                      value={rol}
                      onChange={(e) => setRol(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3"
                    >
                      <option value="ingeniero">Ingeniero</option>
                      <option value="jefe">Jefe</option>
                    </select>
                  </label>
                )}
                {modo === "crear" && rol === "ingeniero" && (
                  <label className="block text-sm font-semibold">
                    Código del ingeniero
                    <input
                      name="codigo"
                      required
                      placeholder="Ej. UGAM-014"
                      aria-invalid={Boolean(errores.codigo)}
                      className={`mt-1 h-11 w-full rounded-xl border bg-bg px-3 ${errores.codigo ? "border-danger" : "border-line"}`}
                    />
                    {errores.codigo && <span className="mt-1 block font-normal text-danger">{errores.codigo}</span>}
                  </label>
                )}
                {error && (
                  <div role="alert" className="ugam-aviso ugam-aviso-error shadow-none">
                    <span className="ugam-aviso-icono"><X size={18} /></span>
                    <p>
                      <span className="ugam-aviso-titulo">Alerta</span>
                      <span className="ugam-aviso-texto">{error}</span>
                    </p>
                  </div>
                )}
                <button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-primary font-semibold text-primary-ink disabled:opacity-60">
                  {busy ? "Espera…" : modo === "crear" ? "Crear cuenta" : "Entrar"}
                </button>
                <button
                  type="button"
                  className="h-11 w-full text-sm font-semibold text-primary"
                  onClick={() => {
                    setModo(modo === "entrar" ? "crear" : "entrar");
                    setError("");
                    setErrores({});
                  }}
                >
                  {modo === "entrar" ? "No tengo cuenta" : "Ya tengo cuenta"}
                </button>
                <div className="space-y-2 border-t border-line pt-3">
                  {GROK_PROVIDERS.map((p) => (
                    <button
                      key={p.providerId}
                      type="button"
                      onClick={() => signIn(p.providerId, { callbackURL: "/" })}
                      className="h-11 w-full rounded-xl border border-line bg-bg text-sm font-semibold"
                    >
                      Continuar con {p.label}
                    </button>
                  ))}
                </div>
              </form>
            ) : (
              <p className="mt-4 text-sm text-muted">El ingreso está desactivado.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
