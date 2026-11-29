// ESPACIO LÓGICO DE LOS 50 · T14 EL LIBRO SE LEE ENTERO — las
// sondas del banco-t14. La deuda total y la posición viven en
// debts.ts (totalDebt, netBalance, lineDebtTotal); la búsqueda en
// search.ts. «Hoy» fijo: 2026-11-29. Cifras fijadas a mano ANTES
// de correr (regla 1).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial, makeNamer } from "../src/lib/faro/defaults.ts";
import { lineDebtTotal, netBalance, totalDebt } from "../src/lib/faro/debts.ts";
import { compareSpans, summarize } from "../src/lib/faro/engine.ts";
import { searchLedger } from "../src/lib/faro/search.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

const TODAY = "2026-11-29";
function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const init = createInitial("es", "claro");
const loan = (extra: Record<string, unknown> = {}) => ({ id: "p1", lender: "Banco", kind: "plain", amountMinor: 90000, currency: "USD", aprBps: 0, takenOn: "2026-10-01", ...extra });
const card = { id: "k1", name: "K", currency: "USD", dueDay: 20, aprBps: 0, snaps: [{ on: "2026-11-25", balanceMinor: 40000, dueOn: "2026-12-20", seen: [] }] };
const lent = (extra: Record<string, unknown> = {}) => ({ id: "m1", person: "Ana", kind: "plain", amountMinor: 8000, currency: "USD", aprBps: 0, startedOn: "2026-11-01", dueOn: "2026-12-15", ...extra });
const floor = (extra: Partial<LedgerState> = {}): LedgerState => ({
  ...init,
  settings: { ...init.settings, display: "USD", rateE4: 366243 },
  months: {},
  loans: [loan()] as unknown as LedgerState["loans"],
  cards: [card] as unknown as LedgerState["cards"],
  lent: [lent()] as unknown as LedgerState["lent"],
  ...extra,
});

describe("T14 · La deuda y la posición, enteras", () => {
  it("L14-01 la deuda total es una, con sus tres partes", () =>
    assert.equal(totalDebt(floor(), TODAY), 130000));
  it("L14-02 la posición entera, con cada parte nombrada", () => {
    const nb = netBalance(floor(), TODAY);
    assert.equal(nb.owed, 8000);
    assert.equal(nb.owe, 130000);
    assert.equal(nb.net, -122000);
    assert.equal(nb.loans, 90000);
    assert.equal(nb.cards, 40000);
    assert.equal(nb.lent, 8000);
  });
  it("L14-03 la deuda total y el «debo» de la posición son el mismo número", () => {
    const s = floor();
    assert.equal(totalDebt(s, TODAY), netBalance(s, TODAY).owe);
  });
  it("L14-04 el préstamo archivado sale de la deuda total", () => {
    const s = floor({ loans: [loan({ archived: true, archivedOn: "2026-11-20" })] as unknown as LedgerState["loans"] });
    assert.equal(totalDebt(s, TODAY), 40000);
  });
  const debtFloor = (months: LedgerState["months"]): LedgerState => {
    const cat = init.structure.categories[0]!;
    const structure = { ...init.structure, categories: init.structure.categories.map((c) => (c.id === cat.id ? { ...c, role: "debt" } : c)) };
    const mk = (id: string, bookedOn: string, balanceMinor: number): Line =>
      line({ id, kind: "expense-fixed", concept: "Deuda escrita", amountMinor: 0, bookedOn, seriesId: "serie-deuda", categoryId: cat.id, balanceMinor });
    const built: LedgerState["months"] = {};
    for (const [k, ls] of Object.entries(months)) built[k] = { lines: ls as Line[] };
    void mk;
    return { ...init, settings: { ...init.settings, display: "USD", rateE4: 366243 }, structure, months: built };
  };
  const snapLine = (id: string, bookedOn: string, balanceMinor: number, catId: string): Line =>
    line({ id, kind: "expense-fixed", concept: "Deuda escrita", amountMinor: 0, bookedOn, seriesId: "serie-deuda", categoryId: catId, balanceMinor });
  it("L14-05 el saldo escrito cuenta por su foto más reciente", () => {
    const catId = init.structure.categories[0]!.id;
    const s = debtFloor({
      "2026-10": [snapLine("d1", "2026-10-05", 70000, catId)],
      "2026-11": [snapLine("d2", "2026-11-05", 65000, catId)],
    });
    assert.equal(lineDebtTotal(s, TODAY), 65000);
  });
  it("L14-06 la foto del mes que viene no cuenta todavía", () => {
    const catId = init.structure.categories[0]!.id;
    const s = debtFloor({ "2026-12": [snapLine("d3", "2026-12-05", 50000, catId)] });
    assert.equal(lineDebtTotal(s, TODAY), 0);
  });
  it("L14-07 lo prestado y archivado sale de lo que te deben", () => {
    const s = floor({ lent: [lent({ archived: true, archivedOn: "2026-11-20" })] as unknown as LedgerState["lent"] });
    assert.equal(netBalance(s, TODAY).owed, 0);
  });
});

describe("T14 · La búsqueda lee el libro entero", () => {
  const book = (): LedgerState => ({
    ...init, settings: { ...init.settings, display: "USD", rateE4: 366243 },
    months: {
      "2026-10": { lines: [line({ id: "o1", kind: "expense-variable", concept: "Mercado", amountMinor: 30000, bookedOn: "2026-10-10" })] },
      "2026-11": { lines: [
        line({ id: "n1", kind: "expense-variable", concept: "Mercado", amountMinor: 45000, bookedOn: "2026-11-10" }),
        line({ id: "n2", kind: "expense-variable", concept: "Mercado apartado", amountMinor: 99000, bookedOn: "2026-11-11", rest: true, restFrom: "2026-11-01", restTo: "2026-11-30" }),
      ] },
    },
    loans: [loan()] as unknown as LedgerState["loans"],
  });
  const names = () => makeNamer(book().structure, "es");
  it("L14-08 «mercado» encuentra los dos meses, cada uno con su mes", () => {
    const hits = searchLedger(book(), "mercado", "es", names());
    assert.deepEqual(hits.filter((h) => h.lineId).map((h) => h.monthKey).sort(), ["2026-10", "2026-11"]);
  });
  it("L14-09 una sola letra no busca", () =>
    assert.equal(searchLedger(book(), "m", "es", names()).length, 0));
  it("L14-10 la búsqueda jamás presenta una línea apartada", () => {
    const hits = searchLedger(book(), "mercado", "es", names());
    assert.equal(hits.some((h) => h.lineId === "n2"), false);
  });
  it("L14-11 el monto también se busca, por sus dígitos", () => {
    const hits = searchLedger(book(), "450", "es", names());
    assert.equal(hits.filter((h) => h.lineId === "n1").length, 1);
  });
  it("L14-12 las personas de Deudas también se encuentran", () => {
    const hits = searchLedger(book(), "Banco", "es", names());
    assert.equal(hits.length >= 1, true);
  });
  it("L14-13 el año sumado mes a mes es el punto del año", () => {
    const s = book();
    const byMonths = ["2026-10", "2026-11"].reduce((a, k) => a + summarize(s, k, "es").spend, 0);
    const point = compareSpans(s, 2026, 11, "year", 1, "es")[0]!;
    assert.equal(byMonths, Math.round(point.expense * 100));
  });
});
