import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as le from "./libro-estacionalidad.mjs";
import * as lr from "./libro-recencia.mjs";
function ask(mod, lang, raw) {
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(mod === le ? "EST" : "REC", lang.toUpperCase(), JSON.stringify(raw), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + r.verdict.slice(0, 130) : "");
}
for (const [es, en] of [
  ["en qué mes gasté más el año pasado", "which month did I spend the most last year"],
  ["¿diciembre va a ser mi mes más caro?", "is December going to be my most expensive month?"],
  ["¿en qué mes gasto más en ropa?", "which month do I spend the most on clothes?"],
  ["¿en qué mes gasté más?", "which month did I spend the most?"],
  ["¿en qué mes gasto más en súper?", "which month do I spend the most on groceries?"],
]) { ask(le, "es", es); ask(le, "en", en); }
for (const [es, en] of [
  ["¿cuándo le mandé a mi papá la última vez?", "when did I last send money to my dad?"],
  ["¿Mi hermana qué compró de último?", "What did my sister buy most recently?"],
  ["lo último", "the last one"],
  ["¿cuándo le mandé a mi mamá la última vez?", "when did I last send money to my mom?"],
  ["¿qué compré de último?", "what did I buy most recently?"],
]) { ask(lr, "es", es); ask(lr, "en", en); }
