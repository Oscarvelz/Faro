// Sonda cifras total C (ola 663): la cadena de conversión tras otras familias.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-total.mjs");
const ledger = mod.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict.slice(0, 90) : ""}`);
}
console.log("— previa historia → conversión —");
ask("es", "¿cuánto gasté en el súper este mes?");
ask("es", "¿y eso en córdobas?");
console.log("— previa ahorros → conversión —");
ask("es", "¿cuánto tengo en ahorros?");
ask("es", "¿y eso en córdobas?");
console.log("— previa total EN → conversión —");
ask("en", "How much money do I have?");
ask("en", "and in córdobas?");
console.log("— previa total → «¿y en dólares?» (ya está en dólares) —");
ask("es", "¿Cuánto dinero tengo?");
ask("es", "¿y eso en dólares?");
