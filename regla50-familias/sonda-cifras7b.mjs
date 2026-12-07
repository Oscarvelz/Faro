import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-ranking.mjs");
function ask(lang, raw) {
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict.slice(0, 80) : ""}`);
}
// S-03 ES bisect
ask("es", "¿Cuál tarjeta tiene más saldo?");
ask("es", "¿cuál tarjeta tiene mas saldo?");
ask("es", "¿Cuál es mi tarjeta con más saldo?");
ask("es", "¿qué tarjeta tiene más saldo?");
ask("es", "¿cuál tarjeta debo más?");
// S-05 EN bisect
ask("en", "rank my income from biggest to smallest");
ask("en", "rank my income sources by what they brought in");
ask("en", "rank my income");
ask("en", "order my income from biggest to smallest");
ask("en", "rank my income from the biggest to the smallest");
// S-01 EN bisect
ask("en", "out of the people who owe me, who owes the biggest chunk");
ask("en", "who owes me the most?");
ask("en", "of the people who owe me, who owes me the most");
// S-04 ES bisect
ask("es", "¿de dónde me entró más plata este mes?");
ask("es", "¿de dónde entró más?");
ask("es", "¿de dónde me entró más?");
ask("es", "¿de dónde vino más plata este mes?");
