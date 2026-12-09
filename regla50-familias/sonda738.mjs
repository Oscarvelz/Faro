import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libro from "./libro-relator.mjs";
const ledger = libro.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family + " [" + r.kind + "]" : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 110) : "");
}
ask("es", "¿Qué debo saber sobre mi dinero?");
ask("en", "What should I know about my money?");
ask("es", "¿Qué me dices de mi dinero?");
ask("en", "What can you tell me about my money?");
ask("es", "¿Qué no sabes de mi dinero?");
ask("en", "What don't you know about my money?");
ask("es", "¿Qué debo saber sobre mi plata?");
ask("en", "What should I know about my cash?");
