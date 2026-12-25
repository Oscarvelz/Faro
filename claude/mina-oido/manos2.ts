/* LAS MANOS, SEGUNDA VERSIÓN · dos correcciones nacidas de los 7 fallos de la primera corrida; la primera versión (manos.ts, sello B) queda como estaba.
 * 1. Una categoría con el mismo nombre en dos cajones del libro (Transporte fijo y Transporte variable): el motor solo suma uno. Se calla.
 * 2. Gasto total en un rango de meses, en español: «¿Cuánto gasté entre…?» se va a «Gastos hormiga» si el libro la tiene. Se pregunta «¿Cuánto se me fue entre…?». */
import { makeNamer } from "@/lib/faro/defaults.ts";
import type { Mano } from "./manos.ts";
import { pliega } from "../tajadas-oido/manos.ts";
/** Nombres de categoría que el libro usa en más de un cajón. */
export function dobles(libro: any): string[] {
  const N = makeNamer(libro.structure, libro.settings?.lang ?? "es"), m = new Map<string, Set<string>>();
  for (const x of Object.values(libro.months ?? {}) as any[]) for (const l of x.lines ?? []) if (l.categoryId && !String(l.kind).startsWith("income")) { const n = pliega(N.cat(l.categoryId) ?? "").trim(); if (n) m.set(n, (m.get(n) ?? new Set()).add(l.categoryId)); }
  return [...m].filter(([, ids]) => ids.size > 1).map(([n]) => n);
}
export function corrige<T extends { pregunta: string | null; por?: string; calla?: string }>(m: T, dos: string[]): T {
  if (!m.pregunta) return m; const z = pliega(m.pregunta); if (dos.some((n) => new RegExp(`\\b(?:en|de|on) ${n}\\b`).test(z))) return { ...m, pregunta: null, por: "categoría en dos cajones", calla: "categoría en dos cajones" };
  return { ...m, pregunta: m.pregunta.replace(/^¿Cuánto gasté (?=entre (?!el \d))/, "¿Cuánto se me fue ") };
}
export type { Mano };
