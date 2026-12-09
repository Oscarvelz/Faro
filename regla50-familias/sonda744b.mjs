import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
async function ask(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 100) : "");
}
await ask("./libro-respaldo.mjs", "es", "¿cuánto colchón tengo?");
await ask("./libro-respaldo.mjs", "es", "¿cuántos meses de respaldo debería tener?");
await ask("./libro-respaldo.mjs", "es", "¿cuántos meses me dura la batería del carro?");
await ask("./libro-respaldo.mjs", "en", "how many months does my salary last");
await ask("./libro-regla.mjs", "es", "¿qué es la regla 50 30 20?");
await ask("./libro-regla.mjs", "es", "¿cuánto gasté en lo básico?");
await ask("./libro-ahorros.mjs", "es", "¿cuánto tengo ahorrado?");
