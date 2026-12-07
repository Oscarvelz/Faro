import { fixture, KEY, TODAY } from "./libro-promedio.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
for (const [lang, raw] of [["en", "What share of my salary goes to groceries?"], ["es", "¿Qué parte de mi sueldo se va en el súper?"]]) {
  const ledger = fixture();
  const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "s", now: () => 0 };
  const r = answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, TODAY, undefined, undefined, undefined);
  console.log(lang, r ? `[${r.family}] ${String(r.verdict || "").slice(0, 220)}` : "SIN");
}
