/* LA V2 · la mano sellada de ../metas con cinco cambios y nada más: antes de dársela, la frase se reescribe donde ../metas/LEEME.md dijo que callaba por error. */
import { meta as v1, plana, type Lee } from "../metas/mano.ts"; import { metas } from "../metas/pieza.ts"; import { filaEntera, type Toma } from "../segundos/fila.ts"; import { remesas } from "../veto-remesas/pieza.ts"; type A = "es" | "en";
const CAMBIOS: Record<A, [RegExp, string][]> = { es: [[/\b(?:debo|deberia|debemos) (?=(?:ir )?(?:ahorr|guard|apart|separ|junt|reun|poner|meter))/g, "quiero "], [/\bde a cuanto (?:sale|es|toca)\b/g, "cuanto al mes"]], en: [[/\bdown payment\b/g, "goal"], [/\bhow much would (i|we) have to (?=save|set|put|gather|build)/g, "how much should $1 "], [/\bcompletes\b/g, "gets me"]] };
export const reescribe = (q: string, a: A) => CAMBIOS[a].reduce((t, [re, x]) => t.replace(re, x), plana(q));
export const meta2 = (q: string, a: A, h: string): Lee => { const m = v1(q, a, h); return "pregunta" in m ? m : v1(reescribe(q, a), a, h); };
export const metas2 = (q: string, a: A, h: string, l: any): Toma => { const r: any = remesas(q, a, h, l); if (r.pregunta || /^recibido/.test(r.por ?? "")) return null; const m = meta2(q, a, h); return "pregunta" in m ? { de: "metas", pregunta: m.pregunta } : null; };
export const delante2 = (q: string, a: A, h: string, l: any, dice: (q: string) => any): Toma => metas2(q, a, h, l) ?? filaEntera(q, a, h, l, dice);
export const PIEZAS = { v1: metas, v2: metas2 };
