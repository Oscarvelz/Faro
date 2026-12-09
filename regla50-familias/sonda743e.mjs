import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
async function ask(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(libroPath.split("/").pop(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", r && r.verdict ? "» " + r.verdict.slice(0, 120) : "");
}
await ask("./libro-agenda.mjs", "es", "¿Qué tengo que pagar mañana?");
await ask("./libro-agenda.mjs", "es", "¿Qué tengo que pagar este mes?");
await ask("./libro-deudas.mjs", "es", "¿Qué tengo que pagar mañana?");
