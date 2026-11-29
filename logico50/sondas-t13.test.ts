// ESPACIO LÓGICO DE LOS 50 · T13 COMPARACIÓN — las sondas del
// banco-t13. Los puntos viven en engine.ts (yearPoints, spanPoints,
// compareSpans, foldSlices, spendCategorySlices) y la serie de la
// deuda en debts.ts. Piso: octubre gasta 600, noviembre 450 con
// 100 apartados. Cifras fijadas a mano ANTES de correr (regla 1).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import { debtSeries } from "../src/lib/faro/debts.ts";
import { compareSpans, foldSlices, spanPoints, spendCategorySlices, summarize, yearPoints, type Slice } from "../src/lib/faro/engine.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const init = createInitial("es", "claro");
const catA = init.structure.categories.find((c) => c.role === "expenses") ?? init.structure.categories[1]!;
const catB = init.structure.categories.filter((c) => c.id !== catA.id && c.role !== "savings")[1] ?? init.structure.categories[2]!;
const catSave = init.structure.categories.find((c) => c.role === "savings")!;
const floor = (extraNov: Line[] = [], extraOct: Line[] = []): LedgerState => ({
  ...init,
  settings: { ...init.settings, display: "USD", rateE4: 366243 },
  months: {
    "2026-10": { lines: [
      line({ id: "oi", kind: "income-fixed", concept: "Sueldo", amountMinor: 100000, bookedOn: "2026-10-01" }),
      line({ id: "og", kind: "expense-variable", concept: "Gasto oct", amountMinor: 60000, bookedOn: "2026-10-10", categoryId: catA.id }),
      ...extraOct,
    ] },
    "2026-11": { lines: [
      line({ id: "ni", kind: "income-fixed", concept: "Sueldo", amountMinor: 100000, bookedOn: "2026-11-01" }),
      line({ id: "na", kind: "expense-variable", concept: "Gasto A", amountMinor: 30000, bookedOn: "2026-11-05", categoryId: catA.id }),
      line({ id: "nb", kind: "expense-variable", concept: "Gasto B", amountMinor: 15000, bookedOn: "2026-11-06", categoryId: catB.id }),
      line({ id: "ns", kind: "expense-variable", concept: "Apartado", amountMinor: 10000, bookedOn: "2026-11-07", categoryId: catSave.id }),
      ...extraNov,
    ] },
  },
});

describe("T13 · Los puntos y sus comparaciones", () => {
  it("L13-01 los puntos del año: octubre, noviembre y el mes en cero", () => {
    const pts = yearPoints(floor(), 2026, "es");
    assert.equal(pts.find((p) => p.key === "2026-10")!.expense, 600);
    assert.equal(pts.find((p) => p.key === "2026-11")!.expense, 450);
    assert.equal(pts.find((p) => p.key === "2026-03")!.expense, 0);
  });
  it("L13-02 el apartado vive en su columna y no en el gasto", () => {
    const nov = yearPoints(floor(), 2026, "es").find((p) => p.key === "2026-11")!;
    assert.equal(nov.saved, 100);
    assert.equal(nov.expense, 450);
  });
  it("L13-03 comparar años suma los mismos puntos por año entero", () => {
    const ys = compareSpans(floor(), 2026, 11, "year", 2, "es");
    assert.equal(ys[0]!.key, "2025");
    assert.equal(ys[0]!.expense, 0);
    assert.equal(ys[1]!.expense, 1050);
    assert.equal(ys[1]!.income, 2000);
  });
  it("L13-04 comparar meses trae los dos puntos con su llave", () => {
    const ms = compareSpans(floor(), 2026, 11, "month", 2, "es");
    assert.deepEqual(ms.map((p) => p.key), ["2026-10", "2026-11"]);
    assert.equal(ms[0]!.expense, 600);
    assert.equal(ms[1]!.expense, 450);
  });
  it("L13-05 la diferencia es la resta exacta de los puntos", () => {
    const pts = yearPoints(floor(), 2026, "es");
    const diff = pts.find((p) => p.key === "2026-11")!.expense - pts.find((p) => p.key === "2026-10")!.expense;
    assert.equal(diff, -150);
  });
  it("L13-06 el mes partido en semanas se reparte sin resto", () => {
    const weeks = spanPoints(floor(), 2026, 11, "month", "es");
    assert.equal(Math.round(weeks.reduce((a, p) => a + p.expense, 0)), 450);
  });
  it("L13-07 el pliegue por tope junta la cola bajo Otros con su suma", () => {
    const mk = (id: string, minor: number): Slice => ({ id, name: id, minor, color: "#000" });
    const folded = foldSlices([mk("a", 400), mk("b", 300), mk("c", 200), mk("d", 100)], 2, "es", "#000");
    assert.equal(folded.length, 3);
    assert.equal(folded[2]!.id, "otros");
    assert.equal(folded[2]!.minor, 300);
  });
  it("L13-08 las rebanadas del gasto: ordenadas, sin el apartado, y suman el mes", () => {
    const s = floor();
    const slices = spendCategorySlices(s, "2026-11", makeNamer(s.structure, "es"), "es");
    assert.equal(slices[0]!.minor, 30000);
    assert.equal(slices.some((x) => x.id === catSave.id), false);
    assert.equal(slices.reduce((a, x) => a + x.minor, 0), 45000);
  });
  it("L13-09 lo oculto se pliega bajo Otros y la suma no se mueve", () => {
    const s0 = floor();
    const s: LedgerState = { ...s0, structure: { ...s0.structure, categories: s0.structure.categories.map((c) => (c.id === catB.id ? { ...c, hidden: true } : c)) } };
    const slices = spendCategorySlices(s, "2026-11", makeNamer(s.structure, "es"), "es");
    assert.equal(slices.reduce((a, x) => a + x.minor, 0), 45000);
    assert.equal(slices.find((x) => x.id === "otros")!.minor, 15000);
    assert.equal(slices.some((x) => x.id === catB.id), false);
  });
  it("L13-10 la serie de la deuda lee la misma deuda en cada fin de mes", () => {
    const loan = { id: "p1", lender: "Banco", kind: "plain", amountMinor: 90000, currency: "USD", aprBps: 0, takenOn: "2026-10-01" };
    const s: LedgerState = { ...floor(), loans: [loan] as unknown as LedgerState["loans"] };
    const series = debtSeries(s, "2026-11-29", 6);
    assert.equal(series.find((p) => p.key === "2026-09")!.owe, 0);
    assert.equal(series.find((p) => p.key === "2026-10")!.owe, 90000);
    assert.equal(series.find((p) => p.key === "2026-11")!.owe, 90000);
  });
  it("L13-11 la línea inactiva no mueve su punto", () => {
    const s = floor([], [line({ id: "off", kind: "expense-variable", concept: "Apagado", amountMinor: 99000, bookedOn: "2026-10-11", categoryId: catA.id, active: false })]);
    assert.equal(yearPoints(s, 2026, "es").find((p) => p.key === "2026-10")!.expense, 600);
  });
  it("L13-12 tres lecturas, un solo número ante la línea en descanso", () => {
    const s: LedgerState = {
      ...init, settings: { ...init.settings, display: "USD", rateE4: 366243 },
      months: { "2026-11": { lines: [
        line({ id: "viva", kind: "expense-variable", concept: "Viva", amountMinor: 10000, bookedOn: "2026-11-05" }),
        line({ id: "desc", kind: "expense-variable", concept: "Descanso", amountMinor: 50000, bookedOn: "2026-11-06", rest: true, restFrom: "2026-11-01", restTo: "2026-11-30" }),
      ] } },
    };
    assert.equal(summarize(s, "2026-11", "es").spend, 10000);
    assert.equal(yearPoints(s, 2026, "es").find((p) => p.key === "2026-11")!.expense, 100);
    assert.equal(compareSpans(s, 2026, 11, "month", 1, "es")[0]!.expense, 100);
  });
  it("L13-13 el filtro de clases parte la comparación sin romperla", () => {
    const pts = yearPoints(floor(), 2026, "es", ["income-fixed"]);
    const nov = pts.find((p) => p.key === "2026-11")!;
    assert.equal(nov.income, 1000);
    assert.equal(nov.expense, 0);
  });
  it("L13-14 la línea en córdobas entra convertida a la tasa del libro", () => {
    const s = floor([line({ id: "nio", kind: "expense-variable", concept: "Córdobas", amountMinor: 366243, bookedOn: "2026-11-08", currency: "NIO", categoryId: catA.id })], []);
    // Noviembre ya trae 450 de gasto; la línea NIO añade 100 dólares exactos.
    assert.equal(yearPoints(s, 2026, "es").find((p) => p.key === "2026-11")!.expense, 550);
  });
  it("L13-15 la línea sin día cuenta el primero de su cubeta en el rango", () => {
    const undated = line({ id: "sd", kind: "expense-variable", concept: "Sin día", amountMinor: 700, bookedOn: "", monthKey: "2026-11", categoryId: catA.id });
    const s = floor([undated]);
    const nov = compareSpans(s, 2026, 11, "month", 1, "es")[0]!;
    assert.equal(nov.expense, 457);
  });
});
