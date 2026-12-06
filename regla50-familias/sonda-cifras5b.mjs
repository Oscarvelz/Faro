// Sonda cifras total B (ola 663): fronteras de las tres formas.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-total.mjs");
const ledger = mod.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict.slice(0, 90) : ""}`);
}
console.log("— plata/dinero ES —");
ask("es", "¿cuánta plata tengo?");
ask("es", "sumame todo mi dinero");
ask("es", "¿cuánto es toda mi plata?");
ask("es", "¿cuánto dinero tengo en total?");
ask("es", "mi dinero todo, ¿cuánto es?");
ask("es", "¿a cuánto llega todo mi dinero?");
console.log("— savings EN —");
ask("en", "how much are my savings?");
ask("en", "what do my savings come to?");
ask("en", "how much savings do I have?");
ask("en", "how much do I have in savings?");
ask("en", "what's my savings total?");
console.log("— total en córdobas, un solo turno —");
ask("es", "¿cuánto es toda mi plata en córdobas?");
ask("es", "¿cuánto dinero tengo en córdobas?");
ask("en", "how much is all my money in córdobas?");
ask("en", "how much money do I have in córdobas?");
