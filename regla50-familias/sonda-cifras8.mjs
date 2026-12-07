// sonda-cifras8 — ola 668 (clase 3, hipotético): los textos sellados
// S-hipotetico-01..08 sobre el libro de hipotético, de primera mano.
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
  ["S-01", "si pago 100 de luz y 60 de agua cuanto me queda", "if i pay 100 for power and 60 for water how much is left"],
  ["S-02", "¿Y si me bajan el sueldo un 10%?", "And what if they cut my salary by 10%?"],
  ["S-03", "y si el internet sube a 65?", "and if internet goes up to 65?"],
  ["S-04", "Si tengo 200 y me los gasto en 75, ¿cuánto me queda?", "If I've got 200 and spend 75 of it, how much is left?"],
  ["S-05", "Si me regalan 250 pal cumple, ¿con cuánto quedo?", "If I get 250 for my birthday, what do I end up with?"],
  ["S-06", "si gasto 40 en pizza 25 en birra y 15 en hielo", "if I spend 40 on pizza, 25 on beer and 15 on ice"],
  ["S-07", "¿Y si me bajan el sueldo a 1,200?", "What if my pay drops to $1,200?"],
  ["S-08", "si me cae un pago extra de 300?", "what if an extra 300 lands?"],
];

for (const [id, es, en] of CASES) {
  console.log(`${id} ES: ${ask(es, "es")}`);
  console.log(`${id} EN: ${ask(en, "en")}`);
}
