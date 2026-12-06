import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-calculadora.mjs");
const ledger = mod.fixture();
const cases = [
  ["es", "cuanto es 2 + 782 - 29"],
  ["es", "Ayudame a saber cuanto es 2 + 782 - 29"],
  ["es", "Ayudame a saber cuanto as 2 + 782 - 29"],
  ["es", "Ayudame a saber cuanrtl as 2 + 782 - 29"],
  ["es", "quiero saber cuanto es 2 + 782 - 29"],
  ["es", "dime cuanto es 2 + 782 - 29"],
  ["es", "ayudame a saber 2 + 782 - 29"],
  ["es", "cuanto seria 2 + 782 - 29"],
  ["en", "how much is 2 + 782 - 29"],
  ["en", "help me figure out how much is 2 + 782 - 29"],
  ["en", "let me know how much is 2 + 782 - 29"],
  ["en", "i want to know how much is 2 + 782 - 29"],
];
for (const [lang, q] of cases) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), q, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(lang, JSON.stringify(q), "->", r.kind === "answer" ? r.family : r.kind, "»", (r.verdict ?? "").slice(0, 60));
}
