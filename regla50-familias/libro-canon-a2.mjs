import { createInitial } from "../src/lib/faro/defaults.ts";

/* EL LIBRO DEL CANON A SIN INGRESO — la abstención por falta
 * y el colchón cubierto. KEY 2026-10 · TODAY 2026-10-22 ·
 * display USD · meses de colchón: 3.
 *
 * Sin ninguna línea de ingreso: el ingreso habitual no
 * existe y la recomendación de ahorro se abstiene por falta,
 * nombrando el dato.
 *
 * El mes trae Renta $450.00 y Súper $300.00 (lo esencial,
 * $750.00). Los ahorros guardan $2,500.00 apartados en
 * octubre: el colchón ($2,500.00) cubre su meta
 * ($750.00 × 3 = $2,250.00) → ante «¿cuánto me recomiendas
 * sacar?», la respuesta pregunta el para qué, sin inventar
 * una cifra de salida. */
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
  const l = createInitial("es", "oscuro");
  l.months[KEY] = { lines: [
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: KEY, recurring: true }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 30000, categoryId: "f-alimentos", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "met-oct", kind: "expense-fixed", concept: "Apartado", amountMinor: 250000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-10-05", monthKey: KEY }),
  ] };
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}
