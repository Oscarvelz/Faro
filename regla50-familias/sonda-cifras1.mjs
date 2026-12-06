// Sonda 655 · clase cifras: las 9 caídas de ingreso + la vecina de meta.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mods = {};
for (const f of ["ingreso", "meta"]) mods[f] = await import(`./libro-${f}.mjs`);
function ask(fam, id, lang, raw) {
  const mod = mods[fam];
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(id, lang.toUpperCase(), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + r.verdict : "");
}
const cases = [
  ["ingreso", "S-01", "¿mi sueldo es parejo o sube y baja?", "is my pay steady or does it go up and down?"],
  ["ingreso", "S-02", "cuanto gano en un mes flojo", "how much do i make in a slow month"],
  ["ingreso", "S-03", "¿Cuál es mi ingreso del medio, la mediana?", "What's my middle income, the median?"],
  ["ingreso", "S-05", "¿Con cuánto puedo contar como mínimo que me entra?", "What's the lowest I can count on making?"],
  ["ingreso", "S-06", "Si aparto 300 al mes, ¿cuánto se come de mi piso?", "If I set aside 300 a month, how much of my floor does that eat?"],
  ["ingreso", "S-07", "voy a planear con 1,800 al mes, ¿está bien?", "i'm gonna plan around 1,800 a month, is that ok?"],
  ["ingreso", "S-08", "¿Y en un mes bueno cuánto gano?", "And in a good month how much do I make?"],
  ["ingreso", "S-09", "¿cuánto entró este mes?", "how much came in this month?"],
  ["meta", "S-11", "¿cuánto tengo que guardar al mes pa juntar 3000 en 10 meses?", "how much do I need to put away a month to get 3000 in 10 months?"],
];
for (const [fam, id, es, en] of cases) { ask(fam, id, "es", es); ask(fam, id, "en", en); }
