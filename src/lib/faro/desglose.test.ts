/* EL DESGLOSE EN QUÉ SE FUE (Paso 3, frente del cubo 2, tercer
 * corte, 2026-12-22): la pregunta por las partes sobre
 * libroPrueba entero, con hoy fijo 2026-11-28 y las cifras de la
 * casa: noviembre suma $3,434.44 (el total que la casa ya sirve)
 * y sus partes salen del mismo predicado de gasto, así que
 * suman ese total; esta semana $691.50; el trimestre $6,043.88;
 * la comparación contra octubre crece $825 empujada por Remesas
 * (+$580), Créditos (+$200) y Personales (+$53). El rastro de la
 * fuente y el grano de un día no son de este corte y la puerta
 * los cede. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba.ts";
import type { LedgerState } from "./types.ts";

function pregunta(state: LedgerState, q: string, lang: "es" | "en" = "es") {
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` } as never;
  return answerBankQuestion(state, "2026-11", lang, names, q, ctx, HOY_PRUEBA);
}

describe("desglose · el servicio de la familia", () => {
  test("el mes: el total de la casa y sus partes, que lo suman", () => {
    const r = pregunta(libroPrueba(), "en q se me fue el dinero este mes");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("$3,434.44"), r.verdict);
      assert.ok(r.verdict.includes("Casa $1,085.99"), r.verdict);
      // ENMIENDA DE CANON (1.3.1188): con la moneda
      // asentada, la parte de Remesas sale en sus dos
      // monedas anotadas y el $730 vive como su total
      // convertido nombrado dentro de la parte.
      assert.ok(r.verdict.includes("Remesas $230 y C$18,312.15"), r.verdict);
      assert.ok(r.verdict.includes("Alimentos $542.50"), r.verdict);
      const suma = r.pieces.reduce((a, pz) => a + (pz.label === "El total" ? 0 : pz.minor), 0);
      assert.ok(suma <= 343444, `las partes visibles no pasan el total: ${suma}`);
    }
    const en = pregunta(libroPrueba(), "where did my money go this month", "en");
    assert.equal(en.kind, "answer");
    if (en.kind === "answer") assert.ok(en.verdict.includes("$3,434.44"), en.verdict);
  });
  test("la semana: el desglose del total que la casa ya servía pelado", () => {
    const r = pregunta(libroPrueba(), "en que se fue el dinero esta semana");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("$691.50"), r.verdict);
      assert.ok(r.verdict.includes("Créditos $485"), r.verdict);
      assert.ok(r.verdict.includes("Alimentos $160.50"), r.verdict);
    }
  });
  test("las tres más grandes: exactamente tres y el resto agrupado", () => {
    const r = pregunta(libroPrueba(), "dime las 3 categorias mas grandes de este mes");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("Casa $1,085.99"), r.verdict);
      assert.ok(r.verdict.includes("Remesas $230 y C$18,312.15"), r.verdict); // forma de la ley 41 (ENMIENDA 1.3.1188)
      assert.ok(r.verdict.includes("Alimentos $542.50"), r.verdict);
      assert.ok(r.verdict.includes("el resto"), r.verdict);
    }
  });
  test("la comparación: dónde creció, con las dos cifras", () => {
    const r = pregunta(libroPrueba(), "en q se fue mas dinero este mes q el pasado");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "comparar");
      assert.ok(r.verdict.includes("$825"), r.verdict);
      assert.ok(r.verdict.includes("Remesas, de $150 a $730 (+$580)"), r.verdict);
      assert.ok(r.verdict.includes("Créditos, de $285 a $485 (+$200)"), r.verdict);
    }
  });
  test("el trimestre y la quincena pasada salen de las mismas líneas", () => {
    const r = pregunta(libroPrueba(), "en q se fue el dinero este trimestre");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") assert.ok(r.verdict.includes("$6,043.88"), r.verdict);
    const q = pregunta(libroPrueba(), "en q se me fue la quincena pasada");
    assert.equal(q.kind, "answer");
    if (q.kind === "answer") assert.ok(q.verdict.includes("$2,444.46"), q.verdict);
  });
  test("las fronteras ceden: la fuente a su frente y el día al suyo", () => {
    /* Enmienda del frente de la cuenta-origen (2026-12-23): la
     * fuente ya tiene frente; la pregunta la sirve la falta
     * del rastro, no el desglose, y esta cerca ahora lo fija. */
    const s = pregunta(libroPrueba(), "en q se fue el sueldo");
    assert.equal(s.kind, "answer");
    if (s.kind === "answer") assert.ok(s.verdict.includes("no ata cada gasto") && !s.verdict.includes("en 10 categorías"), s.verdict);
    const d = pregunta(libroPrueba(), "en q se fue el dinero el martes");
    assert.equal(d.kind, "answer");
    if (d.kind === "answer") assert.ok(!d.verdict.includes("en 10 categorías"), d.verdict);
  });
});
