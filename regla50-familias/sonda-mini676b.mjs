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
  return `[${r.family}] ${String(r.verdict).slice(0, 70)}`;
}
const P = [
  ["¿Qué no sabes hacer?", "es"], ["¿Qué no sabes del clima?", "es"],
  ["¿Estoy palmado?", "es"], ["Si aparto 100 dólares cada mes, ¿cuánto tendría a fin de año?", "es"],
  ["¿Cuánto me queda?", "es"], ["¿Qué me falta este mes?", "es"], ["¿Cómo voy?", "es"],
  ["Is my spending drifting?", "en"], ["¿Qué debo saber sobre el clima?", "es"],
  ["¿Cuándo termino de pagar el préstamo?", "es"], ["¿Qué sabes de mis deudas?", "es"],
  ["What do you know about my debts?", "en"],
];
for (const [raw, lang] of P) console.log(JSON.stringify(raw), "=>", ask(raw, lang));
