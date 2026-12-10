// Sonda 790: tres defectos nombrados (727 comparar EN, 728 exclusión EN, 745 suma desnuda).
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";

async function turno(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", "»", r ? String(r.verdict).slice(0, 200) : "");
}

await turno("./libro-comparar.mjs", "en", "was this month more expensive than last?");
await turno("./libro-comparar.mjs", "es", "¿este mes fue más caro que el pasado?");
await turno("./libro-historia.mjs", "en", "how much did I spend this month, not counting the supermarket?");
await turno("./libro-historia.mjs", "es", "¿cuánto gasté este mes, sin contar el súper?");
await turno("./libro-calculadora.mjs", "es", "suma 120, 80 y 35");
await turno("./libro-calculadora.mjs", "en", "add 120, 80 and 35");
