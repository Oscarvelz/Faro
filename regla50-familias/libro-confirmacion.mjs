import { createInitial } from "../src/lib/faro/defaults.ts";
import { addLent } from "../src/lib/faro/debts.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

/* EL LIBRO DE CONFIRMACIÓN — las afirmaciones se juzgan
 * contra estas cifras, contadas a mano antes de correr.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · tasa
 * 36.6243.
 *
 * LO GUARDADO: Apartado $200.00 en agosto, septiembre y
 *   octubre → el stock es $600.00.
 * EL MES (octubre), salidas que no son ahorro:
 *   Renta $450.00 (día 1) · Pago tarjeta $100.00 (día 5) ·
 *   Súper $250.00 (día 10) · Zapatos $80.00 (día 12) ·
 *   Comida rápida $60.00 (día 15) · Pago tarjeta $100.00
 *   (día 18) → el gasto del mes suma $1,040.00 en 6
 *   salidas. Entró el Salario, $1,500.00 (día 5). Con el
 *   apartado, la queda del mes es $260.00.
 * AYER (2026-10-21): ninguna salida anotada — el cero de
 *   ayer es verdad.
 * EL MES PASADO (septiembre): Renta $450.00 y Súper
 *   $230.00 → $680.00 de gasto.
 * LA TARJETA: dos pagos de $100.00 en el mes (días 5 y
 *   18) — el «dos veces» de la tarjeta es verdad; el de
 *   la renta, no (un solo pago).
 * ME DEBEN: Carlos $200.00 (prestó $300.00, abonó
 *   $100.00) y Alvin $50.00. Mamá vive en remesas y no
 *   me debe nada. */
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
  l.months["2026-08"] = { lines: [
    line({ id: "sal-ago", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-08-05", monthKey: "2026-08" }),
    line({ id: "ren-ago", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-08-01", monthKey: "2026-08", recurring: true }),
    line({ id: "apa-ago", kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", bookedOn: "2026-08-03", monthKey: "2026-08" }),
  ] };
  l.months["2026-09"] = { lines: [
    line({ id: "sal-sep", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05", monthKey: "2026-09" }),
    line({ id: "ren-sep", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-09-01", monthKey: "2026-09", recurring: true }),
    line({ id: "sup-sep", kind: "expense-fixed", concept: "Súper", amountMinor: 23000, categoryId: "f-alimentos", bookedOn: "2026-09-10", monthKey: "2026-09" }),
    line({ id: "apa-sep", kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", bookedOn: "2026-09-03", monthKey: "2026-09" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: KEY, recurring: true }),
    line({ id: "apa-oct", kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", bookedOn: "2026-10-03", monthKey: KEY }),
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "pt1-oct", kind: "expense-fixed", concept: "Pago tarjeta", amountMinor: 10000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "abono-carlos", kind: "income-fixed", concept: "Abono Carlos", amountMinor: 10000, bookedOn: "2026-10-10", monthKey: KEY, lentId: "lent-carlos" }),
    line({ id: "zap-oct", kind: "expense-fixed", concept: "Zapatos", amountMinor: 8000, bookedOn: "2026-10-12", monthKey: KEY }),
    line({ id: "cr-oct", kind: "expense-fixed", concept: "Comida rápida", amountMinor: 6000, categoryId: "f-alimentos", bookedOn: "2026-10-15", monthKey: KEY }),
    line({ id: "pt2-oct", kind: "expense-fixed", concept: "Pago tarjeta", amountMinor: 10000, bookedOn: "2026-10-18", monthKey: KEY }),
  ] };
  l = addLent(l, { id: "lent-carlos", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-12-01", note: "" });
  l = addLent(l, { id: "lent-alvin", person: "Alvin", kind: "plain", amountMinor: 5000, currency: "USD", aprBps: 0, startedOn: "2026-10-02", dueOn: "2026-12-15", note: "" });
  l = addRemitPerson(l, "Mamá", "mama").state;
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}

/* LAS CIFRAS DEL LIBRO: guardado $600.00 · gasto del mes
 * $1,040.00 (6 salidas) · queda $260.00 · mes pasado
 * $680.00 · zapatos $80.00 · súper $250.00 · tarjeta
 * $200.00 en 2 pagos · Carlos $200.00 · Alvin $50.00 ·
 * ayer $0. */
export const CIFRAS = {
  guardado: 60000, gastoMes: 104000, queda: 26000, mesPasado: 68000,
  zapatos: 8000, sup: 25000, tarjeta: 20000, carlos: 20000, alvin: 5000,
};
