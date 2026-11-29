// ESPACIO LÓGICO DE LOS 50 · T01 CONSERVACIÓN — las sondas del banco-t01.
// El piso es sintético y las cifras esperadas se fijaron a mano en el
// banco ANTES de correr (regla 1). Cada it nombra su entrada del banco.
// CORRECCIÓN DEL PISO (primera corrida, asentada en el acta): la línea c7
// (un apartado suelto en la categoría de ahorro, sin serie) es por
// construcción de la caminata su propia serie de una línea — 6600 sin
// declarar en Viaje — y entra en el stock. Mi derivación a mano la trató
// como invisible para la caminata: error del piso, no del motor. Las
// constantes se re-derivaron del piso tal como está construido.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { budgetOf } from "../src/lib/faro/budgets.ts";
import { CARD_PRESETS, cardBalanceAt, cardFigures, cardTotals, storedCards } from "../src/lib/faro/cards.ts";
import { createInitial } from "../src/lib/faro/defaults.ts";
import { monthLines, summarize } from "../src/lib/faro/engine.ts";
import { accountBalance, asideSplit, cushionOf, declareSeries, freeShown, keptTotal, libreOf, segmentAgg } from "../src/lib/faro/funds.ts";
import { savingsStock } from "../src/lib/faro/savings.ts";
import type { Category, LedgerState, Line } from "../src/lib/faro/types.ts";

const KEY = "2026-11";

function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}

const SAV = "f-ahorro";
function floor(opts: { xfer?: boolean; undeclared?: boolean } = {}): LedgerState {
  const s = createInitial("es", "claro");
  const extraSubs = [
    { id: "f.ahorro.viaje", nameKey: "f.ahorro.viaje", customName: "Viaje", icon: "Circle", hidden: false, order: 3 },
    { id: "f.ahorro.extra", nameKey: "f.ahorro.extra", customName: "Extra", icon: "Circle", hidden: false, order: 4 },
    { id: "f.ahorro.banco", nameKey: "f.ahorro.banco", customName: "Banco", icon: "vault:chase", hidden: false, order: 5 },
    { id: "f.ahorro.banco2", nameKey: "f.ahorro.banco2", customName: "BancoDos", icon: "vault:boa", hidden: false, order: 6 },
    { id: "f.ahorro.libre", nameKey: "f.ahorro.libre", customName: "Libre", icon: "Circle", hidden: false, order: 7 },
    { id: "f.ahorro.retiro", nameKey: "f.ahorro.retiro", customName: "Retiro", icon: "Circle", hidden: false, order: 8 },
    { id: "f.ahorro.emergencia", nameKey: "f.ahorro.emergencia", customName: "Emergencia", icon: "Circle", hidden: false, order: 9 },
  ];
  const comida: Category = {
    id: "g-comida", nameKey: "g.comida", role: "", hidden: false, order: 90, capMinor: 10000, capCurrency: "USD",
    subs: [{ id: "g-comida.super", nameKey: "g.comida.super", customName: "Super", icon: "Circle", hidden: false, order: 1 }],
  } as Category;
  const oculta: Category = { id: "g-oculta", nameKey: "g.oculta", role: "", hidden: true, order: 91, subs: [] } as unknown as Category;
  const dep = (id: string, seriesId: string, subId: string, amountMinor: number, bookedOn: string, extra: Partial<Line> = {}): Line =>
    line({ id, seriesId, kind: "expense-variable", concept: id, amountMinor, bookedOn, categoryId: SAV, subId, ...extra });
  const stamp = (l: Line): Line => (opts.undeclared ? { ...l, fund: undefined, fundHost: undefined } : l);
  const oct: Line[] = [
    dep("a1", "s1", "f.ahorro.banco", 10000, "2026-10-03"),
    stamp(dep("a2", "s2", "f.ahorro.viaje", 20000, "2026-10-05", { fund: "aparte" })),
    stamp(dep("a3", "s3", "f.ahorro.extra", 99900, "2026-10-07", { fund: "saldo", fundHost: "f.ahorro.banco" })),
    dep("a5", "s5", "f.ahorro.retiro", 50000, "2026-10-09"),
    line({ id: "a7", kind: "expense-variable", concept: "comida oct", amountMinor: 7700, bookedOn: "2026-10-20", categoryId: "g-comida" }),
  ];
  const nov: Line[] = [
    dep("b1", "s1", "f.ahorro.banco", 5000, "2026-11-03"),
    stamp(dep("b2", "s2", "f.ahorro.viaje", 4000, "2026-11-06", { fund: "aparte" })),
    stamp(line({ id: "b3", seriesId: "s3", kind: "expense-variable", concept: "foto", amountMinor: 0, bookedOn: "2026-11-05", categoryId: SAV, subId: "f.ahorro.extra", balanceMinor: 30000, fund: "saldo", fundHost: "f.ahorro.banco" })),
    stamp(dep("b4", "s3", "f.ahorro.extra", 2500, "2026-11-20", { fund: "saldo", fundHost: "f.ahorro.banco" })),
    dep("b5", "s4", "f.ahorro.libre", 7000, "2026-11-08"),
    stamp(dep("b6", "s6", "f.ahorro.emergencia", 9000, "2026-11-11", { fund: "aparte" })),
    dep("b7", "s7", "f.ahorro.banco2", 366243, "2026-11-13", { currency: "NIO" }),
    dep("b8", "s2", "f.ahorro.viaje", 55500, "2026-11-15", { active: false }),
    dep("b9", "s2", "f.ahorro.viaje", 33300, "2026-11-16", { rest: true }),
    line({ id: "c1", kind: "expense-variable", concept: "mercado", amountMinor: 3000, bookedOn: "2026-11-03", categoryId: "g-comida" }),
    line({ id: "c2", kind: "purchase", concept: "compra", amountMinor: 2000, bookedOn: "2026-11-12", categoryId: "g-comida" }),
    line({ id: "c3", kind: "expense-fixed", concept: "super", amountMinor: 1000, bookedOn: "2026-11-15", categoryId: "g-comida", subId: "g-comida.super" }),
    line({ id: "c5", kind: "expense-variable", concept: "descanso", amountMinor: 8800, bookedOn: "2026-11-17", categoryId: "g-comida", rest: true }),
    line({ id: "c6", kind: "expense-variable", concept: "inactiva", amountMinor: 7700, bookedOn: "2026-11-18", categoryId: "g-comida", active: false }),
    line({ id: "c7", kind: "expense-variable", concept: "apartado", amountMinor: 6600, bookedOn: "2026-11-19", categoryId: SAV, subId: "f.ahorro.viaje" }),
    line({ id: "c8", kind: "expense-variable", concept: "oculta", amountMinor: 500, bookedOn: "2026-11-21", categoryId: "g-oculta" }),
    line({ id: "p1", kind: "expense-variable", concept: "pago tarjeta", amountMinor: 10000, bookedOn: "2026-11-10", active: false, xfer: true, cardId: "card1" }),
    ...(opts.xfer ? [line({ id: "x1", kind: "expense-variable", concept: "traspaso importado", amountMinor: 9900, bookedOn: "2026-11-18", categoryId: "g-comida", xfer: true })] : []),
  ];
  const dec: Line[] = [stamp(dep("d1", "s2", "f.ahorro.viaje", 44400, "2026-12-02", { fund: "aparte" }))];
  return {
    ...s,
    settings: { ...s.settings, display: "USD", rateE4: 366243 },
    structure: {
      ...s.structure,
      categories: [
        ...s.structure.categories.map((c) => (c.id === SAV ? { ...c, subs: [...c.subs, ...extraSubs] } : c)),
        comida, oculta,
      ],
    },
    months: { "2026-10": { lines: oct }, "2026-11": { lines: nov }, "2026-12": { lines: dec } },
    cards: [
      { id: "card1", name: "Uno", currency: "USD", snaps: [{ on: "2026-11-01", balanceMinor: 40000 }] },
      { id: "card2", name: "Dos", currency: "USD", snaps: [] },
    ] as LedgerState["cards"],
    cardsOff: CARD_PRESETS.map((p) => p.id),
  };
}

const state = floor();
const stock = savingsStock(state, KEY);
const comidaCat = state.structure.categories.find((c) => c.id === "g-comida")!;

describe("T01 · Conservación del dinero", () => {
  it("L1-01 el stock total a noviembre", () => assert.equal(stock.total, 154100));
  it("L1-02 la partición por clase suma el total", () => {
    assert.deepEqual(stock.byClass, { cuenta: 25000, retiro: 50000, aparte: 33000, saldo: 32500, "sin-declarar": 13600 });
    assert.equal(Object.values(stock.byClass).reduce((a, b) => a + b, 0), stock.total);
  });
  it("L1-03 lo guardado cuenta cada dinero una vez", () => assert.equal(keptTotal(stock), 121600));
  it("L1-04 guardado + comprometido = total", () => assert.equal(keptTotal(stock) + stock.pledged, stock.total));
  it("L1-05 el saldo de cada cuenta", () => {
    assert.equal(accountBalance(stock, "f.ahorro.banco"), 15000);
    assert.equal(accountBalance(stock, "f.ahorro.banco2"), 10000);
  });
  it("L1-06 el libre por cuenta y el libre mostrado coinciden", () => {
    assert.equal(libreOf(stock, "f.ahorro.banco"), -17500);
    assert.equal(libreOf(stock, "f.ahorro.banco") + libreOf(stock, "f.ahorro.banco2"), freeShown(stock, 25000));
    assert.equal(freeShown(stock, 25000), -7500);
  });
  it("L1-07 la foto manda sobre el depósito anterior", () => assert.equal(stock.series.get("s3")!.minor, 32500));
  it("L1-08 sin foto, la misma serie a octubre vale sus depósitos", () =>
    assert.equal(savingsStock(state, "2026-10").series.get("s3")!.minor, 99900));
  it("L1-09 el total a octubre, con su corte", () => assert.equal(savingsStock(state, "2026-10").total, 179900));
  it("L1-10 la serie sin foto vale la suma de sus depósitos", () => assert.equal(stock.series.get("s2")!.minor, 24000));
  it("L1-11 diciembre entra entero", () => {
    const d = savingsStock(state, "2026-12");
    assert.equal(d.total, 198500);
    assert.equal(d.series.get("s2")!.minor, 68400);
  });
  it("L1-12 los mapas por bolsa suman sus totales", () => {
    const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);
    assert.equal(sum(stock.keptByPocket), 83000);
    assert.equal(sum(stock.pledgedByPocket), 32500);
    assert.equal(sum(stock.undeclaredByPocket), 13600);
  });
  it("L1-13 el colchón y la cuenta pasada de compromiso", () => {
    const c = cushionOf(stock);
    assert.equal(c.cushion, 32600);
    assert.equal(c.emergencyFloor, 0);
    assert.deepEqual(c.overCommitted.map((o) => o.host), ["f.ahorro.banco"]);
    assert.equal(c.overCommitted[0]!.libre, -17500);
  });
  it("L1-14 el Apartado partido suma su total", () =>
    assert.deepEqual(asideSplit([{ seriesKey: "s3", minor: 1000 }, { seriesKey: "s2", minor: 2000 }], stock), { saldo: 1000, moved: 2000 }));
  it("L1-15 el presupuesto de Comida y la suma a mano del mes", () => {
    const f = budgetOf(state, comidaCat, KEY)!;
    assert.equal(f.spentMinor, 6000);
    assert.equal(f.leftMinor, 4000);
    assert.equal(f.over, false);
    const subIds = new Set(comidaCat.subs.map((x) => x.id));
    const hand = monthLines(state, KEY)
      .filter((l) => l.active && !l.rest && !l.xfer && (l.categoryId === "g-comida" || subIds.has(l.subId)))
      .filter((l) => ["expense-fixed", "expense-variable", "purchase", "subscription"].includes(l.kind))
      .reduce((a, l) => a + l.amountMinor, 0);
    assert.equal(hand, 6000);
  });
  it("L1-16 sin arrastre entre meses", () => {
    assert.equal(budgetOf(state, comidaCat, KEY)!.spentMinor, 6000);
    assert.equal(budgetOf(state, comidaCat, "2026-10")!.spentMinor, 7700);
  });
  it("L1-17 el total de tarjetas suma solo los saldos conocidos", () => {
    const t = cardTotals(state, "2026-11-29");
    assert.equal(t.count, 2);
    assert.equal(t.known, 1);
    assert.equal(t.balance, 30000);
  });
  it("L1-18 el saldo de la tarjeta por los dos caminos", () => {
    const card = storedCards(state).find((c) => c.id === "card1")!;
    assert.equal(cardBalanceAt(state, card, "2026-11-29"), 30000);
    assert.equal(cardFigures(state, card, "2026-11-29").balance, 30000);
  });
  it("L1-19 los segmentos reconstruyen todo menos las cuentas visibles", () => {
    const segs = segmentAgg(stock, new Set(["f.ahorro.viaje", "f.ahorro.extra", "f.ahorro.libre", "f.ahorro.retiro", "f.ahorro.emergencia"]), new Set(["f.ahorro.banco", "f.ahorro.banco2"]));
    assert.equal([...segs.values()].reduce((a, x) => a + x.total, 0), 129100);
  });
  it("L1-21 sin declaraciones, lo guardado es el stock entero", () => {
    const u = savingsStock(floor({ undeclared: true }), KEY);
    assert.equal(u.total, 154100);
    assert.equal(keptTotal(u), u.total);
  });
  it("L1-22 declarar clasifica y no mueve dinero", () => {
    const after = savingsStock(declareSeries(state, "s4", "aparte"), KEY);
    assert.equal(after.total, 154100);
    assert.equal(after.byClass.aparte, 40000);
    assert.equal(after.byClass["sin-declarar"], 6600);
  });
  it("L1-23 inactivo y descanso no cuentan (la serie sigue en su suma)", () =>
    assert.equal(stock.series.get("s2")!.minor, 24000));
  it("L1-24 lo escondido sigue contando en el gasto del mes", () =>
    assert.equal(summarize(state, KEY, "es").spend, 6500));
  it("L1-25 una transferencia no es gasto en ninguna de las dos cuentas", () => {
    const withX = floor({ xfer: true });
    assert.equal(budgetOf(withX, comidaCat, KEY)!.spentMinor, 6000);
    assert.equal(summarize(withX, KEY, "es").spend, 6500);
  });
  it("L1-26 el Retiro por los dos caminos", () => {
    assert.equal(stock.byClass.retiro, 50000);
    assert.equal(stock.retirement, 50000);
    assert.equal(stock.emergency, 9000);
  });
  it("L1-27 la vista en córdobas: el total y la partición exacta", () => {
    const nio: LedgerState = { ...state, settings: { ...state.settings, display: "NIO" } };
    const st = savingsStock(nio, KEY);
    assert.equal(st.total, 5643805);
    assert.equal(Object.values(st.byClass).reduce((a, b) => a + b, 0), st.total);
    assert.equal(keptTotal(st) + st.pledged, st.total);
  });
});
