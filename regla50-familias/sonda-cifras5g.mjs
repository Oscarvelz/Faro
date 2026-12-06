// Sonda cifras total G (ola 663): el saludo con plata sobre el libro de total.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-total.mjs");
const ledger = mod.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict.slice(0, 60) : ""}`);
}
ask("es", "hola, ¿cuánta plata tengo?");
ask("en", "hi, how much money do I have?");
