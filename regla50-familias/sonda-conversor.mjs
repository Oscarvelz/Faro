// SONDA CONVERSOR (clase 3, ola 708): S-conversor-05 (el monto en
// palabras con «mil») y S-conversor-06 (la tasa misma) contra el
// motor vivo, con vecinas de control.
import { fixture, KEY, TODAY } from "./libro-conversor.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
const ask = (lang, raw) => answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), raw, { ...ctx, lang }, TODAY, undefined, undefined, undefined);
const show = (tag, r) => console.log(tag, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 220));
for (const lang of ["es", "en"]) {
  show(`05 ${lang}`, ask(lang, lang === "es" ? "cuánto es 10 mil córdobas en dólares" : "how much is 10 thousand córdobas in dollars"));
  show(`05d ${lang}`, ask(lang, lang === "es" ? "cuánto es 10000 córdobas en dólares" : "how much is 10000 córdobas in dollars"));
  show(`05b ${lang}`, ask(lang, lang === "es" ? "cuánto es 10 córdobas en dólares" : "how much is 10 córdobas in dollars"));
  show(`06 ${lang}`, ask(lang, lang === "es" ? "la tasa a cuánto está?" : "what's the exchange rate at?"));
  show(`06b ${lang}`, ask(lang, lang === "es" ? "¿a cuánto está la tasa?" : "what is the exchange rate?"));
  show(`06c ${lang}`, ask(lang, lang === "es" ? "¿cuál es la tasa de cambio?" : "what's the rate?"));
}
