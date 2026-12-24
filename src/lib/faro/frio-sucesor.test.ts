// @ts-nocheck
/* LAS ESPECIES DE FRÍO DEL CORTE SUCESOR (clase 5):
 * las tres especies nombradas por el acta de cierre del
 * examen, reproducidas sobre el libro de la casa y
 * servidas por lectores que declaran, en frío y de un
 * turno: lo devuelto (sobre los préstamos dados), el
 * pagado impersonal del préstamo nombrado y el total
 * prestado. Las verdades son las del libro de prueba:
 * a Carlos se le prestaron $800, devolvió $500 y quedan
 * $300; del préstamo del carro se han pagado $5,985. */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

function pregunta(p: string, lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: "2026-11-28T12:00:00.000Z" };
  return answerBankQuestion(state, KEY_PRUEBA, lang, names, p, ctx as any, HOY_PRUEBA);
}

test("lo devuelto se sirve de los préstamos dados, con su persona", () => {
  const r = pregunta("cuanto me ha devuelto carlos");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$500"), r.verdict);
    assert.ok(r.verdict.includes("$800"), r.verdict);
    assert.ok(r.verdict.includes("$300"), r.verdict);
  }
  const r2 = pregunta("how much has carlos paid back", "en");
  assert.equal(r2.kind, "answer");
  if (r2.kind === "answer") assert.ok(r2.verdict.includes("$500"), r2.verdict);
});

test("lo devuelto sin persona sirve el total de los préstamos dados", () => {
  const r = pregunta("cuanto me han devuelto");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$500"), r.verdict);
});

test("lo devuelto sobre un préstamo que el usuario paga dice la dirección verdadera", () => {
  const r = pregunta("cuanto me ha devuelto alvin");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$150"), r.verdict);
    assert.ok(!/te ha devuelto/i.test(r.verdict), "no invierte la dirección: " + r.verdict);
  }
});

test("el pagado impersonal del préstamo nombrado no cae en la categoría", () => {
  const r = pregunta("cuanto se ha pagado del prestamo del carro");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$5,985"), r.verdict);
    assert.ok(!/gastaste \$0 en Carro/.test(r.verdict), "la cifra de la categoría no es la respuesta: " + r.verdict);
  }
});

test("el total prestado se sirve de los préstamos dados", () => {
  const r = pregunta("cuanto he prestado en total");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$800"), r.verdict);
    assert.ok(r.verdict.includes("$300"), r.verdict);
  }
  const r2 = pregunta("how much have i lent in total", "en");
  assert.equal(r2.kind, "answer");
  if (r2.kind === "answer") assert.ok(r2.verdict.includes("$800"), r2.verdict);
});
