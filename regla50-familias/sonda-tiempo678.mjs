// sonda-tiempo678.mjs — diagnóstico de la ola 678: veredictos enteros.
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
  return `[${r.family}] ${String(r.verdict)}`;
}

for (const [raw, lang] of [
  ["¿Cómo voy?", "es"],
  ["How are my finances this year?", "en"],
  ["¿Cómo van mis finanzas de este mes?", "es"],
]) console.log(JSON.stringify(raw), "=>\n ", ask(raw, lang), "\n");
