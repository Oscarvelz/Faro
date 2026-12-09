import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libro from "./libro-promedio.mjs";
function ask(lang, raw) {
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 120) : "");
}
ask("es", "¿qué porcentaje de mi sueldo se va en el alquiler?");
ask("en", "what percentage of my paycheck goes to rent?");
ask("es", "¿cuánto me cuesta la casa al mes?");
ask("en", "how much does the house cost me per month?");
