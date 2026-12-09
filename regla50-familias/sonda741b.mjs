import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libro from "./libro-promedio.mjs";
function ask(lang, raw) {
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 140) : "");
}
ask("es", "¿Cuánto me cuesta el súper al mes?");
ask("es", "¿Cuánto cuesta la renta al mes?");
ask("es", "¿Cuánto gasto al mes en promedio?");
ask("es", "¿cuánto se me va en farmacia al mes?");
