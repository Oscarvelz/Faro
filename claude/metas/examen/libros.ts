/* Los libros de ../../nada, sin tocarlos, y la verdad de una meta: lo que falta (la meta menos lo guardado) entre los meses que quedan. Sale de las líneas del libro. Montos en centavos. */
export { HOY, LIBROS, PILOTOS, TODOS, libroDe } from "../../nada/examen/libros.ts";
export const guardado = (B: any): number => (Object.values(B.months) as any[]).flatMap((m) => m.lines).filter((l: any) => l.bookedOn && l.categoryId === "f-ahorro").reduce((s: number, l: any) => s + l.amountMinor, 0);
export const verdad = (B: any, meta: number, n: number) => ({ t: "meta", minor: Math.round((meta - guardado(B)) / n), falta: meta - guardado(B), n });
