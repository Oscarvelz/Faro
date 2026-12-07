import { fixture, KEY, TODAY } from "./libro-promedio.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
for (const [raw, lang] of [
  ["¿y en septiembre cuánto gastaba por día?", "es"], ["and in September, how much was I spending per day?", "en"],
  ["¿cuánto se me va en farmacia al mes?", "es"], ["how much goes on pharmacy each month?", "en"],
  ["cuanto me gasto diario este mes", "es"], ["what's my daily spend this month", "en"],
]) {
  const namer = makeNamer(ledger.structure, lang);
  const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
  const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
  console.log(lang, "|", raw, "=>", r ? `[${r.family}] ${r.verdict || r.kind}` : "SIN RESPUESTA");
}
for (const [raw, lang] of [
  ["Cuanto gataba al dia en julio", "es"], ["how much was I spending a day back in july", "en"],
  ["¿Cuál es mi gasto promedio en el súper?", "es"], ["How much do I spend on groceries on average?", "en"],
  ["¿Cuánto me cuesta el súper al mes?", "es"], ["How much does the supermarket cost me per month?", "en"],
]) {
  const namer = makeNamer(ledger.structure, lang);
  const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
  const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
  console.log(lang, "|", raw, "=>", r ? `[${r.family}] ${r.verdict || r.kind}` : "SIN RESPUESTA");
}
