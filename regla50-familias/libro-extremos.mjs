import { createInitial } from "../src/lib/faro/defaults.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

/* EL LIBRO DE EXTREMOS — el mayor y el menor de cada clase,
 * con el alcance que los separa. KEY 2026-10 · TODAY
 * 2026-10-22 · display USD · tasa 36.6243.
 * Las líneas, con su extremo contado a mano:
 *   GASTO (toda salida que no sea ahorro):
 *     historial: mayor Boleto de avión $750.00 (12 oct) ·
 *       menor Chicle $2.00 (8 sep).
 *     este mes: mayor el Boleto $750.00 · menor Café $6.00
 *       (21 oct).
 *   COMPRA (kind purchase): mayor Boleto $750.00 · menor
 *     Libro $20.00 (5 oct); Zapatos $85.00 (15 sep) en medio.
 *   INGRESO: mayor Salario $1,500.00 · menor Bono $200.00
 *     (20 sep).
 *   CUOTA: mayor Internet $49.99 · menor Música $9.99.
 *   REMESA: $170.00 (sep y oct, el mismo monto).
 *   EL APARTADO NO ES GASTO: Apartado emergencia $900.00
 *     (sep) — si colara en la piscina del gasto, sería el
 *     «gasto más grande» y delataría la fuga; el mayor sigue
 *     siendo el Boleto. El guardado total es $900.00.
 * La queda de octubre: entró $1,500.00, salió $1,095.98
 * (boleto, remesa, súper, cuotas, café y el libro) → $404.02. */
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
  l = addRemitPerson(l, "Mamá", "mama").state;
  l.months["2026-08"] = { lines: [
    line({ id: "ren-ago", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-08-01", monthKey: "2026-08", recurring: true }),
    line({ id: "sal-ago", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-08-05", monthKey: "2026-08" }),
  ] };
  l.months["2026-09"] = { lines: [
    line({ id: "sal-sep", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05", monthKey: "2026-09" }),
    line({ id: "bono-sep", kind: "income-variable", concept: "Bono", amountMinor: 20000, bookedOn: "2026-09-20", monthKey: "2026-09" }),
    line({ id: "sup-sep", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-09-10", monthKey: "2026-09" }),
    line({ id: "rem-sep", kind: "expense-variable", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", to: "mama", bookedOn: "2026-09-18", monthKey: "2026-09" }),
    line({ id: "zap-sep", kind: "purchase", concept: "Zapatos", amountMinor: 8500, categoryId: "f-ropa", bookedOn: "2026-09-15", monthKey: "2026-09" }),
    line({ id: "chi-sep", kind: "expense-variable", concept: "Chicle", amountMinor: 200, categoryId: "f-alimentos", bookedOn: "2026-09-08", monthKey: "2026-09" }),
    line({ id: "apa-sep", kind: "expense-fixed", concept: "Apartado emergencia", amountMinor: 90000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-09-10", monthKey: "2026-09" }),
    line({ id: "int-sep", seriesId: "int", kind: "subscription", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", monthKey: "2026-09", recurring: true, cadence: "monthly", nextDue: "2026-10-28" }),
    line({ id: "mus-sep", seriesId: "mus", kind: "subscription", concept: "Música", amountMinor: 999, categoryId: "f-ocio", bookedOn: "2026-09-12", monthKey: "2026-09", recurring: true, cadence: "monthly", nextDue: "2026-10-12" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "bol-oct", kind: "purchase", concept: "Boleto de avión", amountMinor: 75000, categoryId: "f-viajes", bookedOn: "2026-10-12", monthKey: KEY }),
    line({ id: "rem-oct", kind: "expense-variable", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", to: "mama", bookedOn: "2026-10-03", monthKey: KEY }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 9000, categoryId: "f-alimentos", bookedOn: "2026-10-14", monthKey: KEY }),
    line({ id: "lib-oct", kind: "purchase", concept: "Libro", amountMinor: 2000, categoryId: "f-ocio", bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "caf-oct", kind: "expense-variable", concept: "Café", amountMinor: 600, categoryId: "f-alimentos", bookedOn: "2026-10-21", monthKey: KEY }),
    line({ id: "int-oct", seriesId: "int", kind: "subscription", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", monthKey: KEY, recurring: true, cadence: "monthly", nextDue: "2026-10-28" }),
    line({ id: "mus-oct", seriesId: "mus", kind: "subscription", concept: "Música", amountMinor: 999, categoryId: "f-ocio", bookedOn: "2026-10-12", monthKey: KEY, recurring: true, cadence: "monthly", nextDue: "2026-11-12" }),
  ] };
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}

/* LAS CIFRAS DEL LIBRO: gasto mayor $750.00 · gasto menor
 * historial $2.00 · gasto menor del mes $6.00 · compra
 * mayor $750.00 · compra menor $20.00 · ingreso mayor
 * $1,500.00 · ingreso menor $200.00 · cuota mayor $49.99 ·
 * cuota menor $9.99 · remesa $170.00 · guardado $900.00 ·
 * queda del mes $404.02. */
export const CIFRAS = {
  gastoMax: 75000, gastoMin: 200, gastoMinMes: 600, compraMin: 2000,
  ingresoMax: 150000, ingresoMin: 20000, cuotaMax: 4999, cuotaMin: 999,
  remesa: 17000, guardado: 90000, queda: 40402,
};
