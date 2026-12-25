/* EL JUEZ de las tajadas · mira la clave de la fila y lo que se leería en pantalla. No conoce ni la tajada ni su voto.
 * QUE=examen|piloto CORRIDA=a.jsonl,b.jsonl SALIDA=juicio.jsonl juez.ts */
import { readFileSync, writeFileSync } from "node:fs";
import { CON, FTE, LIBROS, PER } from "./examen/libros.ts";
export type Clase = "bien" | "a medias" | "otra pregunta" | "falso" | "pregunta de vuelta" | "tarjeta util" | "mudo" | "hueco";
const plata = (t: string) => [...t.matchAll(/(C\$|\$)\s?(\d[\d,]*(?:\.\d+)?)/g)].map((m) => ({ cur: m[1] === "C$" ? "NIO" : "USD", minor: Math.round(Number(m[2].replace(/,/g, "")) * 100) }));
const NADIE = /\bno (?:tienes|hay|debes|le debes|te deben|tengo)\b|\bnadie\b|\bnobody\b|\bno one\b|\bno (?:debts?|loans?|money)\b|(?:don't|do not) (?:owe|have)|nothing/i;
export function juzga(f: any, r: any): [Clase, string] {
  const k = f.clave; if (!r || r.kind === "unknown" || r.kind == null && !r.v) return ["mudo", ""]; if (r.kind === "error") return ["hueco", "el motor se cayó"];
  if (r.kind !== "answer") return ["pregunta de vuelta", String(r.kind)];
  const v = String(r.v ?? ""), todo = v + " " + (r.piezas ?? []).map((p: any) => p[0]).join(" · "), P = plata(v), convierte = /tasa|exchange desk|C\$[\d,.]+ (?:son|es|is|are) \$|\$[\d,.]+ (?:son|es|is|are) C\$/i.test(v);
  if (k.t === "callar") return f.taj === "conversion" && convierte ? ["falso", "convierte lo que no se pidió"] : ["otra pregunta", "había que callar"];
  if (k.t === "cifra") {
    if (P.some((p) => p.cur === k.cur && Math.abs(p.minor - k.minor) <= 1)) return ["bien", ""];
    const n = [...v.matchAll(/(?:es|is|=)\s+(\d[\d,]*(?:\.\d+)?)/g)].map((m) => Math.round(Number(m[1].replace(/,/g, "")) * 100)); if (n.some((x) => Math.abs(x - k.minor) <= 1)) return ["a medias", "la cifra sin moneda"];
    return convierte || n.length ? ["falso", "otra cifra"] : ["otra pregunta", ""];
  }
  if (k.t === "deuda" || k.t === "nombres") {
    const w = v.replace(/(?:you don't owe|no le debes)[^—.:]*[—:]/i, ""); /* «no le debes a X: X te debe a ti» responde por el otro lado */
    const mede = /\bte (?:debe|deben)\b|\bowes? you\b|\bowed to you\b|you are owed|you're owed/i.test(w), debo = /\b(?:le |les )?debes\b|\byou owe\b|\byou don't owe\b/i.test(w), lado = mede && !debo ? "mede" : debo && !mede ? "debo" : null, vacio = k.t === "deuda" ? k.minor === 0 : !k.n.length;
    if (lado && lado !== k.lado) return ["falso", "sentido volteado"]; if (vacio && NADIE.test(v) && (lado || /deud|debt|prest|loan|lent/i.test(v))) return ["bien", "no hay, y lo dice"];
    if (!lado) return NADIE.test(v) && !vacio && /deud|debt|prest|loan|lent|libro|book/i.test(v) ? ["falso", "niega lo que está en el libro"] : ["otra pregunta", ""];
    if (k.t === "nombres") { const n = k.n.filter((x: string) => todo.includes(x)).length; return n === k.n.length && !vacio ? ["bien", ""] : n ? ["a medias", `${n} de ${k.n.length} nombres`] : ["otra pregunta", "no nombra a nadie"]; }
    const cifra = P.some((p) => p.minor === k.minor); if (k.n) return cifra && v.includes(k.n) ? ["bien", ""] : v.includes(k.n) && P.length ? ["falso", "otra cifra para esa persona"] : cifra ? ["a medias", "sin la persona"] : ["otra pregunta", "otro alcance"];
    return cifra ? ["bien", ""] : ["falso", "otro total"];
  }
  if (k.t === "celda") {
    const gasto = /gastaste|you spent|gastos?\)|spending/i.test(v), entra = /entr[oó]|entraron|came in|vendi|sold|incomes?\)|ingresos?\)/i.test(v), op = gasto && !entra ? "gasto" : entra && !gasto ? "ingreso" : null, F: any = { ...CON, ...FTE };
    if (/ning[uú]n (?:ingreso|gasto)|no income recorded|no tengo nada anotado|nothing recorded|no spending recorded/i.test(v)) return P.some((p) => k.v.includes(p.minor)) && PER[k.per].re.test(v) ? ["bien", "corrige el lado y da la cifra"] : ["falso", "niega lo que está en el libro"];
    if (op !== k.op) return ["otra pregunta", op ? "otro lado" : ""];
    const cifra = P.some((p) => k.v.includes(p.minor)), per = PER[k.per].re.test(v), con = !k.k || F[k.k].re.test(v); if (cifra) return per && con ? ["bien", ""] : ["a medias", per ? "sin el concepto" : "sin el periodo"];
    return per && con && (k.k || !Object.values(F).some((x: any) => x.re.test(v))) ? ["falso", "dice lo pedido con otra cifra"] : ["otra pregunta", per ? "otro concepto" : "otro periodo"];
  }
  return ["hueco", "clave sin ley"];
}
export const deGrande = (f: any, g: any): [Clase, string] => { if (!g.cands.length || g.modo === "NO ENTENDI" || g.modo === "SIN PUENTE") return ["mudo", g.modo]; const j = g.cands.map((c: any) => juzga(f, c.r)); return g.modo === "UNICA" ? j[0] : j.some((x: any) => x[0] === "bien") ? ["tarjeta util", ""] : j.every((x: any) => x[0] === "mudo") ? ["mudo", ""] : ["pregunta de vuelta", "tarjetas sin la buena"]; };
export const neto = (C: Record<string, number>) => (C.bien ?? 0) + (C["tarjeta util"] ?? 0) - 3 * (C.falso ?? 0) - (C["otra pregunta"] ?? 0);
const L = (u: any) => readFileSync(u, "utf8").trim().split("\n").map((l) => JSON.parse(l));
const { QUE, CORRIDA, SALIDA } = process.env as any;
if (QUE && CORRIDA) {
  const F = L(new URL(`examen/${QUE}.jsonl`, import.meta.url)), M = new Map((CORRIDA as string).split(",").flatMap(L).map((x: any) => [x.id, x])); if (M.size !== F.length) throw new Error("faltan filas");
  const J = F.map((f: any) => { const x: any = M.get(f.id), o: any = { id: f.id, grande: deGrande(f, x.grande) }; for (const s of ["tajada", "mixta", "manos"]) { o[s] = {}; for (const t in x[s]) o[s][t] = x[s][t].r ? juzga(f, x[s][t].r) : ["mudo", x[s][t].calla]; } return o; });
  writeFileSync(SALIDA, J.map((j) => JSON.stringify(j)).join("\n") + "\n");
}
