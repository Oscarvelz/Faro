import { createInitial } from "../src/lib/faro/defaults.ts";

/* EL LIBRO DE SÍNTESIS — los tres tiempos se cruzan
 * contra estas cifras, contadas a mano antes de correr.
 * KEY 2026-10 · TODAY 2026-10-22 (día 22) · display USD ·
 * tasa 36.6243. Octubre tiene 31 días; septiembre, 30.
 *
 * OCTUBRE (el mes abierto), salidas que no son ahorro:
 *   Renta $450.00 (día 1) · Súper $180.00 (día 10) ·
 *   Zapatos $80.00 (día 12) → el gasto hasta hoy suma
 *   $710.00. Entró el Salario, $1,500.00 (día 5), y el
 *   Apartado de $200.00 (día 15) es ahorro: no cuenta
 *   como gasto en ninguna rama de la síntesis.
 * SEPTIEMBRE (el mes pasado, cerrado):
 *   Renta $450.00 (día 1) · Súper $230.00 (día 8) ·
 *   Farmacia $70.00 (día 20) · Salida $150.00 (día 25)
 *   → el cierre real es $900.00. Al día 22 (el mismo
 *   tramo): $450 + $230 + $70 = $750.00. Su Apartado de
 *   $200.00 (día 15) tampoco es gasto.
 * LAS DOS DIRECCIONES VIVEN EN EL MISMO LIBRO:
 *   el ritmo a estas alturas va POR DEBAJO ($710.00
 *   contra $750.00, diferencia $40.00) y el cierre
 *   proyectado va POR ENCIMA: $710.00 en 22 días,
 *   estirado a los 31 de octubre, da $1,000.45 contra
 *   el cierre real de $900.00.
 * LO GUARDADO: Apartado $200.00 en septiembre y en
 *   octubre → el stock es $400.00.
 * LA QUEDA DE OCTUBRE: $1,500.00 − $710.00 − $200.00
 *   = $590.00. */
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
  const l = createInitial("es", "oscuro");
  l.months["2026-09"] = { lines: [
    line({ id: "ren-sep", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-09-01", monthKey: "2026-09", recurring: true }),
    line({ id: "sal-sep", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05", monthKey: "2026-09" }),
    line({ id: "sup-sep", kind: "expense-fixed", concept: "Súper", amountMinor: 23000, categoryId: "f-alimentos", bookedOn: "2026-09-08", monthKey: "2026-09" }),
    line({ id: "apa-sep", kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", bookedOn: "2026-09-15", monthKey: "2026-09" }),
    line({ id: "far-sep", kind: "expense-fixed", concept: "Farmacia", amountMinor: 7000, bookedOn: "2026-09-20", monthKey: "2026-09" }),
    line({ id: "sal2-sep", kind: "expense-fixed", concept: "Salida", amountMinor: 15000, bookedOn: "2026-09-25", monthKey: "2026-09" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: KEY, recurring: true }),
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 18000, categoryId: "f-alimentos", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "zap-oct", kind: "expense-fixed", concept: "Zapatos", amountMinor: 8000, bookedOn: "2026-10-12", monthKey: KEY }),
    line({ id: "apa-oct", kind: "expense-fixed", concept: "Apartado", amountMinor: 20000, categoryId: "f-ahorro", bookedOn: "2026-10-15", monthKey: KEY }),
  ] };
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}

/* LAS CIFRAS DEL LIBRO: gasto del mes $710.00 · cierre
 * pasado $900.00 · tramo pasado al día 22 $750.00 ·
 * cierre proyectado $1,000.45 · guardado $400.00 ·
 * queda $590.00. */
export const CIFRAS = {
  gastoMes: 71000, cierrePasado: 90000, tramoPasado: 75000,
  cierreProyectado: 100045, guardado: 40000, queda: 59000,
};
