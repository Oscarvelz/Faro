import { fixture, KEY, TODAY } from "./libro-meta.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
for (const [raw, lang] of [
  ["¿cuánto tengo que guardar al mes pa tener 3,000 en un año?", "es"],
  ["how much do I need to stash a month to have 3,000 in a year?", "en"],
  ["si aparto 300 al mes, ¿llego a 1,500 en 6 meses?", "es"],
  ["if I put away 300 a month, do I hit 1,500 in 6 months?", "en"],
  ["¿Cuánto al mes pa llegar a 2,400 en 8 meses?", "es"],
  ["How much a month to hit 2,400 in 8 months?", "en"],
  ["cuanto debo ahorrar mensual para 3000 en 12 meses", "es"],
  ["how much should i save monthly for 3000 in 12 months", "en"],
]) {
  const namer = makeNamer(ledger.structure, lang);
  const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
  const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
  console.log(lang, "|", raw, "=>", r ? `[${r.family}] ${r.verdict || r.kind}` : "SIN RESPUESTA");
}
for (const [raw, lang] of [
  ["si guardo 50 a la semana, ¿con cuánto llego a fin de año?", "es"],
  ["if I put away 50 a week, how much will I have by the end of the year?", "en"],
  ["¿Llego a $1,000 para fin de año apartando $100 al mes?", "es"],
  ["Will I reach $1,000 by the end of the year setting aside $100 a month?", "en"],
]) {
  const namer = makeNamer(ledger.structure, lang);
  const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
  const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
  console.log(lang, "|", raw, "=>", r ? `[${r.family}] ${r.verdict || r.kind}` : "SIN RESPUESTA");
}
