/* `Hilo` (../hilo-3/pieza.ts) que sabe cuándo una pregunta que empieza como continuación es entera: la primera de la conversación, o la que trae dentro su propia pregunta (palabras.ts). Todo lo demás, igual. */
import { Hilo, llano } from "../hilo-3/pieza.ts"; import { ENTERA } from "./palabras.ts"; type A = "es" | "en";
const RE = { es: ENTERA.es.map((r) => new RegExp(`^(?:${r})$`)), en: ENTERA.en.map((r) => new RegExp(`^(?:${r})$`)) };
export const entera = (q: string, a: A): boolean => { const s = llano(q).replace(/[¿?¡!.,;:]+/g, " ").replace(/\s+/g, " ").trim(); return RE[a].some((r) => r.test(s)); };
export class HiloEntera extends Hilo { virgen = true;
  sigue(q: string): boolean { return !this.virgen && !entera(q, this.a) && super.sigue(q); }
  anota(q: string, r: any, cuenta = false): void { super.anota(q, r, cuenta); this.virgen = false; } }
