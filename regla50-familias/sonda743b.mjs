import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
async function ask(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 110) : "");
}
await ask("./libro-comparar.mjs", "es", "¿En qué mes gasté más?");
await ask("./libro-comparar.mjs", "es", "¿Cuál fue mi peor mes?");
await ask("./libro-comparar.mjs", "es", "¿Cuál fue mi mejor mes?");
await ask("./libro-deriva.mjs", "es", "contando este mes, ¿en qué mes se me fue más en el súper?");
await ask("./libro-deriva.mjs", "es", "¿en qué mes se me fue más en el súper?");
await ask("./libro-deriva.mjs", "es", "¿en qué mes gasté más en el súper?");
