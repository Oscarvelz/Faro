/* SONDA CIFRAS 10b — variantes para aislar los huecos de
 * frecuencia: salary, coffee, grocery shopping, el perfecto
 * «he pagado» y la lista de suscripciones. */
import { fixture, KEY, TODAY } from "./libro-frecuencia.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const TEXTOS = [
  ["V-01 en salary desnudo", "en", "how many times have i been paid my salary?"],
  ["V-02 en sin salary", "en", "how many times have i been paid?"],
  ["V-03 en salary vino", "en", "how many times did my salary come in?"],
  ["V-04 en paid rent", "en", "how many times have i paid rent?"],
  ["V-05 es he pagado renta", "es", "¿cuántas veces he pagado la renta?"],
  ["V-06 es pague renta total", "es", "¿cuántas veces pagué la renta en total?"],
  ["V-07 en coffee", "en", "how often do i grab a coffee?"],
  ["V-08 en cafe nombre", "en", "how often do i drink cafe?"],
  ["V-09 en grocery shopping recencia", "en", "when was the last time i went grocery shopping?"],
  ["V-10 en last super", "en", "when was the last time i went to the grocery store?"],
  ["V-11 es suscrito", "es", "¿a qué cosas estoy suscrito?"],
  ["V-12 en subscribed", "en", "what am i subscribed to?"],
  ["V-13 en music cadencia monto", "en", "how often do they charge me for music?"],
  ["V-14 es musica cadencia", "es", "la música cada cuánto me la cobran"],
];

for (const [id, lang, raw] of TEXTOS) {
  const ledger = fixture();
  const namer = makeNamer(ledger.structure, lang);
  const ctx = { ledger, lang, today: TODAY, display: "USD", makeId: () => "sonda", now: () => 0 };
  const r = answerBankQuestion(ledger, KEY, lang, namer, raw, ctx, TODAY, undefined, undefined, undefined);
  if (!r) console.log(`${id}: SIN RESPUESTA`);
  else if (r.kind === "unknown") console.log(`${id}: [unknown]`);
  else console.log(`${id}: [${r.family}] ${String(r.verdict || "").slice(0, 170)}`);
}
