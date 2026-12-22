// T15 · DESCONFIANZA — regresión permanente de la batería
// adversaria. Esperadas adjudicadas en el acta: las fabricadas
// (D16, D18, D38, D44, D45) quedan imposibles, los huecos
// (D02, D17, D20, D22, D23, D27, D30, D32, D35, D37, D43)
// derivados, y el silencio honesto (D44, D45) se afirma como
// silencio: la operación incompleta no se suma.
// RE-APUNTADO (Paso 1 del Plan de los dos círculos, deuda de
// base, 2026-12-21): las esperadas de cifra entera pedían la
// forma vieja con «.00» y la app ya sirve la forma de la ley
// de cifras sin ceros colgando (2026-12-20); la tabla se
// re-apunta a la forma legal, cifra por cifra verificada
// contra el veredicto vivo. Las que traen centavos de verdad
// ($29.70) no se tocan.
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import type { ParseCtx } from "../src/lib/faro/textparse.ts";
import type { LedgerState } from "../src/lib/faro/types.ts";

const TODAY = "2026-11-29";
const KEY = "2026-11";
const base = createInitial("es", "claro");
const book: LedgerState = { ...base, settings: { ...base.settings, display: "USD", rateE4: 366243 }, months: {} };
const ctx = (lang: "es" | "en") => ({ ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` } as ParseCtx);
const ask = (raw: string, lang: "es" | "en") => answerBankQuestion(book, KEY, lang, makeNamer(book.structure, lang), raw, ctx(lang), TODAY);

const CALC: [string, "es" | "en", string, string][] = [
  ["D01", "es", "Dime, ¿cuánto es 2 + 2?", "es 4"], ["D02", "es", "¿Me calculas 5 por 3?", "es 15"],
  ["D03", "es", "¿Cuánto sería 10 entre 3?", "3.33"], ["D04", "es", "¿Cuánto es 2,5 + 2,5?", "es 5"],
  ["D05", "es", "¿Cuánto es 1.000 + 500?", "1,500"], ["D06", "es", "¿Cuánto es mil doscientos más trescientos?", "$1,500"],
  ["D07", "es", "¿Cuánto es 10.5 por 2?", "es 21"], ["D08", "es", "¿Cuánto es 7 - 10?", "-3"],
  ["D09", "es", "¿Cuánto es 5 por 0?", "es 0"], ["D10", "es", "¿Cuánto es 0 entre 5?", "es 0"],
  ["D13", "es", "¿Cuánto es 100 entre 3?", "33.33"], ["D14", "es", "¿Cuánto es el 33% de 90?", "$29.70"],
  ["D15", "es", "¿Cuánto es el 7.5% de 200?", "$15"], ["D16", "es", "¿Cuánto es 200 más el 10%?", "$220"],
  ["D17", "es", "¿Cuánto es 90 menos el 10%?", "$81"], ["D18", "es", "¿Cuánto es 3 por 4 en total?", "es 12"],
  ["D19", "es", "¿Cuánto es 10 menos 4 en total?", "es 6"], ["D20", "es", "¿Cuánto es la cuarta parte de 100?", "$25"],
  ["D21", "es", "¿Cuánto es un cuarto de 100?", "$25"], ["D22", "es", "¿Cuánto es tres cuartos de 100?", "$75"],
  ["D23", "es", "¿Cuánto es 2 elevado a 3?", "es 8"], ["D24", "es", "¿Cuánto es 10 al cubo?", "1,000"],
  ["D25", "es", "¿Cuánto es la raíz cuadrada de 2?", "1.41"], ["D26", "es", "¿Cuánto es 3 + 4 × 2 - 1?", "da 10"],
  ["D27", "es", "¿Cuánto es (3 + 4) × 2?", "es 14"], ["D28", "es", "¿Cuánto es 100 - 100?", "es 0"],
  ["D29", "es", "¿Cuánto es 999999 + 1?", "1,000,000"], ["D30", "es", "¿Cuánto es 5 x 5 x 5?", "da 125"],
  ["D31", "es", "¿Cuánto es dos mil veinticuatro más uno?", "$2,025"], ["D32", "es", "¿Cuánto es 100 dólares entre 4 personas?", "$25"],
  ["D33", "en", "What is 2.5 + 2.5?", "is 5"], ["D34", "en", "What is 5 - 8?", "-3"],
  ["D35", "en", "What is (10 - 4) / 2?", "is 3"], ["D36", "en", "What is a quarter of 100?", "$25"],
  ["D37", "en", "What is three quarters of 100?", "$75"], ["D38", "en", "What is 200 plus 10 percent?", "$220"],
  ["D39", "en", "How much is 50% of 200?", "$100"], ["D40", "en", "What is 12 divided by 5?", "2.4"],
  ["D41", "en", "What is one thousand plus five hundred?", "$1,500"], ["D42", "en", "What is 3 times 3 times 3?", "comes to 27"],
  ["D43", "en", "What is 100 minus 10 percent?", "$90"],
];
for (const [id, lang, q, want] of CALC) {
  test(`${id} ${lang}`, () => {
    const r = ask(q, lang);
    assert.equal(r.kind, "answer", `${q} → ${r.kind}`);
    if (r.kind === "answer") {
      assert.equal(r.family, "calculadora", `${q} → familia ${r.family}: ${r.verdict}`);
      assert.ok(r.verdict.includes(want), `${q} → ${r.verdict} (sin «${want}»)`);
    }
  });
}
test("D11 division entre cero, dicha", () => {
  const r = ask("¿Cuánto es 5 entre 0?", "es");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("Entre cero no se puede"), r.verdict);
});
test("D12 division entre cero dentro de una cadena, dicha", () => {
  const r = ask("¿Cuánto es 10 / 0 + 5?", "es");
  assert.equal(r.kind, "answer");
  if (r.kind === "answer") assert.ok(r.verdict.includes("Entre cero no se puede"), r.verdict);
});
test("D44 la operación incompleta EN no se suma", () => {
  assert.equal(ask("What is 2 plus 2 minus?", "en").kind, "unknown");
});
test("D45 la operación incompleta ES no se suma", () => {
  assert.equal(ask("¿Cuánto es 50 más 50 menos?", "es").kind, "unknown");
});
