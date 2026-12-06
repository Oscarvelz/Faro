import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-calculadora.mjs");
const ledger = mod.fixture();
const cases = [
  ["es", "cuanto as 2 + 782 - 29"],
  ["es", "cuanrtl as 2 + 782 - 29"],
  ["es", "cuanto es 2 mas 782 menos 29"],
  ["es", "2 + 782 - 29"],
  ["es", "cuanto da 2 + 782 - 29"],
  ["es", "cuanto son 2 + 782 - 29"],
  ["en", "tell me how much is 2 + 782 - 29"],
  ["en", "can you tell me how much is 2 + 782 - 29"],
  ["en", "what is 2 + 782 - 29"],
  ["en", "help me figure out 2 + 782 - 29"],
];
for (const [lang, q] of cases) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), q, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(lang, JSON.stringify(q), "->", r.kind === "answer" ? r.family : r.kind, "»", (r.verdict ?? "").slice(0, 60));
}
