// @ts-nocheck
/* LA COSTURA DE LA MANO (ola de la costura, 2026-12-29):
 * la respuesta que la mano gana se cose en la conversación
 * bajo la pregunta ORIGINAL del usuario, no bajo la forma
 * canónica que la mano formuló. El resto declarado del
 * aterrizaje de las manos (C2800, con C1452 y C1801 en su
 * clase): las piezas de la reformulada vivían en el marco
 * y un fragmento posterior podía contestarse contra
 * ellas. Aquí se fija la cita: el veredicto y las piezas
 * son los de la respuesta; la pregunta citada es la del
 * usuario, con su período y sus palabras. */
import test from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion, answerFollowUp } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { HOY_PRUEBA, KEY_PRUEBA, libroPrueba } from "./libro-prueba.ts";

function turno(state, convo, p, lang = "es") {
  const names = makeNamer(state.structure, lang);
  const ctx = { ledger: state, lang, today: HOY_PRUEBA, display: "USD", makeId: () => "q", now: "2026-11-28T12:00:00.000Z" };
  const fu = convo ? answerFollowUp(state, KEY_PRUEBA, lang, names, p, ctx, HOY_PRUEBA, convo) : null;
  const r = fu ?? answerBankQuestion(state, KEY_PRUEBA, lang, names, p, ctx, HOY_PRUEBA, undefined, undefined, undefined, convo ?? undefined, undefined, undefined, undefined);
  return r;
}

test("la respuesta de la mano se cose bajo la pregunta original", () => {
  const state = libroPrueba();
  const r = turno(state, null, "¿cuánto me están debiendo?");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict, /Te deben \$300 en total/, "el veredicto es el de la cascada sobre la forma canónica");
  assert.ok(r.convo, "la respuesta deja marco");
  assert.equal(r.convo.question, "¿cuanto me estan debiendo?", "la cita es la pregunta del usuario, no «cuanto me deben en total»");
});

test("la cita conserva las palabras del usuario: su verbo y su período", () => {
  const state = libroPrueba();
  const r = turno(state, null, "¿cuánto desembolsé en luz el mes pasado?");
  assert.equal(r.kind, "answer");
  assert.ok(r.convo);
  assert.equal(r.convo.question, "¿cuanto desembolse en luz el mes pasado?");
  assert.equal(r.convo.periodPhrase, "el mes pasado", "el período se relee de la pregunta original");
  assert.ok(!/gaste/.test(r.convo.question), "la forma canónica («gasté») no entra en la cita");
});

test("el seguimiento se ancla en la pregunta original y sirve", () => {
  const state = libroPrueba();
  const r1 = turno(state, null, "¿cuánto desembolsé en luz el mes pasado?");
  assert.equal(r1.kind, "answer");
  const r2 = turno(state, r1.convo, "¿y en octubre?");
  assert.equal(r2.kind, "answer");
  assert.match(r2.verdict, /[Ll]uz/, "el seguimiento sirve el concepto de la pregunta original");
});
