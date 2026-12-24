import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2";
import { makeNamer } from "./defaults";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba";

/* LAS HIJAS DE CAMBIO DE FUENTE Y EL SUELDO EN DOS PERIODOS
 * (frente de la cuenta-origen, cuarto corte, 2026-12-23). El
 * salario del libro es $1,150 por pago, plano; la venta, la
 * beca, el bono y las utilidades no tienen líneas de ingreso. */

function cadena(preguntas: string[], lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let convo: any = null, frame: any = null, r: any = null;
  for (const raw of preguntas) {
    r = answerBankQuestion(state, KEY_PRUEBA, lang, names, raw, ctx as any, HOY_PRUEBA, undefined, undefined, [], convo, frame);
    if (r.kind === "answer") { convo = r.convo ?? null; frame = r.frame ?? null; }
  }
  return r;
}

test("C0009: el cambio desnudo a las ventas sirve la falta de la fuente nueva", () => {
  const r = cadena(["de cuanto fue el sueldo", "y de las ventas?"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("venta"), r.verdict);
});

test("C0514: el cambio en inglés sirve la misma falta", () => {
  const r = cadena(["how much was the paycheck", "and from sales? pls"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("sale"), r.verdict);
});

test("C0743: el cambio de día sobre la madre de ventas sirve su falta", () => {
  const r = cadena(["food sales on saturdays", "and sundays"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("sale"), r.verdict);
});

test("C0398: el por separado nombra el aguinaldo y las utilidades, una por una", () => {
  const r = cadena(["cuanto recibi de aguinaldo y de utilidades", "por separado"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("aguinaldo") || r.verdict.includes("bono"), r.verdict);
    assert.ok(r.verdict.includes("utilidades"), r.verdict);
    assert.ok(r.verdict.includes("por separado"), r.verdict);
  }
});

test("C0905: el separately en inglés nombra el bono y la utilidad", () => {
  const r = cadena(["how much did i get from the bonus and profit sharing", "separately"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("bonus"), r.verdict);
    assert.ok(r.verdict.includes("profit sharing"), r.verdict);
  }
});

test("C1971: el sueldo en dos periodos sirve la igualdad leída de los pagos", () => {
  const r = cadena(["salary last pay period and this one"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$1,150"), r.verdict);
    assert.ok(r.verdict.includes("same"), r.verdict);
  }
});

test("C1972: la hija del aumento sirve la misma comparación", () => {
  const r = cadena(["salary last pay period and this one", "did i get a raise"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("no raise"), r.verdict);
});

test("la cerca: un periodo solo nombrado no es la comparación de dos periodos", () => {
  const r = cadena(["what salary came in for me in the april pay period"], "en");
  if (r.kind === "answer") assert.ok(!r.verdict.includes("both periods"), r.verdict);
});

test("la cerca: la comparación de sueldo por meses de la casa no cae en esta puerta", () => {
  const r = cadena(["salary this month vs last"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(!r.verdict.includes("no raise recorded"), r.verdict);
});
