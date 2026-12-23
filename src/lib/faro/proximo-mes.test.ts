/* EL PRÓXIMO COBRO Y EL MES NOMBRADO (Paso 3, frente del cubo 2,
 * octavo corte, 2026-12-22) — la batería del corte: la
 * proyección de los vencimientos a un mes nombrado desde los
 * días declarados, la forma escueta de suscripciones y la falta
 * del nombre sin deuda. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba.ts";
import type { LedgerState } from "./types.ts";

function una(state: LedgerState, lang: "es" | "en", raw: string) {
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-pm", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  return answerBankQuestion(state, "2026-11", lang, names, raw, ctx, HOY_PRUEBA);
}

test("C2319: lo que vence en diciembre, proyectado por los días declarados", () => {
  const r = una(libroPrueba(), "es", "q vence en diciembre");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$1,760.94"), r.verdict);
    assert.ok(r.verdict.includes("Visa $25"), r.verdict);
    assert.ok(r.verdict.includes("$285"), r.verdict);
    assert.ok(r.verdict.includes("Renta $950"), r.verdict);
    assert.ok(!r.verdict.includes("Chase $300"), r.verdict);
    assert.ok(r.verdict.includes("no está en esta cuenta"), r.verdict);
  }
});

test("la proyección rueda al mes siguiente nombrado: enero", () => {
  const r = una(libroPrueba(), "es", "que vence en enero");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("enero de 2027"), r.verdict);
    assert.ok(r.verdict.includes("$1,760.94"), r.verdict);
  }
});

test("un mes pasado no se proyecta: cede", () => {
  const r = una(libroPrueba(), "es", "q vence en octubre");
  assert.ok(!(r.kind === "answer" && r.family === "agenda" && r.verdict.includes("lo conocido")), r.kind === "answer" ? r.verdict : r.kind);
});

test("C0739: la forma escueta de suscripciones sirve el mes", () => {
  const r = una(libroPrueba(), "en", "subscriptions this month");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$99.95"), r.verdict);
    assert.ok(r.verdict.includes("6 movements"), r.verdict);
  }
});

test("C2660: el nombre sin deuda recibe la falta de la casa", () => {
  const r = una(libroPrueba(), "en", "when do i have to pay don ramon");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.equal(r.family, "deudas");
    assert.ok(r.verdict.includes("not in your book"), r.verdict);
    assert.ok(r.verdict.includes("Ramon"), r.verdict);
  }
});

test("la proyección no deja marco de rango futuro: las hijas de alberca servirían $0 como total", () => {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-pm3", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  const madre = answerBankQuestion(state, "2026-11", "es", names, "q vence en diciembre", ctx, HOY_PRUEBA);
  assert.equal(madre.kind, "answer");
  if (madre.kind === "answer") {
    const f = (madre as unknown as { frame?: unknown }).frame;
    assert.equal(f, undefined);
  }
});

test("las formas con dueño no caen en la falta: la tarjeta, el pronombre, la clase", () => {
  for (const q of ["cuando me toca pagar la tarjeta", "cuando termino de pagar mis deudas"]) {
    const r = una(libroPrueba(), "es", q);
    assert.ok(!(r.kind === "answer" && r.family === "deudas" && r.verdict.includes("no tienes una deuda anotada")), `${q} => ${r.kind === "answer" ? r.verdict : r.kind}`);
  }
  const en = una(libroPrueba(), "en", "when do i have to pay him");
  assert.ok(!(en.kind === "answer" && en.family === "deudas" && en.verdict.includes("no debt recorded")), en.kind === "answer" ? en.verdict : en.kind);
});

test("el nombre que sí resuelve no recibe la falta: el préstamo de Alvin sigue su camino", () => {
  const r = una(libroPrueba(), "en", "when do i have to pay alvin");
  assert.ok(!(r.kind === "answer" && r.family === "deudas" && r.verdict.includes("no debt recorded")), r.kind === "answer" ? r.verdict : r.kind);
});
