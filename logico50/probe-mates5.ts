import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import type { ParseCtx } from "../src/lib/faro/textparse.ts";
import type { LedgerState } from "../src/lib/faro/types.ts";
const TODAY = "2026-11-29"; const KEY = "2026-11";
const base = createInitial("es", "claro");
const book: LedgerState = { ...base, settings: { ...base.settings, display: "USD", rateE4: 366243 }, months: {} };
const ask = (raw: string, lang: "es" | "en") => { const ctx = { ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` } as ParseCtx; const r = answerBankQuestion(book, KEY, lang, makeNamer(book.structure, lang), raw, ctx, TODAY); return r.kind === "answer" ? `[${r.family}] ${r.verdict}` : `[${r.kind}]`; };
for (const q of ["¿Cuánto es 3 + 4 × 2?", "¿Cuánto es (3 + 4) por 2?", "¿Cuánto es (3 + 4) x 2?", "¿Cuánto es ((3 + 4)) × 2?", "¿Cuánto es (10 - 4) / 2?"]) console.log(`${q}\n  → ${ask(q, "es")}`);
