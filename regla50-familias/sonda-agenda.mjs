// SONDA AGENDA (clase 3, ola 710): S-agenda-01 (lo que toca el
// sábado, sin su monto) y S-agenda-07 (la última vez de la luz,
// sin su monto) contra el motor vivo.
import { fixture, KEY, TODAY } from "./libro-agenda.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";
const ledger = fixture();
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "q1", now: TODAY + "T12:00:00.000Z" };
const ask = (lang, raw) => answerBankQuestion(ledger, KEY, lang, makeNamer(ledger.structure, lang), raw, { ...ctx, lang }, TODAY, undefined, undefined, undefined);
const show = (tag, r) => console.log(tag, `[${r.kind}/${r.family ?? "—"}]`, (r.verdict ?? r.question ?? "").slice(0, 320), "| piezas:", JSON.stringify(r.pieces ?? []).slice(0, 160));
for (const lang of ["es", "en"]) {
  show(`01 ${lang}`, ask(lang, lang === "es" ? "¿qué me toca pagar el sábado?" : "what do I have to pay on Saturday?"));
  show(`07 ${lang}`, ask(lang, lang === "es" ? "¿cuándo fue que pagué la luz la última vez?" : "when was the last time I paid the electric bill?"));
}
