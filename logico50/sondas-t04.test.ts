// ESPACIO LÓGICO DE LOS 50 · T04 NATURALEZAS DEL AHORRO — las sondas
// del banco-t04. El modelo: una pila de dinero, cinco clases, y la clase
// la manda la línea que determina. Las cifras se fijaron a mano en el
// banco ANTES de correr (regla 1).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CARD_PRESETS } from "../src/lib/faro/cards.ts";
import { createInitial } from "../src/lib/faro/defaults.ts";
import { asideSplit, cushionOf, declareSeries, freeShown, guardFor, keptTotal, libreOf, stampFor } from "../src/lib/faro/funds.ts";
import { savingsStock } from "../src/lib/faro/savings.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

const SAV = "f-ahorro";
const BANCO = "f.ahorro.banco";
const BANCO2 = "f.ahorro.banco2";
const VIAJE = "f.ahorro.viaje";
const EXTRA = "f.ahorro.extra";
const LIBRE = "f.ahorro.libre";
const EMG = "f.ahorro.emergencia";
const RET = "f.ahorro.retiro";

function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const dep = (id: string, seriesId: string, subId: string, amountMinor: number, bookedOn: string, extra: Partial<Line> = {}): Line =>
  line({ id, seriesId, kind: "expense-variable", concept: id, amountMinor, bookedOn, categoryId: SAV, subId, ...extra });
const snap = (id: string, seriesId: string, subId: string, balanceMinor: number, bookedOn: string, extra: Partial<Line> = {}): Line =>
  line({ id, seriesId, kind: "expense-variable", concept: id, amountMinor: 0, bookedOn, categoryId: SAV, subId, balanceMinor, ...extra });

function base(months: LedgerState["months"]): LedgerState {
  const s = createInitial("es", "claro");
  const extraSubs = [
    { id: VIAJE, nameKey: "f.ahorro.viaje", customName: "Viaje", icon: "Circle", hidden: false, order: 3 },
    { id: EXTRA, nameKey: "f.ahorro.extra", customName: "Extra", icon: "Circle", hidden: false, order: 4 },
    { id: BANCO, nameKey: "f.ahorro.banco", customName: "Banco", icon: "vault:chase", hidden: false, order: 5 },
    { id: BANCO2, nameKey: "f.ahorro.banco2", customName: "BancoDos", icon: "vault:boa", hidden: false, order: 6 },
    { id: LIBRE, nameKey: "f.ahorro.libre", customName: "Libre", icon: "Circle", hidden: false, order: 7 },
    { id: RET, nameKey: "f.ahorro.retiro", customName: "Retiro", icon: "Circle", hidden: false, order: 8 },
    { id: EMG, nameKey: "f.ahorro.emergencia", customName: "Emergencia", icon: "Circle", hidden: false, order: 9 },
  ];
  const ahorro = s.structure.categories.find((c) => c.id === SAV)!;
  return {
    ...s,
    settings: { ...s.settings, display: "USD", rateE4: 366243 },
    structure: { ...s.structure, categories: s.structure.categories.map((c) => (c.id === SAV ? { ...ahorro, subs: [...ahorro.subs, ...extraSubs] } : c)) },
    months, cards: [], cardsOff: CARD_PRESETS.map((p) => p.id),
  };
}

describe("T04 · Naturalezas — la clase la manda la línea que determina", () => {
  const stA = base({
    "2026-10": { lines: [
      dep("x1", "sx", VIAJE, 8000, "2026-10-05", { fund: "aparte" }),
      dep("y1", "sy", VIAJE, 7000, "2026-10-06", { fund: "aparte" }),
      dep("g1", "g1", VIAJE, 1000, "2026-10-07"),
    ] },
    "2026-11": { lines: [
      snap("x2", "sx", VIAJE, 9000, "2026-11-05", { fund: "saldo", fundHost: BANCO }),
      snap("y2", "sy", VIAJE, 7500, "2026-11-03"),
      dep("c1", "cta", BANCO, 5000, "2026-11-03", { fund: "aparte" }),
      dep("r1", "ret", RET, 50000, "2026-11-09", { fund: "saldo", fundHost: BANCO }),
      dep("g2", "g1", EXTRA, 2000, "2026-11-07"),
    ] },
  });
  it("L4-01 la foto manda la clase, y la historia se lee con la suya", () => {
    const nov = savingsStock(stA, "2026-11");
    assert.equal(nov.series.get("sx")?.cls, "saldo");
    assert.equal(nov.series.get("sx")?.minor, 9000);
    assert.equal(nov.pledgedByHost.get(BANCO), 9000);
    assert.equal(savingsStock(stA, "2026-10").series.get("sx")?.cls, "aparte");
  });
  it("L4-02 la foto sin estampa deja la serie sin declarar", () => {
    const row = savingsStock(stA, "2026-11").series.get("sy");
    assert.equal(row?.cls, "sin-declarar");
    assert.equal(row?.minor, 7500);
  });
  it("L4-03 la estampa extraviada nunca reclasifica cuenta ni Retiro", () => {
    const nov = savingsStock(stA, "2026-11");
    assert.equal(nov.series.get("cta")?.cls, "cuenta");
    assert.equal(nov.series.get("ret")?.cls, "retiro");
  });
  it("L4-04 la identidad de la serie es global", () => {
    const row = savingsStock(stA, "2026-11").series.get("g1");
    assert.equal(row?.subId, EXTRA);
    assert.equal(row?.minor, 3000);
  });
  it("L4-24 Retiro cuenta en lo guardado por su clase", () => {
    const nov = savingsStock(stA, "2026-11");
    assert.equal(nov.byClass.retiro, 50000);
    assert.ok(nov.kept >= 50000);
  });
});

describe("T04 · Naturalezas — el amarre por cuenta", () => {
  const stB = base({
    "2026-11": { lines: [
      dep("b1", "ctaB", BANCO, 20000, "2026-11-02"),
      dep("b2", "ctaB2", BANCO2, 5000, "2026-11-02"),
      dep("p1", "p1", EXTRA, 12000, "2026-11-04", { fund: "saldo", fundHost: BANCO }),
      dep("p2", "p2", EXTRA, 8000, "2026-11-04", { fund: "saldo", fundHost: BANCO2 }),
    ] },
  });
  const stockB = savingsStock(stB, "2026-11");
  it("L4-05 lo libre es el saldo menos lo que ya monta, y el guardia deja pasar el igual", () => {
    assert.equal(libreOf(stockB, BANCO), 8000);
    assert.deepEqual(guardFor(stockB, BANCO, 8000), { libre: 8000, fits: true });
    assert.equal(guardFor(stockB, BANCO, 8001).fits, false);
  });
  it("L4-06 el sobre-compromiso sale negativo y se nombra", () => {
    assert.equal(libreOf(stockB, BANCO2), -3000);
    assert.deepEqual(cushionOf(stockB).overCommitted.map((o) => o.host), [BANCO2]);
  });
  it("L4-07 un fondo del saldo nunca suma a Lo guardado", () => {
    assert.equal(stockB.total, 45000);
    assert.equal(keptTotal(stockB), 25000);
  });
  it("L4-08 lo libre mostrado es saldos menos todo lo comprometido", () =>
    assert.equal(freeShown(stockB, 25000), 5000));
  it("L4-09 el colchón aporta el cuarto libre y nunca resta", () =>
    assert.equal(cushionOf(stockB).cushion, 8000));
  it("L4-21 la partición suma exacta", () => {
    const sum = Object.values(stockB.byClass).reduce((a, b) => a + b, 0);
    assert.equal(sum, stockB.total);
  });
  it("L4-22 lo comprometido cierra por bolsa y por cuenta", () => {
    assert.equal(stockB.pledgedByHost.get(BANCO), 12000);
    assert.equal(stockB.pledgedByHost.get(BANCO2), 8000);
    assert.equal(stockB.pledged, 20000);
  });
});

describe("T04 · Naturalezas — el colchón", () => {
  const stC = base({
    "2026-11": { lines: [
      dep("u1", "u1", LIBRE, 4000, "2026-11-02"),
      dep("e1", "e1", EMG, 6000, "2026-11-03", { fund: "aparte" }),
      dep("c1", "ctaC", BANCO, 20000, "2026-11-02"),
      dep("p9", "p9", EXTRA, 5000, "2026-11-04", { fund: "saldo", fundHost: BANCO }),
      dep("e2", "e2", EMG, 3000, "2026-11-05", { fund: "saldo", fundHost: BANCO }),
    ] },
  });
  it("L4-10 el colchón se compone como la casa lo define", () => {
    const c = cushionOf(savingsStock(stC, "2026-11"));
    assert.equal(c.cushion, 25000);
    assert.equal(c.emergencyFloor, 3000);
    assert.equal(c.floorShortfall, 0);
  });
  it("L4-23 el subtotal de emergencia lee la bolsa, no la clase", () =>
    assert.equal(savingsStock(stC, "2026-11").emergency, 9000));
  it("L4-11 el piso queda corto por lo que el cuarto no alcanza", () => {
    const st = base({ "2026-11": { lines: [
      dep("c1", "ctaD", BANCO, 2000, "2026-11-02"),
      dep("e9", "e9", EMG, 3000, "2026-11-05", { fund: "saldo", fundHost: BANCO }),
    ] } });
    const stock = savingsStock(st, "2026-11");
    assert.equal(cushionOf(stock).floorShortfall, 1000);
    assert.equal(libreOf(stock, BANCO), -1000);
  });
  it("L4-12 el límite sin anfitriona no se inventa respaldo", () => {
    const st = base({ "2026-11": { lines: [
      dep("e3", "e3", EMG, 3000, "2026-11-05", { fund: "saldo" }),
      dep("u3", "u3", LIBRE, 1000, "2026-11-02"),
    ] } });
    const c = cushionOf(savingsStock(st, "2026-11"));
    assert.equal(c.cushion, 1000);
    assert.equal(c.emergencyFloor, 3000);
    assert.equal(c.floorShortfall, 3000);
  });
});

describe("T04 · Naturalezas — declarar y nacer", () => {
  const stD = base({
    "2026-10": { lines: [dep("d1", "dz", VIAJE, 1000, "2026-10-05")] },
    "2026-11": { lines: [
      dep("d2", "dz", VIAJE, 2000, "2026-11-05"),
      dep("d3", "ctaD", BANCO, 7000, "2026-11-02"),
    ] },
  });
  it("L4-13 declarar estampa la serie entera y la historia se relee", () => {
    const after = declareSeries(stD, "dz", "aparte");
    assert.equal(savingsStock(after, "2026-10").byClass.aparte, 1000);
    assert.equal(savingsStock(after, "2026-11").byClass.aparte, 3000);
  });
  it("L4-14 una serie de cuenta no se estampa jamás", () => {
    const after = declareSeries(stD, "ctaD", "aparte");
    const lines = Object.values(after.months).flatMap((b) => b.lines).filter((l) => (l.seriesId || l.id) === "ctaD");
    assert.ok(lines.every((l) => l.fund === undefined));
    assert.equal(savingsStock(after, "2026-11").series.get("ctaD")?.cls, "cuenta");
  });
  it("L4-15 declarar saldo sin anfitriona cuelga de la clave vacía", () => {
    const after = declareSeries(stD, "dz", "saldo");
    const stock = savingsStock(after, "2026-11");
    assert.equal(stock.series.get("dz")?.cls, "saldo");
    assert.equal(stock.pledgedByHost.get(""), 3000);
    assert.equal(stock.pledgedByHost.get(BANCO), undefined);
  });
  it("L4-16 declarar lo que no existe no toca nada", () =>
    assert.deepEqual(declareSeries(stD, "no-existe", "aparte"), stD));
  it("L4-17 preguntar sin elegir no está listo; aparte sí", () => {
    assert.equal(stampFor("ask", null, "", []).ready, false);
    const ap = stampFor("ask", "aparte", "", []);
    assert.equal(ap.ready, true);
    assert.equal(ap.fund, "aparte");
  });
  it("L4-18 el fondo del saldo sin cuentas nace sin declarar", () => {
    const r = stampFor("balance", null, "", []);
    assert.equal(r.ready, true);
    assert.equal(r.fund, undefined);
  });
  it("L4-19 con una cuenta se amarra solo; con varias, la anfitriona es obligada", () => {
    const one = stampFor("balance", null, "", [{ id: BANCO } as never]);
    assert.equal(one.fund, "saldo");
    assert.equal(one.fundHost, BANCO);
    assert.equal(stampFor("balance", null, "", [{ id: BANCO } as never, { id: BANCO2 } as never]).ready, false);
    const picked = stampFor("balance", null, BANCO2, [{ id: BANCO } as never, { id: BANCO2 } as never]);
    assert.equal(picked.ready, true);
    assert.equal(picked.fundHost, BANCO2);
  });
  it("L4-20 el apartado del mes se parte por la clase de hoy", () => {
    const st = base({ "2026-11": { lines: [
      dep("b1", "ctaE", BANCO, 20000, "2026-11-02"),
      dep("s1", "sp", EXTRA, 12000, "2026-11-04", { fund: "saldo", fundHost: BANCO }),
      dep("a1", "ap", VIAJE, 5000, "2026-11-04", { fund: "aparte" }),
      dep("n1", "un", LIBRE, 2000, "2026-11-04"),
    ] } });
    const stock = savingsStock(st, "2026-11");
    const split = asideSplit([
      { seriesKey: "sp", minor: 5000 },
      { seriesKey: "ap", minor: 3000 },
      { seriesKey: "un", minor: 2000 },
    ], stock);
    assert.deepEqual(split, { saldo: 5000, moved: 5000 });
  });
});
