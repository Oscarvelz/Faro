import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-regla.mjs");
const modR = await import("./libro-ranking.mjs").catch(() => null);
function ask(lang, raw, ledger, m) {
  const ctx = { ledger, lang, today: m.TODAY, display: "USD", makeId: () => "q1", now: m.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, m.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, m.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family : ""}`);
}
const L = mod.fixture();
ask("en", "the salary that came in for October", L, mod);
ask("en", "what came in for October", L, mod);
if (modR) { const LR = modR.fixture(); ask("en", "Which outflows weighed most against what came in?", LR, modR); }
