import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import type { ParseCtx } from "../src/lib/faro/textparse.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";
const TODAY = "2026-11-29"; const KEY = "2026-11";
function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return { seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p };
}
const book: LedgerState = { ...createInitial("es", "claro"), settings: { ...createInitial("es", "claro").settings, display: "USD", rateE4: 366243 },
  months: { "2026-11": { lines: [line({ id: "d29", kind: "expense-variable", concept: "Gasto", amountMinor: 1100, bookedOn: "2026-11-29" })] } } };
const ctx = (lang: "es" | "en"): ParseCtx => ({ ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` } as ParseCtx);
const ask = (raw: string, lang: "es" | "en") => { const r = answerBankQuestion(book, KEY, lang, makeNamer(book.structure, lang), raw, ctx(lang), TODAY); return r.kind === "answer" ? `[${r.family}] ${r.verdict}` : `[${r.kind}]`; };
for (const q of ["¿Cuánto gasté hace 3 días?", "¿Cuánto gasté hace 2 semanas?", "¿Cuánto gasté hace 6 años?", "¿Cuánto gasté hace 15 minutos?"]) console.log(`${q}\n  → ${ask(q, "es")}`);
for (const q of ["How much did I spend 3 days ago?", "How much did I spend 2 weeks ago?", "How much did I spend an hour ago?"]) console.log(`${q}\n  → ${ask(q, "en")}`);
