import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-regla.mjs");
function ask(lang, raw, ledger) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict.slice(0, 130) : ""}`);
}
const L = mod.fixture();
ask("es", "¿cuánto debería gastar en gustos según la regla?", L);
ask("es", "¿cuánto me toca para gustos según la regla?", L);
ask("en", "how much should I spend on wants according to the rule?", L);
ask("en", "according to the rule, how much do I get for fun stuff?", L);
ask("es", "¿cuánto debería ahorrar según la regla?", L);
ask("en", "how much should I save according to the rule?", L);
ask("es", "¿cuánto me toca gastar en lo básico?", L);
ask("en", "how much am I supposed to spend on the basics?", L);
ask("es", "¿cuánto debería gastar en lo básico según la regla?", L);
