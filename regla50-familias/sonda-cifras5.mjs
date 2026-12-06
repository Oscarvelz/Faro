// Sonda cifras total (ola 663): los 5 especímenes sellados REALES.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-total.mjs");
const ledger = mod.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict : ""}`);
  return r;
}
ask("es", "sumame toda mi plata");
ask("en", "add up all my money for me");
ask("es", "toda mi plata junta, ¿a cuánto llega?");
ask("en", "All my money put together, what does it come to?");
ask("es", "mi plata toda cuanto es");
ask("en", "what does all my money come to");
ask("es", "lo de ahorros cuánto es");
ask("en", "what's the savings come to");
// S-08 con su previa (cadena de dos turnos en el mismo proceso)
ask("es", "¿Cuánto dinero tengo?");
ask("es", "¿y eso en córdobas?");
ask("en", "How much money do I have?");
ask("en", "and how much is that in córdobas?");
