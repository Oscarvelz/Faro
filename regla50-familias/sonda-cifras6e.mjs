import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-regla.mjs");
function ask(lang, raw, ledger) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family : ""}`);
}
const L = mod.fixture();
ask("es", "para lo básico cuánto me toca gastar según el 50 30 20", L);
ask("es", "cuánto me toca gastar según el 50 30 20", L);
ask("es", "para lo básico cuánto me toca gastar", L);
ask("es", "cuánto me toca gastar en necesidades según la regla", L);
ask("es", "para lo básico cuánto debería gastar según el 50 30 20", L);
