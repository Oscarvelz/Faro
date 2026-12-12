import { createInitial } from "../src/lib/faro/defaults.ts";
import { putCard } from "../src/lib/faro/cards.ts";
import { addLoan } from "../src/lib/faro/loans.ts";

/* EL LIBRO DEL CANON A/C/D — recomendación, flujo y conteo.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · tasa 36.6243 ·
 * meses de colchón: 3.
 *
 * INGRESO: Salario $1,500.00 el día 5 de septiembre y de
 * octubre → ingreso habitual (mediana) $1,500.00. La meta de
 * la regla 50/30/20: el 20% = $300.00.
 *
 * EL MES (octubre): Renta $450.00 · Súper $300.00 · Gasolina
 * $100.00 · Internet $49.99 → lo esencial suma $899.99 y los
 * gastos del mes son 4.
 *
 * EL FLUJO DE AHORROS (sub de emergencia): septiembre metió
 * $150.00; octubre metió $200.00 y sacó $50.00 (línea de
 * −$50.00) → neto de octubre $150.00, neto de septiembre
 * $150.00. El stock de ahorros: $300.00. Lo que falta para la
 * meta del mes: $300.00 − $150.00 = $150.00.
 *
 * EL COLCHÓN: el stock ($300.00) contra la meta de colchón
 * (lo esencial × 3 ≈ $2,700.00) → descubierto: sacar hoy
 * deja el colchón sin cubrir.
 *
 * LAS DEUDAS: el préstamo del Banco, $500.00, y la Visa con
 * saldo $200.00 (límite $1,000.00) → 2 deudas, $700.00. */
export const KEY = "2026-10";
export const TODAY = "2026-10-22";

/** @param {any} partial */
function line(partial) {
  return {
    seriesId: partial.id, monthKey: KEY, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}

export function fixture() {
  let l = createInitial("es", "oscuro");
  for (const mk of ["2026-09", "2026-10"]) {
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `ren-${mk}`, kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: `${mk}-01`, monthKey: mk, recurring: true }),
    ] };
  }
  l.months["2026-09"].lines.push(
    line({ id: "sup-sep", kind: "expense-fixed", concept: "Súper", amountMinor: 28000, categoryId: "f-alimentos", bookedOn: "2026-09-10", monthKey: "2026-09" }),
    line({ id: "gas-sep", kind: "expense-fixed", concept: "Gasolina", amountMinor: 9000, categoryId: "f-transporte", bookedOn: "2026-09-15", monthKey: "2026-09" }),
    line({ id: "met-sep", kind: "expense-fixed", concept: "Apartado", amountMinor: 15000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-09-05", monthKey: "2026-09" }),
  );
  l.months["2026-10"].lines.push(
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 30000, categoryId: "f-alimentos", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "gas-oct", kind: "expense-fixed", concept: "Gasolina", amountMinor: 10000, categoryId: "f-transporte", bookedOn: "2026-10-15", monthKey: KEY }),
    line({ id: "int-oct", kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-10-15", monthKey: KEY }),
    line({ id: "met-oct", kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "sac-oct", kind: "expense-fixed", concept: "Retiro de ahorros", amountMinor: -5000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-10-12", monthKey: KEY }),
  );
  l = putCard(l, { id: "visa", name: "Visa", issuer: "", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 100000, dueDay: 28, aprBps: 0, autopay: null, rewards: "", snaps: [
    { on: "2026-10-01", at: "2026-10-01T12:00:00.000Z", balanceMinor: 20000, minMinor: 2500, src: "manual" },
  ] });
  l = addLoan(l, { id: "loan-banco", lender: "Banco", who: "entity", kind: "plain", amountMinor: 50000, currency: "USD", aprBps: 0, takenOn: "2026-08-01", dueDay: 15, book: "fixed", note: "" });
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}
