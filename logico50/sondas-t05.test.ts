// ESPACIO LÓGICO DE LOS 50 · T05 DEUDA EN EL TIEMPO — las sondas del
// banco-t05. Hoy fijo del piso: 2026-11-29. La aritmética de la deuda:
// interés simple sobre el monto original, días reales sobre 365, y las
// lecturas del banco para las tarjetas. Cifras fijadas a mano ANTES.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CARD_PRESETS, cardBalanceAt, cardFigures, cardMonthlyInterest, cardPlanDebts, storedCards } from "../src/lib/faro/cards.ts";
import { createInitial } from "../src/lib/faro/defaults.ts";
import { lentState, planOrder, simulatePlan, type PlanDebt } from "../src/lib/faro/debts.ts";
import { duesWindow } from "../src/lib/faro/dues.ts";
import { loanFigures, loanState, loanTotals } from "../src/lib/faro/loans.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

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
  return { ...s, settings: { ...s.settings, display: "USD", rateE4: 366243 }, months, cards: [], cardsOff: CARD_PRESETS.map((p) => p.id), ...extra };
}
const pay = (id: string, loanId: string, amountMinor: number, bookedOn: string, extra: Partial<Line> = {}): Line =>
  line({ id, kind: "expense-variable", concept: "pago", amountMinor, loanId, bookedOn, monthKey: bookedOn ? bookedOn.slice(0, 7) : "2026-11", ...extra });

const LI = { id: "li", lender: "Banco", kind: "interest", amountMinor: 100000, currency: "USD", aprBps: 1000, takenOn: "2026-01-01" } as LedgerState["loans"][number];
const liState = (pays: Line[]): LedgerState => {
  // Cada pago vive en UNA sola cubeta, la de su mes: mi primera versión lo
  // ponía además en la de noviembre y loanPays lo contaba dos veces.
  const months: LedgerState["months"] = {};
  for (const p of pays) (months[p.monthKey] ??= { lines: [] }).lines.push(p);
  return base(months, { loans: [LI] });
};

describe("T05 · Deuda en el tiempo — préstamos recibidos", () => {
  it("L5-01 el préstamo sin interés no crece aunque traiga tasa", () => {
    const f = loanFigures(100000, "plain", 1200, "2026-01-01", 0, TODAY);
    assert.equal(f.interest, 0);
    assert.equal(f.left, 100000);
  });
  it("L5-02 el interés es simple, sobre el monto, días reales sobre 365", () => {
    const f = loanState(liState([]), LI, TODAY);
    assert.equal(f.interest, 9096);
    assert.equal(f.left, 109096);
  });
  it("L5-03 pagar no frena el interés: la base es el monto original", () => {
    const f = loanState(liState([pay("p1", "li", 50000, "2026-06-15")]), LI, TODAY);
    assert.equal(f.paid, 50000);
    assert.equal(f.interest, 9096);
    assert.equal(f.left, 59096);
  });
  it("L5-04 el pago del mes que viene no baja la deuda de hoy", () =>
    assert.equal(loanState(liState([pay("p1", "li", 50000, "2026-12-10")]), LI, TODAY).left, 109096));
  it("L5-05 el pago en descanso no cuenta", () =>
    assert.equal(loanState(liState([pay("p1", "li", 50000, "2026-06-15", { rest: true })]), LI, TODAY).left, 109096));
  it("L5-06 pagar de más deja lo que falta en cero, nunca negativo", () => {
    const f = loanState(liState([pay("p1", "li", 70000, "2026-06-15"), pay("p2", "li", 50000, "2026-07-15")]), LI, TODAY);
    assert.equal(f.paid, 120000);
    assert.equal(f.left, 0);
  });
  it("L5-07 el pago sin día cae al primero de su mes y aún no cuenta", () => {
    const p = line({ id: "p1", kind: "expense-variable", concept: "pago", amountMinor: 50000, loanId: "li", bookedOn: "", monthKey: "2026-12" });
    assert.equal(loanState(liState([p]), LI, TODAY).left, 109096);
  });
  it("L5-08 el pago en otra moneda se convierte con la tasa del libro", () => {
    const nio = { id: "ln", lender: "Banco", kind: "plain", amountMinor: 366243, currency: "NIO", aprBps: 0, takenOn: "2026-10-01" } as LedgerState["loans"][number];
    const st = base({ "2026-11": { lines: [pay("p1", "ln", 10000, "2026-11-10")] } }, { loans: [nio] });
    assert.equal(loanState(st, nio, TODAY).left, 0);
  });
  it("L5-16 los totales cierran por partes y el archivado va aparte", () => {
    const plain = { id: "lp", lender: "Otro", kind: "plain", amountMinor: 100000, currency: "USD", aprBps: 0, takenOn: "2026-03-01" } as LedgerState["loans"][number];
    const arch = { id: "la", lender: "Viejo", kind: "plain", amountMinor: 9999, currency: "USD", aprBps: 0, takenOn: "2025-01-01", archived: true } as LedgerState["loans"][number];
    const st = base({ "2026-06": { lines: [pay("p1", "li", 50000, "2026-06-15")] } }, { loans: [LI, plain, arch] });
    const t = loanTotals(st, TODAY);
    assert.deepEqual(
      { count: t.count, borrowed: t.borrowed, interest: t.interest, paid: t.paid, left: t.left, archived: t.archived },
      { count: 2, borrowed: 200000, interest: 9096, paid: 50000, left: 159096, archived: 1 },
    );
  });
  it("L5-17 el préstamo saldado sale de la ventana", () => {
    const off = { id: "loff", lender: "Banco", kind: "plain", amountMinor: 5000, currency: "USD", aprBps: 0, takenOn: "2026-10-01", dueDay: 15 } as LedgerState["loans"][number];
    const st = base({ "2026-11": { lines: [pay("p1", "loff", 5000, "2026-11-05")] } }, { loans: [off] });
    assert.equal(duesWindow(st, 30, TODAY).filter((e) => e.id === "loff").length, 0);
  });
  it("L5-18 la deuda se lee también a una fecha pasada", () => {
    const f = loanState(liState([pay("p1", "li", 50000, "2026-06-15")]), LI, "2026-06-01");
    assert.equal(f.paid, 0);
    assert.equal(f.interest, 4137);
    assert.equal(f.left, 104137);
  });
});

describe("T05 · Deuda en el tiempo — lo que te deben", () => {
  const abono = (id: string, lentId: string, amountMinor: number, bookedOn: string): Line =>
    line({ id, kind: "income-variable", concept: "abono", amountMinor, lentId, bookedOn, monthKey: bookedOn.slice(0, 7) });
  const M1 = { id: "m1", person: "Ana", amountMinor: 20000, currency: "USD", kind: "plain", aprBps: 0, startedOn: "2026-09-15", dueOn: "2026-10-15" } as LedgerState["lent"][number];
  it("L5-09 lo que falta baja con los abonos hasta hoy", () => {
    const st = base({ "2026-10": { lines: [abono("a1", "m1", 5000, "2026-10-01")] } }, { lent: [M1] });
    assert.equal(lentState(st, M1, TODAY).left, 15000);
  });
  it("L5-10 el interés de lo prestado usa la misma aritmética", () => {
    const m2 = { id: "m2", person: "Luis", amountMinor: 36500, currency: "USD", kind: "interest", aprBps: 1000, startedOn: "2026-10-30", dueOn: "" } as LedgerState["lent"][number];
    const f = lentState(base({}), m2, TODAY);
    assert.equal(f.interest, 300);
    assert.equal(f.left, 36800);
  });
  it("L5-11 sin fecha de inicio no se inventa interés", () => {
    const m3 = { id: "m3", person: "Eva", amountMinor: 10000, currency: "USD", kind: "interest", aprBps: 1000, startedOn: "", dueOn: "" } as LedgerState["lent"][number];
    assert.equal(lentState(base({}), m3, TODAY).interest, 0);
  });
  it("L5-12 lo vencido de Me deben entra en la ventana con lo que falta", () => {
    const st = base({ "2026-10": { lines: [abono("a1", "m1", 5000, "2026-10-01")] } }, { lent: [M1] });
    const e = duesWindow(st, 30, TODAY).find((x) => x.kind === "lent" && x.id === "m1");
    assert.equal(e?.on, "2026-10-15");
    assert.equal(e?.amt, 15000);
  });
});

describe("T05 · Deuda en el tiempo — tarjetas y el plan", () => {
  const cardState = (pays: Line[], snapExtra: Partial<Record<string, unknown>> = {}): LedgerState => {
    const card = { id: "k1", name: "K", currency: "USD", snaps: [{ on: "2026-11-01", balanceMinor: 40000, dueOn: "2026-11-20", seen: [], ...snapExtra }] };
    return base({ "2026-11": { lines: pays }, "2026-10": { lines: pays.filter((l) => (l.bookedOn ?? "").startsWith("2026-10")) } }, { cards: [card] as LedgerState["cards"] });
  };
  const cardPay = (id: string, amountMinor: number, bookedOn: string): Line =>
    line({ id, kind: "expense-variable", concept: "pago tarjeta", amountMinor, cardId: "k1", bookedOn, monthKey: bookedOn.slice(0, 7), xfer: true, active: false });
  it("L5-13 entre lecturas, el saldo es la lectura menos los pagos desde ella", () => {
    const st = cardState([cardPay("cp1", 10000, "2026-11-10")]);
    const card = storedCards(st)[0]!;
    assert.equal(cardBalanceAt(st, card, "2026-11-05"), 40000);
    assert.equal(cardBalanceAt(st, card, TODAY), 30000);
  });
  it("L5-14 antes de la primera lectura no hay saldo y se dice", () => {
    // Las dos mitades viven en dos funciones distintas, y la sonda las lee
    // en la suya: el saldo A UNA FECHA lo lee cardBalanceAt (cero antes de
    // la primera lectura), y el «conocido» de cardFigures responde si la
    // tarjeta tiene lecturas en absoluto — su contrato es el ahora, no una
    // fecha. Mi primera versión le pidió la fecha a la función equivocada.
    const st = cardState([]);
    const card = storedCards(st)[0]!;
    assert.equal(cardBalanceAt(st, card, "2026-10-15"), 0);
    const bare = base({}, { cards: [{ id: "k0", name: "K0", currency: "USD", snaps: [] }] as LedgerState["cards"] });
    const bareCard = storedCards(bare)[0]!;
    assert.equal(cardFigures(bare, bareCard, TODAY).known, false);
    assert.equal(cardFigures(bare, bareCard, TODAY).balance, 0);
  });
  it("L5-15 entre lecturas el saldo no crece solo", () => {
    const st = cardState([cardPay("cp1", 10000, "2026-11-10")]);
    const card = storedCards(st)[0]!;
    assert.equal(cardBalanceAt(st, card, "2026-11-28"), 30000);
  });
  it("L5-19 el pago anterior a la lectura ya vive dentro de ella", () => {
    const st = cardState([cardPay("cp0", 9999, "2026-10-20")]);
    const card = storedCards(st)[0]!;
    assert.equal(cardBalanceAt(st, card, TODAY), 40000);
  });
  it("L5-20 el plan corre mes a mes y dice cuándo sales y cuánto cuesta", () => {
    const debts: PlanDebt[] = [{ id: "k", name: "K", left: 12000, monthlyInterest: 240, aprBps: 2400, revolving: true, min: 2500 }];
    const run = simulatePlan(debts, 12000, "avalanche");
    assert.equal(run?.months, 2);
    assert.equal(run?.interest, 245);
    assert.equal(run?.finish["k"], 2);
  });
  it("L5-21 si el presupuesto no le gana al interés, el plan dice que no se sale", () => {
    const debts: PlanDebt[] = [{ id: "k", name: "K", left: 120000, monthlyInterest: 2400, aprBps: 2400, revolving: true, min: 2500 }];
    assert.equal(simulatePlan(debts, 2000, "avalanche"), null);
  });
  it("L5-22 el orden de ataque cambia con la estrategia", () => {
    const debts: PlanDebt[] = [
      { id: "cara", name: "Cara", left: 100000, monthlyInterest: 2500, aprBps: 3000 },
      { id: "chica", name: "Chica", left: 10000, monthlyInterest: 50, aprBps: 600 },
    ];
    assert.equal(planOrder(debts, "avalanche")[0]!.id, "cara");
    assert.equal(planOrder(debts, "snowball")[0]!.id, "chica");
  });
  it("L5-23 sin mínimo del banco, el plan estima el suyo y lo declara estimado", () => {
    const card = { id: "k2", name: "K2", currency: "USD", aprBps: 2400, snaps: [{ on: "2026-11-01", balanceMinor: 100000, dueOn: "2026-11-20", seen: [] }] };
    const st = base({}, { cards: [card] as LedgerState["cards"] });
    const row = cardPlanDebts(st, TODAY).find((d) => d.id === "k2");
    assert.equal(row?.monthlyInterest, 2000);
    assert.equal(row?.min, 3000);
    assert.equal(row?.minGuess, true);
    assert.equal(row?.aprGuess, false);
  });
  it("L5-24 dentro de la promoción, la tarjeta cuesta cero al mes", () =>
    assert.equal(cardMonthlyInterest({ promoUntil: "2027-03-01", aprBps: 2400 } as never, 100000, TODAY), 0));
});
