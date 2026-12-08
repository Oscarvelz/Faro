// SONDA FREE 3: el control de la forma — el «por qué te da así»
// tras OTRA madre (el gasto en súper) despliega las piezas de ESA
// respuesta, no las de libre.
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
const show = (tag, r) => console.log(tag, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 240));
for (const lang of ["es", "en"]) {
  const st = { frame: null, convo: null };
  show(`previa ${lang}`, turno(st, lang, lang === "es" ? "¿cuánto gasté en súper este mes?" : "how much did I spend on groceries this month?"));
  show(`why ${lang}`, turno(st, lang, lang === "es" ? "¿y eso por qué te da así?" : "and why does it come out like that?"));
  const solo = answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), lang === "es" ? "¿por qué te da así?" : "why does it come out like that?", { ...ctx, lang }, TODAY, undefined, undefined, undefined);
  show(`sin previa ${lang}`, solo);
  const mundo = answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), lang === "es" ? "¿por qué está tan caro el dólar?" : "why is the dollar so expensive?", { ...ctx, lang }, TODAY, undefined, undefined, undefined);
  show(`mundo ${lang}`, mundo);
}
