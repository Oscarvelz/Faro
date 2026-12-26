/* LA PIEZA · cada-o-todo: lo que se contesta a la pregunta de Faro, dicho como venga, llevado a las palabras que ../kilos-4 entiende. */
import { LETRA } from "../compra/palabras.ts"; import * as K from "../kilos/palabras.ts"; import { pl } from "../ultimos/nombre.ts"; import * as V from "./palabras.ts"; type A = "es" | "en";
const M = String.raw`(?:c\$|us\$|\$)?\s?(?<m>\d[\d,]*(?:\.\d+)?)(?: (?:cordobas|pesos|dolares|dollars|bucks))?`;
/** null: no es una respuesta a eso. `duda`, si Faro preguntó de qué era la cifra; si no, preguntó el total. */
export function aclara(q: string, a: A, duda: { n: number; u: string; precio: number } | null): { q: string } | { deja: true } | null {
  const es = a === "es"; let s = pl(q.normalize("NFC")).replace(/[¿?!¡."«»]/g, " ").replace(/,(?!\d)/g, " ").replace(/\s+/g, " ").trim(); if (!s || s.length > 70 || (/[¿?]/.test(q) && !/^[¿\s]*(?:de|en|por|for|per)\b/i.test(q))) return null;
  if (new RegExp(`^(?:(?:${es ? "pues|la verdad|eh|bueno" : "well|honestly|um|oh"}) )*(?:${V.DEJA[a]})$`).test(s)) return { deja: true };
  const U = `(?:${K.PESO[a]}|${K.VOLUMEN[a]}|${K.LARGO[a]}|${K.ENVASE[a]})`; if (es) s = s.replace(/(?<![a-z])del(?= )/g, "de el").replace(new RegExp(`(?<![a-z])una? (?=${U}(?![a-z]))`, "g"), "cada "); /* «del galón», «de un galón» */ const N = `(?:\\d+|${Object.keys(LETRA[a]).filter((k) => !/^(?:un|una|uno|a|an)$/.test(k)).join("|")})`, C = `(?:${V.CADA[a].replaceAll("@u", U)})`, T = `(?:${V.TODO[a].replaceAll("@n", `${N}(?: ${U})?`)})`, X = `(?:${V.ANTES[a]})`;
  const cada = s.match(new RegExp(`^${X}(?:${M} )?${X}${C}(?: ${X}${C})?$`)), todo = s.match(new RegExp(`^${X}(?:${M} )?${X}${T}(?: ${X}${T})?$`)); if (!!cada === !!todo) { /* solo una cifra, tras «¿cuánto sería en total?» */ const m = !cada && !duda ? s.match(new RegExp(`^${X}${M}$`)) : null; return m ? { q: m.groups!.m } : null; }
  const m = (cada ?? todo)!.groups?.m?.replace(/,/g, ""), otra = m !== undefined && (!duda || Math.abs(+m - duda.precio) > 0.001); if (!duda) return todo && m ? { q: m } : null; /* tras preguntar el total, «cada uno» no dice nada nuevo */
  if (cada) { const u = s.match(new RegExp(`(?<![a-z])${U}(?![a-z])`))?.[0], sin = (x: string) => pl(x).replace(/(?:es|s)$/, "").slice(0, 5); if (u && sin(u) !== sin(duda.u) && !(es ? /^(?:unidad|pieza)/ : /^(?:unit|piece)/).test(u)) return null; return { q: otra ? (es ? `¿puedo comprar ${duda.n} ${duda.u} a ${m} cada ${sola(duda.u, a)}?` : `can I buy ${duda.n} ${duda.u} at ${m} each?`) : es ? "cada uno" : "each" }; }
  return { q: otra ? (es ? `¿puedo gastar ${m}?` : `can I spend ${m}?`) : es ? "en total" : "in total" };
}
const sola = (u: string, a: A) => (a === "es" ? u.replace(/(?<=[^aeiouáéíóú])es$|s$/, "") : u);
export const DEJADO = { es: "Sin ese dato no puedo mirar si te alcanza. Cuando lo sepas, dime cuánto sería en total y lo miro.", en: "Without that I can't look at whether it fits. When you know, tell me how much it would be in total and I'll look." };
