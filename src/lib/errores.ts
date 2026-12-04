/** Mensajes que el servidor ya escribe en español. No se vuelven a traducir. */
const MENSAJES_SERVIDOR = [
  "Escribe el código asignado al ingeniero.",
  "Ese código ya está asignado a otro ingeniero.",
  "Esta cuenta está dada de baja.",
  "Faltan contrato, fecha u objeto de la visita.",
  "La fecha no es válida.",
  "Indica si la zona es rural o urbana.",
  "Puedes agregar hasta 8 fotos por visita.",
  "Cada evidencia debe ser una imagen.",
  "Una foto sigue siendo muy pesada.",
  "Indica el predio o crea uno nuevo.",
  "Tipo de establecimiento no válido.",
  "Describe el objeto con al menos 5 caracteres.",
  "Solo puedes editar las visitas de tu contrato.",
  "No se encontró el usuario.",
  "Visita no válida.",
  "Solo el jefe puede eliminar visitas.",
  "Informe no válido.",
  "Solo el jefe puede eliminar informes.",
  "Elige la visita.",
  "La edad debe estar entre 0 y 120.",
  "No puedes registrar el enfoque de esa visita.",
  "El correo no es válido.",
  "Solo el jefe puede ver las tablas.",
  "Solo el jefe puede modificar usuarios.",
  "No puedes modificar tu propia cuenta.",
  "Usuario no válido.",
  "Este usuario tiene visitas. Solo se puede dar de baja.",
  "Este usuario no existe.",
  "Este usuario no existe. Revisa el correo o crea una cuenta.",
  "Los datos son incorrectos. Revisa el correo y la contraseña.",
  "Ese correo ya tiene una cuenta.",
  "Ese dato ya está registrado.",
  "No se puede completar porque el registro está ligado a otra información.",
  "Tu sesión venció. Vuelve a entrar.",
  "No hay conexión con el servidor. Intenta de nuevo.",
  "No se pudo completar la acción. Intenta de nuevo.",
  "No se pudo guardar la visita.",
  "No se pudo guardar.",
  "No se pudieron leer las tablas.",
  "No se pudo modificar el usuario.",
  "No se pudo cargar.",
  "Falta información.",
];

const TRADUCCIONES: [RegExp, string][] = [
  [/invalid email or password|invalid password|incorrect password|invalid_email_or_password/i, "Los datos son incorrectos. Revisa el correo y la contraseña."],
  [/password is too short|password_too_short/i, "La contraseña debe tener al menos 8 caracteres."],
  [/user not found|user_not_found/i, "Este usuario no existe."],
  [/already exists|already registered|user_already_exists|duplicate key|unique constraint|23505/i, "Ese dato ya está registrado."],
  [/foreign key|23503/i, "No se puede completar porque el registro está ligado a otra información."],
  [/unauthorized|not authenticated|401|forbidden|403/i, "Tu sesión venció. Vuelve a entrar."],
  [/failed to fetch|network|econn|timeout|load failed/i, "No hay conexión con el servidor. Intenta de nuevo."],
  [/email not verified/i, "El correo todavía no está confirmado."],
  [/too many requests|429/i, "Hay demasiados intentos. Espera un momento e intenta de nuevo."],
];

function pareceIngles(texto: string) {
  return /\b(invalid|failed|failure|error|exception|required|internal|unauthorized|password|not found|already)\b/i.test(texto)
    && !/[áéíóúñ]/i.test(texto);
}

/** Turns an API or database failure into a short Spanish message safe to show. */
export function mensajeApi(error: unknown, respaldo = "No se pudo completar la acción. Intenta de nuevo.") {
  const texto = (error instanceof Error ? error.message : typeof error === "string" ? error : "").replace(/^Error:\s*/i, "").trim();
  if (!texto) return respaldo;
  if (MENSAJES_SERVIDOR.includes(texto)) return texto;
  for (const [regla, espanol] of TRADUCCIONES) {
    if (regla.test(texto)) return espanol;
  }
  if (/syntax error|relation |column |violates|postgres|pglite|sqlstate|\bat\s+\//i.test(texto)) return respaldo;
  if (/cannot read properties|is not a function|is not defined|undefined/i.test(texto)) return respaldo;
  if (pareceIngles(texto)) return respaldo;
  if (texto.length < 180 && !/[{}<>]/.test(texto)) return texto;
  return respaldo;
}

/** Revisa que los mensajes propios no cambien y que el inglés del servidor sí se traduzca. */
export function validarTraducciones() {
  const fallos: string[] = [];
  for (const mensaje of MENSAJES_SERVIDOR) {
    const salida = mensajeApi(mensaje);
    if (salida !== mensaje) fallos.push(`Se cambió un mensaje propio: "${mensaje}" → "${salida}"`);
  }
  const casos: [string, string][] = [
    ["Invalid email or password", "Los datos son incorrectos. Revisa el correo y la contraseña."],
    ["USER_NOT_FOUND", "Este usuario no existe."],
    ["User already exists", "Ese dato ya está registrado."],
    ["duplicate key value violates unique constraint", "Ese dato ya está registrado."],
    ["insert or update violates foreign key constraint", "No se puede completar porque el registro está ligado a otra información."],
    ["Unauthorized", "Tu sesión venció. Vuelve a entrar."],
    ["Failed to fetch", "No hay conexión con el servidor. Intenta de nuevo."],
    ["password is too short", "La contraseña debe tener al menos 8 caracteres."],
    ["relation \"visita\" does not exist", "No se pudo completar la acción. Intenta de nuevo."],
    ["Internal Server Error", "No se pudo completar la acción. Intenta de nuevo."],
  ];
  for (const [entrada, esperado] of casos) {
    const salida = mensajeApi(entrada);
    if (salida !== esperado) fallos.push(`"${entrada}" → "${salida}", se esperaba "${esperado}"`);
  }
  return fallos;
}
