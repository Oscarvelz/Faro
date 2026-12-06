// Sonda cifras ya-pague C (ola 661): controles ANTES de la cura.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-ya-pague.mjs");
const ledger = mod.fixture();
function ask(lang, raw) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(`[${lang}] ${JSON.stringify(raw)} -> ${r.kind}${r.kind === "answer" ? " · " + r.family + ": " + r.verdict : ""}`);
}
ask("en", "the most I paid this year was the rent");
ask("es", "lo más que pagué este año fue la renta");
ask("es", "¿cuándo cae la tarjeta?");
ask("es", "ya pagué la renta, ¿verdad?");
ask("es", "el internet ya está pagado, ¿verdad?");
ask("en", "how much did I pay for the internet?");
ask("es", "¿cuánto pagué por el internet?");
ask("en", "when was the last time I paid the water?");
ask("es", "¿cuándo fue la última vez que pagué el agua?");
