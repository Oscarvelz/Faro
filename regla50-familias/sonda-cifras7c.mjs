import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-ranking.mjs");
function ask(lang, raw) {
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict.slice(0, 95) : ""}`);
}
// las cinco curas
ask("en", "out of the people who owe me, who owes the biggest chunk");
ask("es", "¿Cuál tarjeta tiene más saldo?");
ask("es", "¿de dónde me entró más plata este mes?");
ask("en", "rank my income from biggest to smallest");
ask("en", "how much did I spend at the grocery store this month");
// controles de robo
ask("en", "rank my expenses from biggest to smallest");
ask("en", "how much did I spend at stores this month");
ask("es", "¿cuál es el saldo de mi tarjeta?");
ask("es", "¿cuánto saldo tengo en mi tarjeta?");
ask("es", "¿cuál tarjeta debo más?");
ask("en", "Who owes me the most?");
ask("es", "¿De dónde entró más?");
ask("en", "Rank my income sources by what they brought in");
ask("es", "¿Cuánto gasté en comida?");
ask("en", "how much did I spend on groceries this month");
