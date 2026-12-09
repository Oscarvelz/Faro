import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libro from "./libro-deudas.mjs";
const ledger = libro.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family + " [" + r.kind + "]" : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 110) : "");
}
ask("es", "¿cuánto me deben?");
ask("en", "how much do they owe me?");
ask("es", "¿cuánto me falta del banco?");
ask("es", "¿cuánto me falta por pagar del banco?");
ask("en", "how much do I have left to pay on the bank loan?");
ask("es", "¿cuánto debo del banco?");
ask("en", "how much do I owe the bank?");
