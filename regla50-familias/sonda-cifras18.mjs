// sonda-cifras18 — las 15 selladas de calendario contra el motor vivo (687), con previa enhebrada como el corredor sellado.
import { fixture, KEY, TODAY } from "./libro-remesas-periodo.mjs";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { readFileSync } from "node:fs";

const bank = JSON.parse(readFileSync(new URL("../../examen-sellado-recibido/salida/examen-sellado-remesas-periodo.json", import.meta.url), "utf8"));
const ledger = fixture();
let n = 0;
const mk = () => "sonda" + (++n);

function turno(st, lang, raw) {
  const names = makeNamer(ledger.structure, lang);
  const c = { ledger, lang, today: TODAY, display: "USD", makeId: mk, now: Date.now() };
  const fu = st.convo ? answerFollowUp(ledger, KEY, lang, names, raw, c, TODAY, undefined, "completo", undefined, st.convo, st.frame) : null;
  const r = fu ?? answerBankQuestion(ledger, KEY, lang, names, raw, c, TODAY, undefined, "completo", undefined, st.convo, st.frame);
  if (r) {
    if (fu) st.convo = convoAfterFollowUp(ledger, KEY, names, st.convo, raw, TODAY, r);
    else { st.convo = r.convo ?? null; st.frame = r.frame ?? st.frame; }
  }
  return r;
}
const fmt = (r) => !r ? "SIN RESPUESTA" : r.kind === "unknown" ? "[unknown]" : `[${r.family}] ${r.verdict ?? ""}`;
for (const e of bank) {
  for (const lang of ["es", "en"]) {
    if (e.previa) {
      const st = { frame: null, convo: null };
      const rp = turno(st, lang, e.previa[lang]);
      const r = turno(st, lang, e[lang]);
      console.log(`${e.id} ${lang}: previa=${fmt(rp)} => ${fmt(r)}`);
    } else {
      const st = { frame: null, convo: null };
      const r = turno(st, lang, e[lang]);
      console.log(`${e.id} ${lang}: ${fmt(r)}`);
    }
  }
}
