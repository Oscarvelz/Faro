// sonda-cifras13b — las piezas crudas de las previas de porque.
import { fixture, KEY, TODAY } from "./libro-porque.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const ledger = fixture();
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
for (const [lang, q] of [["es", "¿Cuánto gasté en el súper este mes?"], ["es", "¿cuánto me queda este mes?"], ["es", "¿cuánto tengo en el banco?"]]) {
  const r = answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), q, { ...ctx, lang }, TODAY, undefined, "completo", undefined, null, null);
  console.log(lang, q, "→", r.family, JSON.stringify(r.pieces), "convo:", r.convo ? JSON.stringify({ pieces: r.convo.pieces, source: r.convo.source, graph: (r.convo.graph ?? []).length }) : null);
}
