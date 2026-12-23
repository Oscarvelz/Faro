/* LOS GRANOS DE DÍA Y SEMANA DEL MES (Paso 3, frente del cubo 2,
 * séptimo corte, 2026-12-22) — la batería del corte: el día
 * nombrado antes que la confirmación lo lea como monto, el cero
 * verdadero del día sin movimientos, la semana del mes por
 * bloques del calendario, la hija de cada día tras la
 * confirmación de ayer y el día más grande del mes. Las sesiones
 * corren como el campo: contexto y pregunta, con el marco y la
 * conversación hilados como los hila mide-campo. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba.ts";
import type { LedgerState } from "./types.ts";

function sesion(state: LedgerState, lang: "es" | "en") {
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-granos", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let frame: never = null as never;
  let convo: never = null as never;
  return (raw: string) => {
    const fu = frame ? answerFollowUp(state, "2026-11", lang, names, raw, ctx, HOY_PRUEBA, frame) : null;
    const r = fu ?? answerBankQuestion(state, "2026-11", lang, names, raw, ctx, HOY_PRUEBA, undefined, undefined, [], convo, frame);
    const k = (r as { kind: string }).kind;
    if (k === "answer" || k === "ask" || k === "honest" || k === "falta") {
      frame = ((r as { frame?: never }).frame ?? frame) as never;
      convo = (fu ? convoAfterFollowUp(state, "2026-11", names, convo, raw, HOY_PRUEBA, r as never) : (r as { convo?: never }).convo ?? null) as never;
    }
    return r;
  };
}

test("el día 15 no es un monto: sirve su gasto, $730", () => {
  const t = sesion(libroPrueba(), "en");
  const r = t("what did i spend on the 15th");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.equal(r.family, "historia");
    assert.ok(r.verdict.includes("$730"), r.verdict);
    assert.ok(!r.verdict.includes("not $15"), r.verdict);
  }
});

test("el 24 de diciembre sirve su día, y el 25 su cero verdadero", () => {
  const t = sesion(libroPrueba(), "es");
  const r = t("que gaste el 24 de diciembre");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$27.50"), r.verdict);
    assert.ok(r.verdict.includes("24 de diciembre de 2025"), r.verdict);
  }
  const h = t("y el 25");
  assert.equal(h.kind, "answer");
  if (h.kind === "answer") {
    assert.ok(h.verdict.includes("no salió nada"), h.verdict);
    assert.ok(h.verdict.includes("25 de diciembre de 2025"), h.verdict);
  }
});

test("december 24 in english, and the 25th", () => {
  const t = sesion(libroPrueba(), "en");
  const r = t("what did i spend on december 24");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$27.50"), r.verdict);
  const h = t("and the 25th");
  assert.equal(h.kind, "answer");
  if (h.kind === "answer") assert.ok(h.verdict.includes("nothing went out"), h.verdict);
});

test("la semana del mes en entradas: segunda contra primera, y la tercera", () => {
  const t = sesion(libroPrueba(), "es");
  const r = t("cuanto entre en la segunda semana del mes y en la primera");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$1,150"), r.verdict);
    assert.ok(r.verdict.includes("segunda semana"), r.verdict);
    assert.ok(r.verdict.includes("primera semana"), r.verdict);
  }
  const h = t("y la tercera semana");
  assert.equal(h.kind, "answer");
  if (h.kind === "answer") {
    assert.ok(h.verdict.includes("tercera semana"), h.verdict);
    assert.ok(h.verdict.includes("$0"), h.verdict);
  }
});

test("la semana del mes en gasto: primera y segunda, y la tercera", () => {
  const t = sesion(libroPrueba(), "es");
  const r = t("cuanto gaste la primera semana del mes y la segunda");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$1,323.49"), r.verdict);
    assert.ok(r.verdict.includes("$390.97"), r.verdict);
  }
  const h = t("y la tercera semana");
  assert.equal(h.kind, "answer");
  if (h.kind === "answer") assert.ok(h.verdict.includes("$973.48"), h.verdict);
});

test("cada día tras la confirmación de ayer: las dos cifras de Transporte", () => {
  const t = sesion(libroPrueba(), "es");
  t("ayer gaste mas en transporte?");
  const r = t("cuanto en cada dia");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("Transporte"), r.verdict);
    assert.ok(r.verdict.includes("hoy $0"), r.verdict);
    assert.ok(r.verdict.includes("ayer $0"), r.verdict);
  }
});

test("la hija desnuda de la semana: «y la tercera» sobre el bloque servido", () => {
  const t = sesion(libroPrueba(), "es");
  t("cuanto gaste la primera semana del mes y la segunda");
  const h = t("y la tercera");
  assert.equal(h.kind, "answer");
  if (h.kind === "answer") assert.ok(h.verdict.includes("$973.48"), h.verdict);
});

test("el día más grande del mes: el 3 de noviembre, $950", () => {
  const t = sesion(libroPrueba(), "en");
  const r = t("and what day was the biggest");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.equal(r.family, "ranking");
    assert.ok(r.verdict.includes("November 3"), r.verdict);
    assert.ok(r.verdict.includes("$950"), r.verdict);
  }
});

test("el día que aún no llega se dice, no se inventa", () => {
  const t = sesion(libroPrueba(), "en");
  const r = t("what did i spend on the 30th");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("has not come yet"), r.verdict);
});
