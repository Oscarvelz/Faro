import { createInitial } from "../src/lib/faro/defaults.ts";
import { putCard } from "../src/lib/faro/cards.ts";
import { addLoan } from "../src/lib/faro/loans.ts";
import { addLent } from "../src/lib/faro/debts.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

/* EL LIBRO DE DEUDAS — las deudas planas, contadas a mano
 * antes de correr nada. KEY 2026-10 · TODAY 2026-10-22 ·
 * display USD · tasa 36.6243.
 *
 * LO QUE YO DEBO:
 *   Préstamo del Banco: $5,000.00 (plano, tomado el
 *     2026-08-01, cuota los días 15). Pagos: $500.00 el
 *     2026-09-15 y $500.00 el 2026-10-15 → pagado $1,000.00,
 *     quedan $4,000.00. La última cuota: $500.00.
 *   Préstamo de Tía Rosa: $800.00 (plano, 2026-09-01).
 *     Pago: $300.00 el 2026-10-05 → quedan $500.00.
 *   Préstamos recibidos, en total: $4,500.00 por pagar.
 *   Tarjetas: Visa $620.00 (corte 2026-10-20) y
 *     Mastercard $237.00 (corte 2026-10-10) → $857.00.
 *   TOTAL QUE DEBO: $5,357.00 ($4,500.00 en préstamos y
 *     $857.00 en tarjetas; sin saldos en líneas de deuda).
 *
 * LO QUE ME DEBEN:
 *   Carlos: prestados $300.00 (2026-09-10), abono de
 *     $100.00 el 2026-10-10 → le quedan $200.00.
 *   Alvin: prestados $50.00 (2026-10-02) → $50.00.
 *   TOTAL QUE ME DEBEN: $250.00. Sin recompensas.
 *
 * Mamá vive en el libro como persona de remesas, sin
 * deuda ninguna conmigo: la persona que está y no debe.
 * El mes trae Salario $1,500.00, Renta $450.00 y Súper
 * $250.00 para las vecinas. */
export const KEY = "2026-10";
export const TODAY = "2026-10-22";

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
  l.months["2026-09"] = { lines: [
    line({ id: "sal-sep", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05", monthKey: "2026-09" }),
    line({ id: "ren-sep", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-09-01", monthKey: "2026-09", recurring: true }),
    line({ id: "cuota-banco-sep", kind: "expense-fixed", concept: "Cuota Banco", amountMinor: 50000, bookedOn: "2026-09-15", monthKey: "2026-09", loanId: "loan-banco" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: KEY, recurring: true }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "cuota-banco-oct", kind: "expense-fixed", concept: "Cuota Banco", amountMinor: 50000, bookedOn: "2026-10-15", monthKey: KEY, loanId: "loan-banco" }),
    line({ id: "pago-tia-oct", kind: "expense-fixed", concept: "Pago Tía Rosa", amountMinor: 30000, bookedOn: "2026-10-05", monthKey: KEY, loanId: "loan-tia" }),
    line({ id: "abono-carlos-oct", kind: "income-fixed", concept: "Abono Carlos", amountMinor: 10000, bookedOn: "2026-10-10", monthKey: KEY, lentId: "lent-carlos" }),
  ] };
  l = putCard(l, { id: "visa", name: "Visa", issuer: "", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 200000, dueDay: 15, aprBps: 2400, autopay: null, rewards: "", snaps: [
    { on: "2026-10-20", at: "2026-10-20T12:00:00.000Z", balanceMinor: 62000, minMinor: 2000, src: "manual" },
  ] });
  l = putCard(l, { id: "mc", name: "Mastercard", issuer: "", mark: "", color: "", network: "mastercard", last4: "5678", currency: "USD", limitMinor: 150000, dueDay: 25, aprBps: 2400, autopay: null, rewards: "", snaps: [
    { on: "2026-10-10", at: "2026-10-10T12:00:00.000Z", balanceMinor: 23700, minMinor: 1500, src: "manual" },
  ] });
  l = addLoan(l, { id: "loan-banco", lender: "Banco", who: "entity", kind: "plain", amountMinor: 500000, currency: "USD", aprBps: 0, takenOn: "2026-08-01", dueDay: 15, book: "fixed", note: "" });
  l = addLoan(l, { id: "loan-tia", lender: "Tía Rosa", who: "person", kind: "plain", amountMinor: 80000, currency: "USD", aprBps: 0, takenOn: "2026-09-01", book: "fixed", note: "" });
  l = addLent(l, { id: "lent-carlos", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-12-01", note: "" });
  l = addLent(l, { id: "lent-alvin", person: "Alvin", kind: "plain", amountMinor: 5000, currency: "USD", aprBps: 0, startedOn: "2026-10-02", dueOn: "2026-12-15", note: "" });
  l = addRemitPerson(l, "Mamá", "mama").state;
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}

/* LAS CIFRAS DEL LIBRO: debo $5,357.00 (préstamos
 * $4,500.00 + tarjetas $857.00) · me deben $250.00 ·
 * Banco quedan $4,000.00 (pagado $1,000.00 de $5,000.00,
 * cuota $500.00) · Tía Rosa quedan $500.00 · Carlos
 * $200.00 · Alvin $50.00 · Visa $620.00 · Mastercard
 * $237.00. */
export const CIFRAS = {
  deboTotal: 535700, prestamos: 450000, tarjetas: 85700, medeben: 25000,
  bancoQueda: 400000, bancoPagado: 100000, bancoCuota: 50000, tiaQueda: 50000,
  carlos: 20000, alvin: 5000, visa: 62000, mc: 23700,
};
