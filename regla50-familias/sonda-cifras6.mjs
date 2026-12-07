// Sonda cifras regla (ola 665): las cinco caídas reales del racimo.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-regla.mjs");
function ask(lang, raw, ledger, prev) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, prev, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict : ""}`);
}
const L = mod.fixture();
ask("es", "para lo básico cuánto me toca gastar según el 50 30 20", L);
ask("en", "by 50 30 20, how much am I supposed to spend on the basics", L);
ask("es", "¿Mis necesidades cuánto son del sueldo?", L);
ask("en", "How much of my pay do my needs take up?", L);
ask("es", "según la regla, ¿cuánto me toca para gustos?", L);
ask("en", "according to the rule, how much do I get for fun stuff?", L);
ask("es", "cuanto gaste en salidas este mes", L);
ask("en", "how much did I spend going out this month", L);
ask("es", "lo que entró de sueldo en octubre", L);
ask("en", "the salary that came in for October", L);
