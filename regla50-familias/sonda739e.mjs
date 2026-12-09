import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libro from "./libro-deudas.mjs";
const ledger = libro.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family + " [" + r.kind + "]" : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 110) : "");
}
ask("es", "entre Alvin y Carlos cuánto me tienen que devolver");
ask("en", "between Alvin and Carlos, how much do they have to pay me back");
ask("es", "¿cuánto me tiene que devolver Carlos?");
