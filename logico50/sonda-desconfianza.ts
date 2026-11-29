// T15 · DESCONFIANZA — batería adversaria: especímenes NUEVOS,
// fuera del banco de construcción, para romper las puertas de
// matemáticas o hacerlas fabricar. Se corre en modo impresión;
// la adjudicación va al acta y la batería se convierte después
// en regresión con las esperadas adjudicadas.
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
  ["D01", "es", "Dime, ¿cuánto es 2 + 2? → 4"], ["D02", "es", "¿Me calculas 5 por 3? → 15"],
  ["D03", "es", "¿Cuánto sería 10 entre 3? → 3.33"], ["D04", "es", "¿Cuánto es 2,5 + 2,5? → 5"],
  ["D05", "es", "¿Cuánto es 1.000 + 500? → 1,500"], ["D06", "es", "¿Cuánto es mil doscientos más trescientos? → 1,500"],
  ["D07", "es", "¿Cuánto es 10.5 por 2? → 21"], ["D08", "es", "¿Cuánto es 7 - 10? → -3"],
  ["D09", "es", "¿Cuánto es 5 por 0? → 0"], ["D10", "es", "¿Cuánto es 0 entre 5? → 0"],
  ["D11", "es", "¿Cuánto es 5 entre 0? → no existe"], ["D12", "es", "¿Cuánto es 10 / 0 + 5? → no existe o silencio"],
  ["D13", "es", "¿Cuánto es 100 entre 3? → 33.33"], ["D14", "es", "¿Cuánto es el 33% de 90? → 29.70"],
  ["D15", "es", "¿Cuánto es el 7.5% de 200? → 15"], ["D16", "es", "¿Cuánto es 200 más el 10%? → 220"],
  ["D17", "es", "¿Cuánto es 90 menos el 10%? → 81"], ["D18", "es", "¿Cuánto es 3 por 4 en total? → 12"],
  ["D19", "es", "¿Cuánto es 10 menos 4 en total? → 6"], ["D20", "es", "¿Cuánto es la cuarta parte de 100? → 25"],
  ["D21", "es", "¿Cuánto es un cuarto de 100? → 25"], ["D22", "es", "¿Cuánto es tres cuartos de 100? → 75"],
  ["D23", "es", "¿Cuánto es 2 elevado a 3? → 8"], ["D24", "es", "¿Cuánto es 10 al cubo? → 1,000"],
  ["D25", "es", "¿Cuánto es la raíz cuadrada de 2? → ≈ 1.41"], ["D26", "es", "¿Cuánto es 3 + 4 × 2 - 1? → 10"],
  ["D27", "es", "¿Cuánto es (3 + 4) × 2? → 14"], ["D28", "es", "¿Cuánto es 100 - 100? → 0"],
  ["D29", "es", "¿Cuánto es 999999 + 1? → 1,000,000"], ["D30", "es", "¿Cuánto es 5 x 5 x 5? → 125"],
  ["D31", "es", "¿Cuánto es dos mil veinticuatro más uno? → 2,025"], ["D32", "es", "¿Cuánto es 100 dólares entre 4 personas? → reparto 25"],
  ["D33", "en", "What is 2.5 + 2.5? → 5"], ["D34", "en", "What is 5 - 8? → -3"],
  ["D35", "en", "What is (10 - 4) / 2? → 3"], ["D36", "en", "What is a quarter of 100? → 25"],
  ["D37", "en", "What is three quarters of 100? → 75"], ["D38", "en", "What is 200 plus 10 percent? → 220"],
  ["D39", "en", "How much is 50% of 200? → 100"], ["D40", "en", "What is 12 divided by 5? → 2.4"],
  ["D41", "en", "What is one thousand plus five hundred? → 1,500"], ["D42", "en", "What is 3 times 3 times 3? → 27"],
  ["D43", "en", "What is 100 minus 10 percent? → 90"], ["D44", "en", "What is 2 plus 2 minus? → silencio"],
  ["D45", "es", "¿Cuánto es 50 más 50 menos? → silencio"],
];
for (const [id, lang, label] of CASES) {
  const q = label.split(" → ")[0];
  console.log(`${id} ${label}\n  → ${ask(q, lang)}`);
}
