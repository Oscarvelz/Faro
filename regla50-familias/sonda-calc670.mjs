// sonda-calc670.mjs — la calculadora pegada: ¿qué formas oye hoy el lector?
import { fixture, KEY, TODAY } from "./libro-calculadora.mjs";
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

const P = [
  ["Dime cuanto es 8 x 2", "es"], ["Dime cuanto es 8x2", "es"], ["cuanto es 8x2", "es"], ["8x2", "es"],
  ["cuanto es 8×2", "es"], ["cuanto es 8*2", "es"], ["cuanto es 8x 2", "es"], ["cuanto es 8 x2", "es"],
  ["cuanto es 12/3", "es"], ["cuanto es 12 / 3", "es"], ["cuanto es 7+5", "es"], ["cuanto es 7 + 5", "es"],
  ["cuanto es 9-4", "es"], ["cuanto es 9 - 4", "es"], ["cuanto es 8 por 2", "es"], ["cuanto es 15x3", "es"],
  ["How much is 8x2", "en"], ["how much is 8 x 2", "en"], ["what is 6x7", "en"], ["6x7", "en"],
  ["cuanto es 8x2x3", "es"], ["cuanto es 100x0.5", "es"], ["cuanto es 8 x 2 x 3", "es"],
];
for (const [raw, lang] of P) console.log(JSON.stringify(raw), "=>", ask(raw, lang));
