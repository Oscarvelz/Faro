import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyBankQuestion, answerBankQuestion } from "./ask2.ts";
import { parseRelato } from "./relato.ts";
import { esEmisionMixta, partirEmisionMixta } from "./mixta.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

/* LA EMISIÓN MIXTA (especie 8 del libro nuevo):
 * el turno trae actos y una pregunta en el mismo respiro.
 * La forma mixta va al camino del relato por el
 * clasificador; el relato parte la emisión, asienta los
 * actos y compone la respuesta en el eco: la pregunta
 * contestada sobre el libro asentado, los actos nombrados
 * aparte como borradores por confirmar que no entran en
 * la cifra, y la respuesta que saldría con ellos. */

const names = (s = libroPrueba()) => makeNamer(s.structure, "es");
const ctx = (s = libroPrueba()): any => ({ ledger: s, lang: "es", today: HOY_PRUEBA, display: "USD", makeId: () => "mt", now: `${HOY_PRUEBA}T12:00:00.000Z` });

test("la forma mixta se reconoce y la pura no se toca", () => {
  assert.equal(esEmisionMixta("Gasté 230 en despensa y gasté 95 en gasolina. ¿cuánto llevo gastado este mes?"), true);
  assert.equal(esEmisionMixta("¿cuánto llevo gastado este mes? Gasté 230 en despensa y gasté 95 en gasolina."), true);
  assert.equal(esEmisionMixta("gasté 230 en despensa y gasté 95 en gasolina y cuánto llevo gastado este mes"), true);
  assert.equal(esEmisionMixta("Me pagaron 1400 de salario y le presté 230 a Ramiro. ¿cuánto llevo gastado este mes?"), true);
  /* la pregunta con cifra propia es suya: factibilidad */
  assert.equal(esEmisionMixta("gasté 200 en el súper, ¿puedo gastar 100 más?"), false);
  /* la pregunta subordinada no es emisión mixta */
  assert.equal(esEmisionMixta("¿cuánto gasté en el restaurante donde pagué 200 ayer?"), false);
  assert.equal(esEmisionMixta("cuanto gaste en el restaurante donde pague 200 ayer"), false);
  /* la conversión cita la cifra de los actos: no es mixta */
  assert.equal(esEmisionMixta("gasté 200 en el súper, ¿cuánto es en dólares?"), false);
  /* el dictado puro no trae pregunta */
  assert.equal(esEmisionMixta("gasté 230 en despensa y gasté 95 en gasolina"), false);
  /* el condicional es la pregunta hipotética del banco */
  assert.equal(esEmisionMixta("Si gasto 30 en golosinas y 50 en comida, ¿cuánto me queda?"), false);
  assert.equal(classifyBankQuestion("Si gasto 30 en golosinas y 50 en comida, ¿cuánto me queda?").isQuestion, true);
  assert.equal(partirEmisionMixta("gasté 230 en despensa").pregunta, null);
});

test("el clasificador manda la mixta al relato y deja la pura en pregunta", () => {
  assert.equal(classifyBankQuestion("Gasté 230 en despensa y gasté 95 en gasolina. ¿cuánto llevo gastado este mes?").isQuestion, false);
  assert.equal(classifyBankQuestion("¿cuánto llevo gastado este mes?").isQuestion, true);
  assert.equal(classifyBankQuestion("gasté 230 en despensa y gasté 95 en gasolina").isQuestion, false);
});

test("el relato mixto: borradores enteros y la pregunta contestada en el eco", () => {
  const s = libroPrueba();
  const r: any = parseRelato(s, KEY_PRUEBA, "es", names(s), "Gasté 230 en despensa y gasté 95 en gasolina. ¿cuánto llevo gastado este mes?", HOY_PRUEBA);
  assert.equal(r.kind, "drafts");
  assert.equal(r.drafts.length, 2);
  assert.deepEqual(r.drafts.map((d: any) => [d.concept, d.amountMinor]), [["Despensa", 23000], ["Gasolina", 9500]]);
  /* la cifra del libro asentado (sin los actos): 3.149,44 */
  assert.match(r.echo, /gastaste \$2,649\.44 y C\$18,312\.15/); // forma de la ley 41 (ENMIENDA DE CANON 1.3.1188)
  /* los actos nombrados aparte, por confirmar */
  assert.match(r.echo, /Aparte, me dictaste 2 movimientos por \$325 \(Despensa, Gasolina\) que están por confirmar: no entran en esa cifra\./);
  /* y la respuesta contando los que acabas de dictar */
  assert.match(r.echo, /Contando los que acabas de dictar: En este mes gastaste \$2,974\.44 y C\$18,312\.15 \(34 gastos\)\. En total, convertido a dólares con la tasa de tu libro \(36\.6243 córdobas por dólar\), son \$3,474\.44/); // forma de la ley 41 (ENMIENDA DE CANON 1.3.1188)
  assert.match(r.echo, /¿Lo asiento así\?/);
});

test("la pregunta por un concepto dictado: el aparte nombra su suma dictada", () => {
  const s = libroPrueba();
  const r: any = parseRelato(s, KEY_PRUEBA, "es", names(s), "Gasté 230 en despensa y gasté 95 en gasolina. ¿cuánto llevo en gasolina este mes?", HOY_PRUEBA);
  assert.equal(r.kind, "drafts");
  assert.match(r.echo, /De lo dictado, \$95 es de Gasolina\./);
});

test("la pregunta en medio y la pegada componen igual", () => {
  const s = libroPrueba();
  for (const q of [
    "Gasté 230 en despensa, ¿cuánto llevo gastado este mes? y gasté 95 en gasolina",
    "gasté 230 en despensa y gasté 95 en gasolina y cuánto llevo gastado este mes",
    "¿cuánto llevo gastado este mes? Gasté 230 en despensa y gasté 95 en gasolina.",
  ]) {
    const r: any = parseRelato(s, KEY_PRUEBA, "es", names(s), q, HOY_PRUEBA);
    assert.equal(r.kind, "drafts", q);
    assert.equal(r.drafts.length, 2, q);
    assert.match(r.echo, /gastaste \$2,649\.44 y C\$18,312\.15/, q); // forma de la ley 41 (ENMIENDA 1.3.1188)
  }
});

test("la cede: la pregunta que el banco no contesta sola devuelve el silencio", () => {
  const s = libroPrueba();
  /* la conversión sin la cifra no la contesta el banco:
   * el relato calla y la cascada oye el turno entero */
  const r: any = parseRelato(s, KEY_PRUEBA, "es", names(s), "gasté 200 en el súper, ¿cuánto es en dólares?", HOY_PRUEBA);
  assert.equal(r.kind, "unknown");
  const entera: any = answerBankQuestion(s, KEY_PRUEBA, "es", names(s), "gasté 200 en el súper, ¿cuánto es en dólares?", ctx(s), HOY_PRUEBA);
  assert.equal(entera.kind, "answer");
});

test("el dictado puro y la pregunta pura quedan como estaban", () => {
  const s = libroPrueba();
  const d: any = parseRelato(s, KEY_PRUEBA, "es", names(s), "gasté 230 en despensa y gasté 95 en gasolina", HOY_PRUEBA);
  assert.equal(d.kind, "drafts");
  assert.match(d.echo, /^Esto es lo que entendí:/);
  const a: any = answerBankQuestion(s, KEY_PRUEBA, "es", names(s), "¿cuánto llevo gastado este mes?", ctx(s), HOY_PRUEBA);
  assert.equal(a.kind, "answer");
  assert.match(a.verdict, /\$3,149\.44/);
});
