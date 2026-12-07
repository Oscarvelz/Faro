// Sonda 679b: variantes para localizar el asiento que calla S-03en, S-04, S-07en, S-15en.
import { fixture, KEY, TODAY } from "./libro-futuro.mjs";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { makeNamer } from "../src/lib/faro/defaults.ts";

const ledger = fixture();
const ctx = { ledger, lang: "es", today: TODAY, display: "USD", makeId: () => "x", now: () => 0 };
const TEXTOS = [
  ["03en-a", "en", "How much will I have in the emergency fund by December?"],
  ["03en-b", "en", "How much would I have in my emergency fund in 6 months if I keep this up?"],
  ["03en-c", "en", "How much will I have in my savings by December?"],
  ["04-a", "es", "¿cuánto le voy a deber en marzo?"],
  ["04-b", "es", "en marzo, ¿cuánto le voy a deber todavía?"],
  ["04-c", "es", "¿cuánto deberé en marzo?"],
  ["04-d", "en", "in march, how much will I still owe?"],
  ["04-e", "en", "how much will I owe in march?"],
  ["07en-a", "en", "how much will the fund have in January?"],
  ["07en-b", "en", "if I keep setting aside the same, how much will I have in the emergency fund in January?"],
  ["15en-a", "en", "by the end of the year, how much will I have paid the bank?"],
  ["15en-b", "en", "how much will I have paid the bank by December?"],
];
for (const [id, lang, raw] of TEXTOS) {
  const namer = makeNamer(ledger.structure, lang);
  const r = answerBankQuestion(ledger, KEY, lang, namer, raw, { ...ctx, lang }, TODAY, undefined, undefined, undefined);
  const out = r == null ? "SIN RESPUESTA (null)" : r.kind === "unknown" ? "unknown" : `[${r.family}] ${r.verdict}`;
  console.log(`${id}: ${out}`);
}
