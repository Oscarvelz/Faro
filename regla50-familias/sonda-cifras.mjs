// SONDA: corre entradas de un banco con la convención exacta del
// corredor y muestra el veredicto real de cada idioma, para reparar
// cifras a mano desde lo que el motor dice de verdad.
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
import fs from "node:fs";
const fam = process.argv[2];
const ids = process.argv[3].split(",");
const libro = await import(`./libro-${fam}.mjs`);
const banco = JSON.parse(fs.readFileSync(`banco-${fam}.json`, "utf8"));
const ledger = libro.fixture();
const ctx = { ledger, lang: "es", today: libro.TODAY, display: "USD", makeId: () => "q1", now: libro.TODAY + "T12:00:00.000Z" };
const LEARNED = libro.LEARNED ?? undefined;
for (const id of ids) {
  const e = banco.find((x) => x.id === id);
  if (!e) { console.log(id, "no está"); continue; }
  for (const lang of ["es", "en"]) {
    const r = answerBankQuestion(ledger, libro.KEY, lang, makeNamer(ledger.structure, lang), e[lang], { ...ctx, lang }, libro.TODAY, undefined, undefined, LEARNED);
    console.log(id, lang, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 260));
  }
}
