// AUDITORÍA · REGLA DE TIEMPO EN FARO — mide cómo el Asesor resuelve
// el pasado, el presente y el futuro contra la lista de Oscar.
// Hoy fijo: domingo 2026-11-29. Cada día/mes del piso lleva una
// cifra única para que la ventana servida se lea en el veredicto.
import { answerBankQuestion } from "../src/lib/faro/ask2.ts";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import type { ParseCtx } from "../src/lib/faro/textparse.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

const TODAY = "2026-11-29";
const KEY = "2026-11";
function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const spend = (id: string, minor: number, day: string) =>
  line({ id, kind: "expense-variable", concept: `Gasto ${id}`, amountMinor: minor, bookedOn: day });
const due = (id: string, minor: number, nextDue: string) =>
  line({ id, kind: "subscription", concept: id, amountMinor: minor, bookedOn: "2026-11-01", recurring: true, cadence: "monthly", nextDue, seriesId: id });

const book: LedgerState = {
  ...createInitial("es", "claro"),
  settings: { ...createInitial("es", "claro").settings, display: "USD", rateE4: 366243 },
  months: {
    "2020-11": { lines: [spend("a2020", 13000, "2020-11-10")] },
    "2024-11": { lines: [spend("a2024", 14000, "2024-11-10")] },
    "2025-06": { lines: [spend("a2025", 12000, "2025-06-10")] },
    "2026-04": { lines: [spend("abr", 9000, "2026-04-10")] },
    "2026-09": { lines: [spend("sep", 8000, "2026-09-10")] },
    "2026-10": { lines: [spend("oct", 7000, "2026-10-10")] },
    "2026-11": { lines: [
      spend("d20", 5500, "2026-11-20"), spend("d25", 4400, "2026-11-25"),
      spend("d27", 3300, "2026-11-27"), spend("d28", 2200, "2026-11-28"), spend("d29", 1100, "2026-11-29"),
      due("CuotaManana", 1111, "2026-11-30"), due("CuotaPasado", 2222, "2026-12-01"), due("CuotaSemana", 3333, "2026-12-06"),
    ] },
  },
};
const ctx = (lang: "es" | "en"): ParseCtx => ({ ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` } as ParseCtx);
const ask = (raw: string, lang: "es" | "en") => {
  const r = answerBankQuestion(book, KEY, lang, makeNamer(book.structure, lang), raw, ctx(lang), TODAY);
  return r.kind === "answer" ? `[${r.family}] ${r.verdict}` : `[${r.kind}]`;
};

const ES = [
  "¿Cuánto gasté hoy?", "¿Cuánto gasté ayer?", "¿Cuánto gasté antier?",
  "¿Cuánto gasté hace dos horas?", "¿Cuánto gasté hace una hora?", "¿Cuánto gasté hace quince minutos?",
  "¿Cuánto gasté hace tres días?", "¿Cuánto gasté hace una semana?", "¿Cuánto gasté hace dos semanas?",
  "¿Cuánto gasté la semana pasada?", "¿Cuánto gasté esta semana?",
  "¿Cuánto gasté hace un mes?", "¿Cuánto gasté hace dos meses?", "¿Cuánto gasté hace siete meses?",
  "¿Cuánto gasté el mes pasado?", "¿Cuánto gasté hace un año?", "¿Cuánto gasté hace dos años?",
  "¿Cuánto gasté hace seis años?", "¿Cuánto gasté el año pasado?", "¿Cuánto gasté este mes?",
  "¿Qué tengo que pagar hoy?", "¿Qué tengo que pagar mañana?", "¿Qué tengo que pagar pasado mañana?",
  "¿Qué tengo que pagar esta semana?", "¿Qué tengo que pagar la semana que viene?",
  "¿Qué tengo que pagar en dos semanas?", "¿Qué tengo que pagar en los próximos quince días?",
  "¿Qué tengo que pagar en un mes?", "¿Qué tengo que pagar en los próximos 30 días?",
];
const EN = [
  "How much did I spend today?", "How much did I spend yesterday?", "How much did I spend the day before yesterday?",
  "How much did I spend two hours ago?", "How much did I spend fifteen minutes ago?",
  "How much did I spend three days ago?", "How much did I spend a week ago?", "How much did I spend two weeks ago?",
  "How much did I spend last week?", "How much did I spend this week?",
  "How much did I spend a month ago?", "How much did I spend two months ago?", "How much did I spend seven months ago?",
  "How much did I spend last month?", "How much did I spend a year ago?", "How much did I spend two years ago?",
  "How much did I spend six years ago?", "How much did I spend last year?", "How much did I spend this month?",
  "What do I have to pay tomorrow?", "What do I have to pay the day after tomorrow?",
  "What do I have to pay next week?", "What do I have to pay in the next fifteen days?",
];
console.log("════ ES ════");
for (const q of ES) console.log(`${q}\n  → ${ask(q, "es")}`);
console.log("════ EN ════");
for (const q of EN) console.log(`${q}\n  → ${ask(q, "en")}`);
