import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mods = {};
for (const f of ["tasa","simulador","series","seguro","respaldo","remesas-periodo","remesas","meta","futuro"]) mods[f] = await import(`./libro-${f}.mjs`);
function ask(fam, lang, raw) {
  const mod = mods[fam];
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(fam.slice(0,4).toUpperCase(), lang.toUpperCase(), JSON.stringify(raw), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + r.verdict.slice(0, 110) : "");
}
const cases = [
  ["tasa", "¿cuál era mi tasa de ahorro el año pasado?", "what was my savings rate last year?"],
  ["tasa", "¿cuál es la tasa de ahorro promedio en Nicaragua?", "what's the average savings rate in Nicaragua?"],
  ["simulador", "si pago 200 al mes a la deuda del carro", "if I pay 200 a month on the car loan"],
  ["simulador", "si mi hermano paga 100 al mes, ¿cuándo sale él?", "if my brother pays 100 a month, when does he get out?"],
  ["series", "¿Me subió Netflix?", "Did Netflix go up on me?"],
  ["series", "¿esa subió?", "did that one go up?"],
  ["seguro", "el seguro de vida, ¿cuándo lo saqué?", "the life insurance, when did I take it out?"],
  ["seguro", "si me muero cuanto le pagan a mi familia", "if I die how much does my family get paid"],
  ["respaldo", "¿cuánto aguanta mi mamá con lo que tiene?", "how long can my mom hold out on what she has?"],
  ["respaldo", "¿cuánto me rinde lo del retiro al año?", "how much does my retirement money earn a year?"],
  ["remesas-periodo", "¿cuánto voy a mandar el otro mes?", "how much am I going to send next month?"],
  ["remesas-periodo", "¿Cuánto mandó mi hermano esta semana?", "How much did my brother send this week?"],
  ["remesas", "¿cuánto me cobra la remesadora por envío?", "how much does the money transfer place charge me per send?"],
  ["remesas", "¿cuánto manda la gente a Nicaragua en promedio?", "how much do people send to Nicaragua on average?"],
  ["meta", "¿cuánto tengo que ahorrar al mes?", "how much do I need to save each month?"],
  ["meta", "¿Cuánto me falta para la meta del viaje?", "How much am I short for the trip goal?"],
  ["futuro", "¿Cuándo termino de pagar la tarjeta?", "When do I finish paying off the card?"],
  ["futuro", "¿Cuándo le termino de pagar a Carlos?", "When do I finish paying Carlos back?"],
];
for (const [f, es, en] of cases) { ask(f, "es", es); ask(f, "en", en); }
