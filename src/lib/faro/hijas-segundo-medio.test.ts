/* Batería del corte EL SEGUNDO LUGAR Y LAS HIJAS DEL MEDIO
 * (Paso 3, frente de composición, segundo corte, 2026-12-23).
 * Las cadenas se corren con el enhebrado exacto del campo. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "./ask2";
import { makeNamer } from "./defaults";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba";

function cadena(preguntas: string[], lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-hs", now: `${HOY_PRUEBA}T12:00:00.000Z` };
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

test("el segundo lugar: tras el gasto más grande del mes, la segunda línea es la remesa de $500", () => {
  const r = cadena(["what was my most expensive purchase this month", "and the second one"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.equal(r.family, "extremos");
    assert.ok(r.verdict.includes("$500") && r.verdict.includes("Remesa"), r.verdict);
    assert.ok(!r.verdict.includes("can't apply"), r.verdict);
  }
});

test("la hija del medio: «y en la tarjeta» recibe la falta honesta, no el porqué", () => {
  const r = cadena(["en q se me fue la plata este mes", "y en la tarjeta"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("no guarda con qué pagaste"), r.verdict);
    assert.ok(!r.verdict.includes("no logro aplicarlo"), r.verdict);
  }
});

test("la hija del medio con otra madre: «y con tarjeta?» tras el resto del mes", () => {
  const state = libroPrueba();
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es" as const, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-hs2", now: `${HOY_PRUEBA}T12:00:00.000Z` };
  let convo: unknown = null;
  let frame: unknown = null;
  const turnos = ["cuanto me costo la renta", "y lo demas en q se fue", "y con tarjeta?"];
  let r: ReturnType<typeof answerBankQuestion> | null = null;
  for (const raw of turnos) {
    const fu = frame ? answerFollowUp(state, "2026-11", "es", names, raw, ctx, HOY_PRUEBA, frame as never, undefined, []) : null;
    r = fu ?? answerBankQuestion(state, "2026-11", "es", names, raw, ctx, HOY_PRUEBA, undefined, undefined, [], convo as never, frame as never);
    if (r.kind === "answer") {
      frame = (r as { frame?: unknown }).frame ?? null;
      convo = fu ? convoAfterFollowUp(state, "2026-11", names, convo as never, raw, HOY_PRUEBA, r) : ((r as { convo?: unknown }).convo ?? null);
    }
  }
  assert.equal(r!.kind, "answer");
  if (r!.kind === "answer") assert.ok(r!.verdict.includes("no guarda con qué pagaste"), r!.verdict);
});

test("el segundo lugar hereda el alcance de la madre: la semana da la semana y lo no acotado da el historial", () => {
  const semana = cadena(["cual fue mi gasto mas grande esta semana", "y el segundo"]);
  assert.equal(semana.kind, "answer");
  if (semana.kind === "answer") assert.ok(semana.verdict.includes("Pago Visa") && semana.verdict.includes("$200"), semana.verdict);
  const historial = cadena(["oye el gasto mas grande de la semana cual fue", "y el segundo"]);
  assert.equal(historial.kind, "answer");
  if (historial.kind === "answer") {
    assert.ok(!historial.verdict.includes("$730"), historial.verdict);
    assert.ok(historial.verdict.includes("El segundo fue"), historial.verdict);
  }
});

test("la cerca: el segundo lugar no se sirve tras una madre que no es de extremos", () => {
  const r = cadena(["en q se me fue la plata este mes", "y el segundo"]);
  assert.ok(!(r.kind === "answer" && r.family === "extremos"), r.kind === "answer" ? r.verdict : r.kind);
});
