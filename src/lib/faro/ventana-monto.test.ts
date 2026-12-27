import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

/* LA VENTANA LEÍDA COMO MONTO (especie 10 del libro nuevo):
 * «how much did I spend in the last 2 months?» leía el 2 de
 * la ventana como una cifra afirmada y la pregunta llana
 * salía corregida («it was $6,110, not $2»). La cantidad de
 * la ventana cuenta tiempo, no dinero — la misma doctrina
 * de «hace 3 días» — y la confirmación lee el turno sin
 * ella; la afirmación verdadera, con su monto fuera de la
 * ventana, se sigue corrigiendo. */

const s = () => libroPrueba();
const ctx = (x = s()): any => ({ ledger: x, lang: "en", today: HOY_PRUEBA, display: "USD", makeId: () => "vm", now: `${HOY_PRUEBA}T12:00:00.000Z` });
const ask = (q: string, lang: "en" | "es" = "en") => {
  const x = s();
  return answerBankQuestion(x, KEY_PRUEBA, lang, makeNamer(x.structure, lang), q, { ...ctx(x), lang }, HOY_PRUEBA) as any;
};

test("la ventana en inglés no se lee como monto: la pregunta se contesta llana", () => {
  const r = ask("how much did I spend in the last 2 months?");
  assert.equal(r.kind, "answer");
  /* la historia sirve sin las cuotas (570 de dos meses):
   * 6.043,88 del periodo entero menos las cuotas */
  assert.match(r.verdict, /\$5,473\.88/);
  assert.doesNotMatch(r.verdict, /not \$2\b/);
  const c = ask("how much did I spend on groceries in the last 3 months?");
  assert.equal(c.kind, "answer");
  assert.doesNotMatch(c.verdict, /not \$3\b/);
  const d = ask("how much did I spend in the last 10 days?");
  assert.equal(d.kind, "answer");
  assert.doesNotMatch(d.verdict, /not \$10\b/);
});

test("la ventana en español tampoco afirma", () => {
  const r = ask("¿cuánto gasté en los últimos 2 meses?", "es");
  assert.equal(r.kind, "answer");
  assert.doesNotMatch(r.verdict, /no \$2\b/);
});

test("la afirmación verdadera se sigue corrigiendo: su monto vive fuera de la ventana", () => {
  const r = ask("I spent $50 in the last 2 months, right?");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict, /not \$50/);
  assert.match(r.verdict, /\$6,043\.88/);
});
