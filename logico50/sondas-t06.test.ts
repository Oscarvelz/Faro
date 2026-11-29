// ESPACIO LÓGICO DE LOS 50 · T06 PRESUPUESTO Y RITMO — las sondas del
// banco-t06. El presupuesto: una sola cuenta (budgets.ts). El ritmo:
// dos caras que no se mezclan (coach.ts). Cifras fijadas a mano ANTES.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { budgetFigures, budgetOf } from "../src/lib/faro/budgets.ts";
import { readCoach } from "../src/lib/faro/coach.ts";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import type { Category, LedgerState, Line } from "../src/lib/faro/types.ts";

function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const spend = (id: string, amountMinor: number, bookedOn: string, extra: Partial<Line> = {}): Line =>
  line({ id, kind: "expense-variable", concept: id, amountMinor, bookedOn, categoryId: "c-comida", ...extra });

function budgetState(months: LedgerState["months"], rateE4 = 366243, capOverride: Partial<Category> = {}): { state: LedgerState; comida: Category } {
  const s = createInitial("es", "claro");
  const tpl = s.structure.categories[0]!;
  const subTpl = s.structure.categories.find((c) => c.id === "f-ahorro")!.subs[0]!;
  const comida: Category = {
    ...tpl, id: "c-comida", customName: "Comida", capMinor: 10000, capCurrency: "USD",
    subs: [{ ...subTpl, id: "c-comida.super", customName: "Súper" }], ...capOverride,
  };
  const renta: Category = { ...tpl, id: "c-renta", customName: "Renta", capMinor: 20000, capCurrency: "USD", subs: [] };
  const libre: Category = { ...tpl, id: "c-libre", customName: "Libre", capMinor: undefined, subs: [] };
  const ahorro = s.structure.categories.find((c) => c.id === "f-ahorro")!;
  return {
    state: { ...s, settings: { ...s.settings, display: "USD", rateE4 }, structure: { ...s.structure, categories: [comida, renta, libre, ahorro] }, months },
    comida,
  };
}
const NOV = (lines: Line[]): LedgerState["months"] => ({ "2026-11": { lines } });
const BASE_LINES = [spend("n1", 3000, "2026-11-03"), spend("n2", 2000, "2026-11-04", { subId: "c-comida.super" })];

describe("T06 · Presupuesto — la única cuenta del tope", () => {
  it("L6-01 la categoría y sus subcategorías suman en una sola cuenta", () => {
    const { state, comida } = budgetState(NOV(BASE_LINES));
    const f = budgetOf(state, comida, "2026-11")!;
    assert.equal(f.spentMinor, 5000);
    assert.equal(f.leftMinor, 5000);
  });
  it("L6-02 pasarse se lee en su propia cifra, nunca en un resto negativo", () => {
    const { state, comida } = budgetState(NOV([...BASE_LINES, spend("n3", 6000, "2026-11-05")]));
    const f = budgetOf(state, comida, "2026-11")!;
    assert.equal(f.leftMinor, 0);
    assert.equal(f.overMinor, 1000);
    assert.equal(f.over, true);
  });
  it("L6-03 sin tope no hay figura", () => {
    const { state } = budgetState(NOV(BASE_LINES));
    const libre = state.structure.categories.find((c) => c.id === "c-libre")!;
    assert.equal(budgetOf(state, libre, "2026-11"), null);
  });
  it("L6-04 el tope en cero es tope ausente, no prohibición", () => {
    const { state, comida } = budgetState(NOV(BASE_LINES), 366243, { capMinor: 0 });
    assert.equal(budgetOf(state, comida, "2026-11"), null);
  });
  it("L6-05 el presupuesto no arrastra entre meses", () => {
    const { state, comida } = budgetState({ "2026-10": { lines: [spend("o1", 9000, "2026-10-03")] }, "2026-11": { lines: BASE_LINES } });
    assert.equal(budgetOf(state, comida, "2026-11")!.spentMinor, 5000);
    assert.equal(budgetOf(state, comida, "2026-10")!.spentMinor, 9000);
  });
  it("L6-06 sin tasa, lo de la otra moneda se declara no contado", () => {
    const { state, comida } = budgetState(NOV([...BASE_LINES, spend("n9", 366243, "2026-11-06", { currency: "NIO" })]), 0);
    const f = budgetOf(state, comida, "2026-11")!;
    assert.equal(f.spentMinor, 5000);
    assert.deepEqual(f.uncounted, [{ currency: "NIO", minor: 366243, count: 1 }]);
  });
  it("L6-07 con tasa, se convierte y la cuenta lo declara", () => {
    const { state, comida } = budgetState(NOV([...BASE_LINES, spend("n9", 366243, "2026-11-06", { currency: "NIO" })]), 366243);
    const f = budgetOf(state, comida, "2026-11")!;
    assert.equal(f.spentMinor, 15000);
    assert.equal(f.converted, true);
    assert.deepEqual(f.uncounted, []);
  });
  it("L6-08 el rol de ahorro manda sobre la membresía", () => {
    const ahorroLine = line({ id: "n8", kind: "expense-variable", concept: "depósito", amountMinor: 7000, bookedOn: "2026-11-06", categoryId: "f-ahorro", subId: "c-comida.super" });
    const { state, comida } = budgetState(NOV([...BASE_LINES, ahorroLine]));
    assert.equal(budgetOf(state, comida, "2026-11")!.spentMinor, 5000);
  });
  it("L6-09 la lista nace peor primero, y vacía sin topes", () => {
    const over = [spend("n3", 6000, "2026-11-05")];
    const rentaLine = line({ id: "r1", kind: "expense-fixed", concept: "renta", amountMinor: 23000, bookedOn: "2026-11-01", categoryId: "c-renta" });
    const { state } = budgetState(NOV([...BASE_LINES, ...over, rentaLine]));
    assert.equal(budgetFigures(state, "2026-11")[0]!.cat.id, "c-renta");
    const bare = budgetState(NOV([]), 366243, { capMinor: undefined });
    const bareState: LedgerState = { ...bare.state, structure: { ...bare.state.structure, categories: bare.state.structure.categories.map((c) => ({ ...c, capMinor: undefined })) } };
    assert.equal(budgetFigures(bareState, "2026-11").length, 0);
  });
  it("L6-10 descanso, inactiva y transferencia quedan fuera por la misma puerta", () => {
    const extra = [
      spend("x1", 7000, "2026-11-06", { rest: true }),
      spend("x2", 7000, "2026-11-06", { active: false }),
      spend("x3", 7000, "2026-11-06", { xfer: true }),
    ];
    const { state, comida } = budgetState(NOV([...BASE_LINES, ...extra]));
    assert.equal(budgetOf(state, comida, "2026-11")!.spentMinor, 5000);
  });
  it("L6-11 el mes vacío también tiene figura", () => {
    const { state, comida } = budgetState(NOV(BASE_LINES));
    const f = budgetOf(state, comida, "2026-09")!;
    assert.equal(f.spentMinor, 0);
    assert.equal(f.leftMinor, 10000);
  });
  it("L6-12 la membresía por subcategoría suma aunque la línea nombre otra categoría", () => {
    const stray = line({ id: "n7", kind: "expense-variable", concept: "raro", amountMinor: 1500, bookedOn: "2026-11-07", categoryId: "c-renta", subId: "c-comida.super" });
    const { state, comida } = budgetState(NOV([...BASE_LINES, stray]));
    assert.equal(budgetOf(state, comida, "2026-11")!.spentMinor, 6500);
  });
  it("L6-19 la cuenta no lee el modo", () => {
    const { state, comida } = budgetState(NOV(BASE_LINES));
    const completo = budgetOf(state, comida, "2026-11")!.spentMinor;
    const esencial = budgetOf({ ...state, settings: { ...state.settings, mode: "esencial" } }, comida, "2026-11")!.spentMinor;
    assert.equal(completo, 5000);
    assert.equal(esencial, completo);
  });
  it("L6-20 el tope vive en la categoría y rige todos los meses", () => {
    const { state, comida } = budgetState({ "2026-10": { lines: [spend("o1", 9000, "2026-10-03")] }, "2026-11": { lines: BASE_LINES } });
    assert.equal(budgetOf(state, comida, "2026-10")!.capMinor, 10000);
    assert.equal(budgetOf(state, comida, "2026-11")!.capMinor, 10000);
  });
  it("L6-21 el gasto se convierte a la moneda del tope", () => {
    const { state, comida } = budgetState(NOV([spend("n1", 10000, "2026-11-03")]), 366243, { capMinor: 366243, capCurrency: "NIO" });
    const f = budgetOf(state, comida, "2026-11")!;
    assert.equal(f.spentMinor, 366243);
    assert.equal(f.leftMinor, 0);
  });
});

describe("T06 · Ritmo — las dos caras", () => {
  const TODAY = new Date(2026, 10, 29, 12);
  const cline = (partial: Partial<Line> & { kind: Line["kind"]; amountMinor: number }, key: string): Line => ({
    id: `c${Math.random().toString(36).slice(2, 8)}`, seriesId: "x", monthKey: key, concept: "", currency: "NIO", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "", productCode: "",
    productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "NIO",
    icon: "", history: [], ...partial,
  } as Line);
  const book = (months: Record<string, Line[]>): LedgerState => {
    const b = createInitial("es", "claro");
    for (const [k, lines] of Object.entries(months)) b.months[k] = { lines };
    return b;
  };
  const coachAt = (b: LedgerState, key: string) => readCoach(b, key, "es", makeNamer(b.structure, "es"), TODAY);
  const gasto = (key: string, minor: number) => cline({ kind: "expense-variable", amountMinor: minor }, key);
  const ingreso = (key: string, minor: number) => cline({ kind: "income-fixed", amountMinor: minor }, key);
  const apartado = (key: string, minor: number) => cline({ kind: "expense-fixed", amountMinor: minor, categoryId: "f-ahorro", subId: "f.ahorro.meta" }, key);

  it("L6-13 el ritmo vivido divide entre los días vividos", () =>
    assert.equal(coachAt(book({ "2026-11": [gasto("2026-11", 2_900_000)] }), "2026-11").perDayLived, 100000));
  it("L6-14 en el mes cerrado, los días vividos son los del mes", () =>
    assert.equal(coachAt(book({ "2026-10": [gasto("2026-10", 3_100_000)] }), "2026-10").perDayLived, 100000));
  it("L6-15 el mes futuro no tiene ritmo que describir", () =>
    assert.equal(coachAt(book({ "2026-12": [gasto("2026-12", 500_000)] }), "2026-12").perDayLived, 0));
  it("L6-16 la cobertura divide el ingreso entre el ritmo del mes entero", () => {
    const c = coachAt(book({ "2026-11": [ingreso("2026-11", 9_000_000), gasto("2026-11", 2_900_000)] }), "2026-11");
    assert.equal(c.perDay, 96667);
    assert.equal(c.coverDays, 93);
  });
  it("L6-17 sin ingreso no hay cobertura: ninguna, no cero", () =>
    assert.equal(coachAt(book({ "2026-11": [gasto("2026-11", 2_900_000)] }), "2026-11").coverDays, null));
  it("L6-18 las dos caras no se mezclan: lo apartado solo entra en el motor", () => {
    const c = coachAt(book({ "2026-11": [gasto("2026-11", 2_900_000), apartado("2026-11", 500_000)] }), "2026-11");
    assert.equal(c.perDayLived, 100000);
    assert.equal(c.perDay, 113333);
  });
  it("L6-22 lo que queda sale de la misma resta", () => {
    const c = coachAt(book({ "2026-11": [ingreso("2026-11", 9_000_000), gasto("2026-11", 2_900_000), apartado("2026-11", 500_000)] }), "2026-11");
    assert.equal(c.left, 5_600_000);
    assert.equal(c.buckets.find((b) => b.id === "free")!.minor, 5_600_000);
  });
});
