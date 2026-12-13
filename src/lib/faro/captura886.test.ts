/* Captura 886 (continuación 2026-12-13): los sellos S-free-03,
 * S-free-06 y S-agenda-10, reverificados contra la 885, curados
 * por su forma universal, no por su texto: la plata suelta y lo
 * no apartado piden la resta de free (el veto isFreeTrap aprende
 * el fondo y las otras palabras, y la puerta de lo protegido
 * cede ante la palabra suelta), y «electricity» es el rótulo
 * inglés del concepto «Luz» en el filtro de historia. */
import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-ignore — fixture .mjs sin tipos
import { fixture, KEY, TODAY } from "../../../regla50-familias/libro-canon-a.mjs";
import { makeNamer } from "./defaults.ts";
import { answerBankQuestion } from "./ask2.ts";

type R = { kind: string; family?: string; verdict?: string };
function ask(state: unknown, q: string, lang: "es" | "en" = "es"): R {
  const s = state as { structure: never };
  const nm = makeNamer(s.structure, lang);
  const ctx = { ledger: state, lang, today: TODAY, display: "USD", makeId: () => "x", now: () => new Date(TODAY + "T12:00:00") };
  return answerBankQuestion(state as never, KEY, lang, nm, q, ctx as never, TODAY, undefined, undefined, undefined) as R;
}
function book() { return fixture() as { months: Record<string, { lines: Array<{ concept?: string; subId?: string }> }> }; }

test("886: la plata suelta sin tocar el fondo recibe la resta de free, no el bolsillo", () => {
  const r = ask(book(), "¿Qué plata tengo suelta sin tocar el fondo de emergencia?");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict ?? "", /dinero libre|puedes sacar/i);
});

test("886: lo no apartado recibe la resta de free, no el apartado mismo", () => {
  const r = ask(book(), "De lo que no está apartado, ¿cuánto me queda para usar?");
  assert.equal(r.kind, "answer");
  assert.match(r.verdict ?? "", /dinero libre|puedes sacar/i);
});

test("886: loose money y not set aside contestan en inglés", () => {
  const a = ask(book(), "How much do I have loose without touching the emergency fund?", "en");
  assert.equal(a.kind, "answer");
  assert.match(a.verdict ?? "", /free money|take out/i);
  const b = ask(book(), "Of what's not set aside, how much can I use?", "en");
  assert.equal(b.kind, "answer");
  assert.match(b.verdict ?? "", /free money|take out/i);
});

test("886: el stock a secas sigue en su casa", () => {
  const r = ask(book(), "¿Cuánto tengo en mi fondo de emergencia?");
  assert.equal(r.kind, "answer");
  assert.equal(r.family, "ahorros");
});

test("886: electricity es la luz en historia, en sus tres palabras", () => {
  const b = book();
  const l = b.months[KEY]!.lines.find((x) => x.concept === "Internet");
  assert.ok(l);
  l!.concept = "Luz";
  l!.subId = "g-bolt";
  for (const q of ["How much have I paid for electricity this month?", "How much did I spend on power this month?"]) {
    const r = ask(b, q, "en");
    assert.equal(r.kind, "answer", q);
    assert.equal(r.family, "historia", q);
    assert.match(r.verdict ?? "", /\$49\.99/, q);
  }
  const es = ask(b, "¿Cuánto llevo pagado de luz este mes?");
  assert.equal(es.family, "historia");
});
