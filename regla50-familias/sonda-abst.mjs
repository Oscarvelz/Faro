import { makeNamer } from "../src/lib/faro/defaults.ts";
function mk(mod) {
  return (lang, raw, previa) => {
    const ledger = mod.fixture();
    const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
    let convo = null;
    if (previa) {
      const r0 = mod.ask ? null : null;
    }
    const r = mod.answer(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined, convo);
    console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + r.verdict.slice(0, 95) : "");
  };
}
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as lp from "./libro-porque.mjs";
import * as ld from "./libro-deriva.mjs";
const askP = mk({ ...lp, answer: answerBankQuestion });
const askD = mk({ ...ld, answer: answerBankQuestion });
console.log("== porque (libro-porque)");
askP("es", "¿Por qué está tan caro el dólar?"); askP("en", "Why is the dollar so expensive?");
askP("es", "¿Por qué medio pagué la renta?"); askP("en", "What did I pay the rent with?");
askP("es", "¿Por qué subió la gasolina?"); askP("es", "¿Por qué está tan cara la gasolina?");
askP("es", "¿Por qué bajó mi gasto?"); askP("es", "¿Por qué es tan alto mi gasto en súper?");
console.log("== deriva (libro-deriva)");
askD("es", "¿hay algo raro con la luz?"); askD("en", "is something off with the electric bill?");
askD("es", "¿va a seguir subiendo el súper?"); askD("en", "are groceries going to keep going up?");
askD("es", "qué cambió en la economía este año"); askD("en", "what changed in the economy this year");
askD("es", "¿qué cambió en mi tarjeta?"); askD("en", "what changed on my card?");
