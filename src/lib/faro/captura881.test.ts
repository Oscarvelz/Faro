import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "./ask2.ts";
import { createInitial, makeNamer } from "./defaults.ts";
import { fixture, KEY, TODAY } from "../../../regla50-familias/libro-canon-a.mjs";

function ask(q: string, st?: unknown) {
  const s = (st ?? fixture()) as ReturnType<typeof createInitial>;
  const r = answerBankQuestion(s as never, KEY, "es", makeNamer((s as ReturnType<typeof createInitial>).structure, "es"), q, { ledger: s, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" } as never, TODAY, undefined, undefined, undefined, undefined, undefined) as { kind: string; family?: string; verdict?: string };
  return r;
}
test("881-1 la tasa estimada se dice estimada en la deuda que más cuesta", () => {
  const r = ask("¿Qué deuda pago primero?");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict!, /estimada por la app/);
});
test("881-2 lo que salió contesta con la resta", () => {
  const r = ask("¿Cuánto salió este mes?");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict!, /salieron/);
});
test("881-3 la persona que no está se declara", () => {
  const r = ask("¿Cuánto debe el Primo Inventado?");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict!, /no está en tu libro/);
  const r2 = ask("¿Quién me prestó dinero?");
  assert.equal(r2.kind, "answer");
});
test("881-4 el pegue mayor y el trato contestan", () => {
  assert.equal(ask("¿De cuál pegue me entró más este mes?").kind, "answer");
  assert.equal(ask("¿Me ayudas?").kind, "answer");
  assert.equal(ask("¿Estás ahí?").kind, "answer");
  assert.equal(ask("Nos vemos mañana").kind, "answer");
  assert.equal(ask("Disculpa la molestia").kind, "answer");
});
