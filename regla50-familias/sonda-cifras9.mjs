// Sonda clase 3 · futuro: los 15 textos sellados sobre libro-futuro, tal cual.
import { fixture, KEY, TODAY } from "./libro-futuro.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const ledger = fixture();
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
const TEXTOS = [
  ["01", "¿cuándo termino de pagarle al banco?", "when am I done paying off the bank?"],
  ["02", "¿en cuántos meses salgo del préstamo?", "how many months till I'm out of the loan?"],
  ["03", "¿Cuánto voy a tener en el fondo de emergencia pa diciembre?", "How much will I have in the emergency fund by December?"],
  ["04", "y en marzo cuanto le voy a deber todavia", "and in march how much will i still owe"],
  ["05", "¿Si sigo así, cuándo me libro del préstamo del banco?", "When will I be done with the bank loan if I keep this up?"],
  ["06", "¿Pa cuándo quedo sin deudas?", "By when am I debt-free?"],
  ["07", "si sigo apartando igual, ¿cuánto tendré en el fondo en enero?", "if I keep setting aside the same, how much will the fund have in January?"],
  ["08", "¿Cuánto me falta por pagar del préstamo?", "How much do I have left to pay on the loan?"],
  ["09", "si le meto 50 más al mes al préstamo, ¿cuándo termino?", "if I put 50 more a month on the loan, when do I finish?"],
  ["10", "¿debería invertir lo del fondo?", "should I invest the fund money?"],
  ["15", "pa fin de año cuánto le habré pagado al banco?", "by year end how much will i have paid the bank?"],
];
for (const [id, es, en] of TEXTOS) {
  for (const [lang, raw] of [["es", es], ["en", en]]) {
    const namer = makeNamer(ledger.structure, lang);
    const r = answerBankQuestion(ledger, KEY, lang, namer, raw, { ...ctx, lang }, TODAY, undefined, undefined, undefined);
    const out = r == null ? "SIN RESPUESTA (null)" : r.kind === "unknown" ? "unknown" : `[${r.family}] ${r.verdict}`;
    console.log(`S-${id} ${lang}: ${out}`);
  }
}
