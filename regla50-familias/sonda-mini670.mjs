// sonda-mini670.mjs — controles de la ola 670.
import { fixture, KEY, TODAY } from "./libro-calculadora.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const namer = makeNamer(ledger.structure, "es");
for (const [raw, lang] of [["cuanto es 50/30/20", "es"], ["¿cuánto me queda?", "es"], ["how much do I have left?", "en"], ["what is the 50/30/20 rule", "en"]]) {
  const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
  const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
  console.log(JSON.stringify(raw), "=>", r ? r.kind + "/" + (r.family || "?") + " " + String(r.verdict || "").slice(0, 70) : "null");
}
