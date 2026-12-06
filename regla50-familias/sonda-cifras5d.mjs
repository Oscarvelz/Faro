// Sonda cifras total D (ola 663): riesgo de robo de la boca «plata» y la costura ahorros/identidad.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-total.mjs");
const ledger = mod.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict.slice(0, 80) : ""}`);
}
ask("es", "¿cuánto dinero tengo que pagar?");
ask("es", "¿cuánta plata tengo que pagar?");
ask("es", "¿cuánta plata tengo en ahorros?");
ask("es", "¿cuánto dinero tengo en ahorros?");
ask("es", "¿cuánta plata gasté este mes?");
ask("en", "what's the savings come to?");
ask("en", "what does the savings come to?");
ask("en", "what's the rent come to?");
ask("es", "¿a cuánto llega lo de ahorros?");
