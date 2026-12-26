import { test } from "node:test"; import assert from "node:assert/strict"; import { HOY, PILOTOS, libroDe } from "../taller2/libros.ts"; import { cuando } from "./pieza.ts"; import { compara, rango, semanal } from "./verdad.ts";
const P = (id: string, q: string): any => { const b = (PILOTOS as any[]).find((x) => x.id === id); return cuando(q, b.lang, HOY, libroDe(b)); }, n = (x: number) => x.toLocaleString("en-US", { minimumFractionDigits: x % 1 ? 2 : 0 }), lleva = (v: string, ...X: string[]) => X.forEach((x) => assert.ok(v.includes(x), `${x} · ${v}`));
test("trozos de mes, fechas con nombre y anoche: la cifra del libro y los días", () => {
  assert.equal(P("K1", "¿cuánto gasté a finales de octubre?").respuesta, `Del 21 al 31 de octubre de 2026 gastaste $${n(rango("K1", "2026-10-21", "2026-10-31").tot)}, en 1 gasto.`);
  lleva(P("K2", "how much did I spend in early November?").respuesta, "From November 1 to 10, 2026 you spent", n(rango("K2", "2026-11-01", "2026-11-10").tot));
  lleva(P("K1", "¿cuánto me entró a finales del mes pasado?").respuesta, "no hay ingresos");
  lleva(P("K2", "how much did I spend at Christmas 2025?").respuesta, "From December 24 to 25, 2025 there are no expenses");
  lleva(P("K2", "last night, how much did I spend in total?").respuesta, "On February 16, 2027", "whole day.");
});
test("días que se repiten, con su media, y la comparación", () => {
  const a = semanal("K1", [5, 6], "2026-10-01", "2026-10-31"), b = semanal("K2", [1]);
  lleva(P("K1", "¿cuánto gasté los fines de semana de octubre?").respuesta, `En los ${a.n} fines de semana`, n(a.tot), `${n(a.med)} por fin de semana`);
  lleva(P("K2", "how much do I spend on Tuesdays?").respuesta, `Over the ${b.n} Tuesdays`, n(b.tot), `${n(b.med)} per Tuesday`);
  for (const [k, q] of [["K1", "¿gasto más los martes?"], ["K2", "do I spend more on Tuesdays?"]]) { const c = compara(k, [1]), r = P(k, q).respuesta; lleva(r, n(c.si), n(c.no)); assert.ok(r.startsWith(c.mas ? (k === "K1" ? "Sí" : "Yes") : "No"), r); }
});
test("calla", () => {
  for (const q of ["¿cuánto voy a gastar a finales de octubre?", "¿cuánto gasté el martes?", "¿cuánto puedo gastar los martes?", "¿cuánto gasté a principios de año?", "¿cuánto me queda hasta fin de mes?", "¿cuánto gasté el fin de semana en café?", "¿cuánto quisiera gastar los martes?"]) assert.equal(P("K1", q), null, q);
  for (const q of ["how much will I spend in late October?", "how much did I spend on Tuesday?", "how much did I spend late in the year?"]) assert.equal(P("K2", q), null, q);
});
