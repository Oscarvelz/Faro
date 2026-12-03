import { createInitial } from "../src/lib/faro/defaults.ts";
import { putCard } from "../src/lib/faro/cards.ts";

/* EL LIBRO DE HIPOTÉTICO — el «si» camina sobre dos bases
 * contadas a mano. KEY 2026-10 · TODAY 2026-10-22 ·
 * display USD · tasa 36.6243.
 *   LA QUEDA del mes: entró Salario $1,500.00; salió
 *     Renta $450.00 + Súper $250.00 + Internet $49.99
 *     → QUEDA $750.01.
 *   EL SALDO EN CUENTAS: la Cuenta del banco trae un
 *     snapshot de $800.00 (una sola cuenta: el contexto
 *     de varias no entra a este banco).
 *   LA TARJETA: Visa con snapshot de $620.00.
 * Las sensibilidades contadas: si el Internet sube a
 * $60.00, la queda baja $10.01 → $740.00. Si el sueldo
 * baja un 20% (a $1,200.00), la queda baja $300.00 →
 * $450.01. Si se pagan $100 más de la Visa, se debería
 * $520.00. */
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
  const ahorro = l.structure.categories.find((c) => c.id === "f-ahorro");
  if (ahorro && !ahorro.subs.some((s) => s.id === "f.ahorro.banco")) {
    ahorro.subs.push({ id: "f.ahorro.banco", nameKey: "f.ahorro.banco", customName: "Cuenta del banco", icon: "vault", hidden: false, order: 99 });
  }
  l.months["2026-09"] = { lines: [
    line({ id: "sal-sep", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05", monthKey: "2026-09" }),
    line({ id: "int-sep", seriesId: "int", kind: "subscription", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", monthKey: "2026-09", recurring: true, cadence: "monthly", nextDue: "2026-10-28" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "cta-banco", kind: "income-fixed", concept: "Cuenta del banco", amountMinor: 0, balanceMinor: 80000, categoryId: "f-ahorro", subId: "f.ahorro.banco", bookedOn: "2026-10-01", monthKey: KEY }),
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: KEY, recurring: true }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "int-oct", seriesId: "int", kind: "subscription", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", monthKey: KEY, recurring: true, cadence: "monthly", nextDue: "2026-10-28" }),
  ] };
  l = putCard(l, { id: "visa", name: "Visa", issuer: "", mark: "", color: "", network: "visa", last4: "1111", currency: "USD", limitMinor: 200000, dueDay: 15, aprBps: 2400, autopay: false, rewards: "", snaps: [{ on: "2026-10-01", at: "2026-10-01T00:00:00.000Z", balanceMinor: 62000, minMinor: 2500, src: "manual" }] });
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}

/* LAS CIFRAS DEL LIBRO: queda $750.01 · saldo en cuentas
 * $800.00 · Visa $620.00 · internet a $60 → queda $740.00 ·
 * sueldo −20% → queda $450.01. */
export const CIFRAS = { queda: 75001, saldo: 80000, visa: 62000 };
