// EL LIBRO DE PROYECCIÓN (Regla de 50, familias) — la foto a mano.
//
// KEY 2026-10 · TODAY 2026-10-22 (jueves) · display USD · tasa 36.6243.
//
// La proyección suma el guardado de hoy más el aporte repetido por
// los períodos completos que caben hasta el horizonte. Cada término
// de esa suma es un dato de este libro, contado a mano:
//   guardado (stock): tres líneas de Emergencia de $100.00
//     (6-ago, 6-sep, 6-oct) en f.ahorro.emergencia = $300.00.
//     El fondo de emergencia ES todo el stock: su clase lee $300.00.
//   ritmo medido: $300.00 de apartado ÷ 3 meses con libro
//     (ago, sep, oct) = $100.00 al mes — también al fondo, porque
//     todas las líneas de ahorro son del fondo.
//   salario: $1,500.00 cada mes (contexto, no entra en la suma).
//   octubre además: Renta $450.00 (3) y Súper $250.00 (8), para las
//     vecinas que comparten el libro.
//
// Horizontes desde el 22 de octubre de 2026, contados a mano:
//   fin de año / diciembre → 31-dic: mensual 2 · semanal 10 · quincenal 5
//   fin de mes → 31-oct: mensual 0 · semanal 1
//   Navidad → 25-dic: mensual 2 · semanal 9 · 64 días
//   en 6 meses → 22-abr-2027: mensual 6
//   en un año → 22-oct-2027: mensual 12
//   en 2 años → 22-oct-2028: mensual 24 · anual 2
//   marzo → 31-mar-2027: mensual 5
import { createInitial } from "../src/lib/faro/defaults.ts";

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
  for (const mk of ["2026-08", "2026-09"]) {
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `eme-${mk}`, kind: "expense-variable", concept: "Emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-06`, monthKey: mk }),
    ] };
  }
  l.months[KEY] = { lines: [
    line({ id: "sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05" }),
    line({ id: "renta", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-03" }),
    line({ id: "super1", kind: "purchase", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-08" }),
    line({ id: "eme", kind: "expense-variable", concept: "Emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-10-06" }),
  ] };
  l.settings.display = "USD";
  l.settings.rateE4 = 366243;
  return l;
}

export const CIFRAS = {
  stock: 30000, fondo: 30000, ritmo: 10000,
  salario: 150000, renta: 45000, superMes: 25000,
};
