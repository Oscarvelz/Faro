/* SONDA CIFRAS 10 — los 15 textos sellados de frecuencia
 * sobre libro-frecuencia, en las dos lenguas. */
import { fixture, KEY, TODAY } from "./libro-frecuencia.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const TEXTOS = [
  ["S-01", "¿cuántas veces he ido al súper este mes?", "how many times have I hit the grocery store this month?"],
  ["S-02", "¿y el mes pasado?", "and last month?"],
  ["S-03", "cada cuanto me tomo un cafecito", "how often do i grab a coffee"],
  ["S-04", "¿Cuántas veces he pagado la renta?", "How many times have I paid rent?"],
  ["S-05", "¿A qué cosas estoy suscrito?", "What am I subscribed to?"],
  ["S-06", "cada cuánto me compro zapatos?", "how often do i buy shoes?"],
  ["S-07", "¿Cuántas veces me han pagado el salario?", "How many times have I been paid my salary?"],
  ["S-08", "la música cada cuánto me la cobran", "how often do they charge me for music"],
  ["S-09", "¿cuánto gasté en súper este mes?", "how much did I spend on groceries this month?"],
  ["S-10", "¿Cuándo fue la última vez que fui al súper?", "When was the last time I went grocery shopping?"],
  ["S-11", "¿Cuántas veces fui al súper en 2025?", "How many times did I go grocery shopping in 2025?"],
  ["S-12", "¿cuántas veces?", "how many times?"],
  ["S-13", "¿Cuántas veces pagué con tarjeta este mes?", "How many times did I pay by card this month?"],
  ["S-14", "¿Cada cuánto va la gente al súper normalmente?", "How often do people normally go grocery shopping?"],
  ["S-15", "¿cada cuánto va mi esposa al gym?", "how often does my wife go to the gym?"],
];

for (const [id, es, en] of TEXTOS) {
  for (const [lang, raw] of [["es", es], ["en", en]]) {
    const ledger = fixture();
    const namer = makeNamer(ledger.structure, lang);
    const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "sonda", now: () => 0 };
    const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
    if (!r) console.log(`${id} ${lang}: SIN RESPUESTA`);
    else if (r.kind === "unknown") console.log(`${id} ${lang}: [unknown]`);
    else console.log(`${id} ${lang}: [${r.family}] ${String(r.verdict || "").slice(0, 190)}`);
  }
}
