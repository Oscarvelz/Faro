// sonda-abierta672.mjs — el área de las preguntas abiertas (teléfono de Oscar, 2026-12-06 22:48).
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
  return `[${r.family}] ${String(r.verdict).slice(0, 90)}`;
}

const P = [
  ["¿Qué debo saber sobre mis ganancias?", "es"],
  ["¿Qué debo saber sobre mis gastos?", "es"],
  ["Dime algo que no sepas sobre mis ingresos", "es"],
  ["Será que me quedo pobre a fin de ano?", "es"],
  ["¿Qué debo saber sobre mis deudas?", "es"],
  ["¿Qué debo saber sobre mis ahorros?", "es"],
  ["¿Qué hay de mis gastos?", "es"],
  ["Cuéntame de mis ingresos", "es"],
  ["¿Qué no sabes de mis gastos?", "es"],
  ["¿Qué te falta saber de mis ingresos?", "es"],
  ["¿Será que me quedo sin dinero a fin de año?", "es"],
  ["¿Voy a estar bien a fin de año?", "es"],
  ["What should I know about my income?", "en"],
  ["What should I know about my expenses?", "en"],
  ["Tell me something you don't know about my income", "en"],
  ["Will I be broke by the end of the year?", "en"],
];
for (const [raw, lang] of P) console.log(JSON.stringify(raw), "=>", ask(raw, lang));
