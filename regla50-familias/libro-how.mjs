import { createInitial } from "../src/lib/faro/defaults.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

/* EL LIBRO DE HOW — cómo vas, en una lectura honesta de tu mes.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · tasa 36.6243.
 * El mismo mes de los libros de spend, free y left, para que las
 * vecinas se midan contra cifras conocidas:
 *   Entró $1,500.00 (Salario, 5 oct).
 *   Salió $969.99 — Renta $450.00 (1 oct) + Súper $250.00
 *     (10 oct) + Gasolina $120.00 (15 oct) + Apartado $100.00
 *     (10 oct) + Internet $49.99 (contada en el mes).
 *   QUEDA = $530.01.
 *   EL AÑO: la queda repetida en los 3 meses que faltan
 *     (octubre, noviembre, diciembre) = $530.01 × 3 =
 *     $1,590.03, con el supuesto dicho — proyección, no
 *     promesa.
 * El guardado trae $300.00 (emergencia, tres apartados de
 * $100.00) para la vecina de ahorros. Agosto y septiembre
 * traen Salario, Súper y Apartado. */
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
  for (const mk of ["2026-08", "2026-09", "2026-10"]) {
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `apa-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
    ] };
  }
  l.months[KEY].lines.push(
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: KEY, recurring: true }),
    line({ id: "gas-oct", kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: "2026-10-15", monthKey: KEY }),
    line({ id: "int-oct", kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", monthKey: KEY, recurring: true, cadence: "monthly", nextDue: "2026-10-28" }),
  );
  l = addRemitPerson(l, "Mamá", "mama").state;
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}

/* LAS CIFRAS DEL LIBRO: entró $1,500.00 · salió $969.99 ·
 * queda $530.01 · el año proyectado $1,590.03 (×3 meses) ·
 * guardado $300.00. */
export const CIFRAS = {
  entro: 150000, salio: 96999, queda: 53001, ano: 159003, guardado: 30000,
};
