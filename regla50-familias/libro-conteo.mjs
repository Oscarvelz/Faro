import { createInitial } from "../src/lib/faro/defaults.ts";
import { putCard } from "../src/lib/faro/cards.ts";
import { addLoan } from "../src/lib/faro/loans.ts";
import { addLent } from "../src/lib/faro/debts.ts";

/* EL LIBRO DE CONTEO — cuántos ciudadanos de cada clase.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · tasa 36.6243.
 * Los ciudadanos, contados a mano antes de correr nada:
 *   CUOTAS (series vivas de suscripción): 3 — Internet
 *     $49.99, Música $9.99, Gimnasio $25.00; suman $84.98
 *     por cobro.
 *   TARJETAS anotadas: 2 — Visa (saldo $620.00) y
 *     Mastercard (saldo $237.00).
 *   PRÉSTAMOS recibidos: 1 — el del Banco, $5,000.00.
 *   PERSONAS QUE ME DEBEN: 2 — Carlos ($300.00, vence el
 *     1 de diciembre) y Alvin ($50.00).
 *   CUENTAS con saldo: 1 — la Cuenta del banco, $800.00
 *     (el fondo de emergencia vive alojado en ella).
 * El mes trae Salario $1,500.00, Renta $450.00 y Súper
 * $250.00 para las vecinas: queda $715.02 (entró $1,500.00; salieron la renta, el súper y las tres cuotas del mes: $49.99 + $9.99 + $25.00). */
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
  const vault = l.structure.categories.find((cat) => cat.id === "f-ahorro");
  if (vault && !vault.subs.some((s) => s.id === "f.ahorro.banco")) {
    vault.subs.push({ id: "f.ahorro.banco", nameKey: "f.ahorro.banco", customName: "Cuenta del banco", icon: "vault", hidden: false, order: 99 });
  }
  l.months["2026-09"] = { lines: [
    line({ id: "int-sep", seriesId: "int", kind: "subscription", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", monthKey: "2026-09", recurring: true, cadence: "monthly", nextDue: "2026-10-28" }),
    line({ id: "mus-sep", seriesId: "mus", kind: "subscription", concept: "Música", amountMinor: 999, categoryId: "f-ocio", bookedOn: "2026-09-12", monthKey: "2026-09", recurring: true, cadence: "monthly", nextDue: "2026-10-12" }),
    line({ id: "gim-sep", seriesId: "gim", kind: "subscription", concept: "Gimnasio", amountMinor: 2500, categoryId: "f-salud", bookedOn: "2026-09-03", monthKey: "2026-09", recurring: true, cadence: "monthly", nextDue: "2026-10-03" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "cta-banco", kind: "income-fixed", concept: "Cuenta del banco", amountMinor: 0, balanceMinor: 80000, categoryId: "f-ahorro", subId: "f.ahorro.banco", bookedOn: "2026-10-01", monthKey: KEY }),
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: KEY, recurring: true }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "int-oct", seriesId: "int", kind: "subscription", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", monthKey: KEY, recurring: true, cadence: "monthly", nextDue: "2026-10-28" }),
    line({ id: "mus-oct", seriesId: "mus", kind: "subscription", concept: "Música", amountMinor: 999, categoryId: "f-ocio", bookedOn: "2026-10-12", monthKey: KEY, recurring: true, cadence: "monthly", nextDue: "2026-11-12" }),
    line({ id: "gim-oct", seriesId: "gim", kind: "subscription", concept: "Gimnasio", amountMinor: 2500, categoryId: "f-salud", bookedOn: "2026-10-03", monthKey: KEY, recurring: true, cadence: "monthly", nextDue: "2026-11-03" }),
  ] };
  l = putCard(l, { id: "visa", name: "Visa", issuer: "", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 200000, dueDay: 15, aprBps: 2400, autopay: null, rewards: "", snaps: [
    { on: "2026-10-20", at: "2026-10-20T12:00:00.000Z", balanceMinor: 62000, minMinor: 2000, src: "manual" },
  ] });
  l = putCard(l, { id: "mc", name: "Mastercard", issuer: "", mark: "", color: "", network: "mastercard", last4: "5678", currency: "USD", limitMinor: 150000, dueDay: 25, aprBps: 2400, autopay: null, rewards: "", snaps: [
    { on: "2026-10-10", at: "2026-10-10T12:00:00.000Z", balanceMinor: 23700, minMinor: 1500, src: "manual" },
  ] });
  l = addLoan(l, { id: "loan-banco", lender: "Banco", who: "entity", kind: "plain", amountMinor: 500000, currency: "USD", aprBps: 0, takenOn: "2026-08-01", dueDay: 15, book: "fixed", note: "" });
  l = addLent(l, { id: "lent-carlos", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-12-01", note: "" });
  l = addLent(l, { id: "lent-alvin", person: "Alvin", kind: "plain", amountMinor: 5000, currency: "USD", aprBps: 0, startedOn: "2026-10-02", dueOn: "2026-12-15", note: "" });
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}

/* LAS CIFRAS DEL LIBRO: cuotas 3 ($84.98 por cobro) ·
 * tarjetas 2 (saldos $620.00 y $237.00) · préstamos 1 ·
 * personas que deben 2 · cuentas 1 ($800.00) · queda
 * del mes $715.02. */
export const CIFRAS = {
  cuotas: 3, cuotasTotal: 8498, tarjetas: 2, prestamos: 1, personas: 2, cuentas: 1, queda: 71502,
};
