// ESPACIO LÓGICO DE LOS 50 · T08 MONEDA — las sondas del banco-t08.
// La conversión es una sola función (money.ts) y la tasa un solo
// dato con su fecha; la invitada triangula sin guardar nada.
// Cifras fijadas a mano ANTES de correr (regla 1).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInitial } from "../src/lib/faro/defaults.ts";
import { normalizeLoan } from "../src/lib/faro/loans.ts";
import { convertMinor, formatRate, fromGuestMinor, fxRateBroken, normCurrency, parseRate, toGuestMinor } from "../src/lib/faro/money.ts";
import { shouldAutoRate } from "../src/lib/faro/sharelink.ts";
import type { LedgerState, Line } from "../src/lib/faro/types.ts";

const RATE = 366243; // 36.6243 C$ por dólar

function line(p: Partial<Line> & Pick<Line, "id" | "kind" | "concept" | "amountMinor" | "bookedOn">): Line {
  return {
    seriesId: p.id, monthKey: p.bookedOn.slice(0, 7), currency: "USD", active: true, note: "", categoryId: "", subId: "",
    recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...p,
  };
}
const bookWith = (lines: Line[], rateE4: number, display: "USD" | "NIO" = "USD"): LedgerState => {
  const s = createInitial("es", "claro");
  return { ...s, settings: { ...s.settings, display, rateE4 }, months: { "2026-11": { lines } } };
};

describe("T08 · Moneda — la conversión", () => {
  it("L8-01 la misma moneda no necesita tasa", () =>
    assert.equal(convertMinor(100.9, "USD", "USD", 0), 100));
  it("L8-02 dólar a córdoba multiplica por la tasa", () =>
    assert.equal(convertMinor(10000, "USD", "NIO", RATE), 366243));
  it("L8-03 córdoba a dólar divide por la misma tasa", () =>
    assert.equal(convertMinor(366243, "NIO", "USD", RATE), 10000));
  it("L8-04 el viaje redondo no pierde un centavo", () =>
    assert.equal(convertMinor(convertMinor(10000, "USD", "NIO", RATE), "NIO", "USD", RATE), 10000));
  it("L8-05 el redondeo es mitad hacia fuera, en los dos signos", () => {
    assert.equal(convertMinor(1, "USD", "NIO", 25000), 3);
    assert.equal(convertMinor(-1, "USD", "NIO", 25000), -3);
  });
  it("L8-06 sin tasa válida, la conversión entre monedas lee cero", () => {
    assert.equal(convertMinor(10000, "USD", "NIO", 0), 0);
    assert.equal(convertMinor(10000, "USD", "NIO", Number.NaN), 0);
  });
  it("L8-07 la tasa rota se nombra, no se calla", () => {
    const foreign = line({ id: "f1", kind: "expense-variable", concept: "x", amountMinor: 100, bookedOn: "2026-11-02", currency: "NIO" });
    const own = line({ id: "f2", kind: "expense-variable", concept: "x", amountMinor: 100, bookedOn: "2026-11-02", currency: "USD" });
    assert.equal(fxRateBroken(bookWith([foreign], 0)), true);
    assert.equal(fxRateBroken(bookWith([own], 0)), false);
    assert.equal(fxRateBroken(bookWith([foreign], RATE)), false);
  });
  it("L8-08 el monto que no es número se lee cero", () =>
    assert.equal(convertMinor(Number.NaN, "USD", "NIO", RATE), 0));
  it("L8-20 las cifras grandes convierten exactas", () =>
    assert.equal(convertMinor(10_000_000_000, "USD", "NIO", RATE), 366_243_000_000));
});

describe("T08 · Moneda — los nombres y la tasa escrita", () => {
  it("L8-09 solo dos monedas pasan; lo demás cae al respaldo declarado", () => {
    assert.equal(normCurrency("EUR", "USD"), "USD");
    assert.equal(normCurrency("usd", "USD"), "USD");
    assert.equal(normCurrency("USD", "NIO"), "USD");
    assert.equal(normCurrency("NIO", "USD"), "NIO");
  });
  it("L8-10 la moneda desconocida de un préstamo cae al respaldo, no a córdobas", () =>
    assert.equal(normalizeLoan({ id: "x", currency: "EUR" } as never, "USD").currency, "USD"));
  it("L8-11 la tasa se escribe con punto o coma, y su fracción se trunca", () => {
    assert.equal(parseRate("36,6243"), 366243);
    assert.equal(parseRate("36.62437"), 366243);
    assert.equal(parseRate("abc"), null);
  });
  it("L8-12 la tasa bajo 1 no agarra", () =>
    assert.equal(parseRate("0.95"), null));
  it("L8-13 la tasa guardada se pinta con cuatro decimales", () => {
    assert.equal(formatRate(366243), "36.6243");
    assert.equal(formatRate(25000), "2.5000");
  });
  it("L8-19 la tasa se trae sola solo sin mano y sin ser de hoy", () => {
    assert.equal(shouldAutoRate({ rateSource: "manual", rateAsOf: "2026-11-01" }, "2026-11-29"), false);
    assert.equal(shouldAutoRate({ rateSource: "auto", rateAsOf: "2026-11-28" }, "2026-11-29"), true);
    assert.equal(shouldAutoRate({ rateSource: "auto", rateAsOf: "2026-11-29" }, "2026-11-29"), false);
  });
});

describe("T08 · Moneda — la invitada", () => {
  it("L8-14 la invitada triangula por el dólar y redondea una vez", () =>
    assert.equal(toGuestMinor(10000, "USD", RATE, 0.92, "EUR"), 9200));
  it("L8-15 desde córdobas llega a los mismos euros", () =>
    assert.equal(toGuestMinor(366243, "NIO", RATE, 0.92, "EUR"), 9200));
  it("L8-16 cada invitada trae sus decimales: el yen vive sin centavos", () =>
    assert.equal(toGuestMinor(10000, "USD", RATE, 150, "JPY"), 15000));
  it("L8-17 sin su tasa, la invitada no inventa", () => {
    assert.equal(toGuestMinor(10000, "USD", RATE, 0, "EUR"), 0);
    assert.equal(toGuestMinor(366243, "NIO", 0, 0.92, "EUR"), 0);
  });
  it("L8-18 el camino de vuelta cierra", () =>
    assert.equal(fromGuestMinor(9200, 0.92, "EUR"), 10000));
});
