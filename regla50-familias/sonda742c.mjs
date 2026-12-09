import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libro from "./libro-agenda.mjs";
function ask(lang, raw) {
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 95) : "");
}
ask("es", "¿cuánto se cobró de internet el mes pasado?");
ask("es", "¿cuánto cuesta el internet en una tienda?");
ask("en", "how much is internet service in Miami?");
ask("es", "¿cuánto es el pago mínimo de la visa?");
ask("es", "¿qué pagos vienen?");
ask("es", "¿cuánto gasté en internet este mes?");
ask("en", "how much did I spend on internet this month?");
ask("es", "cuánto es el gimnasio que viene");
