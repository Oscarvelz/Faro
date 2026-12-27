import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { stampLine } from "./sign.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";
import type { Line } from "./types.ts";

/* LAS ESPECIES 19 Y 20 DEL LIBRO NUEVO: EL LIBRO COMPARTIDO
 * POR PERSONA. La firma de autoría (Pieza C4) se lee para
 * las cifras: el firmante nombrado sirve su bolsa, «yo» es
 * el complemento del nombrado entre lo firmado, «quién
 * anotó el concepto» se lee de la firma de sus líneas en
 * el período, el reparto parte el gasto conjunto, y el
 * nombre que no firma recibe su falta. Sin dos firmas de
 * persona, el lector cede entero. */

function libroFirmado() {
  const s = libroPrueba();
  const mk = (over: Partial<Line>): Line => ({
    id: `f-${Math.random()}`, monthKey: KEY_PRUEBA, currency: "USD", active: true, bookedOn: "2026-11-05",
    subId: "", kind: "expense-variable", amountMinor: 0, concept: "", categoryId: "", ...over,
  } as Line);
  const tomas = stampLine(mk({ concept: "Gasolina", amountMinor: 7000, bookedOn: "2026-11-05" }), { id: "cuenta-otro", name: "Tomás" });
  const juliaG = stampLine(mk({ concept: "Gasolina", amountMinor: 3000, bookedOn: "2026-11-06" }), { id: "cuenta-duena", name: "Julia" });
  const juliaS = stampLine(mk({ concept: "Salario", amountMinor: 50000, kind: "income-variable", bookedOn: "2026-11-03" }), { id: "cuenta-duena", name: "Julia" });
  s.months[KEY_PRUEBA]!.lines.push(tomas, juliaG, juliaS);
  return s;
}
const ctx = (s = libroFirmado()): any => ({ ledger: s, lang: "es", today: HOY_PRUEBA, display: "USD", makeId: () => "fc", now: `${HOY_PRUEBA}T12:00:00.000Z` });
const ask = (q: string, s = libroFirmado()) => answerBankQuestion(s, KEY_PRUEBA, "es", makeNamer(s.structure, "es"), q, ctx(s), HOY_PRUEBA) as any;

test("la pregunta por la nota es de la puerta de notas, no de este lector", () => {
  const s = libroFirmado();
  const l = s.months[KEY_PRUEBA]!.lines.find((x) => x.concept === "Gasolina" && x.byName === "Tomás")!;
  (l as any).note = "para el viaje";
  const v = ask("¿qué puse en la nota de ese gasto?", s).verdict as string;
  assert.ok(v.includes("para el viaje"), v);
  assert.ok(!/Tomás gastó/.test(v), v);
});

test("el firmante nombrado sirve su bolsa, y con su concepto", () => {
  assert.match(ask("¿cuánto gastó Tomás este mes?").verdict, /Tomás gastó \$70 en este mes \(1 gasto\)/);
  assert.match(ask("¿cuánto gastó Tomás en gasolina este mes?").verdict, /Tomás gastó \$70/);
  assert.match(ask("¿cuánto gastó mi esposo este mes?").verdict, /Tomás gastó \$70/);
});

test("lo mío solo es el complemento firmado del nombrado", () => {
  assert.match(ask("¿cuánto gasté yo solo este mes?").verdict, /Tú, sin contar a Tomás, gastaste \$30 en este mes/);
  assert.match(ask("¿cuánto gasté yo, sin contar a Tomás, este mes?").verdict, /gastaste \$30/);
});

test("quién anotó el concepto: la firma de sus líneas en el período, con sumas", () => {
  const r = ask("¿quién anotó la gasolina este mes?");
  assert.match(r.verdict, /«Gasolina» en este mes lo anotó Tomás \(\$70, 1 línea\) y Julia \(\$30, 1 línea\)/);
});

test("quién gastó más, la diferencia y el reparto", () => {
  assert.match(ask("¿quién gastó más este mes, Tomás o yo?").verdict, /Tomás gastó más en este mes: \$70 contra tus \$30/);
  assert.match(ask("¿cuánto más que Tomás gasté yo este mes?").verdict, /Gastaste \$40 menos que Tomás en este mes/);
  /* el gasto conjunto de noviembre: 3.434,44 del libro más 100 firmados */
  assert.match(ask("si partimos los gastos a la mitad, ¿cuánto me toca este mes?").verdict, /suman \$3,534\.44 entre los dos; a la mitad, te tocan \$1,767\.22/);
});

test("el nombre que no firma recibe su falta, no el total del libro", () => {
  const r = ask("¿cuánto gastó Ramiro este mes?");
  assert.match(r.verdict, /Ramiro no anota en este libro: quienes firman aquí son «Tomás» y «Julia»/);
});

test("sin dos firmas de persona, el lector cede: el libro personal no cambia", () => {
  const s = libroPrueba();
  const r = answerBankQuestion(s, KEY_PRUEBA, "es", makeNamer(s.structure, "es"), "¿cuánto gastó Tomás este mes?", ctx(s), HOY_PRUEBA) as any;
  assert.doesNotMatch(r.verdict ?? "", /Tomás gastó \$/);
  assert.doesNotMatch(r.verdict ?? "", /no anota en este libro/);
});
