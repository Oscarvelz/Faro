// REGLA DE TIEMPO EN FARO — la batería de la auditoría del
// 2026-11-29 convertida en regresión. Hoy fijo: domingo
// 2026-11-29. Cada día y mes del piso lleva una cifra única;
// las respuestas esperadas se fijaron desde la lista de Oscar
// ANTES de curar (acta en LOGICO50-ACTA.md).
// RE-APUNTADO (Paso 1 del Plan de los dos círculos, deuda de
// base, 2026-12-21): las esperadas de cifra entera pedían la
// forma vieja con «.00» y la app ya sirve la forma de la ley
// de cifras sin ceros colgando (2026-12-20); la tabla se
// re-apunta a la forma legal, cifra por cifra.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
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
const base = createInitial("es", "claro");
const book: LedgerState = {
  ...base,
  settings: { ...base.settings, display: "USD", rateE4: 366243 },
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
const ask = (raw: string, lang: "es" | "en") => {
  const ctx = { ledger: book, lang, today: TODAY, display: "USD", makeId: () => "q1", now: `${TODAY}T12:00:00.000Z` } as ParseCtx;
  const r = answerBankQuestion(book, KEY, lang, makeNamer(book.structure, lang), raw, ctx, TODAY);
  assert.equal(r.kind, "answer", `${raw} → ${r.kind}`);
  if (r.kind !== "answer") throw new Error("unreachable");
  return r;
};
const says = (raw: string, lang: "es" | "en", family: string, ...fragments: string[]) => {
  const r = ask(raw, lang);
  assert.equal(r.family, family, `${raw} → familia ${r.family}: ${r.verdict}`);
  for (const f of fragments) assert.ok(r.verdict.includes(f), `${raw} → «${r.verdict}» no contiene «${f}»`);
};

describe("Regla de tiempo · el pasado y el presente (ES)", () => {
  it("hoy, ayer y antier nombran su día y su cifra", () => {
    says("¿Cuánto gasté hoy?", "es", "historia", "día de hoy", "$11");
    says("¿Cuánto gasté ayer?", "es", "historia", "día de ayer", "$22");
    says("¿Cuánto gasté antier?", "es", "historia", "día de antier", "$33");
  });
  it("el presente en horas y minutos converge a hoy", () => {
    says("¿Cuánto gasté hace dos horas?", "es", "historia", "día de hoy", "$11");
    says("¿Cuánto gasté hace una hora?", "es", "historia", "día de hoy", "$11");
    says("¿Cuánto gasté hace quince minutos?", "es", "historia", "día de hoy", "$11");
    says("¿Cuánto gasté hace 15 minutos?", "es", "historia", "día de hoy", "$11");
  });
  it("hace N días es el día de hace N días", () => {
    says("¿Cuánto gasté hace tres días?", "es", "historia", "hace 3 días", "26 de noviembre", "$0");
    says("¿Cuánto gasté hace 3 días?", "es", "historia", "hace 3 días", "$0");
  });
  it("las semanas: una, dos, la pasada y esta", () => {
    says("¿Cuánto gasté hace una semana?", "es", "historia", "hace una semana", "$55");
    says("¿Cuánto gasté hace dos semanas?", "es", "historia", "hace 2 semanas", "$0");
    says("¿Cuánto gasté hace 2 semanas?", "es", "historia", "hace 2 semanas", "$0");
    says("¿Cuánto gasté la semana pasada?", "es", "historia", "la semana pasada", "$55");
    says("¿Cuánto gasté esta semana?", "es", "historia", "esta semana", "$110");
  });
  it("los meses: uno, dos, siete y el pasado", () => {
    says("¿Cuánto gasté hace un mes?", "es", "historia", "2026-10", "$70");
    says("¿Cuánto gasté hace dos meses?", "es", "historia", "2026-09", "$80");
    says("¿Cuánto gasté hace siete meses?", "es", "historia", "2026-04", "$90");
    says("¿Cuánto gasté el mes pasado?", "es", "historia", "el mes pasado", "$70");
  });
  it("los años: uno, dos, seis y el pasado", () => {
    says("¿Cuánto gasté hace un año?", "es", "historia", "hace un año", "$120");
    says("¿Cuánto gasté hace dos años?", "es", "historia", "hace 2 años", "$140");
    says("¿Cuánto gasté hace seis años?", "es", "historia", "hace 6 años", "$130");
    says("¿Cuánto gasté hace 6 años?", "es", "historia", "hace 6 años", "$130");
    says("¿Cuánto gasté el año pasado?", "es", "historia", "año pasado", "$120");
  });
});

describe("Regla de tiempo · el futuro (ES)", () => {
  it("mañana y pasado mañana no se confunden", () => {
    says("¿Qué tengo que pagar mañana?", "es", "agenda", "En mañana", "CuotaManana");
    says("¿Qué tengo que pagar pasado mañana?", "es", "agenda", "En pasado mañana");
  });
  it("la semana que viene y en N semanas fijan su horizonte", () => {
    const reaches = (raw: string, lang: "es" | "en", label: string) => {
      const r = ask(raw, lang);
      assert.equal(r.family, "agenda", `${raw} → ${r.family}`);
      assert.ok(r.verdict.includes(label), `${raw} → «${r.verdict}» sin «${label}»`);
      assert.ok(r.pieces.some((p) => p.label.includes("CuotaSemana")), `${raw} → el horizonte no alcanza el 6 de diciembre: ${JSON.stringify(r.pieces)}`);
    };
    reaches("¿Qué tengo que pagar la semana que viene?", "es", "la semana que viene");
    reaches("¿Qué tengo que pagar en dos semanas?", "es", "En 2 semanas");
    reaches("¿Qué tengo que pagar en una semana?", "es", "En 1 semana");
  });
  it("los próximos N días, en letras y en cifras", () => {
    says("¿Qué tengo que pagar en los próximos quince días?", "es", "agenda", "próximos 15 días");
    says("¿Qué tengo que pagar en los próximos 30 días?", "es", "agenda", "próximos 30 días");
    says("¿Qué tengo que pagar en treinta días?", "es", "agenda", "En 30 días");
  });
  it("en un mes nombra su mes", () => {
    says("¿Qué tengo que pagar en un mes?", "es", "agenda", "En 1 mes");
    says("¿Qué tengo que pagar en dos meses?", "es", "agenda", "En 2 meses");
  });
});

describe("Regla de tiempo · EN, sin el robo de la confirmación", () => {
  it("the sub-day present converges to today", () => {
    says("How much did I spend two hours ago?", "en", "historia", "today", "$11");
    says("How much did I spend fifteen minutes ago?", "en", "historia", "today", "$11");
    says("How much did I spend an hour ago?", "en", "historia", "today", "$11");
  });
  it("days, weeks, months and years ago resolve and are not stolen", () => {
    says("How much did I spend three days ago?", "en", "historia", "3 days ago", "$0");
    says("How much did I spend 3 days ago?", "en", "historia", "3 days ago", "$0");
    says("How much did I spend two weeks ago?", "en", "historia", "2 weeks ago", "$0");
    says("How much did I spend two months ago?", "en", "historia", "2 months ago", "$80");
    says("How much did I spend seven months ago?", "en", "historia", "7 months ago", "$90");
    says("How much did I spend two years ago?", "en", "historia", "2 years ago", "$140");
    says("How much did I spend six years ago?", "en", "historia", "6 years ago", "$130");
  });
  it("the future names its own horizon", () => {
    says("What do I have to pay the day after tomorrow?", "en", "agenda", "day after tomorrow");
    says("What do I have to pay next week?", "en", "agenda", "next week");
    says("What do I have to pay in the next fifteen days?", "en", "agenda", "next 15 days");
    says("What do I have to pay in two weeks?", "en", "agenda", "In 2 weeks");
  });
  it("una confirmación verdadera sigue juzgándose", () => {
    const r = ask("Did I spend $50 on food?", "en");
    assert.equal(r.family, "confirmacion", r.verdict);
  });
});
