import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
async function ask(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(libroPath.split("/").pop(), lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 150) : "");
}
await ask("./libro-deriva.mjs", "es", "contando este mes, ¿en qué mes se me fue más en el súper?");
await ask("./libro-deriva.mjs", "en", "counting this month, which month did I spend the most at the supermarket?");
await ask("./libro-estacionalidad.mjs", "es", "¿agosto fue mi peor mes?");
await ask("./libro-estacionalidad.mjs", "en", "was August my worst month?");
await ask("./libro-estacionalidad.mjs", "es", "¿en qué mes gasté más?");
await ask("./libro-estacionalidad.mjs", "en", "which month did I spend the most?");
await ask("./libro-deudas.mjs", "es", "¿cuánto le tengo que pagar a Alvin?");
await ask("./libro-deudas.mjs", "en", "how much do I have to pay Alvin?");
await ask("./libro-deudas.mjs", "es", "¿cuánto le debo a Alvin?");
await ask("./libro-deudas.mjs", "es", "¿cuánto me tiene que devolver Alvin?");
