// sonda-cifras8b — ola 668: variantes para aislar los huecos de
// S-01 (gastos múltiples), S-02 (delta del recorte), S-03 (la queda
// nueva), S-04 EN (hipotético cerrado) y S-07 EN (sueldo a monto).
import { fixture, KEY, TODAY } from "./libro-hipotetico.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const ledger = fixture();
const namer = makeNamer(ledger.structure, "es");

function ask(raw, lang) {
  const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
  const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
  if (!r) return "SIN RESPUESTA";
  if (r.kind === "unknown") return "unknown";
  return `[${r.family}] ${r.verdict}`;
}

const CASES = [
  ["HI-02 ES", "Si pago 200 por un vuelo, 300 de estadía y 500 de comida, ¿cuánto me quedaría?", "es"],
  ["HI-02 EN", "If I pay 200 for a flight, 300 for the stay and 500 for food, how much would I have left?", "en"],
  ["S-01 twin", "si pago 100 de luz y 60 de agua cuanto me queda", "es"],
  ["S-01 twin2", "si gasto 100 en luz y 60 en agua cuanto me queda", "es"],
  ["HI-08 ES", "¿Y si me bajan el sueldo un 20%?", "es"],
  ["HI-08 EN", "What if my salary drops by 20%?", "en"],
  ["HI-07 ES", "¿Y si el internet sube a $60?", "es"],
  ["HI-09 EN", "If my salary is cut to $1,200, how do I end up?", "en"],
  ["S-07 var1", "What if my salary drops to $1,200?", "en"],
  ["S-07 var2", "What if my pay is cut to $1,200?", "en"],
  ["S-07 var3", "What if my salary goes down to $1,200?", "en"],
  ["HI-06 EN", "If I have 500 and I spend 200, how much do I have left?", "en"],
  ["S-04 var1", "If I have 200 and spend 75, how much is left?", "en"],
  ["S-04 var2", "If I've got 200 and I spend 75, how much is left?", "en"],
  ["S-04 var3", "If I got 200 and spend 75 of it, how much is left?", "en"],
];

for (const [id, raw, lang] of CASES) console.log(`${id}: ${ask(raw, lang)}`);
