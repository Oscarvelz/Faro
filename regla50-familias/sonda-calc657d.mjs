import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-calculadora.mjs");
const ledger = mod.fixture();
const cases = [
  ["en", "how much is 100 + 50 of the rent"],
  ["en", "how much did I spend on rent this month"],
  ["es", "dejame saber cuanto da 150 entre 6"],
  ["en", "let me know how much is 150 divided by 6"],
  ["en", "i want to know how much is 12 times 5"],
  ["es", "suma 120 + 30"],
  ["en", "add 120 + 30"],
];
for (const [lang, q] of cases) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), q, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(lang, JSON.stringify(q), "->", r.kind === "answer" ? r.family : r.kind, "»", (r.verdict ?? "").slice(0, 70));
}
