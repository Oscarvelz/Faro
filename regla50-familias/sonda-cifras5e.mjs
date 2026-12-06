// Sonda cifras total E (ola 663): formas del banco nuevo, antes de fijarlas.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-total.mjs");
const ledger = mod.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict.slice(0, 70) : ""}`);
}
ask("en", "how much money have I got altogether?");
ask("es", "¿tengo plata?");
ask("en", "do I have any money?");
ask("es", "¿cuánto es toda mi plata en córdobas?");
ask("en", "how much is all my money in córdobas?");
