// ESPACIO LÓGICO DE LAS MATEMÁTICAS — censo fundacional: la misma
// cuenta en símbolos desnudos y en lenguaje natural, ES y EN.
// Hoy fijo 2026-11-29; el libro no importa (la calculadora no lo
// toca), las respuestas esperadas se fijaron a mano antes.
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import type { ParseCtx } from "../src/lib/faro/textparse.ts";
import type { LedgerState } from "../src/lib/faro/types.ts";

const TODAY = "2026-11-29";
const KEY = "2026-11";
const base = createInitial("es", "claro");
const book: LedgerState = { ...base, settings: { ...base.settings, display: "USD", rateE4: 366243 }, months: {} };
const ask = (raw: string, lang: "es" | "en") => {
  const ctx = { ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` } as ParseCtx;
  const r = answerBankQuestion(book, KEY, lang, makeNamer(book.structure, lang), raw, ctx, TODAY);
  return r.kind === "answer" ? `[${r.family}] ${r.verdict}` : `[${r.kind}]`;
};
const CASES: [string, "es" | "en", string][] = [
  ["2 + 2?", "es", "$4.00"], ["¿Cuánto es 2 + 2?", "es", "4"], ["¿Cuánto es dos más dos?", "es", "4"],
  ["¿Cuánto es 5 más 3?", "es", "8"], ["¿Cuánto es 10 menos 4?", "es", "6"], ["¿Cuánto es 10 - 4?", "es", "6"],
  ["¿Cuánto es 5 por 3?", "es", "15"], ["¿Cuánto es 5 x 3?", "es", "15"], ["¿Cuánto es 100 entre 4?", "es", "25"],
  ["¿Cuánto es 100 / 4?", "es", "25"], ["¿Cuánto es 7 × 6?", "es", "42"], ["¿Cuánto son 2 + 2 + 2?", "es", "6"],
  ["¿Cuánto es el 20% de 150?", "es", "30"], ["¿Cuál es el quince por ciento de 200?", "es", "30"],
  ["¿Cuánto es la mitad de 90?", "es", "45"], ["¿Cuánto es el doble de 45?", "es", "90"], ["¿Cuánto es un tercio de 90?", "es", "30"],
  ["¿Cuánto es 2 + 3 por 4?", "es", "14"], ["¿Cuánto es el cuadrado de 9?", "es", "81"],
  ["¿Cuánto es la raíz cuadrada de 81?", "es", "9"], ["¿Cuál es el promedio de 10, 20 y 30?", "es", "20"],
  ["¿Cuánto es mil más mil?", "es", "2,000"], ["¿Cuánto es cien menos uno?", "es", "99"], ["¿Cuánto es tres por cuatro?", "es", "12"],
  ["¿Cuánto es 15% más de 200?", "es", "230"], ["Si tengo 50 y gasto 20, ¿cuánto me queda?", "es", "30"],
  ["What is 2 + 2?", "en", "4"], ["What is two plus two?", "en", "4"], ["How much is 5 times 3?", "en", "15"],
  ["What is five times four?", "en", "20"], ["What is 10 minus 4?", "en", "6"], ["What is 10 - 4?", "en", "6"],
  ["What is 100 divided by 4?", "en", "25"], ["What's half of 90?", "en", "45"], ["What is 20% of 150?", "en", "30"],
  ["What is the square root of 81?", "en", "9"], ["How much is 100 / 4?", "en", "25"], ["What is 3 plus 4 plus 5?", "en", "12"],
];
for (const [q, lang, want] of CASES) console.log(`${q}  [esperado ~${want}]\n  → ${ask(q, lang)}`);
