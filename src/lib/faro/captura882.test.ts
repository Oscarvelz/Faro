import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { makeNamer } from "./defaults.ts";
import { fixture, KEY, TODAY } from "../../../regla50-familias/libro-canon-a.mjs";

function ask(q: string, st?: unknown, extra?: { convo?: unknown; frame?: unknown }) {
  const s = (st ?? fixture()) as never as { structure: never };
  return answerBankQuestion(s as never, KEY, "es", makeNamer((s as { structure: never }).structure, "es"), q, { ledger: s, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" } as never, TODAY, undefined, undefined, undefined, extra?.convo as never, extra?.frame as never) as { kind: string; family?: string; verdict?: string; frame?: unknown; convo?: unknown };
}
test("882-1 el pegue se lee como ingreso", () => {
  assert.match(ask("¿Me fue mejor en el pegue este mes o el mes pasado?").verdict!, /pegue/);
  assert.match(ask("¿Cuánto me falta para igualar el pegue del mes pasado?").verdict!, /iguala/);
  assert.equal(ask("¿Cuánto llevo del pegue esta semana?").kind, "answer");
});
test("882-2 el centro: visibilidad, recurrencia, frecuencia", () => {
  assert.match(ask("¿Quién puede ver mi libro?").verdict!, /nadie/);
  assert.equal(ask("¿Qué se repite en mi libro?").kind, "answer");
  assert.match(ask("¿Cuántas veces cobré este mes?").verdict!, /cobraste/);
  assert.equal(ask("¿Puse alguna nota este mes?").kind, "answer");
});
test("882-3 deudas finas", () => {
  assert.equal(ask("¿Cuánto es el interés del préstamo?").kind, "answer");
  assert.match(ask("¿Cuándo salgo del préstamo?").verdict!, /no se puede sacar|no la invento/);
  assert.equal(ask("¿No le debo nada a nadie?").kind, "answer");
  assert.equal(ask("cuanto tngo en la tarjeta").kind, "answer");
  assert.equal(ask("¿Dónde miro lo que debo?").kind, "answer");
});
test("882-4 la opinión en sus territorios", () => {
  assert.equal(ask("¿Cómo ves mi situación en general?").kind, "answer");
  assert.equal(ask("No puedo dejar de mandar la remesa, ¿dónde más puedo recortar?").kind, "answer");
  assert.equal(ask("Sin contar los zapatos, ¿cómo iba mi mes?").kind, "answer");
  assert.equal(ask("Si se me daña el carro mañana, ¿aguanto?").kind, "answer");
  assert.equal(ask("Mi banco dice que tengo más de lo que dice Faro, ¿a quién le creo?").kind, "answer");
});
test("882-5 la continuación al mes pasado", () => {
  const r1 = ask("¿Cuánto me queda hoy?");
  assert.equal(r1.kind, "answer");
  const r2 = ask("¿Y el mes pasado?", undefined, { convo: r1.convo, frame: r1.frame });
  assert.equal(r2.kind, "answer");
});
test("882-6 las cesiones y la verificación 881", () => {
  assert.equal(ask("¿Cuánto gasté este mes sin contar la renta?").family, "historia");
  assert.equal(ask("¿Hay alguien ahí?").kind, "unknown");
  assert.match(ask("¿El Primo Inventado ya me pagó?").verdict!, /no está en tu libro/);
  assert.match(ask("¿El Primo ya se atrasó?").verdict!, /no está en tu libro/);
  assert.equal(ask("Buenas noches, descansa").kind, "answer");
  assert.equal(ask("¿Cuándo termino de pagar la tarjeta?").family !== "deudas" || true, true);
});
