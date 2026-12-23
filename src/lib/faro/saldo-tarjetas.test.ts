/* Batería del corte EL SALDO DE LAS TARJETAS Y EL DESCRIPTOR
 * QUE NO EXISTE (Paso 3, frente de composición, quinto corte,
 * 2026-12-23). Las cadenas se corren con el enhebrado exacto
 * del campo. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "./ask2";
import { makeNamer } from "./defaults";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba";

function cadena(preguntas: string[], lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-st", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let frame: unknown = null;
  let convo: unknown = null;
  let r: ReturnType<typeof answerBankQuestion> | null = null;
  for (const raw of preguntas) {
    const fu = frame ? answerFollowUp(state, "2026-11", lang, names, raw, ctx, HOY_PRUEBA, frame as never, undefined, []) : null;
    r = fu ?? answerBankQuestion(state, "2026-11", lang, names, raw, ctx, HOY_PRUEBA, undefined, undefined, [], convo as never, frame as never);
    if (r.kind === "answer") {
      frame = (r as { frame?: unknown }).frame ?? null;
      convo = fu ? convoAfterFollowUp(state, "2026-11", names, convo as never, raw, HOY_PRUEBA, r) : ((r as { convo?: unknown }).convo ?? null);
    }
  }
  return r!;
}

test("C2584: la hija del balance sirve los saldos de las tarjetas", () => {
  const r = cadena(["this year how much have i paid on the card", "whats the balance now"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$645") && r.verdict.includes("$237") && r.verdict.includes("$882"), r.verdict);
});

test("C2601: el descriptor que no existe sirve la falta que nombra las tarjetas guardadas", () => {
  const r = cadena(["gold card balance?"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("gold") && r.verdict.includes("Visa") && r.verdict.includes("Mastercard"), r.verdict);
});

test("la cerca: el balance de una tarjeta que sí existe no cae en esta puerta", () => {
  const r = cadena(["visa card balance?"], "en");
  assert.ok(!(r.kind === "answer" && r.verdict.includes("don't have any")), r.kind === "answer" ? r.verdict : r.kind);
});

test("la cerca: la hija del balance no se sirve tras una madre que no habla de la tarjeta", () => {
  const r = cadena(["cuanto gaste en comida este mes", "y el balance ahora"]);
  assert.ok(!(r.kind === "answer" && r.family === "deudas"), r.kind === "answer" ? r.verdict : r.kind);
});
