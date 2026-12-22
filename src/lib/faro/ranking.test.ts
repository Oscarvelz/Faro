/* EL RANKING Y LAS COMPARACIONES (Paso 3, frente del cubo 2,
 * cuarto corte, 2026-12-22): la compleción de la familia sobre
 * libroPrueba entero, hoy fijo 2026-11-28. Extremos ya servía el
 * gasto más grande sin alcance en español (la Renta, $950 del 3
 * de noviembre); esta batería guarda las formas que callaban o
 * servían otro dato: la inglesa, la de alcance (Alimentos: el
 * Súper de $95, nunca la Renta global), la categoría que más se
 * llevó (esta semana Créditos $485 de $691.50; en noviembre
 * Casa $1,085.99) y la que más creció (Remesas, de $150 a $730),
 * y la deuda más grande en inglés (Banco Nacional, $6,015, por
 * ranking y no por la lectura del costo). El alcance que no
 * resuelve («servicios», que este libro no trae como categoría)
 * cede, y las formas que la casa ya sirve no se mueven. */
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

describe("ranking · la compleción de la familia", () => {
  test("la forma inglesa del gasto más grande, con la misma cifra de extremos", () => {
    const r = pregunta(libroPrueba(), "what was my most expensive purchase this month", "en");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "extremos");
      assert.ok(r.verdict.includes("$950"), r.verdict);
    }
  });
  test("el alcance manda: el de Alimentos es el Súper de $95, no la Renta", () => {
    const r = pregunta(libroPrueba(), "what was the biggest food expense", "en");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("$95"), r.verdict);
      assert.ok(!r.verdict.includes("$950"), r.verdict);
    }
    const g = pregunta(libroPrueba(), "biggest grocery purchase?", "en");
    assert.equal(g.kind, "answer");
    if (g.kind === "answer") assert.ok(g.verdict.includes("$95"), g.verdict);
  });
  test("el alcance que no resuelve cede: «servicios» no fuerza el global", () => {
    const r = pregunta(libroPrueba(), "servicios, cual fue el mas caro");
    assert.equal(r.kind, "unknown");
  });
  test("la categoría que más se llevó, por semana y por mes nombrado", () => {
    const s = pregunta(libroPrueba(), "which category got the most this week", "en");
    assert.equal(s.kind, "answer");
    if (s.kind === "answer") {
      assert.ok(s.verdict.includes("$485"), s.verdict);
      assert.ok(s.verdict.includes("$691.50"), s.verdict);
    }
    const n = pregunta(libroPrueba(), "in november which category took most of my money", "en");
    assert.equal(n.kind, "answer");
    if (n.kind === "answer") assert.ok(n.verdict.includes("$1,085.99"), n.verdict);
  });
  test("la que más creció, con sus dos cifras", () => {
    const r = pregunta(libroPrueba(), "which category grew the most", "en");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "comparar");
      assert.ok(r.verdict.includes("$150"), r.verdict);
      assert.ok(r.verdict.includes("$730"), r.verdict);
      assert.ok(r.verdict.includes("+$580"), r.verdict);
    }
  });
  test("la deuda más grande en inglés sale por ranking, no por el costo", () => {
    const r = pregunta(libroPrueba(), "which debt is the biggest", "en");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "ranking");
      assert.ok(r.verdict.includes("$6,015"), r.verdict);
    }
  });
  test("lo que la casa ya sirve no se mueve", () => {
    const e = pregunta(libroPrueba(), "cual fue el gasto mas grande de este mes");
    assert.equal(e.kind, "answer");
    if (e.kind === "answer") assert.ok(e.verdict.includes("Tu gasto más grande este mes fue «Renta»: $950"), e.verdict);
    const d = pregunta(libroPrueba(), "cual es la deuda mas grande");
    assert.equal(d.kind, "answer");
    if (d.kind === "answer") assert.ok(d.verdict.includes("Donde más debes es con Banco Nacional: $6,015"), d.verdict);
  });
});
