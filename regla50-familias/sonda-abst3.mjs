import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as lh from "./libro-historia.mjs";
import * as la from "./libro-aprendizaje.mjs";
function ask(mod, tag, lang, raw) {
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(tag, lang.toUpperCase(), JSON.stringify(raw), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + r.verdict.slice(0, 125) : "");
}
for (const [es, en] of [
  ["¿y en eso cuánto se me fue?", "and how much went on that?"],
  ["¿Cuánto gasté en efectivo?", "How much did I spend in cash?"],
  ["¿cuánto gasté con la tarjeta?", "how much did I spend with the card?"],
  ["¿Cuánto gasta una familia nica en comida al mes?", "How much does a Nicaraguan family spend on food a month?"],
  ["¿cuánto gasté en comida este mes?", "how much did I spend on food this month?"],
  ["¿cuánto gasté en súper?", "how much did I spend on groceries?"],
]) { ask(lh, "HIS", "es", es); ask(lh, "HIS", "en", en); }
for (const [es, en] of [
  ["¿cuánto gasté en la chamba esa?", "how much did I spend on that gig thing?"],
  ["¿cuánto gasté en la luz?", "how much did I spend on the light?"],
  ["cuánto gasté en servicios el año pasado", "how much did I spend on utilities last year"],
  ["¿cuánto gasté en servicios?", "how much did I spend on utilities?"],
  ["¿cuánto gasté en el súper?", "how much did I spend at the supermarket?"],
]) { ask(la, "APR", "es", es); ask(la, "APR", "en", en); }
for (const [es, en] of [
  ["¿cuánto se me fue en eso del súper?", "how much went on that grocery thing?"],
  ["¿cuáles fueron mis gastos en efectivo?", "what were my cash expenses?"],
  ["¿cuánto gasta la gente en renta?", "how much do people spend on rent?"],
  ["¿cuánto gastó mi hermano este mes?", "how much did my brother spend this month?"],
]) { ask(lh, "HIS", "es", es); ask(lh, "HIS", "en", en); }
