import test from "node:test";
import assert from "node:assert/strict";
import { logbookOf, monthSnap, composeYearEdition, settleLogbook } from "./bitacora";
import { composeMonthV2, composeYearV2 } from "./bitacora-v2";
import { createInitial } from "./defaults";
import type { LedgerState, Line, Wish } from "./types";

function line(partial: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: "", monthKey: "2025-01", currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "",
    aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}

function specimen(): LedgerState {
  const ledger = createInitial("es", "oscuro");
  ledger.settings.display = "USD";
  const put = (mk: string, l: Line) => { (ledger.months[mk] ??= { lines: [] }).lines.push({ ...l, monthKey: mk }); };
  for (const year of [2024, 2025]) for (let m = 1; m <= 12; m += 1) {
    const mk = `${year}-${String(m).padStart(2, "0")}`, dd = String(m).padStart(2, "0");
    put(mk, line({ id: `sal-${year}-${m}`, kind: "income-fixed", concept: "Salario", amountMinor: year === 2025 ? 220000 : 190000, bookedOn: `${mk}-15` }));
    put(mk, line({ id: `ren-${year}-${m}`, kind: "expense-fixed", concept: "Renta", amountMinor: 90000, categoryId: "f-casa", bookedOn: `${mk}-05` }));
    put(mk, line({ id: `com-${year}-${m}`, kind: "expense-variable", concept: "Comida", amountMinor: 35000 + m * 500, categoryId: "v-comida", bookedOn: `${mk}-09` }));
    if (m !== 11) put(mk, line({ id: `ap-${year}-${m}`, seriesId: "ahorro-1", kind: "expense-fixed", concept: "Apartado", amountMinor: 12000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-06` }));
    put(mk, line({ id: `ret-${year}-${m}`, seriesId: "retiro-1", kind: "expense-fixed", concept: "Retiro", amountMinor: 8000, categoryId: "f-ahorro", subId: "f.ahorro.retiro", bookedOn: `${mk}-07` }));
    put(mk, line({ id: `gym-${year}-${m}`, seriesId: "gym", kind: "subscription", concept: "Gimnasio", amountMinor: 3000, categoryId: "f-casa", recurring: true, bookedOn: `${mk}-03` }));
    put(mk, line({ id: `wal-${year}-${m}`, kind: "purchase", concept: "Compra", amountMinor: 9000, storeId: "amazon", categoryId: "v-comida", bookedOn: `${mk}-12` }));
    if (year === 2025 && m !== 2) put(mk, line({ id: `lp-${m}`, kind: "expense-fixed", concept: "Pago préstamo", amountMinor: m <= 5 ? 20000 : 5000, loanId: "loan-1", bookedOn: `${mk}-20` }));
    void dd;
  }
  for (const [mk, minor] of [["2025-01", 6400], ["2025-04", 7100], ["2025-07", 7800], ["2025-10", 8200], ["2025-12", 8600]] as const) {
    put(mk, line({ id: `luz-${mk}`, seriesId: "luz", kind: "expense-fixed", concept: "Energía eléctrica", amountMinor: minor, categoryId: "f-casa", recurring: true, bookedOn: `${mk}-04` }));
  }
  put("2025-10", line({ id: "luz-oct-2", seriesId: "luz", kind: "expense-fixed", concept: "Energía eléctrica", amountMinor: 8600, categoryId: "f-casa", recurring: true, bookedOn: "2025-10-24" }));
  put("2025-04", line({ id: "spike", kind: "purchase", concept: "Reparación", amountMinor: 90000, categoryId: "f-casa", bookedOn: "2025-04-11" }));
  put("2025-10", line({ id: "abono", kind: "income-variable", concept: "Abono", amountMinor: 6000, lentId: "lent-1", bookedOn: "2025-10-18" }));
  ledger.loans = [{ id: "loan-1", lender: "Préstamo personal", who: "entity", kind: "plain", amountMinor: 150000, currency: "USD", aprBps: 0, takenOn: "2024-12-10", book: "fixed", note: "" }];
  ledger.lent = [
    { id: "lent-1", person: "Lucía", kind: "plain", amountMinor: 24000, currency: "USD", aprBps: 0, startedOn: "2025-01-10", dueOn: "", note: "" },
    { id: "lent-2", person: "Marcos", kind: "plain", amountMinor: 9000, currency: "USD", aprBps: 0, startedOn: "2025-03-10", dueOn: "", note: "" },
  ];
  const wish = (id: string, concept: string, minor: number, closedAt: string): Wish => ({
    id, concept, amountMinor: minor, currency: "USD", store: "", createdAt: "2025-03-01T00:00:00.000Z",
    waitHours: 48, dueAt: "2025-03-03T00:00:00.000Z", askedAt: "", renewals: 0,
    permanent: false, status: "left", closedAt,
  });
  ledger.wishes = [
    wish("w1", "Repuesto del carburador", 8900, "2025-03-10T00:00:00.000Z"),
    wish("w2", "Pecera de 40 galones", 12000, "2025-07-10T00:00:00.000Z"),
    wish("w3", "Curso de soldadura", 20300, "2025-10-10T00:00:00.000Z"),
    wish("w4", "Una cosa sin nombre bonito", 4000, "2025-11-10T00:00:00.000Z"),
  ];
  return ledger;
}

test("M1 · el mes rico nace completo y en orden", () => {
  const book = composeMonthV2(specimen(), "2025-10", "2025-11-02");
  assert.deepEqual(book.cards.map((c) => c.kind), [
    "month-cover", "price", "saved-month", "owes", "owed", "rank", "month-compare", "month-summary",
  ]);
  assert.equal(book.cards[0].points?.length, 12, "la ruta siempre trae los doce puertos");
  assert.ok(book.cards.every((c) => c.title.es && c.title.en && c.help.es && c.help.en));
});

test("M1 · el año rico trae sus quince caras sin adivinar objetos", () => {
  const book = composeYearV2(specimen(), 2025, "2026-01-02");
  assert.deepEqual(book.cards.map((c) => c.kind), [
    "year-cover", "price", "owed", "loans", "saved-year", "top-spend", "memberships",
    "unspent", "cushion", "outlier", "accounts", "retirement", "year-compare", "year-figure", "farewell",
  ]);
  const unspent = book.cards.find((c) => c.kind === "unspent")!;
  assert.equal(unspent.figure, 45200);
  assert.equal(unspent.items?.[0].name.es, "Curso de soldadura");
  assert.equal(unspent.facts?.restCount, 1);
  const loans = book.cards.find((c) => c.kind === "loans")!;
  assert.equal(loans.points?.[1].minor, 0, "febrero sin pago queda hueco");
});

test("M1 · lo que no existe calla y la foto queda congelada", () => {
  const ledger = createInitial("es", "oscuro");
  ledger.settings.display = "USD";
  (ledger.months["2025-10"] ??= { lines: [] }).lines.push(
    line({ id: "a", kind: "income-fixed", concept: "Salario", amountMinor: 100000, monthKey: "2025-10", bookedOn: "2025-10-10" }),
    line({ id: "b", kind: "expense-fixed", concept: "Renta", amountMinor: 50000, categoryId: "f-casa", monthKey: "2025-10", bookedOn: "2025-10-12" }),
  );
  const snap = monthSnap(ledger, "2025-10", "2025-11-02");
  assert.deepEqual(snap.v2?.cards.map((c) => c.kind), ["month-cover", "month-summary"]);
  ledger.months["2025-10"].lines[0].amountMinor = 999999;
  assert.equal(snap.v2?.cards[1].figure, 50000, "corregir el libro no reescribe la foto");
});

test("M1 · la puerta reconoce la foto sana y rehúsa la dañada", () => {
  const ledger = specimen();
  const ed = composeYearEdition(ledger, 2025, "2026-01-02", 12);
  assert.ok(ed?.v2);
  ledger.logbook = { months: {}, editions: { "2025": ed } };
  assert.ok(logbookOf(ledger).editions["2025"]?.v2);
  const broken = structuredClone(ed);
  (broken.v2!.cards[1] as unknown as Record<string, unknown>).points = 42;
  ledger.logbook = { months: {}, editions: { "2025": broken } };
  assert.equal(logbookOf(ledger).editions["2025"], undefined, "dañada no se pinta; el crudo se conserva por Familia 9");
});

test("M1 · el estreno: este ano gana su foto, el pasado no se toca", () => {
  const ledger = specimen();
  const old = (mk: string) => { const m = monthSnap(ledger, mk, "2026-11-02"); delete m.v2; return m; };
  ledger.months["2026-10"] = ledger.months["2025-10"];
  ledger.logbook = { months: { "2025-10": old("2025-10"), "2026-10": { ...old("2026-10"), month: "2026-10" } }, editions: {} };
  const once = settleLogbook(ledger, "2026-12-10");
  const book = logbookOf(once.state);
  assert.ok(book.months["2026-10"]?.v2, "el mes de este ano estrena");
  assert.equal(book.months["2026-10"]?.v2?.countedOn, "2026-11-02", "con su fecha original");
  assert.equal(book.months["2025-10"]?.v2, undefined, "el ano pasado queda como estaba");
  assert.equal(settleLogbook(once.state, "2026-12-11").changed, false, "una sola vez");
});
