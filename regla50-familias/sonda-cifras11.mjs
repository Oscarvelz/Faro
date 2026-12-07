/* SONDA CIFRAS 11 — los 15 textos sellados de falta
 * sobre libro-falta, en las dos lenguas. */
import { fixture, KEY, TODAY } from "./libro-falta.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const TEXTOS = [
  ["S-01", "¿cuánto valgo en plata, sumando todo lo que tengo y debo?", "what am I worth money-wise, adding up what I have and what I owe?"],
  ["S-02", "y mi score de crédito?", "and my credit score?"],
  ["S-03", "¿Cuánto vale mi carro hoy?", "What's my car worth today?"],
  ["S-04", "cuanto gana mi hermana al mes", "how much does my sister make a month"],
  ["S-05", "¿Cuánta plata tiene Carlos en su cuenta?", "How much money does Carlos have in his account?"],
  ["S-06", "a como esta el dolar en la calle?", "what's the street rate for the dollar?"],
  ["S-07", "¿Qué interés me está cobrando el banco por el préstamo?", "What interest is the bank charging me on the loan?"],
  ["S-08", "¿Mi patrimonio?", "Net worth?"],
  ["S-09", "¿cuánto tengo en el Banco guardado?", "how much have I got stashed in the Banco pocket?"],
  ["S-10", "¿Y Carlos cuánto me debe?", "And how much does Carlos owe me?"],
  ["S-11", "¿Qué onda con la tasa de interés, qué es eso?", "What's the deal with interest rates, what is that?"],
  ["S-12", "¿Va a llover el sábado?", "Is it gonna rain Saturday?"],
  ["S-13", "¿y eso?", "and that?"],
  ["S-14", "¿Cuánto debo de la Mastercard?", "How much do I owe on the Mastercard?"],
  ["S-15", "Pásale 50 a Carlos por transferencia", "Send Carlos 50 by transfer"],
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
