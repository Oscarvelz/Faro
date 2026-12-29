// ESPACIO LÓGICO DE LOS 50 · T12 AVISOS — las sondas del banco-t12.
// La ventana única vive en dues.ts y la tarjeta en autopay.ts
// (dueAlerts, dueAlertsHidden). «Hoy» fijo: 2026-11-29. Cifras
// fijadas a mano ANTES de correr (regla 1).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dueAlerts, dueAlertsHidden, dueAlertsSig } from "../src/lib/faro/autopay.ts";
import { createInitial } from "../src/lib/faro/defaults.ts";
import { duesWindow, nextDueDayOn } from "../src/lib/faro/dues.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

const TODAY = "2026-11-29";
function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const base = (lines: Line[], extra: Partial<LedgerState> = {}): LedgerState => ({
  ...createInitial("es", "claro"),
  settings: { ...createInitial("es", "claro").settings, display: "USD", rateE4: 366243 },
  months: { "2026-11": { lines } }, ...extra,
});
const cuota = (id: string, nextDue: string, minor = 2500, extra: Partial<Line> = {}): Line =>
  line({ id, kind: "expense-fixed", concept: id, amountMinor: minor, bookedOn: "2026-11-01", seriesId: id, nextDue, recurring: true, cadence: "monthly", ...extra });

describe("T12 · La ventana única de vencimientos", () => {
  // ENMIENDA DE CANON (1.3.1124, cierre del paquete del panel
  // 1.3.1123 de la línea Windows): la tarjeta de pagos reunió la
  // semana entera (horizonte 7 en autopay.ts) y vive en el panel;
  // la cuota a cinco días vive ahora también en la tarjeta, no
  // solo en la ventana. El pin se re-fija a la verdad nueva.
  it("L12-01 la cuota a cinco días vive en la ventana y en la tarjeta de la semana", () => {
    const s = base([cuota("c1", "2026-12-04")]);
    assert.equal(duesWindow(s, 7, TODAY).filter((e) => e.id === "c1").length, 1);
    assert.equal(dueAlerts(s, TODAY).length, 1);
  });
  it("L12-02 la cuota a dos días entra en la tarjeta con su cifra", () => {
    const alerts = dueAlerts(base([cuota("c1", "2026-12-01")]), TODAY);
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0]!.amt, 2500);
  });
  it("L12-03 lo vencido es debido: la ventana no tiene suelo", () => {
    const w = duesWindow(base([cuota("c1", "2026-11-19")]), 7, TODAY);
    assert.equal(w.length, 1);
    assert.equal(w[0]!.on, "2026-11-19");
  });
  it("L12-04 la ventana tiene el techo del horizonte pedido", () =>
    assert.equal(duesWindow(base([cuota("c1", "2026-12-19")]), 7, TODAY).length, 0));
  it("L12-05 el período anotado por la máquina no se anuncia", () => {
    const paid = line({ id: "auto-c1", kind: "expense-fixed", concept: "c1", amountMinor: 2500, bookedOn: "2026-12-01", seriesId: "c1" });
    const s = base([cuota("c1", "2026-12-01"), paid]);
    assert.equal(duesWindow(s, 7, TODAY).filter((e) => e.id === "c1").length, 0);
  });
  it("L12-06 tu propio papel revive el anuncio sobre la máquina", () => {
    const paid = line({ id: "auto-c1", kind: "expense-fixed", concept: "c1", amountMinor: 2500, bookedOn: "2026-12-01", seriesId: "c1" });
    const mine = line({ id: "mio-c1", kind: "expense-fixed", concept: "c1", amountMinor: 2500, bookedOn: "2026-12-01", seriesId: "c1" });
    const s = base([cuota("c1", "2026-12-01"), paid, mine]);
    assert.equal(duesWindow(s, 7, TODAY).filter((e) => e.kind === "cuota").length >= 1, true);
  });
  it("L12-07 apartar la instancia que pagó no descubre el anuncio", () => {
    const paid = line({ id: "auto-c1", kind: "expense-fixed", concept: "c1", amountMinor: 2500, bookedOn: "2026-12-01", seriesId: "c1", rest: true, restFrom: "2026-11-20", restTo: "2026-12-20" });
    const s = base([cuota("c1", "2026-12-01"), paid]);
    assert.equal(duesWindow(s, 7, TODAY).filter((e) => e.id === "c1").length, 0);
  });
  it("L12-08 la cuota en descanso no se anuncia como candidata", () => {
    const s = base([cuota("c1", "2026-12-01", 2500, { rest: true, restFrom: "2026-11-20", restTo: "2026-12-20" })]);
    assert.equal(duesWindow(s, 7, TODAY).length, 0);
  });
  it("L12-09 el recordatorio de cero vive en la ventana y no en la tarjeta", () => {
    const s = base([cuota("c1", "2026-12-01", 0)]);
    assert.equal(duesWindow(s, 7, TODAY).length, 1);
    assert.equal(dueAlerts(s, TODAY).length, 0);
  });
  it("L12-10 el préstamo anuncia su día vencido y ningún monto", () => {
    const loan = { id: "p1", lender: "Banco", kind: "plain", amountMinor: 100000, currency: "USD", takenOn: "2026-10-01", dueDay: 15, aprBps: 0 };
    const s = base([], { loans: [loan] as unknown as LedgerState["loans"] });
    const w = duesWindow(s, 7, TODAY).filter((e) => e.kind === "loan");
    assert.equal(w.length, 1);
    assert.equal(w[0]!.on, "2026-11-15");
    assert.equal(w[0]!.amt, null);
  });
  const cardState = (snapExtra: Record<string, unknown>): LedgerState => {
    const card = { id: "k1", name: "K", currency: "USD", dueDay: 20, aprBps: 0, snaps: [{ on: "2026-11-25", balanceMinor: 40000, dueOn: "2026-12-02", seen: [], ...snapExtra }] };
    return base([], { cards: [card] as unknown as LedgerState["cards"] });
  };
  it("L12-11 la tarjeta anuncia su mínimo cuando el banco lo mostró", () => {
    const w = duesWindow(cardState({ minMinor: 2500 }), 7, TODAY).filter((e) => e.kind === "card");
    assert.equal(w.length, 1);
    assert.equal(w[0]!.amt, 2500);
  });
  it("L12-12 sin mínimo conocido, la tarjeta anuncia el saldo entero", () => {
    const w = duesWindow(cardState({}), 7, TODAY).filter((e) => e.kind === "card");
    assert.equal(w.length, 1);
    assert.equal(w[0]!.amt, 40000);
  });
  it("L12-13 lo prestado vence hacia adentro y no entra en la tarjeta de pagos", () => {
    const lent = { id: "p1", person: "Ana", kind: "plain", amountMinor: 8000, currency: "USD", aprBps: 0, startedOn: "2026-11-01", dueOn: "2026-12-01" };
    const s = base([], { lent: [lent] as unknown as LedgerState["lent"] });
    const w = duesWindow(s, 7, TODAY).filter((e) => e.kind === "lent");
    assert.equal(w.length, 1);
    assert.equal(w[0]!.amt, 8000);
    assert.equal(dueAlerts(s, TODAY).length, 0);
  });
});

describe("T12 · El quitar de la tarjeta y el día de mes", () => {
  it("L12-14 quitada hoy con el mismo conjunto, la tarjeta se esconde", () => {
    const s0 = base([cuota("c1", "2026-12-01")]);
    const sig = dueAlertsSig(dueAlerts(s0, TODAY));
    const s = { ...s0, settings: { ...s0.settings, dueAlertsDismissed: { sig, day: TODAY } } };
    assert.equal(dueAlertsHidden(s, TODAY), true);
  });
  it("L12-15 ni el día siguiente ni el conjunto cambiado la esconden", () => {
    const s0 = base([cuota("c1", "2026-12-01")]);
    const sig = dueAlertsSig(dueAlerts(s0, TODAY));
    const yesterday = { ...s0, settings: { ...s0.settings, dueAlertsDismissed: { sig, day: "2026-11-28" } } };
    assert.equal(dueAlertsHidden(yesterday, TODAY), false);
    const grown = base([cuota("c1", "2026-12-01"), cuota("c2", "2026-12-02")]);
    const changed = { ...grown, settings: { ...grown.settings, dueAlertsDismissed: { sig, day: TODAY } } };
    assert.equal(dueAlertsHidden(changed, TODAY), false);
  });
  it("L12-16 el día 31 cae dentro de su mes: el 30 en noviembre, el 28 en febrero", () => {
    assert.equal(nextDueDayOn(31, "2026-11-29"), "2026-11-30");
    assert.equal(nextDueDayOn(31, "2026-02-10"), "2026-02-28");
  });
});
