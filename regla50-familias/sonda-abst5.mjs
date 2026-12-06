import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as ldeu from "./libro-deudas.mjs";
import * as lpro from "./libro-promedio.mjs";
import * as lpy from "./libro-proyeccion.mjs";
function ask(mod, tag, lang, raw) {
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(tag, lang.toUpperCase(), JSON.stringify(raw), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + r.verdict.slice(0, 120) : "");
}
for (const [es, en] of [
  ["¿cuánto le debo a Pedro?", "how much do I owe Pedro?"],
  ["¿le debo o no?", "do I owe or not?"],
  ["¿cuánto interés me cobra la tía Rosa?", "how much interest is Aunt Rosa charging me?"],
  ["¿cuánto le debo a Carlos?", "how much do I owe Carlos?"],
  ["¿cuánto debo en total?", "how much do I owe in total?"],
]) { ask(ldeu, "DEU", "es", es); ask(ldeu, "DEU", "en", en); }
for (const [es, en] of [
  ["¿Qué porcentaje de mi sueldo se me va en gasolina?", "What share of my paycheck goes on gas?"],
  ["¿cuánto gasta en promedio una familia como la mía?", "how much does a family like mine spend on average?"],
  ["¿qué porcentaje de mi sueldo se me va en renta?", "what share of my paycheck goes on rent?"],
]) { ask(lpro, "PRO", "es", es); ask(lpro, "PRO", "en", en); }
for (const [es, en] of [
  ["¿cuánto me daría de intereses si lo dejo un año en el banco?", "how much interest would I get if I leave it in the bank for a year?"],
  ["si sigo guardando lo del aguinaldo, ¿cuánto junto?", "if I keep saving my Christmas bonus, how much do I build up?"],
  ["¿cuánto va a tener ahorrado mi hermano para el otro año?", "how much will my brother have saved by next year?"],
]) { ask(lpy, "PYE", "es", es); ask(lpy, "PYE", "en", en); }
