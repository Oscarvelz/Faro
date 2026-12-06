// Sonda 656 · extremos: las 6 caídas REAL, qué sirve hoy la familia.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-extremos.mjs");
const ledger = mod.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), "->", r.kind === "answer" ? r.family : r.kind, "»", r.verdict ?? "");
}
const cases = [
  ["S-04", "¿Cuál fue la compra más grande de octubre?", "What was my biggest purchase in October?"],
  ["S-05", "¿y en septiembre cuál fue el gasto más fuerte?", "and in September what was the heaviest expense?"],
  ["S-06", "el mayor gasto fue el apartado de 900 verdad?", "my biggest expense was the 900 set-aside, right?"],
  ["S-07", "¿Cuál es el ingreso más chico que me ha entrado?", "What's the smallest income I've gotten?"],
  ["S-08", "de las compras, cual me salio mas barata", "out of my purchases, which one was cheapest"],
  ["S-10", "¿cuántas veces me han cobrado la música?", "how many times have I been charged for music?"],
];
for (const [id, es, en] of cases) { console.log("==", id); ask("es", es); ask("en", en); }
