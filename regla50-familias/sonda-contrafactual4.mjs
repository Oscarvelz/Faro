// SONDA CONTRAFACTUAL 4: las cadenas de seguimiento/porque que la
// red 709 marcó — previa del súper en inglés y sus continuaciones,
// turno a turno como el corredor sellado.
import { fixture, KEY, TODAY } from "./libro-seguimiento.mjs";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const LEARNED = undefined;
function turno(st, lang, raw) {
  const names = makeNamer(ledger.structure, lang);
  const c = { ledger, lang, today: TODAY, display: "USD", makeId: () => "q", now: TODAY + "T12:00:00.000Z" };
  const fu = answerFollowUp(ledger, KEY, lang, names, raw, c, TODAY, st.frame, "completo");
  const r = fu ?? answerBankQuestion(ledger, KEY, lang, names, raw, c, TODAY, undefined, "completo", LEARNED, st.convo, st.frame);
  if (r.kind === "answer") {
    st.frame = r.frame ?? null;
    st.convo = fu ? convoAfterFollowUp(ledger, KEY, names, st.convo, raw, TODAY, r) : (r.convo ?? null);
  }
  return r;
}
const show = (tag, r) => console.log(tag, `[${r?.kind}/${r?.family ?? "—"}]`, (r?.verdict ?? r?.question ?? "").slice(0, 220));
for (const lang of ["en", "es"]) {
  const st = { convo: null, frame: null };
  show(`previa ${lang}`, turno(st, lang, lang === "en" ? "How much did I spend at the supermarket this month?" : "¿Cuánto gasté en el súper este mes?"));
  show(`sig-mes ${lang}`, turno(st, lang, lang === "en" ? "And last month?" : "¿Y el mes pasado?"));
  show(`sig-sig ${lang}`, turno(st, lang, lang === "en" ? "And next month?" : "¿Y el mes que viene?"));
}
