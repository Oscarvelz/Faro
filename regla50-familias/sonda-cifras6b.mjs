import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-regla.mjs");
function ask(lang, raw, ledger) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict : ""}`);
}
const L = mod.fixture();
ask("es", "cómo voy con el cincuenta treinta veinte", L);
ask("en", "how am I doing with the fifty thirty twenty", L);
ask("es", "¿Cuánto debería gastar en necesidades?", L);
ask("en", "How much should I spend on needs?", L);
ask("es", "¿Qué porcentaje de mi ingreso va a necesidades?", L);
ask("en", "What percentage of my income goes to needs?", L);
ask("en", "How much do I have left for wants under the rule?", L);
ask("en", "how much do I get for fun stuff", L);
ask("es", "¿cuánto me toca para gustos?", L);
