import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
async function ask(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 110) : "");
}
await ask("./libro-factibilidad.mjs", "es", "¿puedo comprar una moto de 800?");
await ask("./libro-factibilidad.mjs", "es", "quiero comprar un tele de 300 y un mueble de 200, ¿puedo?");
await ask("./libro-calculadora.mjs", "es", "si junto 50 al mes, ¿cuánto junto en 6 meses?");
await ask("./libro-calculadora.mjs", "es", "si sumo 100 y 100 me da 200, ¿no?");
await ask("./libro-calculadora.mjs", "en", "if I add 40 and 60 I get 100, right?");
await ask("./libro-calculadora.mjs", "es", "¿cuánto me da el banco de interés por 1000?");
