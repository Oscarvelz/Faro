// Sonda 792b: factibilidad-09 en su libro y las variantes de «se cobró».
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";

async function turno(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", "»", r ? String(r.verdict).slice(0, 200) : "");
}

await turno("./libro-factibilidad.mjs", "es", "¿Cuándo me toca la cuota del carro?");
await turno("./libro-factibilidad.mjs", "en", "When's my car payment due?");
await turno("./libro-historia.mjs", "es", "¿cuánto entró este mes?");
await turno("./libro-historia.mjs", "en", "how much came in this month?");
await turno("./libro-historia.mjs", "es", "¿cuánto cobré este mes?");
await turno("./libro-historia.mjs", "en", "how much did I collect this month?");
