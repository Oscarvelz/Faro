import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-calculadora.mjs");
const ledger = mod.fixture();
const cases = [
  ["en", "50 plus 50"],
  ["en", "how much is 50 plus 50"],
  ["en", "how much 50 plus 50 is"],
  ["en", "i want to know how much 50 plus 50 is"],
  ["en", "tell me how much is 50 plus 50"],
  ["es", "quiero saber cuanto es 50 mas 50"],
  ["es", "cuanto es 50 mas 50"],
  ["es", "50 mas 50"],
  ["es", "cuanto as 9 por 7"],
  ["en", "how much is 9 times 7"],
];
for (const [lang, q] of cases) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), q, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(lang, JSON.stringify(q), "->", r.kind === "answer" ? r.family : r.kind, "»", (r.verdict ?? "").slice(0, 80));
}
