/* LA CABEZA DE UNA TAJADA · regresión logística sobre trozos de palabra, sin codificador. Mismo oficio que las cabezas pequeñas de la casa
 * (palabras y pares; trozos de 3 a 5 letras), con los rasgos dispersados por hash en vez de vocabulario, y pesos en un byte. */
import { periodo, pliega, residuoEntrada, residuoGasto, residuoPersona, type Lang } from "./manos.ts";
export const DIM = 1 << 14;
export type Pesos = { tajada: string; clases: string[]; dim: number; umbral: number; escala: number[]; b: number[]; W: string; dato?: string };
export type Cabeza = { clases: string[]; umbral: number; escala: number[]; b: number[]; W: Int8Array; dato?: string };
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
/** Cifras, periodos y el dato propio del territorio (persona, concepto o fuente) se enmascaran: la cabeza mira la forma de la pregunta.
 * Un nombre suelto («costura ayer») no trae forma y no llega aquí: lo resuelve el libro (tajada, en tajadas.ts). */
export function mascara(texto: string, l: Lang, dato?: string): string { const p = periodo(texto, l), x = !p || !dato ? null : dato === "persona" ? residuoPersona(p.resto) : dato === "concepto" ? residuoGasto(p.resto) : residuoEntrada(p.resto); return (p ? (x ? ` ${p.resto} `.replace(` ${x}`, " @dato").trim() : p.resto) + (p.dice ? " @per" : "") : pliega(texto).replace(/[¿?¡!.,;:«»"()]+/g, " ")).replace(/\d[\d,.]*/g, " @num ").replace(/\s+/g, " ").trim(); }
export function rasgos(m: string): [number, number][] {
  const p = m.split(" ").filter(Boolean), grupos: string[][] = [[], []]; p.forEach((w, i) => { grupos[0].push("w" + w); grupos[0].push("p" + (p[i - 1] ?? "^") + " " + w); const x = ` ${w} `; if (w[0] !== "@") for (let n = 3; n <= 5; n++) for (let j = 0; j + n <= x.length; j++) grupos[1].push("c" + x.slice(j, j + n)); }); grupos[0].push("p" + p.at(-1) + " $");
  const v = new Map<number, number>(); for (const g of grupos) { const c = new Map<number, number>(); for (const s of g) { const h = hash(s) % DIM; c.set(h, (c.get(h) ?? 0) + 1); } let s2 = 0; for (const [k, n] of c) { const x = 1 + Math.log(n); c.set(k, x); s2 += x * x; } const z = Math.sqrt(s2) || 1; for (const [k, x] of c) v.set(k, (v.get(k) ?? 0) + x / z); }
  return [...v];
}
export function softmax(z: number[]): number[] { const m = Math.max(...z), e = z.map((x) => Math.exp(x - m)), s = e.reduce((a, b) => a + b, 0); return e.map((x) => x / s); }
export function cabezaDe(p: Pesos): Cabeza { const u = Buffer.from(p.W, "base64"); if (p.dim !== DIM || u.length !== DIM * p.clases.length) throw new Error("pesos que no casan: " + p.tajada); return { clases: p.clases, umbral: p.umbral, escala: p.escala, b: p.b, dato: p.dato, W: new Int8Array(u.buffer, u.byteOffset, u.length) }; }
export function vota(c: Cabeza, texto: string, l: Lang): { clase: string; p: number } {
  const z = c.b.slice(); for (const [j, x] of rasgos(mascara(texto, l, c.dato))) for (let k = 0; k < z.length; k++) z[k] += x * c.W[j * z.length + k] * c.escala[k];
  const p = softmax(z), i = p.indexOf(Math.max(...p)); return { clase: c.clases[i], p: p[i] };
}
