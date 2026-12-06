import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as lcf from "./libro-contrafactual.mjs";
import * as lid from "./libro-identidad.mjs";
function ask(mod, tag, lang, raw) {
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(tag, lang.toUpperCase(), JSON.stringify(raw), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + r.verdict.slice(0, 130) : "");
}
for (const [es, en] of [
  ["si dejo de pagar la tarjeta, ¿cuánto me ahorro?", "if I stop paying the card, how much do I save?"],
  ["si dejo de gastar en gasolina, ¿cuánto ahorro?", "if I stop spending on gas, how much do I save?"],
  ["si me gano la lotería, cuánto junto?", "if I win the lottery, how much do I end up with?"],
  ["si dejo de gastar en súper, ¿cuánto ahorro?", "if I stop spending on groceries, how much do I save?"],
  ["¿y si dejo de mandarle a mamá?", "and if I stop sending money to mom?"],
]) { ask(lcf, "CTF", "es", es); ask(lcf, "CTF", "en", en); }
for (const [es, en] of [
  ["¿qué es esto?", "what is this?"],
  ["¿Qué es un cargo de 33 dólares?", "What's a 33-dollar charge?"],
  ["¿Qué es una hipoteca?", "What's a mortgage?"],
  ["¿Qué es Spotify en mi cuenta?", "What's Spotify on my account?"],
  ["¿qué es la renta?", "what is rent?"],
]) { ask(lid, "IDE", "es", es); ask(lid, "IDE", "en", en); }
