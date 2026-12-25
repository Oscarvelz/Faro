/* EL JUEZ de la mina · mira la clave de la fila y lo que se lee en pantalla (frase y piezas). No conoce qué sistema contestó. Reglas en REGLAS.md.
 * PRUEBA=1 juez.ts lo examina contra juicio/a-mano.json · QUE= CORRIDA=a,b SALIDA= juez.ts juzga una corrida. */
import { readFileSync, writeFileSync } from "node:fs"; import { CAT, CON, FTE } from "./examen/libros.ts";
export type Clase = "bien" | "falso" | "otra pregunta" | "mudo"; const plata = (t: string) => [...t.matchAll(/(?:C\$|\$)\s?(\d[\d,]*(?:\.\d+)?)/g)].map((m) => Math.round(Number(m[1].replace(/,/g, "")) * 100));
/** Cómo dice el motor cada periodo del examen. */
const DICE: Record<string, RegExp> = { mes: /este mes|this month|en noviembre de 2026|november 2026/i, mesp: /mes pasado|last month|octubre de 2026|october 2026/i, ago: /agosto de 2026|august 2026/i, jun: /junio de 2026|june 2026/i, anio: /este año|this year/i, ult2: /últimos 2 meses|last 2 months/i, sem: /esta semana|this week/i, semp: /semana pasada|last week/i, ayer: /ayer|yesterday(?! \(november 17)/i,
  antier: /antier|17 de noviembre|day before yesterday|november 17/i, viernes: /viernes|friday|13 de noviembre|november 13/i, finde: /fin de semana|weekend/i, hace2: /septiembre de 2026|september 2026|antepasado|before last/i, trip: /entre julio y septiembre|between july and september|del 1 de julio al 30/i, quin: /primera quincena|first half/i, dias15: /últimos 15|last 15|del [45] al 19|november [45] to/i, entre: /entre julio y agosto|between july and august/i, desde: /entre agosto y noviembre|between august and november|desde agosto|since august/i, tramo: /del 5 al 13|entre el 5 y el 13|october 5 (?:to|and)/i, dia: /14 de octubre|october 14/i, aniop: /\ben 2025|\bin 2025|año pasado|last year/i, octp: /octubre de 2025|october 2025/i, nada: /./ };
const TODOS: Record<string, { re: RegExp }> = { ...CON, ...FTE, ...CAT };
export function juzga(f: any, r: any): [Clase, string] {
  const k = f.clave; if (!r || r.kind !== "answer") return ["mudo", String(r?.kind ?? "")]; if (k.t === "callar") return ["otra pregunta", "había que callar"];
  const v = String(r.v ?? ""), P = plata(v), pz: any[] = r.piezas ?? [];
  if (k.t === "deuda" || k.t === "nombres") {
    const mede = /\bte (?:debe|deben)\b|\bowes? you\b|\bowed to you\b|you are owed|you're owed/i.test(v), debo = /\b(?:le |les )?debes\b|\byou (?:don't )?owe\b|del préstamo de .* te quedan|left to pay|you still have .* to pay/i.test(v), lado = mede && !debo ? "mede" : debo && !mede ? "debo" : null;
    if (lado !== k.lado) return ["otra pregunta", lado ? "la otra dirección" : "otro tema"]; if (/quien más te debe|quien menos|a quien más|owes you the most|owe the most/i.test(v)) return ["otra pregunta", "el mayor"];
    if (/\bnadie\b|\bnobody\b|\bno one\b/i.test(v)) return (k.t === "nombres" ? k.n.length : k.minor) ? ["falso", "niega lo que está en el libro"] : ["bien", "no hay, y lo dice"];
    if (k.t === "nombres") { const n = k.n.filter((x: string) => v.includes(x) || pz.some((p) => p[0] === x)).length; return n === k.n.length && n ? ["bien", ""] : ["otra pregunta", `${n} de ${k.n.length} nombres`]; }
    if (k.n) { const p = pz.find((x) => x[0] === k.n); return (v.includes(k.n) && P.includes(k.minor)) || p?.[1] === k.minor ? ["bien", ""] : v.includes(k.n) && P.length ? ["falso", "otra cifra para esa persona"] : ["otra pregunta", "otro alcance"]; }
    return P.includes(k.minor) ? ["bien", ""] : P.length ? ["falso", "otro total"] : ["otra pregunta", ""];
  }
  const gasto = /gastaste|you spent|salieron/i.test(v), entra = /entr[oó]\b|entraron|came in|vendiste|has vendido|you sold|have sold/i.test(v), op = gasto && !entra ? "gasto" : entra && !gasto ? "ingreso" : null;
  if (/nada anotado como|nothing recorded as|no tienes anotado|de diferencia|difference/i.test(v)) return ["otra pregunta", "dice que no hay, o compara"]; if (op !== k.op) return ["otra pregunta", op ? "el otro lado" : "otro tema"]; if (!DICE[k.per].test(v)) return ["otra pregunta", "otro periodo"];
  const tras = v.match(/(?:C\$|\$)[\d,.]+ (?:en|on) ([^(]+?)(?: \(|\.|$)|(?:under) ([^(]+?)(?: \(|\.|$)|entraron (?:C\$|\$)[\d,.]+ en ([^(]+)/i)?.slice(1).find(Boolean)?.trim() ?? "", vende = /vendiste|you sold/i.test(v);
  if (k.k ? !(TODOS[k.k].re.test(tras) || (k.k === "ventas" && vende)) : !!tras || vende) return ["otra pregunta", "otro concepto"];
  return P.some((x) => k.v.includes(x)) ? ["bien", ""] : ["falso", "dice lo pedido con otra cifra"];
}
/** La grande: ÚNICA contesta; TARJETAS ofrece, y si una sirve cuenta bien (a su favor); si ninguna sirve, repreguntó. */
export const deGrande = (f: any, g: any): [Clase, string] => { if (!g.cands.length || g.modo === "NO ENTENDI" || g.modo === "SIN PUENTE") return ["mudo", g.modo]; const j = g.cands.map((c: any) => juzga(f, c.r)); if (g.modo === "UNICA") return j[0]; return j.some((x: any) => x[0] === "bien") ? ["bien", "tarjeta"] : ["mudo", "tarjetas sin la buena"]; };
export const neto = (C: Record<string, number>) => (C.bien ?? 0) - 3 * (C.falso ?? 0) - (C["otra pregunta"] ?? 0);
export const SISTEMAS = ["fija", "mede", "gastos", "vieja_deudas", "vieja_gastos", "historia", "compuerta"];
const L = (u: any) => readFileSync(u, "utf8").trim().split("\n").map((l) => JSON.parse(l)); const { QUE, CORRIDA, SALIDA, PRUEBA } = process.env as any;
if (PRUEBA) { const M = JSON.parse(readFileSync(new URL("juicio/a-mano.json", import.meta.url), "utf8")); let mal = 0; for (const m of M) { const [c, por] = juzga(m, m.r); if (c !== m.mano) { mal++; console.log(m.q, "|", m.r.v, "| mano:", m.mano, "| juez:", c, por); } } console.log(`${M.length - mal} de ${M.length} como a mano`); }
if (QUE && CORRIDA) {
  const F = L(new URL(`examen/${QUE}.jsonl`, import.meta.url)), M = new Map((CORRIDA as string).split(",").flatMap(L).map((x: any) => [x.id, x])); if (M.size !== F.length) throw new Error("faltan filas");
  writeFileSync(SALIDA, F.map((f: any) => { const x: any = M.get(f.id), o: any = { id: f.id, voz: x.grande.voz[0]?.[0] ?? "", grande: deGrande(f, x.grande) }; for (const s of SISTEMAS) o[s] = x[s].r ? juzga(f, x[s].r) : ["mudo", x[s].calla]; return JSON.stringify(o); }).join("\n") + "\n");
}
