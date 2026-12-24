/**
 * budgets-reinicio — EL DÍA DE REINICIO DE LA ESTIMACIÓN (Oscar,
 * 2026-12-24): la cuenta de una estimación se reinicia el día que
 * su dueño elige, no solo el 1. Las cifras se fijaron antes de
 * construir: el ciclo que contiene hoy manda; el día se pega al fin
 * del mes corto y vuelve a su número el mes siguiente; sin día
 * elegido, la cuenta es la del mes de calendario de siempre.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial } from "./defaults.ts";
import { budgetCycle, budgetFigures } from "./budgets.ts";
import type { Category, LedgerState, Line, LineKind } from "./types.ts";

const FOOD = "f-alimentos";

function line(partial: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: partial.id, monthKey: "2026-10", currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}

function gasto(id: string, monthKey: string, bookedOn: string, amountMinor: number): Line {
  return line({ id, kind: "expense-variable" as LineKind, concept: "Mercado", amountMinor, categoryId: FOOD, monthKey, bookedOn });
}

function libro(resetDay: number | undefined): LedgerState {
  const ledger = createInitial("es", "oscuro");
  const cat = ledger.structure.categories.find((c) => c.id === FOOD) as Category;
  cat.capMinor = 100000; cat.capCurrency = "USD";
  if (resetDay !== undefined) cat.capResetDay = resetDay;
  ledger.settings.display = "USD";
  ledger.settings.rateE4 = 366243;
  const put = (l: Line) => {
    const m = (ledger.months[l.monthKey] ??= { lines: [] });
    m.lines.push(l);
  };
  // Con reinicio el 15 y hoy 22 de octubre, el ciclo vivo es
  // 15 oct → 15 nov: cuentan el 20 oct y el 10 nov; no cuentan el
  // 10 oct (ciclo pasado) ni el 20 nov (ciclo que viene).
  put(gasto("a", "2026-10", "2026-10-10", 10000));
  put(gasto("b", "2026-10", "2026-10-20", 20000));
  put(gasto("c", "2026-11", "2026-11-10", 40000));
  put(gasto("d", "2026-11", "2026-11-20", 80000));
  return ledger;
}

describe("budgets · el día de reinicio de la estimación", () => {
  it("el ciclo que contiene hoy manda: 15 oct → 15 nov suma 600", () => {
    const figs = budgetFigures(libro(15), "2026-10", "2026-10-22");
    const f = figs.find((x) => x.cat.id === FOOD);
    assert.ok(f);
    assert.equal(f.resetDay, 15);
    assert.equal(f.cycleFrom, "2026-10-15");
    assert.equal(f.cycleTo, "2026-11-15");
    assert.equal(f.spentMinor, 60000);
    assert.equal(f.leftMinor, 40000);
  });

  it("antes del día de reinicio, el ciclo vivo es el que empezó el mes pasado", () => {
    const figs = budgetFigures(libro(15), "2026-10", "2026-10-10");
    const f = figs.find((x) => x.cat.id === FOOD);
    assert.ok(f);
    assert.equal(f.cycleFrom, "2026-09-15");
    assert.equal(f.cycleTo, "2026-10-15");
    assert.equal(f.spentMinor, 10000);
  });

  it("sin día elegido, la cuenta es el mes de calendario de siempre", () => {
    const figs = budgetFigures(libro(undefined), "2026-10", "2026-10-22");
    const f = figs.find((x) => x.cat.id === FOOD);
    assert.ok(f);
    assert.equal(f.resetDay, 1);
    assert.equal(f.cycleFrom, "2026-10-01");
    assert.equal(f.cycleTo, "2026-11-01");
    assert.equal(f.spentMinor, 30000);
  });

  it("el 31 se pega al fin de febrero y vuelve al 31 en marzo", () => {
    const cat = { capResetDay: 31 } as Category;
    assert.deepEqual(budgetCycle(cat, "2027-02", "2027-02-10"), { from: "2027-01-31", to: "2027-02-28" });
    assert.deepEqual(budgetCycle(cat, "2027-03", "2027-03-05"), { from: "2027-02-28", to: "2027-03-31" });
    assert.deepEqual(budgetCycle(cat, "2027-03", "2027-03-31"), { from: "2027-03-31", to: "2027-04-30" });
  });

  it("un día fuera de rango (0, 32, texto) cae al mes de calendario", () => {
    for (const bad of [0, 32, -5]) {
      const cat = { capResetDay: bad } as Category;
      assert.deepEqual(budgetCycle(cat, "2026-10", "2026-10-22"), { from: "2026-10-01", to: "2026-11-01" });
    }
  });
});

/** EL CICLO POR SEMANAS (Oscar, 2026-12-24): la estimación también
 * corre en bloques de semanas desde un arranque — el ciclo de
 * el ciclo que no es el mes. Arranque el 3 de diciembre,
 * cada 2 semanas: los ciclos son 3→17 dic, 17→31 dic, y hacia
 * atrás 19 nov → 3 dic. */
function libroSemanas(extra?: (cat: Category) => void): LedgerState {
  const ledger = createInitial("es", "oscuro");
  const cat = ledger.structure.categories.find((c) => c.id === FOOD) as Category;
  cat.capMinor = 100000; cat.capCurrency = "USD";
  cat.capCycleWeeks = 2; cat.capCycleStart = "2026-12-03";
  if (extra) extra(cat);
  ledger.settings.display = "USD";
  ledger.settings.rateE4 = 366243;
  const put = (l: Line) => {
    const m = (ledger.months[l.monthKey] ??= { lines: [] });
    m.lines.push(l);
  };
  put(gasto("n1", "2026-11", "2026-11-25", 3000));
  put(gasto("a", "2026-12", "2026-12-02", 5000));
  put(gasto("b", "2026-12", "2026-12-10", 10000));
  put(gasto("c", "2026-12", "2026-12-20", 20000));
  put(gasto("d", "2026-12", "2026-12-31", 7000));
  return ledger;
}

describe("budgets · el ciclo por semanas de la estimación", () => {
  it("el ciclo que contiene hoy manda: 17 → 31 dic suma solo el gasto del 20", () => {
    const figs = budgetFigures(libroSemanas(), "2026-12", "2026-12-24");
    const f = figs.find((x) => x.cat.id === FOOD);
    assert.ok(f);
    assert.equal(f.cycleWeeks, 2);
    assert.equal(f.cycleFrom, "2026-12-17");
    assert.equal(f.cycleTo, "2026-12-31");
    assert.equal(f.spentMinor, 20000);
    assert.equal(f.leftMinor, 80000);
  });

  it("el ciclo anterior suma su propio bloque: 3 → 17 dic, el gasto del 10", () => {
    const figs = budgetFigures(libroSemanas(), "2026-12", "2026-12-12");
    const f = figs.find((x) => x.cat.id === FOOD);
    assert.ok(f);
    assert.equal(f.cycleFrom, "2026-12-03");
    assert.equal(f.cycleTo, "2026-12-17");
    assert.equal(f.spentMinor, 10000);
  });

  it("los ciclos teselan hacia atrás desde el arranque: 19 nov → 3 dic", () => {
    const figs = budgetFigures(libroSemanas(), "2026-11", "2026-11-26");
    const f = figs.find((x) => x.cat.id === FOOD);
    assert.ok(f);
    assert.equal(f.cycleFrom, "2026-11-19");
    assert.equal(f.cycleTo, "2026-12-03");
    // Cuentan el 25 de noviembre y el 2 de diciembre: el ciclo
    // cruza el cambio de mes sin enterarse.
    assert.equal(f.spentMinor, 8000);
  });

  it("las semanas mandan sobre el día de reinicio si los dos viven", () => {
    const figs = budgetFigures(libroSemanas((c) => { c.capResetDay = 15; }), "2026-12", "2026-12-24");
    const f = figs.find((x) => x.cat.id === FOOD);
    assert.ok(f);
    assert.equal(f.cycleWeeks, 2);
    assert.equal(f.cycleFrom, "2026-12-17");
  });

  it("semanas fuera de rango o arranque inválido caen al modo mensual", () => {
    const cat = { capCycleWeeks: 5, capCycleStart: "2026-12-03", capResetDay: 15 } as Category;
    assert.deepEqual(budgetCycle(cat, "2026-12", "2026-12-24"), { from: "2026-12-15", to: "2027-01-15" });
    const cat2 = { capCycleWeeks: 2, capCycleStart: "2026-02-30" } as Category;
    assert.deepEqual(budgetCycle(cat2, "2026-12", "2026-12-24"), { from: "2026-12-01", to: "2027-01-01" });
  });
});
