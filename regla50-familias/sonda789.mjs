// Sonda 789: S-simulador-07 (pago mínimo) y la negación de S-limites-10.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";

async function turno(libroPath, lang, raw) {
  const libro = await import(libroPath);
  const ledger = libro.fixture();
  const ctx = { ledger, lang, today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, libro.TODAY, undefined, undefined, undefined);
  console.log(lang.toUpperCase(), JSON.stringify(raw), "->", r ? r.family : "SILENCIO", "»", r ? String(r.verdict).slice(0, 220) : "");
}

await turno("./libro-simulador.mjs", "es", "si solo pago el mínimo de 25 en la visa, ¿salgo algún día?");
await turno("./libro-simulador.mjs", "en", "if I only pay the 25 minimum on the visa, do I ever get out?");
await turno("./libro-limites.mjs", "es", "¿qué no puedo hacer con 50 dólares?");
await turno("./libro-limites.mjs", "en", "what can't I do with 50 bucks?");
await turno("./libro-limites.mjs", "es", "¿puedo gastar 50 dólares en zapatos?");
await turno("./libro-limites.mjs", "en", "can I spend 50 bucks on shoes?");
