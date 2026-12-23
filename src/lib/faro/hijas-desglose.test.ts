/* Batería del corte LAS HIJAS DEL DESGLOSE (Paso 3, frente de
 * composición, primer corte, 2026-12-23). Las cadenas se corren
 * con el enhebrado exacto del campo: answerFollowUp si hay
 * marco, answerBankQuestion con la conversación y el marco, y
 * convoAfterFollowUp al responder. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "./ask2";
import { makeNamer } from "./defaults";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba";

function cadena(preguntas: string[], lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-hd", now: `${HOY_PRUEBA}T12:00:00.000Z` };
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

test("la sustitución sobre la quincena: «y esta» sirve el desglose de esta quincena", () => {
  const r = cadena(["en q se me fue la quincena pasada", "y esta"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.equal(r.family, "historia");
    assert.ok(r.verdict.includes("esta quincena") && r.verdict.includes("$989.98"), r.verdict);
  }
});

test("la sustitución sobre la semana: «y la pasada» sirve el desglose de la semana pasada", () => {
  const r = cadena(["en q se fue el dinero esta semana", "y la pasada"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("semana pasada") && r.verdict.includes("$298.48"), r.verdict);
});

test("la sustitución sobre el trimestre: «y este mes» sirve el desglose del mes, no el del trimestre", () => {
  const r = cadena(["en q se fue el dinero este trimestre", "y este mes"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$3,434.44") && !r.verdict.includes("$6,043.88"), r.verdict);
});

test("la sustitución en inglés: «and this month» tras el trimestre", () => {
  const r = cadena(["where did the money go this quarter", "and this month"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$3,434.44") && !r.verdict.includes("$6,043.88"), r.verdict);
});

test("la vuelta de lo excluido: «y con la renta» sirve el desglose entero, con la renta dentro", () => {
  const r = cadena(["en q se fue el dinero este mes sin contar la renta", "y con la renta"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$3,434.44") && r.verdict.includes("Casa $1,085.99"), r.verdict);
});

test("la vuelta en inglés: «and with rent» sirve el desglose entero", () => {
  const r = cadena(["where did the money go this month not counting rent", "and with rent"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("$3,434.44"), r.verdict);
});

test("el desglose de la diferencia entre quincenas: el sentido verdadero, con la Casa nombrada", () => {
  const r = cadena(["esta quincena gaste mas q la anterior?", "en q se fue la diferencia"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("$724.48") && r.verdict.includes("Casa"), r.verdict);
    assert.ok(!r.verdict.includes("$3,434.44 en 10 categorías"), r.verdict);
  }
});

test("la cerca: una madre que no es de desglose no pare desglose por esta puerta", () => {
  const r = cadena(["cuanto gaste este mes", "y este mes"]);
  assert.ok(!(r.kind === "answer" && r.family === "historia" && r.verdict.includes("categorías")), r.kind === "answer" ? r.verdict : r.kind);
});
