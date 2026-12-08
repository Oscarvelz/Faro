// SONDA TASA 2: la cadena sellada en orden de archivo
// (01, 02, 03, 04) con el turno fiel al corredor sellado.
import { fixture, KEY, TODAY } from "./libro-tasa.mjs";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const LEARNED = undefined;
function turno(st, lang, raw) {
  const ledger = st.ledger;
  const names = makeNamer(ledger.structure, lang);
  const c = { ledger, lang, today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
  const fu = answerFollowUp(ledger, KEY, lang, names, raw, c, TODAY, st.frame, "completo");
  const r = fu ?? answerBankQuestion(ledger, KEY, lang, names, raw, c, TODAY, undefined, "completo", LEARNED, st.convo, st.frame);
  if (r && r.kind === "answer") { st.frame = r.frame ?? null; st.convo = fu ? convoAfterFollowUp(ledger, KEY, names, st.convo, raw, TODAY, r) : (r.convo ?? null); }
  return r;
}
const show = (tag, r) => console.log(tag, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 240));
const QS = {
  es: ["de cada 100 que me entran cuánto estoy guardando", "que tanto de lo que gano estoy guardando", "este mes guardé más que en septiembre?", "¿y en agosto?"],
  en: ["out of every 100 that comes in, how much am I keeping", "how much of what I earn am I putting away", "did I put away more this month than in september?", "and in August?"],
};
for (const lang of ["es", "en"]) {
  const st = { ledger: fixture(), frame: null, convo: null };
  QS[lang].forEach((q, i) => show(`S-0${i + 1} ${lang}`, turno(st, lang, q)));
}
