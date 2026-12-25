/* LIBROS DE CARGO · los del taller, y en algunos un cobro repetido este mes: mismo concepto, mismo monto, el mismo día o unos días después. */
import { CON, HOY, LIBROS, PILOTOS, TODOS, libroDe as base, type Libro } from "../../taller/libros.ts"; export { HOY, LIBROS, PILOTOS, TODOS, type Libro };
/** Concepto que se repite, qué línea del mes, y cuántos días después. */
export const DOBLE: Record<string, [string, number, number]> = { T1: ["taxi", 0, 2], T2: ["cine", 1, 0], T4: ["medicinas", 0, 0], T5: ["cerveza", 1, 1], C1: ["pan", 0, 0] };
export function libroDe(L: Libro): any { const s = base(L), d = DOBLE[L.id]; if (!d) return s; const ls = s.months["2026-11"].lines, g = ls.filter((x: any) => x.concept === (CON as any)[d[0]][L.lang])[d[1]], f = `2026-11-${String(+g.bookedOn.slice(8) + d[2]).padStart(2, "0")}`; ls.push({ ...g, id: g.id + "-r", seriesId: g.id + "-r", history: [{ ...g.history[0], id: g.id + "-rc", date: f }], bookedOn: f }); return s; }
