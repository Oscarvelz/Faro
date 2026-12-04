/* LIBRO DE FUTURO — las proyecciones con su supuesto dicho.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD.
 *
 * LA DEUDA Y SU PLAN (la foto de la mano): un préstamo del
 * Banco, sin interés (clase plain), de $1,600.00 tomado el
 * 1 de julio. Abonos de $100.00 el 10 de agosto, el 10 de
 * septiembre y el 10 de octubre: pagados $300.00, quedan
 * $1,300.00. El ritmo de abonos de los últimos 90 días es
 * $300 ÷ 3 = $100.00 al mes. EL PLAN: $1,300 a $100 al mes
 * = 13 meses, interés $0.00 → libre de deudas en 2027-11,
 * con el supuesto del ritmo real (no hay plan fijado).
 *
 * EL GUARDADO: la Cuenta del banco trae su foto de saldo
 * del 1 de octubre: $600.00, y el fondo de emergencia suma
 * sus tres depósitos de $100.00 (agosto, septiembre y
 * octubre) en su propia cuenta: el stock de hoy es
 * $600 + $300 = $900.00. El ritmo de apartado es $100.00
 * al mes. A diciembre caben dos aportes completos
 * (noviembre y diciembre): $900 + 2 × $100 = $1,100.00.
 *
 * EL MES, PARA LAS VECINAS: Salario +$1,500 (5 oct), Súper
 * −$250 (10 oct), Remesa a Mamá −$170 (12 oct): queda
 * $1,080.00. */
import { createInitial } from "../src/lib/faro/defaults.ts";
import { addLoan } from "../src/lib/faro/loans.ts";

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
    ahorro.subs.push({ id: "f.ahorro.banco", nameKey: "f.ahorro.banco", customName: "Cuenta del banco", icon: "vault", hidden: false, order: 98 });
  }
  l = addLoan(l, { id: "loan-banco", lender: "Banco", who: "", kind: "plain", amountMinor: 160000, currency: "USD", aprBps: 0, takenOn: "2026-07-01", dueDay: 15, book: "", note: "" });
  l.months["2026-08"] = { lines: [
    line({ id: "abo-ago", kind: "expense-fixed", concept: "Abono al Banco", amountMinor: 10000, bookedOn: "2026-08-10", monthKey: "2026-08", loanId: "loan-banco" }),
    line({ id: "apa-ago", kind: "expense-fixed", concept: "Fondo de emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-08-15", monthKey: "2026-08", fund: "saldo", fundHost: "f.ahorro.banco" }),
  ] };
  l.months["2026-09"] = { lines: [
    line({ id: "abo-sep", kind: "expense-fixed", concept: "Abono al Banco", amountMinor: 10000, bookedOn: "2026-09-10", monthKey: "2026-09", loanId: "loan-banco" }),
    line({ id: "apa-sep", kind: "expense-fixed", concept: "Fondo de emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-09-15", monthKey: "2026-09", fund: "saldo", fundHost: "f.ahorro.banco" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "cta-oct", kind: "expense-fixed", concept: "Cuenta del banco", amountMinor: 0, categoryId: "f-ahorro", subId: "f.ahorro.banco", bookedOn: "2026-10-01", balanceMinor: 60000 }),
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "abo-oct", kind: "expense-fixed", concept: "Abono al Banco", amountMinor: 10000, bookedOn: "2026-10-10", monthKey: KEY, loanId: "loan-banco" }),
    line({ id: "rem-oct", kind: "expense-fixed", concept: "Remesa a Mamá", amountMinor: 17000, categoryId: "f-remesas", bookedOn: "2026-10-12", monthKey: KEY, to: "mama", subId: "f.remesas.envios" }),
    line({ id: "apa-oct", kind: "expense-fixed", concept: "Fondo de emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-10-15", monthKey: KEY, fund: "saldo", fundHost: "f.ahorro.banco" }),
  ] };
  l.settings.display = "USD";
  return l;
}

export const CIFRAS = {};
