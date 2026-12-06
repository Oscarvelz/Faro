// Sonda cifras ya-pague B (ola 661): la frontera de los dos silencios EN.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-ya-pague.mjs");
const ledger = mod.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict : ""}`);
}
console.log("— la afirmación de pago (S-03 EN) —");
ask("en", "I already paid the internet, right?");
ask("en", "did I pay the internet?");
ask("en", "have I paid the internet?");
ask("en", "did I already pay the internet?");
ask("en", "I paid the internet, right?");
ask("en", "the internet is paid, right?");
ask("en", "is the internet paid?");
ask("es", "ya pagué el internet, ¿verdad?");
console.log("— el vencimiento de la tarjeta (S-10 EN) —");
ask("en", "when's my card due?");
ask("en", "when is my card due?");
ask("en", "when does my card come due?");
ask("en", "when is my credit card due?");
ask("en", "when's my credit card due?");
ask("en", "what day is my card due?");
ask("es", "¿cuándo se me vence la tarjeta?");
