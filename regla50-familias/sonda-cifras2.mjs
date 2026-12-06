// Sonda 655 · recencia: qué sirve hoy la familia en las 8 caídas REAL.
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-recencia.mjs");
const ledger = mod.fixture();
function ask(lang, raw, previa) {
  const names = makeNamer(ledger.structure, lang);
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  if (previa) {
    const st = { frame: null, convo: null };
    const fu0 = answerFollowUp(ledger, mod.KEY, lang, names, previa, ctx, mod.TODAY, null, "completo");
    const r0 = fu0 ?? answerBankQuestion(ledger, mod.KEY, lang, names, previa, ctx, mod.TODAY, undefined, "completo", undefined, st.convo, st.frame);
    if (r0.kind === "answer") { st.frame = r0.frame ?? null; st.convo = fu0 ? convoAfterFollowUp(ledger, mod.KEY, names, st.convo, previa, mod.TODAY, r0) : (r0.convo ?? null); }
    const fu = answerFollowUp(ledger, mod.KEY, lang, names, raw, ctx, mod.TODAY, st.frame, "completo");
    const r = fu ?? answerBankQuestion(ledger, mod.KEY, lang, names, raw, ctx, mod.TODAY, undefined, "completo", undefined, st.convo, st.frame);
    return r;
  }
  return answerBankQuestion(ledger, mod.KEY, lang, names, raw, ctx, mod.TODAY, undefined, undefined, undefined);
}
const cases = [
  ["S-01", "¿cuándo me cayó el último pago?", "when did my last paycheck land?"],
  ["S-02", "lo ultimo q le mande a mi mama cuanto fue", "how much was that last transfer to my mom"],
  ["S-03", "en que fue lo ultimo q se me fue la plata", "what did my money go on most recently"],
  ["S-04", "¿cuándo pagué la cuota por última vez?", "when did I last pay the installment?"],
  ["S-05", "la ultima vez que eche gasolina", "last time I filled up on gas"],
  ["S-07", "La última vez le mandé 200 a mi mamá, ¿verdad?", "The last time I sent my mom 200, right?"],
  ["S-09", "¿Cuánto le he mandado a mi mamá en total?", "How much have I sent my mom in total?"],
  ["S-10", "cuanto se me fue en super este mes", "how much did groceries cost me this month"],
];
for (const [id, es, en] of cases) { for (const [lang, q] of [["es", es], ["en", en]]) { const r = ask(lang, q); console.log(id, lang.toUpperCase(), "->", r.kind === "answer" ? r.family : r.kind, "»", r.verdict ?? ""); } }
const r6es = ask("es", "¿y súper?", "¿Cuándo fue la última vez que eché gasolina?");
console.log("S-06 ES ->", r6es.kind === "answer" ? r6es.family : r6es.kind, "»", r6es.verdict ?? "");
const r6en = ask("en", "and groceries?", "When was the last time I got gas?");
console.log("S-06 EN ->", r6en.kind === "answer" ? r6en.family : r6en.kind, "»", r6en.verdict ?? "");
