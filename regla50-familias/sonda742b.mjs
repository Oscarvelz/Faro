import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libro from "./libro-agenda.mjs";
function ask(lang, raw) {
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 130) : "");
}
ask("es", "cuánto es el internet que viene");
ask("en", "how much is the internet bill coming up");
ask("es", "¿cuándo se cobra el internet?");
ask("es", "¿cuánto se cobra de internet?");
ask("es", "cuánto es el próximo cobro de internet");
ask("en", "how much is my next internet charge");
