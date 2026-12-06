import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as lpro from "./libro-promedio.mjs";
import * as lpre from "./libro-presupuesto.mjs";
function ask(mod, tag, lang, raw) {
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(tag, lang.toUpperCase(), JSON.stringify(raw), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + r.verdict.slice(0, 110) : "");
}
for (const [es, en] of [
  ["¿Qué porcentaje de mi sueldo se me va en gasolina?", "What share of my paycheck goes on gas?"],
  ["¿cuánto gasta en promedio una familia como la mía?", "how much does a family like mine spend on average?"],
  ["¿qué porcentaje de mi sueldo se me va en renta?", "what share of my paycheck goes on rent?"],
  ["¿cuánto gasto en promedio en súper?", "how much do I spend on groceries on average?"],
]) { ask(lpro, "PRO", "es", es); ask(lpro, "PRO", "en", en); }
for (const [es, en] of [
  ["¿Cuál es el presupuesto del gobierno pa 2027?", "What's the government's budget for 2027?"],
  ["¿Cuánto me queda del presupuesto de diciembre?", "How much of my December budget do I have left?"],
  ["Ponme un tope de 300 en comida", "Set me a cap of 300 on food"],
  ["¿cuánto me queda del presupuesto de comida?", "how much of my food budget do I have left?"],
  ["¿cuál es mi presupuesto de comida?", "what's my food budget?"],
]) { ask(lpre, "PRE", "es", es); ask(lpre, "PRE", "en", en); }
