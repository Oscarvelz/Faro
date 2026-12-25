/* LAS CABEZAS de la mina · los mismos rasgos dispersados de las tajadas (importados), con tamaño y bits a elegir (veta 5). Sin codificador: 0 MB de base. */
import { rasgos, softmax } from "../tajadas-oido/cabeza.ts";
import { pliega } from "../tajadas-oido/manos.ts";
import { halla, type Libro } from "./puente.ts";
import { limpio, tiempo } from "./tiempo.ts";
export type Pesos = { tajada: string; clases: string[]; dim: number; bits: number; umbral: number; escala: number[]; b: number[]; W: string; lexico: string[] };
export type Cabeza = { clases: string[]; dim: number; umbral: number; escala: number[]; b: number[]; W: Int8Array; lexico: Set<string> };
/** Lo propio de cada persona se tapa: cifras, periodo, y el nombre que está en el libro. */
export function mascara(q: string, hoy: string, L: Libro, gente: string[] = []): string {
  const t = tiempo(q, hoy); let s = t ? t.resto + (t.per.c !== "nada" ? " @per" : "") : limpio(q); for (const g of gente) s = s.replace(new RegExp(`(?<![\\p{L}])${pliega(g)}(?:'s)?(?![\\p{L}])`, "gu"), "@dato"); const h = gente.length ? null : halla(s, L); if (h) s = h.resto; return s.replace(/\d[\d,.]*/g, " @num ").replace(/\s+/g, " ").trim();
}
export const chicos = (m: string, dim: number): [number, number][] => { if (dim === 1 << 14) return rasgos(m); const v = new Map<number, number>(); for (const [k, x] of rasgos(m)) v.set(k % dim, (v.get(k % dim) ?? 0) + x); return [...v]; };
/** 8 bits: un byte por peso. 4 bits: dos pesos por byte. */
export function empaca(q: Int8Array, bits: number): string { if (bits === 8) return Buffer.from(q.buffer, q.byteOffset, q.length).toString("base64"); const b = Buffer.alloc(Math.ceil(q.length / 2)); q.forEach((x, i) => (b[i >> 1] |= (x & 15) << (i & 1 ? 4 : 0))); return b.toString("base64"); }
export function cabezaDe(p: Pesos): Cabeza { const u = Buffer.from(p.W, "base64"), n = p.dim * p.clases.length, W = new Int8Array(n); if (u.length !== Math.ceil((n * p.bits) / 8)) throw new Error("pesos que no casan: " + p.tajada); for (let i = 0; i < n; i++) W[i] = p.bits === 8 ? u.readInt8(i) : (((u[i >> 1] >> (i & 1 ? 4 : 0)) & 15) << 28) >> 28; return { clases: p.clases, dim: p.dim, umbral: p.umbral, escala: p.escala, b: p.b, W, lexico: new Set(p.lexico) }; }
export function vota(c: Cabeza, m: string): { clase: string; p: number } { const K = c.clases.length, z = c.b.slice(); for (const [j, x] of chicos(m, c.dim)) for (let k = 0; k < K; k++) z[k] += x * c.W[j * K + k] * c.escala[k]; const p = softmax(z), i = p.indexOf(Math.max(...p)); return { clase: c.clases[i], p: p[i] }; }
