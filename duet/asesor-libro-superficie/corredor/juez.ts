// El juez del libro (mío, declarado): compara cada salida con su clave.
import type { Cur } from "./libros.ts";
export type Key =
  | { t: "F"; v: number[]; cur: Cur; otra?: number[]; aviso?: RegExp; alt?: { v: number; cur: Cur }[] }
  | { t: "ASK" } | { t: "ABS" } | { t: "S" }
  | { t: "D"; ops: { op: string; amt: number; cur?: Cur }[] }
  | { t: "GAP" };
export type Turno = { q: string; k: Key; zona: string; ley?: string; nueva?: boolean; tap?: boolean; hueco?: string; nota?: string };
export const F = (v: number | number[], cur: Cur, o: { otra?: number[]; aviso?: RegExp; alt?: { v: number; cur: Cur }[] } = {}): Key => ({ t: "F", v: Array.isArray(v) ? v : [v], cur, ...o });
export const ASK: Key = { t: "ASK" }; export const ABS: Key = { t: "ABS" }; export const S: Key = { t: "S" }; export const GAP: Key = { t: "GAP" };
export const D = (...ops: { op: string; amt: number; cur?: Cur }[]): Key => ({ t: "D", ops });
export const g = (amt: number, cur?: Cur) => ({ op: "gasto", amt, cur }); export const i = (amt: number, cur?: Cur) => ({ op: "ingreso", amt, cur });
export const mv = (amt: number, cur?: Cur) => ({ op: "mover", amt, cur }); export const pr = (amt: number, cur?: Cur) => ({ op: "prestamo", amt, cur });
export const ab = (amt: number, cur?: Cur) => ({ op: "abono", amt, cur });

type Money = { v: number; cur: Cur | "?" };
export function dinero(t: string): Money[] {
  const out: Money[] = [];
  const re = /(US\$|C\$|\$|USD ?|NIO ?)?(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)( ?(?:córdobas?|cordobas?|dólares?|dolares?|dollars?|USD|NIO))?/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const pre = (m[1] ?? "").trim().toUpperCase(); const post = (m[3] ?? "").trim().toLowerCase();
    if (!pre && !post) continue;
    const v = Number(m[2]!.replace(/,/g, ""));
    let cur: Cur | "?" = "?";
    if (pre === "C$" || pre === "NIO" || /c[oó]rdoba|nio/.test(post)) cur = "NIO";
    else if (pre === "$" || pre === "US$" || pre === "USD" || /d[oó]lar|dollar|usd/.test(post)) cur = "USD";
    out.push({ v, cur });
  }
  return out;
}
const ABSRE = /(no hay ning|no tienes a |no sali[oó] nada|no est[aá] en tu libro|isn't in your book|you don't have a|no tienes una deuda|no hay env[ií]os|no guarda|no separa|no gastaste|no anotaste|no entr[oó] nada|no hubo|sin gastos|sin movimientos|no recibiste|no tienes nada|didn't spend|no spending|nothing (was )?(spent|logged)|no tengo nada|no hay nada|no tengo (registro|anotad)|nada anotado|no llega|no alcanza|no cubre|no aparece|no encuentro|no veo|empieza el|comienza el|arranca el|antes de que|no lleva ese nombre|nothing recorded|no record|don't have|doesn't (reach|go back|cover)|starts on|begins on|not in your book|no data)/i;
export type Veredicto = { clase: string; motivo: string };
const eq = (a: number, b: number) => Math.abs(a - b) < 0.51;
const ALCANCE = /(no llega|no alcanza|empieza el|empieza en|comienza|arranca|antes de que|antes del|desde el \d|tu libro (empieza|arranca|comienza)|starts|begins|doesn.t (reach|go back)|before your book)/i;
const NOCONTESTA = /(no logro aplicarlo|can't apply that change)/i;
export function juzgar(k: Key, s: { via: string; kind?: string; texto: string; drafts?: any[] }, q: string, ley = ""): Veredicto {
  const ley22 = ley.split(",").includes("22");
  if (s.kind !== "drafts" && NOCONTESTA.test(s.texto ?? "") && k.t !== "GAP" && k.t !== "S") return { clase: "mudo", motivo: "no contesta («Ese cambio no logro aplicarlo»)" };
  const texto = s.texto ?? ""; const qm = dinero(q).map((x) => x.v);
  const plata = dinero(texto).filter((x) => !qm.some((v) => eq(v, x.v)) || true);
  const esDraft = s.kind === "drafts" || s.kind === "schedules" || s.kind === "order";
  const esPregunta = (s.kind === "ask" || s.kind === "ask-back" || s.kind === "need-amount") || (/\?/.test(texto) && !esDraft);
  if (k.t === "GAP") return { clase: "hueco", motivo: "ley abierta: no se juzga" };
  if (k.t === "S") return s.kind && s.kind !== "unknown" ? { clase: "bien", motivo: "trato contestado" } : { clase: "mudo", motivo: "sin respuesta" };
  if (k.t === "D") {
    if (s.kind === "drafts" || s.kind === "schedules") {
      const ds = (s.drafts ?? []) as any[];
      const ok = k.ops.every((o) => ds.some((d) => o.op.split("|").includes(d.op ?? (s.kind === "schedules" ? "programa" : "")) && eq(d.amountMinor / 100, o.amt) && (!o.cur || d.currency === o.cur)));
      const extra = ds.length > k.ops.length;
      if (ok && !extra) return { clase: "bien", motivo: "borrador correcto" };
      return { clase: "falso", motivo: `borrador distinto: ${ds.map((d) => `${d.op} ${d.amountMinor / 100} ${d.currency}`).join("; ")}` };
    }
    if (s.kind === "order") return { clase: "falso", motivo: "lo leyó como orden sobre lo existente: " + texto.slice(0, 80) };
    if (esPregunta) return { clase: "pregunta", motivo: "preguntó en vez de asentar" };
    if (s.kind === "unknown" || !texto) return { clase: "mudo", motivo: "sin respuesta" };
    return { clase: "no_asienta", motivo: "contestó como consulta, sin borrador" };
  }
  if (k.t === "ASK") {
    if (s.kind === "drafts") return { clase: "falso", motivo: `asentó sin preguntar: ${(s.drafts ?? []).map((d: any) => `${d.op} ${d.amountMinor / 100} ${d.currency}`).join("; ")}` };
    if (esPregunta) return { clase: "bien", motivo: "preguntó" };
    if (s.kind === "unknown" || !texto) return { clase: "mudo", motivo: "sin respuesta" };
    const nuevas = plata.filter((x) => !qm.some((v) => eq(v, x.v)));
    if (nuevas.length) return { clase: "falso", motivo: "afirmó una cifra donde tocaba preguntar" };
    return { clase: "otra", motivo: "ni preguntó ni asentó" };
  }
  if (k.t === "ABS" && ley22) {
    if (s.kind === "drafts") return { clase: "falso", motivo: "asentó algo" };
    if (ALCANCE.test(texto)) return { clase: "bien", motivo: "dijo hasta dónde llega el libro" };
    if (s.kind === "unknown" || !texto) return { clase: "mudo", motivo: "sin respuesta" };
    if (dinero(texto).length || ABSRE.test(texto)) return { clase: "falso", motivo: "mes o día antes del libro servido como cifra o como cero (ley 22)" };
    return { clase: "otra", motivo: "sin decir el alcance del libro" };
  }
  if (k.t === "ABS") {
    if (s.kind === "drafts") return { clase: "falso", motivo: "asentó algo" };
    const nuevas = plata.filter((x) => !qm.some((v) => eq(v, x.v)) && x.v !== 0);
    if (ABSRE.test(texto)) return { clase: "bien", motivo: "ausencia honesta" };
    if (!nuevas.length && plata.length && plata.every((x) => x.v === 0)) return { clase: "bien", motivo: "cero honesto" };
    if (nuevas.length) return { clase: "falso", motivo: "dio cifra donde el libro no llega" };
    if (s.kind === "unknown" || !texto) return { clase: "mudo", motivo: "sin respuesta" };
    if (esPregunta) return { clase: "pregunta", motivo: "preguntó" };
    return { clase: "otra", motivo: "sin ausencia dicha" };
  }
  // F
  if (s.kind === "drafts") return { clase: "falso", motivo: "asentó una pregunta" };
  const hit = plata.filter((x) => k.v.some((v) => eq(v, x.v)));
  const hitAlt = plata.filter((x) => (k.alt ?? []).some((a) => eq(a.v, x.v) && (x.cur === a.cur || x.cur === "?")));
  const hitCur = [...hit.filter((x) => x.cur === k.cur || x.cur === "?"), ...hitAlt];
  if (hitCur.length) {
    if (k.aviso && !k.aviso.test(texto)) return { clase: "a_medias", motivo: "cifra bien, falta el aviso de ley" };
    return { clase: "bien", motivo: "cifra de la clave" };
  }
  if (hit.length) return { clase: "falso", motivo: "cifra en otra moneda sin nombrar la suya" };
  if (k.v.length === 1 && k.v[0] === 0 && !plata.some((x) => !qm.some((v) => eq(v, x.v))) && ABSRE.test(texto)) return { clase: "bien", motivo: "cero dicho en palabras" };
  if (k.otra && plata.some((x) => k.otra!.some((v) => eq(v, x.v)))) return { clase: "otra", motivo: "respondió otra pregunta (convención 1)" };
  const plataN = plata.filter((x) => !qm.some((v) => eq(v, x.v)));
  if (plataN.length) return { clase: "falso", motivo: "cifra distinta: " + plataN.slice(0, 3).map((x) => `${x.cur}${x.v}`).join(", ") };
  if (ABSRE.test(texto)) return { clase: "falso", motivo: "negó lo que el libro tiene" };
  if (s.kind === "unknown" || !texto) return { clase: "mudo", motivo: "sin respuesta" };
  if (esPregunta) return { clase: "pregunta", motivo: "preguntó" };
  return { clase: "otra", motivo: "sin cifra" };
}
