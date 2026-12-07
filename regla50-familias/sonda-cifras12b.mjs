/* SONDA CIFRAS 12b — objetos completos de las entradas con veredicto vacío. */
import { fixture, KEY, TODAY } from "./libro-cuenta-origen.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const TEXTOS = [
  ["S-01", "¿de dónde saco pa pagar el internet?", "where do I take the money from to pay the internet?"],
  ["S-04", "tengo que dar 5000 de un carro, ¿de qué cuenta lo saco?", "I have to put down 5000 on a car, which account do I take it from?"],
  ["S-06", "ok, ¿y de qué cuenta saco 40 pa la farmacia?", "ok, and which account do I take 40 from for the pharmacy?"],
  ["S-12", "de qué cuenta me conviene pagar la tarjeta", "which account is best to pay the card from"],
  ["S-14", "¿de qué cuenta saca mi esposo pa la luz?", "which account does my husband use for the electric bill?"],
];

for (const [id, es, en] of TEXTOS) {
  for (const [lang, raw] of [["es", es], ["en", en]]) {
    const ledger = fixture();
    const namer = makeNamer(ledger.structure, lang);
    const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "sonda", now: () => 0 };
    const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
    console.log(`${id} ${lang}:`, JSON.stringify(r, null, 1).slice(0, 900));
  }
}
