import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-ranking.mjs");
function ask(lang, raw) {
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`\n[${lang}] ${JSON.stringify(raw)}\n -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict : ""}${r.kind === "answer" && r.pieces ? "\n    piezas: " + r.pieces.map(p => p.label + "=" + (p.value ?? "")).join(" · ") : ""}`);
}
ask("es", "de los que me deben, quien es el que mas");
ask("en", "out of the people who owe me, who owes the biggest chunk");
ask("es", "¿Cuál tarjeta tiene más saldo?");
ask("en", "Which card is carrying the biggest balance?");
ask("es", "¿de dónde me entró más plata este mes?");
ask("en", "where did most of my money come from this month?");
ask("es", "ordename mis ingresos de mayor a menor");
ask("en", "rank my income from biggest to smallest");
ask("es", "cuanto gaste en super este mes");
ask("en", "how much did I spend at the grocery store this month");
