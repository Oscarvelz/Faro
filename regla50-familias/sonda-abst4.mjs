import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as lhow from "./libro-how.mjs";
import * as lleft from "./libro-left.mjs";
function ask(mod, tag, lang, raw) {
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(tag, lang.toUpperCase(), JSON.stringify(raw), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + r.verdict.slice(0, 125) : "");
}
for (const [es, en] of [
  ["¿cómo voy en el juego de anoche?", "how am I doing in last night's game?"],
  ["¿Cómo estás?", "How are you?"],
  ["¿Cómo voy a ir en noviembre?", "How am I going to be doing in November?"],
  ["¿Cómo voy?", "How am I doing?"],
  ["¿cómo va mi mes?", "how's my month going?"],
  ["¿Cómo le va a mi hermano con su plata?", "How's my brother doing with his money?"],
]) { ask(lhow, "HOW", "es", es); ask(lhow, "HOW", "en", en); }
for (const [es, en] of [
  ["¿Cuánto me queda pa que acabe el año, en días?", "How many days do I have left until the year ends?"],
  ["¿Cuánto me queda en la tarjeta?", "How much do I have left on the card?"],
  ["¿Cuánto me queda de vacaciones?", "How much vacation do I have left?"],
  ["¿Cuánto me queda?", "How much do I have left?"],
  ["¿cuánto me queda del mes?", "how much do I have left this month?"],
]) { ask(lleft, "LEFT", "es", es); ask(lleft, "LEFT", "en", en); }
