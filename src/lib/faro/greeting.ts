/* El saludo del Asesor al abrir Preguntar (1.3.535, pedido de Oscar):
 * saluda como saluda una persona — al llegar, según la hora, y no a
 * cada pregunta. La regla de «suficiente tiempo» es el tramo del día:
 * un saludo por tramo (mañana, tarde, noche), y otro cuando el tramo
 * cambia o amanece otro día. La marca vive en el aparato. El nombre,
 * si la persona eligió uno, entra por la misma puerta cerrada de
 * personname.ts: este módulo lo recibe ya leído, no lo busca. */

export type DayPart = "morning" | "afternoon" | "night";

/** Los tramos: días de 05:00 a 12:00, tardes de 12:00 a 19:00,
 * noches de 19:00 a 05:00. */
export function dayPartOf(d: Date): DayPart {
  const h = d.getHours();
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 19) return "afternoon";
  return "night";
}

/** La línea del saludo. En inglés la noche saluda «Good evening»:
 * «good night» es despedida, no saludo. Sin nombre, el saludo solo.
 * Con nombre, el saludo lleva su admiración (ola 902, fallo de
 * Oscar del 2026-12-17: el énfasis de los signos, como lo hace
 * la casa — «¡Buenos días, Oscar!»): el nombre se dice con energía,
 * no en voz baja. */
export function greetingLine(lang: "es" | "en", name: string | null, part: DayPart): string {
  const base = lang === "en"
    ? part === "morning" ? "Good morning" : part === "afternoon" ? "Good afternoon" : "Good evening"
    : part === "morning" ? "Buenos días" : part === "afternoon" ? "Buenas tardes" : "Buenas noches";
  if (!name) return `${base}.`;
  return lang === "es" ? `¡${base}, ${name}!` : `${base}, ${name}!`;
}

/** La marca de lo ya saludado: fecha local + idioma + tramo. El idioma
 * va dentro: cambiar de idioma vuelve a saludar, en la lengua nueva. */
export function greetKey(d: Date, lang: "es" | "en"): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}|${lang}|${dayPartOf(d)}`;
}

const KEY = "faro.ask.greeted";

function store(): Storage | null {
  try { return localStorage; } catch { return null; }
}

/** ¿Toca saludar al abrir? Sí si este tramo, en este idioma, aún no
 * recibió su saludo. Sin almacén no hay memoria: se saluda, como la
 * primera vez. */
export function shouldGreet(now: Date, lang: "es" | "en"): boolean {
  const s = store();
  if (!s) return true;
  try { return s.getItem(KEY) !== greetKey(now, lang); } catch { return true; }
}

export function markGreeted(now: Date, lang: "es" | "en"): void {
  const s = store();
  if (!s) return;
  try { s.setItem(KEY, greetKey(now, lang)); } catch { /* sin almacén */ }
}
