import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
async function ask(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 160) : "");
}
await ask("./libro-calculadora.mjs", "es", "si junto 120 de la quincena, 80 de un trabajito y 35 que me devolvieron, cuánto hago?");
await ask("./libro-calculadora.mjs", "en", "if I put together 120 from my paycheck, 80 from a side job and 35 someone paid me back, how much is that?");
await ask("./libro-calculadora.mjs", "es", "900 menos 275");
await ask("./libro-calculadora.mjs", "en", "900 minus 275");
await ask("./libro-calculadora.mjs", "es", "si sumo 250, 300 y 200 me da 700, ¿no?");
await ask("./libro-calculadora.mjs", "en", "if I add 250, 300 and 200 I get 700, right?");
await ask("./libro-calculadora.mjs", "es", "cuánto es 120 más 80 más 35");
await ask("./libro-calculadora.mjs", "es", "suma 120, 80 y 35");
