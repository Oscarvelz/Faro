/* LIBROS: los ocho de ../../nada con el gasto fijo de la casa llamado como toque en cada fila («Alquiler» pasa a «Pasaje», «Hipoteca»…). En mis exámenes de antes no había ninguno: por eso no vi el defecto. */
import { HOY, LIBROS, libroDe } from "../../nada/examen/libros.ts"; export { HOY, LIBROS };
export const libroCon = (id: string, c: string): any => { const l = (LIBROS as any[]).find((x) => x.id === id)!; return JSON.parse(JSON.stringify(libroDe(l)).replaceAll(`"${l.lang === "es" ? "Alquiler" : "Rent"}"`, JSON.stringify(c[0].toUpperCase() + c.slice(1)))); };
/** Lo que salió por ese concepto entre dos fechas, en centavos, sumando las líneas del libro. */
export const salio = (B: any, c: string, de: string, a: string): number => Object.values(B.months).flatMap((m: any) => m.lines).filter((l: any) => l.bookedOn && l.concept.toLowerCase() === c.toLowerCase() && l.bookedOn >= de && l.bookedOn <= a).reduce((s: number, l: any) => s + l.amountMinor, 0);
