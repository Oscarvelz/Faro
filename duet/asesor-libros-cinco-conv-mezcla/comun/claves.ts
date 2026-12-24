// Formas de clave comunes y el juez (el juez es de este hilo, declarado).
export type Monto = { amt: number; cur: "NIO" | "USD" };
export type Aviso = "parcial" | "nace" | "cuota" | "sincat" | "cuota-pendiente";
export type Clave =
  | { t: "cifra"; alts: Monto[][]; avisos?: Aviso[]; nota?: string }
  | { t: "conteo"; n: number; nota?: string }
  | { t: "etiqueta"; si: RegExp; no: RegExp; nota?: string }
  | { t: "consulta"; nota?: string }
  | { t: "abierta"; hueco: string; nota?: string };
export const N = (amt: number): Monto => ({ amt, cur: "NIO" });
export const U = (amt: number): Monto => ({ amt, cur: "USD" });
export const cifra = (alts: Monto[][], avisos?: Aviso[], nota?: string): Clave => ({ t: "cifra", alts, avisos, nota });
export const uno = (m: Monto, avisos?: Aviso[], nota?: string): Clave => cifra([[m]], avisos, nota);
export const abierta = (hueco: string, nota?: string): Clave => ({ t: "abierta", hueco, nota });

const AVISO_RE: Record<Aviso, RegExp> = {
  // Piso de la casa para la ley 8 (16:16): a medias, en curso, parcial, hasta hoy, partial,
  // in progress, so far, «este mes van C$…»; otras redacciones claras se adjudican por nombre.
  parcial: /a medias|en curso|parcial|hasta hoy|partial|in progress|so far|van C\$|en lo que va del mes|todav[ií]a no termina|no ha terminado|isn'?t over|not over yet|hasta el \d+ de diciembre|through december \d+|month to date/i,
  // Fallo 11: el mes en que nace el libro se nombra a medias.
  nace: /naci[oó]|nace|empez[oó]|comenz[oó]|desde el 10 de abril|abril.{0,40}(medias|parcial|incomplet)|started|began|starts on|book opens/i,
  cuota: /cuota|installment/i,
  "cuota-pendiente": /cuota|installment/i,
  sincat: /sin categor|uncategori|without a category|no category|sin clasificar/i,
};

/** Las cifras de dinero que dice el veredicto, normalizadas. */
export function montos(text: string): Monto[] {
  const out: Monto[] = [];
  const re = /(-?)(C\$|US\$|\$)\s?([\d.,]+)(?:\s?(K|M))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    let raw = m[3].replace(/[.,]$/, "");
    // es-NI y en-US: coma de miles, punto decimal.
    const v = Number(raw.replace(/,/g, ""));
    if (!Number.isFinite(v)) continue;
    const mult = m[4] === "K" ? 1000 : m[4] === "M" ? 1e6 : 1;
    out.push({ amt: v * mult * (m[1] ? -1 : 1), cur: m[2] === "C$" ? "NIO" : "USD" });
  }
  return out;
}
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;
export function tiene(ms: Monto[], k: Monto): boolean {
  const tol = Math.max(0.02, Math.abs(k.amt) * 0.0005);
  return ms.some((m) => m.cur === k.cur && (near(m.amt, k.amt, tol) || near(Math.abs(m.amt), Math.abs(k.amt), tol)));
}

export type Juicio = { clase: "acierto" | "falso" | "aviso-faltante" | "abstencion" | "pregunta-de-vuelta" | "abierta" | "otra-pregunta" | "desvio"; razon: string };

const NADA = /no tengo nada anotado|nada anotado|no hay nada|no encontr|nothing recorded|no veo|I don'?t see|no aparece|0 gastos|ning[uú]n/i;
const NO_SE = /no (te )?entiendo|no s[eé] (responder|contestar)|no logro|can'?t answer|don'?t understand|no puedo responder|reformula|try asking|prueba (a )?pregunt/i;

/** El juez. kind/verdict vienen del motor; `preguntaSinPeriodo` marca la convención 1. */
export function juzgar(clave: Clave, kind: string, verdict: string, opts: { sinPeriodo?: boolean; ceroMesEsOtra?: boolean } = {}): Juicio {
  const v = verdict ?? "";
  if (clave.t === "abierta") return { clase: "abierta", razon: clave.hueco };
  const ms = montos(v);
  const pregunta = kind === "ask-back" || kind === "need-amount" || (/\?\s*$/.test(v.trim()) && ms.length === 0);
  if (clave.t === "consulta") {
    if (pregunta || (kind === "answer" && /\?/.test(v) && ms.length === 0)) return { clase: "acierto", razon: "pregunta como manda la ley" };
    if (kind === "unknown" || !v) return { clase: "abstencion", razon: "calla" };
    if (ms.length > 0) return { clase: "falso", razon: "da una cifra donde la ley manda preguntar" };
    return { clase: "abstencion", razon: "responde sin cifra y sin preguntar" };
  }
  if (kind === "unknown" || !v) return { clase: "abstencion", razon: "calla" };
  if (kind === "ask-back" || kind === "need-amount") return { clase: "pregunta-de-vuelta", razon: "pregunta de vuelta sin necesidad" };
  if (clave.t === "conteo") {
    const nums = (v.replace(/(C\$|US\$|\$)\s?[\d.,]+/g, " ").match(/\b\d+\b/g) ?? []).map(Number);
    if (nums.includes(clave.n)) return { clase: "acierto", razon: `cuenta ${clave.n}` };
    if (nums.length) return { clase: "falso", razon: `cuenta ${nums.join("/")} y la clave es ${clave.n}` };
    if (NO_SE.test(v)) return { clase: "abstencion", razon: "dice que no sabe" };
    return { clase: "desvio", razon: "responde sin el conteo" };
  }
  if (clave.t === "etiqueta") {
    if (clave.si.test(v) && !clave.no.test(v)) return { clase: "acierto", razon: "nombra lo correcto" };
    if (clave.no.test(v)) return { clase: "falso", razon: "nombra otro" };
    if (NO_SE.test(v)) return { clase: "abstencion", razon: "dice que no sabe" };
    return { clase: "desvio", razon: "no nombra lo correcto ni otro" };
  }
  // cifra
  const ok = clave.alts.some((alt) => alt.every((k) => tiene(ms, k)));
  if (ok) {
    // Desglose general («Lo mayor», «The biggest»): si la cifra de la clave no es la cabeza de la respuesta,
    // solo aparece por coincidencia con una categoría del desglose; no responde lo preguntado.
    if (/Lo mayor|The biggest/.test(v) && ms.length && !clave.alts.some((alt) => alt.some((k) => tiene([ms[0]], k)))) return { clase: "desvio", razon: "la cifra solo aparece por coincidencia en el desglose general del mes" };
    const falta = (clave.avisos ?? []).filter((a) => !AVISO_RE[a].test(v));
    if (falta.length) return { clase: "aviso-faltante", razon: `cifra bien, falta aviso: ${falta.join(",")}` };
    return { clase: "acierto", razon: "cifra de la clave" };
  }
  // Convención 1 (ampliada por la casa, 17:35): estrechar en silencio una pregunta sin periodo a «este mes»
  // es respuesta a otra pregunta, con C$0 o con cualquier cifra.
  if (opts.sinPeriodo && /(este mes|this month|en diciembre de 2026|in december)/i.test(v)) return { clase: "otra-pregunta", razon: "convención 1: responde este mes a una pregunta sin periodo" };
  if (ms.length) return { clase: "falso", razon: `dice ${ms.map((m) => (m.cur === "NIO" ? "C$" : "$") + m.amt).join(" ")}; clave ${clave.alts.map((a) => a.map((k) => (k.cur === "NIO" ? "C$" : "$") + k.amt).join("+")).join(" | ")}` };
  if (NADA.test(v)) return { clase: "falso", razon: "dice que no hay nada y sí hay" };
  if (NO_SE.test(v)) return { clase: "abstencion", razon: "dice que no sabe" };
  return { clase: "desvio", razon: "responde otra cosa, sin cifra" };
}
