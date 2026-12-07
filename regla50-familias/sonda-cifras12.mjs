/* SONDA CIFRAS 12 — los 15 textos sellados de cuenta-origen
 * sobre libro-cuenta-origen, en las dos lenguas. */
import { fixture, KEY, TODAY } from "./libro-cuenta-origen.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const TEXTOS = [
  ["S-01", "¿de dónde saco pa pagar el internet?", "where do I take the money from to pay the internet?"],
  ["S-02", "ocupo sacar 60, de qué cuenta?", "I need to take out 60, from which account?"],
  ["S-03", "¿de qué cuenta pago esto?", "which account do I pay this from?"],
  ["S-04", "tengo que dar 5000 de un carro, ¿de qué cuenta lo saco?", "I have to put down 5000 on a car, which account do I take it from?"],
  ["S-05", "el súper de 250, ¿con qué cuenta lo cubro?", "the 250 grocery run, which account covers it?"],
  ["S-06", "ok, ¿y de qué cuenta saco 40 pa la farmacia?", "ok, and which account do I take 40 from for the pharmacy?"],
  ["S-07", "voy a sacar 15 pa un taxi, ¿de cuál?", "I'm taking out 15 for a cab, from which one?"],
  ["S-08", "¿cuánto tengo en la vaquita?", "how much do I have in the vaquita?"],
  ["S-09", "cuánto hay en la cuenta del banco", "how much is in the bank account"],
  ["S-10", "¿cuándo vence el internet?", "when is the internet due?"],
  ["S-11", "¿de qué cuenta salió el súper?", "which account did the groceries come out of?"],
  ["S-12", "de qué cuenta me conviene pagar la tarjeta", "which account is best to pay the card from"],
  ["S-13", "¿y de cuál?", "and from which one?"],
  ["S-14", "¿de qué cuenta saca mi esposo pa la luz?", "which account does my husband use for the electric bill?"],
  ["S-15", "cuánto me cobra el banco por sacar del cajero", "how much does the bank charge me for ATM withdrawals"],
];

for (const [id, es, en] of TEXTOS) {
  for (const [lang, raw] of [["es", es], ["en", en]]) {
    const ledger = fixture();
    const namer = makeNamer(ledger.structure, lang);
    const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "sonda", now: () => 0 };
    const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
    if (!r) console.log(`${id} ${lang}: SIN RESPUESTA`);
    else if (r.kind === "unknown") console.log(`${id} ${lang}: [unknown]`);
    else console.log(`${id} ${lang}: [${r.family}] ${String(r.verdict || "").slice(0, 400)}`);
  }
}
