// ESPACIO LÓGICO DE LOS 50 · T02 TIEMPO — las sondas del banco-t02.
// Hoy fijo del piso: 2026-11-29. Las fechas esperadas se derivaron a
// mano de las reglas de la casa ANTES de correr (regla 1).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { nextDueFrom } from "../src/lib/faro/cadence.ts";
import { CARD_PRESETS, nextDue } from "../src/lib/faro/cards.ts";
import { createInitial } from "../src/lib/faro/defaults.ts";
import { duesWindow, nextDueDayOn } from "../src/lib/faro/dues.ts";
import { summarize } from "../src/lib/faro/engine.ts";
import { copyRecurring } from "../src/lib/faro/reducer.ts";
import { savingsStock } from "../src/lib/faro/savings.ts";
import type { Category, LedgerState, Line } from "../src/lib/faro/types.ts";

const TODAY = "2026-11-29";

function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor">): Line {
  return {
    seriesId: p.id, monthKey: "2026-11", currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}

function base(months: LedgerState["months"], extra: Partial<LedgerState> = {}): LedgerState {
  const s = createInitial("es", "claro");
  const comida = { id: "g-comida", nameKey: "g.comida", role: "", hidden: false, order: 90, subs: [] } as unknown as Category;
  return {
    ...s,
    settings: { ...s.settings, display: "USD", rateE4: 366243 },
    structure: { ...s.structure, categories: [...s.structure.categories, comida] },
    months,
    cards: [],
    cardsOff: CARD_PRESETS.map((p) => p.id),
    ...extra,
  };
}

const cuota = (id: string, seriesId: string, nextDue: string, amountMinor: number, extra: Partial<Line> = {}): Line =>
  line({ id, seriesId, kind: "subscription", concept: id, amountMinor, nextDue, bookedOn: nextDue, ...extra });

function windowState(): LedgerState {
  const nov: Line[] = [
    cuota("ca1", "ca", "2026-12-05", 12000),
    cuota("cb1", "cb", "2026-11-10", 8000),
    cuota("cc1", "cc", "2026-12-20", 5000),
    cuota("cd1", "cd", "2026-12-13", 6000),
    line({ id: "pay-l2", kind: "expense-variable", concept: "abono", amountMinor: 10000, loanId: "L2", bookedOn: "2026-11-16" }),
  ];
  const oct: Line[] = [cuota("ca0", "ca", "2026-12-05", 12000, { monthKey: "2026-10" })];
  const loan = (id: string, takenOn: string) => ({ id, lender: "Banco", amountMinor: 100000, currency: "USD", takenOn, dueDay: 15, aprBps: 0 });
  return base({ "2026-10": { lines: oct }, "2026-11": { lines: nov } }, { loans: [loan("L1", "2026-10-01"), loan("L2", "2026-10-01"), loan("L3", "2026-11-20")] as LedgerState["loans"] });
}

describe("T02 · Tiempo — relojes puros", () => {
  it("L2-01 el día 31 se sienta en el largo de noviembre", () => {
    assert.equal(nextDueDayOn(31, "2026-11-29"), "2026-11-30");
    assert.equal(nextDueDayOn(31, "2026-11-30"), "2026-11-30");
  });
  it("L2-02 febrero manda su largo, bisiesto o no", () => {
    assert.equal(nextDueDayOn(30, "2026-02-10"), "2026-02-28");
    assert.equal(nextDueDayOn(29, "2028-02-01"), "2028-02-29");
  });
  it("L2-03 el ancla mensual en febrero", () =>
    assert.equal(nextDueFrom("2026-01-31", "monthly", "2026-02-01"), "2026-02-28"));
  it("L2-04 el ancla se recupera en marzo", () =>
    assert.equal(nextDueFrom("2026-01-31", "monthly", "2026-03-01"), "2026-03-31"));
  it("L2-05 el 29 de febrero vuelve en el bisiesto", () =>
    assert.equal(nextDueFrom("2024-02-29", "yearly", "2028-01-01"), "2028-02-29"));
  it("L2-06 la quincena de la casa son 15 días", () =>
    assert.equal(nextDueFrom("2026-11-01", "biweekly", "2026-11-29"), "2026-12-01"));
  it("L2-25 la tarjeta con día 31 vence el 30 en noviembre", () =>
    assert.equal(nextDue({ dueDay: 31 } as never, null, TODAY), "2026-11-30"));
});

describe("T02 · Tiempo — la ventana de vencimientos", () => {
  const st = windowState();
  const w14 = duesWindow(st, 14, TODAY);
  const w30 = duesWindow(st, 30, TODAY);
  const cuotas = (w: typeof w14) => w.filter((e) => e.kind === "cuota");
  it("L2-07 la cuota futura dentro de la ventana", () => {
    const a = cuotas(w14).find((e) => e.line?.seriesId === "ca");
    assert.equal(a?.on, "2026-12-05");
    assert.equal(a?.amt, 12000);
  });
  it("L2-08 lo vencido se anuncia con su fecha pasada", () =>
    assert.ok(cuotas(w14).some((e) => e.on === "2026-11-10")));
  it("L2-09 el borde de la ventana es inclusivo", () => {
    assert.ok(cuotas(w14).some((e) => e.on === "2026-12-13"));
    assert.ok(!cuotas(w14).some((e) => e.on === "2026-12-20"));
    assert.ok(cuotas(w30).some((e) => e.on === "2026-12-20"));
  });
  it("L2-10 la cuota en dos cubetas se anuncia una vez", () =>
    assert.equal(cuotas(w30).filter((e) => e.line?.seriesId === "ca").length, 1));
  it("L2-11 el préstamo sin pago se anuncia vencido y sin monto inventado", () => {
    const l = w30.find((e) => e.kind === "loan" && e.id === "L1");
    assert.equal(l?.on, "2026-11-15");
    assert.equal(l?.amt, null);
  });
  it("L2-12 el préstamo pagado rueda al ciclo siguiente", () =>
    assert.equal(w30.find((e) => e.kind === "loan" && e.id === "L2")?.on, "2026-12-15"));
  it("L2-13 el préstamo tomado tras su día no nace vencido", () =>
    assert.equal(w30.find((e) => e.kind === "loan" && e.id === "L3")?.on, "2026-12-15"));
  it("L2-14 la cobertura automática suprime el anuncio", () => {
    // La cuota se anuncia por su nextDue (5 de diciembre) pero su propia
    // fecha de asiento es la de su instancia (5 de noviembre): si su
    // bookedOn fuera el propio nextDue, la cuota se cubriría a sí misma
    // como «instancia de la persona» y la supresión no podría verse.
    const e = cuota("ce1", "rX", "2026-12-05", 7000, { bookedOn: "2026-11-05" });
    const auto = line({ id: "auto-9", seriesId: "rX", kind: "expense-variable", concept: "auto", amountMinor: 7000, bookedOn: "2026-12-05" });
    const s = base({ "2026-11": { lines: [e, auto] } });
    assert.equal(duesWindow(s, 14, TODAY).filter((x) => x.kind === "cuota" && x.line?.seriesId === "rX").length, 0);
  });
  it("L2-15 la instancia de la persona manda sobre la de la máquina", () => {
    const e = cuota("ce1", "rX", "2026-12-05", 7000, { bookedOn: "2026-11-05" });
    const auto = line({ id: "auto-9", seriesId: "rX", kind: "expense-variable", concept: "auto", amountMinor: 7000, bookedOn: "2026-12-05" });
    const own = line({ id: "p-1", seriesId: "rX", kind: "expense-variable", concept: "mio", amountMinor: 7000, bookedOn: "2026-12-05" });
    const s = base({ "2026-11": { lines: [e, auto, own] } });
    assert.equal(duesWindow(s, 14, TODAY).filter((x) => x.kind === "cuota" && x.line?.seriesId === "rX").length, 1);
  });
});

describe("T02 · Tiempo — la copia de mes a mes", () => {
  const novLines: Line[] = [
    cuota("r1a", "r1", "2026-11-15", 3000),
    cuota("r2a", "r2", "2026-11-10", 9000, { cadence: "3m" }),
    line({ id: "r3a", seriesId: "r3", kind: "expense-variable", concept: "descansa", amountMinor: 1000, recurring: true, rest: true, cadence: "monthly", nextDue: "2026-11-08", bookedOn: "2026-11-08" }),
    line({ id: "r4a", seriesId: "r4", kind: "expense-variable", concept: "rara", amountMinor: 2000, recurring: true, cadence: "every-3-months", nextDue: "2026-11-10", bookedOn: "2026-11-10" }),
  ];
  const st = base({ "2026-11": { lines: novLines } });
  const toDec = copyRecurring(st, "2026-11", "2026-12");
  const decLines = toDec.state.months["2026-12"]?.lines ?? [];
  const copyOf = (lines: Line[], sid: string) => lines.find((l) => (l.seriesId || l.id) === sid);
  it("L2-16 la cuota mensual cae en su propio mes", () =>
    assert.equal(copyOf(decLines, "r1")?.nextDue, "2026-12-15"));
  it("L2-17 copiar dos veces no duplica", () =>
    assert.equal(copyRecurring(toDec.state, "2026-11", "2026-12").count, 0));
  it("L2-18 el ritmo de 3 meses salta diciembre y cae en febrero", () => {
    assert.equal(copyOf(decLines, "r2"), undefined);
    const toFeb = copyRecurring(st, "2026-11", "2027-02");
    assert.equal(copyOf(toFeb.state.months["2027-02"]?.lines ?? [], "r2")?.nextDue, "2027-02-10");
  });
  it("L2-19 sin cadencia, el día se sienta en el largo del mes destino", () => {
    const jan = base({ "2026-01": { lines: [line({ id: "r5a", seriesId: "r5", kind: "expense-variable", concept: "fecha", amountMinor: 1000, recurring: true, nextDue: "2026-01-31", bookedOn: "2026-01-31", monthKey: "2026-01" })] } });
    const r = copyRecurring(jan, "2026-01", "2026-02");
    assert.equal(copyOf(r.state.months["2026-02"]?.lines ?? [], "r5")?.nextDue, "2026-02-28");
  });
  it("L2-20 la copia cruza el año", () => {
    const dec = base({ "2026-12": { lines: [cuota("r6a", "r6", "2026-12-15", 3000, { monthKey: "2026-12" })] } });
    const r = copyRecurring(dec, "2026-12", "2027-01");
    assert.equal(copyOf(r.state.months["2027-01"]?.lines ?? [], "r6")?.nextDue, "2027-01-15");
  });
  it("L2-21 la copia nace sin el descanso del original", () => {
    const c = copyOf(decLines, "r3");
    assert.ok(c);
    assert.equal(c!.rest ?? false, false);
  });
  it("L2-22 la cadencia desconocida no hace desaparecer el cobro", () =>
    assert.equal(copyOf(decLines, "r4")?.nextDue, "2026-12-10"));
});

describe("T02 · Tiempo — la cubeta manda", () => {
  it("L2-23 el gasto vive en el mes de su cubeta", () => {
    const s = base({
      "2026-10": { lines: [] },
      "2026-11": { lines: [line({ id: "bx", kind: "expense-variable", concept: "x", amountMinor: 1100, bookedOn: "2026-10-31", categoryId: "g-comida" })] },
    });
    assert.equal(summarize(s, "2026-11", "es").spend, 1100);
    assert.equal(summarize(s, "2026-10", "es").spend, 0);
  });
  it("L2-24 el stock también vive en la cubeta", () => {
    const s0 = createInitial("es", "claro");
    const subId = s0.structure.categories.find((c) => c.id === "f-ahorro")!.subs[0]!.id;
    const s = base({ "2026-12": { lines: [line({ id: "sx", seriesId: "sx", kind: "expense-variable", concept: "dep", amountMinor: 4200, bookedOn: "2026-11-05", monthKey: "2026-12", categoryId: "f-ahorro", subId })] } });
    assert.equal(savingsStock(s, "2026-11").total, 0);
    assert.equal(savingsStock(s, "2026-12").total, 4200);
  });
});
