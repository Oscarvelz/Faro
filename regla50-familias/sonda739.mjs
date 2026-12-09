import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as libro from "./libro-deudas.mjs";
const ledger = libro.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family + " [" + r.kind + "]" : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 110) : "");
}
ask("es", "lo del banco cuánto me falta");
ask("en", "the bank thing, how much do I have left on it");
ask("es", "¿cuánto me tienen que devolver entre todos?");
ask("en", "how much do they have to pay me back altogether?");
ask("es", "y de deudas cuánto ando debiendo entre todo");
ask("en", "and how much am I owing across everything");
ask("es", "¿cuánto debo en total?");
ask("en", "how much do I owe in total?");
