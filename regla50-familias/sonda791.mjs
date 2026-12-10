// Sonda 791: S-estacionalidad-04 y 07, y el silencio de agenda de la 743.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";

async function turno(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", "»", r ? String(r.verdict).slice(0, 220) : "");
}

await turno("./libro-estacionalidad.mjs", "es", "sin octubre, ¿cuál es mi mes pico y la media?");
await turno("./libro-estacionalidad.mjs", "en", "leaving October out, what's my peak month and the average?");
await turno("./libro-estacionalidad.mjs", "es", "¿agosto fue mi peor mes?");
await turno("./libro-estacionalidad.mjs", "en", "was August my worst month?");
await turno("./libro-agenda.mjs", "es", "¿tengo que pagar algo mañana?");
await turno("./libro-agenda.mjs", "en", "do I have to pay anything tomorrow?");
