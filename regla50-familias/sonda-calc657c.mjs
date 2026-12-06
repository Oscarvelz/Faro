import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-calculadora.mjs");
const ledger = mod.fixture();
const cases = [
  ["es", "gaste 100 + 50 en el super"],
  ["es", "cuanto gaste si pague 100 + 50"],
  ["es", "si gasto 100 + 50 cuanto me queda"],
  ["es", "compre 2 + 3 cosas"],
  ["es", "la renta es 450 + 50 de deposito"],
  ["es", "debo 100 + 50 de la tarjeta"],
  ["es", "cuanto es 100 + 50 de la renta"],
  ["es", "suma 2 + 782 - 29"],
  ["es", "calcula 2 + 782 - 29"],
  ["es", "resuelve 2 + 782 - 29"],
  ["en", "i spent 100 + 50 at the store"],
  ["en", "what is 100 + 50 of my rent"],
];
for (const [lang, q] of cases) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), q, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(lang, JSON.stringify(q), "->", r.kind === "answer" ? r.family : r.kind, "»", (r.verdict ?? "").slice(0, 60));
}
