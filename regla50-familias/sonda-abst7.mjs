import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import * as lgu from "./libro-gustos.mjs";
import * as lfr from "./libro-frecuencia.mjs";
function ask(mod, tag, lang, raw) {
  const ledger = mod.fixture();
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  const r = answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
  console.log(tag, lang.toUpperCase(), JSON.stringify(raw), "->", r.kind === "answer" ? r.family : r.kind, r.verdict ? "» " + r.verdict.slice(0, 110) : "");
}
for (const [es, en] of [
  ["¿Qué gusto me recomiendas darme?", "What treat do you recommend I give myself?"],
  ["¿Cuántos gustos pagué con tarjeta este mes?", "How many treats did I pay for by card this month?"],
  ["Anótame un gusto de 30 de pupusas", "Log me a 30 treat for pupusas"],
  ["¿cuánto gasté en gustos este mes?", "how much did I spend on treats this month?"],
  ["¿me puedo dar un gusto de 50?", "can I afford a 50 treat?"],
]) { ask(lgu, "GUS", "es", es); ask(lgu, "GUS", "en", en); }
for (const [es, en] of [
  ["¿Cada cuánto pago la luz en 2025?", "How often did I pay the electric bill in 2025?"],
  ["¿Cuántas veces pagué con tarjeta?", "How many times did I pay by card?"],
  ["¿cada cuánto va la gente al súper?", "how often do people go to the grocery store?"],
  ["¿cada cuánto pago la renta?", "how often do I pay rent?"],
  ["¿cuántas veces pagué la renta?", "how many times did I pay rent?"],
]) { ask(lfr, "FRE", "es", es); ask(lfr, "FRE", "en", en); }
