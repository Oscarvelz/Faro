// sonda-cifras13 — ola 686 (porque): los 15 sellados con su previa,
// turno a turno como el corredor, mostrando previa y veredicto.
import { readFileSync } from "node:fs";
import { fixture, KEY, TODAY } from "./libro-porque.mjs";
import { answerBankQuestion, answerFollowUp, convoAfterFollowUp } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const ledger = fixture();
const banco = JSON.parse(readFileSync("/home/hatch/workspace/examen-sellado-recibido/salida/examen-sellado-porque.json", "utf8"));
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

for (const e of banco) {
  for (const lang of ["es", "en"]) {
    const st = { frame: null, convo: null };
    let prev = "";
    if (e.previa) {
      const rp = turno(st, lang, e.previa[lang]);
      prev = `previa[${rp.family ?? rp.kind}]: ${(rp.verdict ?? "").slice(0, 130)}`;
    }
    const r = turno(st, lang, e[lang]);
    console.log(`${e.id} ${lang}: [${r.family ?? r.kind}] ${(r.verdict ?? "").slice(0, 320)}`);
    if (prev) console.log(`    ${prev}`);
  }
}
