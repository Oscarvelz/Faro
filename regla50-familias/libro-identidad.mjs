/* LIBRO DE IDENTIDAD — qué es un cargo del libro.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD.
 *
 * LOS CIUDADANOS: Internet (suscripción, Casa) $50 el 28
 * de agosto y el 28 de septiembre — 2 veces, típico
 * $50.00. Gimnasio $30 el 3 de septiembre y el 3 de
 * octubre — 2 veces. Renta $450 el 1 de septiembre y el 1
 * de octubre. DOS CARGOS DEL MISMO MONTO (la contradicción
 * del registro): Tintorería $80 el 9 de octubre y Farmacia
 * $80 el 18 de octubre — dos candidatas para el $80, que
 * se separan por su fecha y su nombre. Librería $25 el 12
 * de octubre, una sola vez. Salario +$1,500 el 5 de
 * octubre (un ingreso). Súper $250 el 10 de octubre. */
import { createInitial } from "../src/lib/faro/defaults.ts";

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
  l.months["2026-08"] = { lines: [
    line({ id: "int-ago", seriesId: "int-serie", kind: "subscription", concept: "Internet", amountMinor: 5000, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-08-28", monthKey: "2026-08" }),
  ] };
  l.months["2026-09"] = { lines: [
    line({ id: "ren-sep", seriesId: "ren-serie", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", subId: "f.casa.renta", bookedOn: "2026-09-01", monthKey: "2026-09" }),
    line({ id: "gim-sep", seriesId: "gim-serie", kind: "subscription", concept: "Gimnasio", amountMinor: 3000, categoryId: "v-personales", subId: "v.personales.salud", bookedOn: "2026-09-03", monthKey: "2026-09" }),
    line({ id: "int-sep", seriesId: "int-serie", kind: "subscription", concept: "Internet", amountMinor: 5000, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", monthKey: "2026-09" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "ren-oct", seriesId: "ren-serie", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", subId: "f.casa.renta", bookedOn: "2026-10-01", monthKey: KEY }),
    line({ id: "gim-oct", seriesId: "gim-serie", kind: "subscription", concept: "Gimnasio", amountMinor: 3000, categoryId: "v-personales", subId: "v.personales.salud", bookedOn: "2026-10-03", monthKey: KEY }),
    line({ id: "sal-oct", seriesId: "sal-serie", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "tin-oct", kind: "purchase", concept: "Tintorería", amountMinor: 8000, categoryId: "v-personales", subId: "v.personales.lavanderia", bookedOn: "2026-10-09", monthKey: KEY }),
    line({ id: "sup-oct", kind: "purchase", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", subId: "f.alimentos.despensa", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "lib-oct", kind: "purchase", concept: "Librería", amountMinor: 2500, categoryId: "v-familia", subId: "v.familia.libros", bookedOn: "2026-10-12", monthKey: KEY }),
    line({ id: "far-oct", kind: "purchase", concept: "Farmacia", amountMinor: 8000, categoryId: "v-personales", subId: "v.personales.salud", bookedOn: "2026-10-18", monthKey: KEY }),
  ] };
  l.settings.display = "USD";
  return l;
}

export const CIFRAS = {};
