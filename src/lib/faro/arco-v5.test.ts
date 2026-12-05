import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { arcEndKeyOf, arcWindow, buildSampleArcV5, countSampleRows, isPureArcSampleV5, sampleLanding, shiftMonthKey, stripSample, withSampleArc } from "./sample.ts";
import { createInitial } from "./defaults.ts";
import { summarize } from "./engine.ts";
import { budgetFigures } from "./budgets.ts";
import type { LedgerState } from "./types.ts";

/* OLA 540 (1.3.540) — EL ARCO V5, RELATIVO. Oscar (2026-11-30): los datos de
 * ejemplo «están caídos», con «varias áreas vacías», y «deben mostrar todo el
 * potencial de Faro». La ventana fija jun–nov 2026 dejaba el mes en curso
 * vacío al girar el calendario, y Presupuestos, la Lista de espera y la
 * Bitácora nunca fueron sembrados. Esta cerca fija la casa corrida: la
 * ventana termina en el mes en curso, las cifras del censo se conservan por
 * índice de mes en cualquier ventana, las áreas nuevas vienen habitadas, la
 * pureza se lee de la ventana del propio libro y la casa pura rueda sola. */

const clone = (b: LedgerState): LedgerState => JSON.parse(JSON.stringify(b)) as LedgerState;
const NOV = new Date("2026-11-30T12:00:00");
const DEC = new Date("2026-12-15T12:00:00");

describe("arco v5: la ventana y su aritmética", () => {
  it("arcWindow termina en la clave dada y cruza el año sin romperse", () => {
    assert.deepEqual(arcWindow("2026-11"), ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"]);
    assert.deepEqual(arcWindow("2027-02"), ["2026-09", "2026-10", "2026-11", "2026-12", "2027-01", "2027-02"]);
    assert.equal(shiftMonthKey("2026-12", 1), "2027-01");
    assert.equal(shiftMonthKey("2027-01", -1), "2026-12");
  });

  it("la casa corrida conserva las cifras del censo: su último mes lee como noviembre", () => {
    const book = buildSampleArcV5(createInitial("es"), "2027-02");
    assert.deepEqual(Object.keys(book.months).sort(), arcWindow("2027-02"));
    const s = summarize(book, "2027-02", "es");
    assert.deepEqual([s.income, s.expense, s.opportunity], [3547600, 3438000, 109600]);
    const first = summarize(book, "2026-09", "es");
    assert.deepEqual([first.income, first.expense, first.opportunity], [3364100, 2966000, 398100]);
  });

  it("el aterrizaje es el tercer mes de la ventana del propio libro", () => {
    const book = buildSampleArcV5(createInitial("es"), "2027-02");
    assert.deepEqual(sampleLanding(book), { year: 2026, month: 11 });
    const nov = buildSampleArcV5(createInitial("es"), "2026-11");
    assert.deepEqual(sampleLanding(nov), { year: 2026, month: 8 });
  });
});

describe("arco v5: las áreas que nacieron después vienen habitadas", () => {
  const book = buildSampleArcV5(createInitial("es"), "2026-11");

  it("Presupuestos: dos topes, uno cerca y uno pasado, leídos por el motor de siempre", () => {
    const figs = budgetFigures(book, "2026-11");
    const food = figs.find((r) => r.cat.id === "f-alimentos");
    const fun = figs.find((r) => r.cat.id === "v-entretenimiento");
    assert.ok(food && fun);
    assert.equal(food.capMinor, 400000);
    assert.equal(food.spentMinor, 350000);
    assert.equal(food.over, false);
    assert.equal(fun.capMinor, 1000000);
    assert.equal(fun.spentMinor, 1059600);
    assert.equal(fun.over, true);
  });

  it("Lista de espera: un deseo esperando, con su plazo corriendo", () => {
    assert.equal(book.wishes?.length, 1);
    const w = book.wishes![0]!;
    assert.equal(w.concept, "Audífonos");
    assert.equal(w.status, "waiting");
    assert.equal(w.createdAt.slice(0, 10), "2026-11-20");
    assert.equal(w.dueAt.slice(0, 10), "2026-11-27");
  });

  it("Personas: Mamá cumple en la ventana y Carlos justo después", () => {
    assert.equal(book.people?.length, 2);
    assert.equal(book.people?.find((p) => p.id === "demo-person-mama")?.birthday, "1962-11-22");
    assert.equal(book.people?.find((p) => p.id === "demo-person-carlos")?.birthday, "2026-12-09");
  });

  it("Bitácora: los meses cerrados de la ventana ya traen su foto asentada", () => {
    const months = Object.keys(book.logbook?.months ?? {}).sort();
    assert.deepEqual(months, ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10"]);
    assert.deepEqual(Object.keys(book.logbook?.editions ?? {}), []);
  });

  it("Bitácora al cruzar el año: el año cerrado se encuaderna y sus folios quedan como capítulos", () => {
    const crossed = buildSampleArcV5(createInitial("es"), "2027-02");
    assert.deepEqual(Object.keys(crossed.logbook?.editions ?? {}), ["2026"]);
    // RE-APUNTADO en la 1.3.618 con su acta: hasta la 1.3.617 la
    // encuadernación BORRABA los folios del año y aquí solo quedaba
    // 2027-01; el fallo de Oscar del 2026-12-05 lo revirtió — los
    // meses del año cerrado se preservan como capítulos de su carpeta.
    assert.deepEqual(Object.keys(crossed.logbook?.months ?? {}).sort(), ["2026-09", "2026-10", "2026-11", "2026-12", "2027-01"]);
  });
});

describe("arco v5: pureza, giro y caja de arena", () => {
  it("la casa sembrada es pura, también tras el viaje de ida y vuelta del guardado", () => {
    const seeded = withSampleArc(createInitial("es"), NOV).ledger;
    assert.equal(isPureArcSampleV5(seeded), true);
    assert.equal(isPureArcSampleV5(clone(seeded)), true);
    assert.equal(arcEndKeyOf(seeded), "2026-11");
  });

  it("la casa pura rueda sola al mes siguiente; al día, es no-op", () => {
    const seeded = withSampleArc(createInitial("es"), NOV).ledger;
    assert.equal(withSampleArc(seeded, NOV).added, false);
    const rolled = withSampleArc(seeded, DEC);
    assert.equal(rolled.added, true);
    assert.equal(arcEndKeyOf(rolled.ledger), "2026-12");
    assert.equal(isPureArcSampleV5(rolled.ledger), true);
    assert.equal(countSampleRows(rolled.ledger), 128);
  });

  it("la casa v5 tocada no rueda ni se reemplaza: la caja de arena manda", () => {
    const seeded = withSampleArc(createInitial("es"), NOV).ledger;
    const played = clone(seeded);
    played.months["2026-11"]!.lines[0]!.amountMinor += 100;
    assert.equal(isPureArcSampleV5(played), false);
    assert.equal(withSampleArc(played, DEC).added, false);
  });

  it("quitar la muestra retira también sus muebles: topes y cuenta de la casa", () => {
    const seeded = withSampleArc(createInitial("es"), NOV).ledger;
    const clean = stripSample(seeded);
    assert.equal(countSampleRows(clean), 0);
    assert.equal(clean.structure.categories.some((c) => c.capMinor !== undefined), false);
    assert.equal(clean.structure.categories.some((c) => c.subs.some((s) => s.id === "vault-demo01")), false);
  });
});
