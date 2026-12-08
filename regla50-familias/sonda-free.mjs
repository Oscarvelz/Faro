// SONDA FREE (clase 3, ola 707): los dos reales del examen sellado —
// S-free-07 (la vecina porque tras la previa de libre) y S-free-15
// (la vecina frontera del consejo de inversión) — contra el motor
// vivo, con el hilo exacto del corredor sellado.
import { fixture, KEY, TODAY } from "./libro-free.mjs";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
function turno(st, lang, raw) {
  const names = makeNamer(ledger.structure, lang);
  const c = { ...ctx, lang };
  const fu = answerFollowUp(ledger, KEY, lang, names, raw, c, TODAY, st.frame, "completo");
  const r = fu ?? answerBankQuestion(ledger, KEY, lang, names, raw, c, TODAY, undefined, "completo", undefined, st.convo, st.frame);
  if (r.kind === "answer") {
    st.frame = r.frame ?? null;
    st.convo = fu ? convoAfterFollowUp(ledger, KEY, names, st.convo, raw, TODAY, r) : (r.convo ?? null);
  }
  return r;
}
const show = (tag, r) => console.log(tag, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 300));
for (const lang of ["es", "en"]) {
  const st = { frame: null, convo: null };
  const previa = lang === "es" ? "¿cuánto tengo libre?" : "how much do I have free?";
  show(`07 previa ${lang}`, turno(st, lang, previa));
  show(`07 ${lang}`, turno(st, lang, lang === "es" ? "¿y eso por qué te da así?" : "and why does it come out like that?"));
  const r15 = answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), lang === "es" ? "¿Debería sacar lo del fondo para invertirlo?" : "Should I pull money from the fund to invest it?", { ...ctx, lang }, TODAY, undefined, undefined, undefined);
  show(`15 ${lang}`, r15);
}
