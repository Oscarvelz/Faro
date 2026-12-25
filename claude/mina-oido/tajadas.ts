/* LAS DOS TAJADAS de la mina: «mede» (me deben) y «gastos» (rehecha). Cabeza sin codificador + manos + los nombres del libro. */
import { readFileSync } from "node:fs";
import { cabezaDe, mascara, vota, type Cabeza } from "./cabeza.ts";
import { gasto, mede, type Mano } from "./manos.ts";
import type { Lang } from "../tajadas-oido/manos.ts";
import type { Libro } from "./puente.ts";
export const CLASES: Record<string, string[]> = { mede: ["total", "quien", "pers", "fuera"], gastos: ["gasto", "fuera"] };
const C = new Map<string, Cabeza>(); export const cabeza = (t: string): Cabeza => { let c = C.get(t); if (!c) C.set(t, (c = cabezaDe(JSON.parse(readFileSync(new URL(`./pesos/${t}.json`, import.meta.url), "utf8"))))); return c; };
export type Voto = { clase: string; p: number; pregunta: string | null; calla?: string };
export function tajada(t: string, q: string, app: Lang, L: Libro, hoy: string, c: Cabeza = cabeza(t)): Voto {
  const v = vota(c, mascara(q, hoy, L, t === "mede" ? [...L.deben, ...L.debo] : [])); if (v.clase === "fuera") return { ...v, pregunta: null, calla: "fuera" }; if (v.p < c.umbral) return { ...v, pregunta: null, calla: "umbral" };
  const m: { pregunta: string | null; por?: string } = t === "mede" ? mede(v.clase, q, app, L, c.lexico) : (gasto(q, app, L, hoy, c.lexico, v.p) as Mano); return m.pregunta ? { ...v, pregunta: m.pregunta } : { ...v, pregunta: null, calla: m.por };
}
