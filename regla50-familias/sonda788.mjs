// Sonda 788: las dos vecinas de promedio (S-presupuesto-15 y S-respaldo-10).
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";

async function turno(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", "»", r ? String(r.verdict).slice(0, 200) : "");
}

await turno("./libro-presupuesto.mjs", "es", "¿cuánto gasto al mes en el súper normalmente?");
await turno("./libro-presupuesto.mjs", "en", "how much do I usually spend a month on groceries?");
await turno("./libro-respaldo.mjs", "es", "normalmente cuánto se me va en un mes");
await turno("./libro-respaldo.mjs", "en", "how much normally goes out in a month");
