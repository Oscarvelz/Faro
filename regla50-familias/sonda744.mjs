import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
async function ask(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(libroPath.split("/").pop(), lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 170) : "");
}
await ask("./libro-regla.mjs", "es", "cómo voy con el cincuenta treinta veinte");
await ask("./libro-regla.mjs", "en", "how am I doing with the fifty thirty twenty");
await ask("./libro-regla.mjs", "es", "como ando con lo del cincuenta treinta veinte en agosto");
await ask("./libro-regla.mjs", "en", "how did I do on the fifty thirty twenty in august");
await ask("./libro-regla.mjs", "es", "cómo voy con el 50/30/20");
await ask("./libro-respaldo.mjs", "es", "lo ahorrado me da pa cuántos meses");
await ask("./libro-respaldo.mjs", "en", "how many months does my stash cover");
await ask("./libro-respaldo.mjs", "es", "¿cuánto colchón tengo en meses?");
await ask("./libro-respaldo.mjs", "en", "how much cushion do I have, in months?");
await ask("./libro-respaldo.mjs", "es", "¿cuántos meses me cubre lo ahorrado?");
