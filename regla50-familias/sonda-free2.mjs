// SONDA FREE 2: ¿qué marco deja la previa de libre, y el «¿por qué?»
// desnudo despliega sus piezas (con el $49.99)?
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
for (const lang of ["es", "en"]) {
  const st = { frame: null, convo: null };
  const previa = lang === "es" ? "¿cuánto tengo libre?" : "how much do I have free?";
  const rp = turno(st, lang, previa);
  console.log(lang, "previa:", rp.kind, rp.family, "| convo:", st.convo ? `graph=${(st.convo.graph ?? []).length} nodos` : "null", "| frame:", st.frame ? "sí" : "null");
  if (st.convo?.graph) for (const n of st.convo.graph) console.log("   nodo:", n.label, n.minor);
  const rWhy = turno(st, lang, lang === "es" ? "¿por qué?" : "why?");
  console.log(lang, "porqué desnudo:", `[${rWhy.kind}/${rWhy.family ?? "—"}]`, (rWhy.verdict ?? "").slice(0, 260));
  console.log(lang, "piezas:", JSON.stringify((rWhy.pieces ?? []).map((p) => [p.label, p.minor])));
}
