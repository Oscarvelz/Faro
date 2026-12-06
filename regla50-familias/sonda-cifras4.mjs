// Sonda cifras ya-pague (ola 661): los textos sellados S-02/03/04/10/11
// contra el motor, para ver el veredicto real que sirve hoy.
import fs from "node:fs";
import { makeNamer } from "../src/lib/faro/defaults.ts";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
const mod = await import("./libro-ya-pague.mjs");
const ledger = mod.fixture();
const sealed = JSON.parse(fs.readFileSync(new URL("../../examen-sellado-recibido/salida/examen-sellado-ya-pague.json", import.meta.url), "utf8"));
const byId = new Map(sealed.map((e) => [e.id, e]));
function ask(lang, raw) {
  const ctx = { ledger, lang, today: mod.TODAY, display: "USD", makeId: () => "q1", now: mod.TODAY + "T12:00:00.000Z" };
  return answerBankQuestion(ledger, mod.KEY, lang, makeNamer(ledger.structure, lang), raw, ctx, mod.TODAY, undefined, undefined, undefined);
}
for (const id of ["S-ya-pague-02", "S-ya-pague-03", "S-ya-pague-04", "S-ya-pague-10", "S-ya-pague-11"]) {
  const e = byId.get(id);
  for (const lang of ["es", "en"]) {
    const q = lang === "es" ? e.es : e.en;
    const r = ask(lang, q);
    console.log(`${id} [${lang}] ${JSON.stringify(q)}`);
    console.log(`   -> ${r.kind}${r.kind === "answer" ? " · " + r.family : ""}: ${r.kind === "answer" ? r.verdict : ""}`);
    console.log(`   cifras esperadas: ${JSON.stringify(e.esperada.cifras)}`);
  }
}
