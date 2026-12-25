/* LIBROS SINTÉTICOS de la mina de factibilidad. Gente y cifras inventadas. F* = examen; Q* = piloto. Reusa libroDe y suma de ../../mina-oido/examen/libros.ts. */
import { HOY, libroDe, suma, type Hecho, type Lang, type Libro } from "../../mina-oido/examen/libros.ts";
export { HOY, libroDe, type Lang, type Libro };
export const LIBROS: Libro[] = [];
function B(id: string, lang: Lang, cur: "NIO" | "USD", tasa: number, gas: [string, number[], number][], fte: [string, number[], number][]) {
  const H: Hecho[] = []; for (const [op, G] of [["gasto", gas], ["ingreso", fte]] as const) ["2026-08", "2026-09", "2026-10", "2026-11"].forEach((m, i) => G.forEach(([k, ds, b], c) => ds.forEach((d, j) => H.push({ f: `${m}-${String(d).padStart(2, "0")}`, op, k, amt: b + i * 7 + j * 13 + c * 5 }))));
  LIBROS.push({ id, lang, cur, tasa, H, gas: gas.map((x) => x[0]), fte: fte.map((x) => x[0]), debo: [], medeben: [] });
}
B("F1", "es", "NIO", 36.62, [["luz", [6], 940], ["gasolina", [4, 12, 18], 780], ["medicinas", [9], 615]], [["sueldo", [1, 15], 8900]]);
B("F2", "es", "USD", 36.75, [["colegio", [3], 185], ["pan", [2, 9, 16], 8], ["taxi", [5, 17], 12]], [["consultoria", [7, 14], 310], ["reposteria", [11], 95]]);
B("F3", "es", "NIO", 36.55, [["muebles", [13], 9400], ["luz", [5], 760], ["cerveza", [7, 14], 240]], [["ventas", [4, 10, 16], 3050]]);
B("F4", "en", "USD", 36.8, [["luz", [8], 96], ["gasolina", [3, 11, 17], 42], ["gimnasio", [2], 55]], [["sueldo", [1, 15], 1130]]);
B("F5", "en", "NIO", 36.6, [["colegio", [4], 3100], ["jabon", [6, 15], 130], ["taxi", [10, 18], 95]], [["ventas", [2, 9, 14], 4200], ["pension", [3], 5600]]);
B("F6", "en", "USD", 36.7, [["muebles", [12], 340], ["medicinas", [5, 16], 38]], [["reposteria", [4, 13], 265]]);
B("Q1", "es", "USD", 36.9, [["gasolina", [6, 15], 31], ["cine", [8], 17]], [["sueldo", [2, 16], 540]]);
B("Q2", "en", "NIO", 36.4, [["luz", [7], 820], ["pan", [3, 10], 60]], [["ventas", [5, 12], 3600]]);
/** Lo que queda del mes, en centavos de la moneda del libro. Sin motor. */
export const queda = (L: Libro) => suma(L, "ingreso", "2026-11-01", HOY) - suma(L, "gasto", "2026-11-01", HOY);
