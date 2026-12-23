/* Batería del corte LAS HIJAS DE DEUDAS Y LAS PARCIALES DE
 * VENCIMIENTOS (Paso 3, frente de composición, cuarto corte,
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
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-hdv", now: `${HOY_PRUEBA}T12:00:00.000Z` };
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

test("C2097: la exclusión como continuación sirve el total sin la tarjeta", () => {
  const r = cadena(["cuanto debo en total si sumo todo lo pendiente", "y sin contar la tarjeta"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$6,315") && r.verdict.includes("$882"), r.verdict);
    assert.ok(!r.verdict.includes("no logro aplicarlo"), r.verdict);
  }
});

test("C2112: la comparación responde cuál vence antes, con las dos fechas y montos", () => {
  const r = cadena(["q vence antes, la tarjeta o la renta"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    /* En el libro la Mastercard venció el 25 de noviembre ($15,
     * ciclo sin pagar) y la renta corre el 3 de diciembre
     * ($950): vence antes la tarjeta, y vencida se dice. */
    assert.ok(r.verdict.includes("Vence antes la tarjeta") && r.verdict.includes("Mastercard") && r.verdict.includes("venció") && r.verdict.includes("$950") && r.verdict.includes("$15"), r.verdict);
  }
});

test("C2113: la hija sirve el monto de cada uno desde las piezas de la comparación", () => {
  const r = cadena(["q vence antes, la tarjeta o la renta", "y cuanto es cada uno"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$950") && r.verdict.includes("$15"), r.verdict);
});

test("C2016: la otra de la ventana es la segunda pieza de la madre", () => {
  const r = cadena(["oye q vence esta semana", "y la otra"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("Mastercard") && r.verdict.includes("$15"), r.verdict);
});

test("C2320: el total tras la proyección es la suma de las piezas de la madre", () => {
  const r = cadena(["q vence en diciembre", "y cuanto en total"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$1,760.94"), r.verdict);
});

test("C2098 queda como está: la puerta de capacidad sigue pidiendo el monto", () => {
  const r = cadena(["cuanto debo en total si sumo todo lo pendiente", "y sin contar la tarjeta", "puedo pagarlo esta semana?"]);
  assert.equal(r.kind, "need-amount");
});

test("la cerca del total: sobre la ventana con préstamos sin precio en sus piezas, no se suma", () => {
  const r = cadena(["q se vence este mes", "y cuanto en total"]);
  assert.equal(r.kind, "unknown");
});

test("la cerca: el total no se sirve sobre una madre que no es de agenda", () => {
  const r = cadena(["en q se me fue la plata este mes", "y cuanto en total"]);
  assert.ok(!(r.kind === "answer" && r.family === "agenda"), r.kind === "answer" ? r.verdict : r.kind);
});
