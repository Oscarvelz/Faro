/* EL PORCENTAJE COMO RESPUESTA (Paso 3, frente del cubo 2,
 * sexto corte, 2026-12-22): la hija que pide el porcentaje de
 * lo que la madre acaba de servir, leída desde el marco y la
 * conversación por el mismo camino que el corredor del campo
 * camina (contexto primero, la hija después, con el marco y la
 * conversación enhebrados). Sobre libroPrueba, hoy fijo
 * 2026-11-28: la parte de Alimentos es el 15.8% del mes, la
 * diferencia de la semana es +131.7% contra la anterior, la
 * diferencia del ahorro comparado es 0%, y la meta de la casa,
 * sin monto guardado en el libro, recibe la falta honesta con
 * su razón y nunca un porcentaje fabricado. */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "./ask2.ts";
import { libroPrueba, HOY_PRUEBA } from "./libro-prueba.ts";
import type { LedgerState } from "./types.ts";

function sesion(state: LedgerState, lang: "es" | "en") {
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` } as never;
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

function pregunta(state: LedgerState, q: string) {
  const names = makeNamer(state.structure, "es");
  const ctx = { ledger: state, lang: "es", today: HOY_PRUEBA, display: "USD", makeId: () => "q1", now: `${HOY_PRUEBA}T12:00:00.000Z` } as never;
  return answerBankQuestion(state, "2026-11", "es", names, q, ctx, HOY_PRUEBA);
}

describe("porcentaje · la respuesta pedida es un porcentaje", () => {
  // ENMIENDA DE CANON (1.3.1061): la devolución del
  // fallo 32 extiende la exclusión de la ley 9 a las
  // formas de rango y a las hijas (vivía solo en la
  // puerta fría de la historia): el denominador del
  // mes pasa a $3,149.44 también en la parte sobre
  // el todo, la semana en curso pierde su cuota
  // ($691.50 → $406.50) y octubre pierde la suya
  // ($2,609.44 → $2,324.44). Las tres expectativas
  // se re-fijan a las cifras lícitas de la
  // devolución, las mismas de su batería.
  test("la parte sobre el todo: Alimentos es el 17.2% del mes", () => {
    const t = sesion(libroPrueba(), "en");
    t("how much went to food this month");
    const r = t("and what percent is that");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("17.2%"), r.verdict);
      assert.ok(r.verdict.includes("$542.50"), r.verdict);
      assert.ok(r.verdict.includes("$3,149.44"), r.verdict);
    }
  });
  test("la diferencia sobre el período anterior: la semana, +36.2%", () => {
    const t = sesion(libroPrueba(), "en");
    t("and this week how much");
    const r = t("the difference as a percent");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("+36.2%"), r.verdict);
      assert.ok(r.verdict.includes("$406.50"), r.verdict);
      assert.ok(r.verdict.includes("$298.48"), r.verdict);
    }
  });
  // ENMIENDA DE CANON (1.3.1056): el corte de la
  // lectura saca la cuota del gasto (ley 9): el mes
  // en curso del libro de prueba pasa de $3,434.44
  // (con la cuota de $285 dentro) a $3,149.44, y la
  // diferencia contra octubre pasa de +31.6% a
  // +20.7%. La expectativa se re-fija a la cifra
  // lícita del corte, declarada en su acta.
  // ENMIENDA DE CANON (1.3.1061): la devolución
  // saca también la cuota de octubre: la diferencia
  // pasa de +20.7% a +35.5% ($3,149.44 contra
  // $2,324.44), la cifra de la batería de la
  // devolución.
  test("la diferencia desde el marco de mes: +35.5% contra octubre", () => {
    const t = sesion(libroPrueba(), "en");
    t("how much did i spend this month");
    const r = t("the difference as a percent");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("+35.5%"), r.verdict);
      assert.ok(r.verdict.includes("$3,149.44"), r.verdict);
      assert.ok(r.verdict.includes("$2,324.44"), r.verdict);
    }
  });
  test("la diferencia del ahorro comparado: 0%", () => {
    const t = sesion(libroPrueba(), "es");
    t("oye de octubre a noviembre mi ahorro subio o bajo");
    t("cual de los dos meses ahorre mas");
    const r = t("la diferencia en porcentaje");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.ok(r.verdict.includes("0%"), r.verdict);
      assert.ok(r.verdict.includes("$750"), r.verdict);
    }
  });
  test("la meta sin monto guardado: la falta honesta, nunca un porcentaje fabricado", () => {
    const r = pregunta(libroPrueba(), "la meta de la casa en q porcentaje voy");
    assert.equal(r.kind, "answer");
    if (r.kind === "answer") {
      assert.equal(r.family, "meta");
      assert.ok(r.verdict.includes("me falta el monto de la meta"), r.verdict);
      assert.ok(!/\d+(\.\d+)?%/.test(r.verdict), r.verdict);
    }
  });
  test("sin antecedente no hay porcentaje: la hija suelta cede", () => {
    const t = sesion(libroPrueba(), "es");
    const r = t("la diferencia en porcentaje");
    assert.notEqual(r.kind, "answer");
  });
});
