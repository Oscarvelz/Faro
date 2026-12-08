// SONDA TASA (clase 3, ola 711): S-tasa-04 «¿y en agosto?» como
// seguimiento fiel al corredor sellado — la familia contesta
// pero sin las cifras de agosto (10%, $150).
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
for (const lang of ["es", "en"]) {
  const st = { ledger: fixture(), frame: null, convo: null };
  show(`previa03 ${lang}`, turno(st, lang, lang === "es" ? "este mes guardé más que en septiembre?" : "did I put away more this month than in september?"));
  show(`04 ${lang}      `, turno(st, lang, lang === "es" ? "¿y en agosto?" : "and in August?"));
}
for (const lang of ["es", "en"]) {
  const st = { ledger: fixture(), frame: null, convo: null };
  show(`previa01 ${lang}`, turno(st, lang, lang === "es" ? "de cada 100 que me entran cuánto estoy guardando" : "out of every 100 that comes in, how much am I keeping"));
  show(`04b ${lang}     `, turno(st, lang, lang === "es" ? "¿y en agosto?" : "and in August?"));
}
