import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-seguimiento.mjs");
function ask(lang, raw, ledger) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict.slice(0, 90) : ""}`);
}
const L = mod.fixture();
ask("en", "What came in during my worst month this year?", L);
ask("en", "How much came in over the last three months, total?", L);
ask("en", "How much came into my account in September?", L);
ask("en", "How much came in on the last payday?", L);
