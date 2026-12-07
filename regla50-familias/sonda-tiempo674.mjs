// sonda-tiempo674.mjs — misma pregunta, otro tiempo (teléfono de Oscar, 2026-12-06 23:30).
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
  return `[${r.family}] ${String(r.verdict).slice(0, 80)}`;
}

const P = [
  ["¿Cómo van mis finanzas de esta semana?", "es"],
  ["¿Cómo van mis finanzas de este mes?", "es"],
  ["¿Cómo van mis finanzas de este año?", "es"],
  ["¿Cómo voy esta semana?", "es"],
  ["¿Cómo voy este mes?", "es"],
  ["¿Cómo voy?", "es"],
  ["How are my finances this week?", "en"],
  ["How are my finances this month?", "en"],
  ["How are my finances this year?", "en"],
  ["¿Cuántas compras realicé en la semana?", "es"],
  ["¿Cuántas compras realicé en todo el mes?", "es"],
  ["¿Cuántas compras realicé en todo el año?", "es"],
  ["¿Cuántas compras hice este mes?", "es"],
  ["How many purchases did I make this month?", "en"],
  ["¿Crees que voy a terminar pobre el próximo año?", "es"],
  ["¿Crees que voy a terminar pobre el próximo mes?", "es"],
  ["Will I end up broke next year?", "en"],
];
for (const [raw, lang] of P) console.log(JSON.stringify(raw), "=>", ask(raw, lang));
