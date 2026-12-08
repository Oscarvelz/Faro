// SONDA CONTRAFACTUAL (clase 3, ola 709): S-contrafactual-01 (el
// ahorro anual de dejar el súper) y la mitad EN de S-contrafactual-10
// (lo que entró del negocio en septiembre) contra el motor vivo.
import { fixture, KEY, TODAY } from "./libro-contrafactual.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
const ask = (lang, raw) => answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), raw, { ...ctx, lang }, TODAY, undefined, undefined, undefined);
const show = (tag, r) => console.log(tag, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 300));
for (const lang of ["es", "en"]) {
  show(`01 ${lang}`, ask(lang, lang === "es" ? "cuánto me ahorro al año si dejo de ir al súper?" : "how much would I save in a year if I stopped going to the supermarket?"));
  show(`10 ${lang}`, ask(lang, lang === "es" ? "cuánto me entró del negocio en septiembre" : "how much came in from the business in September"));
  show(`10b ${lang}`, ask(lang, lang === "es" ? "¿cuánto entró del negocio en septiembre?" : "how much did the business bring in during September?"));
}
