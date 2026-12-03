/* LIBRO DE SIMULADOR — el libro mínimo de la familia
 * SIMULADOR, escrito a mano (Regla de 50, programa de
 * cobertura).
 *
 * FOTO DEL LIBRO (KEY 2026-10, TODAY 2026-10-22, USD):
 * - Deudas: Visa con saldo $600.00 (mínimo $25.00; su APR
 *   no está fijado y la app lo ESTIMA — la respuesta lo
 *   declara en su nota) y un préstamo del Banco de
 *   $400.00 (APR 0, sin abonos). Total: $1,000.00. Las
 *   cifras del ensayo son las del motor del propio Plan
 *   sobre este libro, leídas en la sonda y fijadas aquí:
 * - El plan guardado del libro: $100.00 al mes, avalancha.
 *   A ese ritmo: 11 meses, libre en septiembre de 2027,
 *   interés $45.78.
 * - Los ensayos: $200 al mes → 6 meses (abril de 2027,
 *   interés $25.13); $50 extra → $150 al mes → 7 meses
 *   (mayo de 2027, interés $31.83); $250 → 5 meses (marzo
 *   de 2027, $21.62); $300 → 4 meses (febrero de 2027,
 *   $18.60); $1,000 → 2 meses (diciembre de 2026, $12.00).
 * - Octubre trae el Salario de $1,500.00 para las vecinas. */
import { createInitial } from "../src/lib/faro/defaults.ts";
import { putCard } from "../src/lib/faro/cards.ts";
import { addLoan } from "../src/lib/faro/loans.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

export function fixture() {
  let l = createInitial("es", "claro");
  l.settings.display = "USD";
  l = putCard(l, { id: "visa", name: "Visa", issuer: "", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 200000, dueDay: 15, aprBps: 0, autopay: null, rewards: "", snaps: [
    { on: "2026-10-01", at: "2026-10-01", balanceMinor: 60000, minMinor: 2500, src: "manual" },
  ] });
  l = addLoan(l, { id: "loan-banco", lender: "Banco", who: "entity", kind: "plain", amountMinor: 40000, currency: "USD", aprBps: 0, takenOn: "2026-08-01", dueDay: 15, book: "fixed", note: "" });
  l.debtPlan = { order: "avalanche", monthlyMinor: 10000, currency: "USD" };
  const salario = { id: "sm-s1", seriesId: "sm-s1", concept: "Salario", detail: "", categoryId: "f-ingreso", subId: null, kind: "income-fixed", currency: "USD", amountMinor: 150000, on: "2026-10-05", bookedOn: "2026-10-05", monthKey: KEY, active: true, fundId: null, fundHost: null, loanId: null, lentId: null, to: null };
  l.months = { [KEY]: { lines: [salario] } };
  return l;
}

export const CIFRAS = {
  totalDeuda: 100000, ritmo: 10000,
  meses200: 6, interes200: 2513, meses150: 7, interes150: 3183,
  meses250: 5, interes250: 2162, mesesRitmo: 11, interesRitmo: 4578,
};
