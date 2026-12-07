import { fixture, KEY, TODAY } from "./libro-seguimiento.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const namer = makeNamer(ledger.structure, "es");
function ask(raw, lang) {
  const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
  const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
  if (!r) return "SIN RESPUESTA";
  if (r.kind === "unknown") return "unknown";
  return `[${r.family}] ${String(r.verdict).slice(0, 60)}`;
}
const P = [
  ["What should I know about my debts?", "en"], ["What should I know about my savings?", "en"],
  ["Tell me about my expenses", "en"], ["What do you know about my debts?", "en"],
  ["What don't you know about my expenses?", "en"], ["What don't you know about my debts?", "en"],
  ["What don't you know about my savings?", "en"], ["Will I end up broke by the end of the year?", "en"],
  ["Will I be okay by the end of the year?", "en"], ["Am I broke?", "en"],
  ["¿Qué me dices de mis deudas?", "es"], ["¿Qué no sabes de mis ahorros?", "es"],
  ["¿Qué te falta saber de mis deudas?", "es"], ["What should I know about the weather?", "en"],
];
for (const [raw, lang] of P) console.log(JSON.stringify(raw), "=>", ask(raw, lang));
