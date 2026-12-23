/* Batería del corte LAS HIJAS DEL PORCENTAJE SIN MARCO
 * (Paso 3, frente de composición, tercer corte, 2026-12-23).
 * Las cadenas se corren con el enhebrado exacto del campo. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "./ask2";
import { makeNamer } from "./defaults";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba";

function cadena(preguntas: string[], lang: "es" | "en" = "es") {
  const state = libroPrueba();
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD" as const, makeId: () => "q-hp", now: `${HOY_PRUEBA}T12:00:00.000Z` };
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

test("C1759: la diferencia entre dos meses iguales es 0%, con las dos cifras", () => {
  const r = cadena(["from october to november did my savings go up or down", "which of the two months saved more", "the difference as a percent"], "en");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("0%") && r.verdict.includes("$750"), r.verdict);
  }
});

test("C1340: sobre base cero no hay porcentaje: la diferencia en dinero con su razón", () => {
  const r = cadena(["la semana pasada gaste mas en salidas?", "y esta semana", "la diferencia en porcentaje"]);
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") {
    assert.ok(r.verdict.includes("No hay porcentaje") && r.verdict.includes("$46"), r.verdict);
  }
});

test("C1437 queda como está: su cadena nace de una falta y no guarda cifras que comparar", () => {
  const r = cadena(["este mes cuanto gaste en la veterinaria y el perro", "y comida del perro", "la diferencia en porcentaje"]);
  assert.ok(!(r.kind === "answer" && r.family === "comparar" && /%/.test(r.verdict)), r.kind === "answer" ? r.verdict : r.kind);
});

test("la cerca: el porcentaje sin madre de comparar no se sirve desde esta puerta", () => {
  const r = cadena(["en q se me fue la plata este mes", "la diferencia en porcentaje"]);
  assert.ok(!(r.kind === "answer" && r.family === "comparar"), r.kind === "answer" ? r.verdict : r.kind);
});
