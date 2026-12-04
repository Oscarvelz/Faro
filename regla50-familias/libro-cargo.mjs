/* LIBRO DE CARGO — el cargo suelto y sus cinco puertas.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD.
 *
 * LAS PIEZAS: Internet $50 el 28 de agosto y el 28 de
 * septiembre (su ritmo mensual: el dos-veces HONESTO es
 * «no, una vez por mes»). Streaming $15 el 5 Y el 19 de
 * octubre — el mismo cargo dos veces EN EL MISMO MES (el
 * dos-veces verdadero). Auriculares $75 en Amazon el 14 de
 * octubre (el comercio). Súper $250 el 10 de octubre CON
 * fuente anotada (Banco Azul, ítem del catálogo). Tintorería
 * $80 el 9 y Farmacia $80 el 18 — el mismo monto en dos
 * cargos (la lista sin elegir). Renta $450 el 1 de octubre
 * SIN fuente anotada. Salario +$1,500 el 5. */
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
  l.structure.catalog.push({ id: "banco-azul", kind: "sub", nameKey: "", customName: "Banco Azul", icon: "Landmark", hidden: false, order: 90, url: "" });
  l.months["2026-08"] = { lines: [
    line({ id: "int-ago", seriesId: "int-serie", kind: "subscription", concept: "Internet", amountMinor: 5000, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-08-28", monthKey: "2026-08" }),
  ] };
  l.months["2026-09"] = { lines: [
    line({ id: "int-sep", seriesId: "int-serie", kind: "subscription", concept: "Internet", amountMinor: 5000, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", monthKey: "2026-09" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "ren-oct", seriesId: "ren-serie", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", subId: "f.casa.renta", bookedOn: "2026-10-01", monthKey: KEY }),
    line({ id: "str-oct1", seriesId: "str-serie", kind: "subscription", concept: "Streaming", amountMinor: 1500, categoryId: "v-entretenimiento", subId: "v.entretenimiento.tv", bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "sal-oct", seriesId: "sal-serie", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "tin-oct", kind: "purchase", concept: "Tintorería", amountMinor: 8000, categoryId: "v-personales", subId: "v.personales.lavanderia", bookedOn: "2026-10-09", monthKey: KEY }),
    line({ id: "sup-oct", kind: "purchase", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", subId: "f.alimentos.despensa", bookedOn: "2026-10-10", monthKey: KEY, sourceId: "banco-azul" }),
    line({ id: "aur-oct", kind: "purchase", concept: "Auriculares", amountMinor: 7500, categoryId: "v-entretenimiento", subId: "v.entretenimiento.tv", bookedOn: "2026-10-14", monthKey: KEY, storeId: "amazon" }),
    line({ id: "far-oct", kind: "purchase", concept: "Farmacia", amountMinor: 8000, categoryId: "v-personales", subId: "v.personales.salud", bookedOn: "2026-10-18", monthKey: KEY }),
    line({ id: "str-oct2", seriesId: "str-serie", kind: "subscription", concept: "Streaming", amountMinor: 1500, categoryId: "v-entretenimiento", subId: "v.entretenimiento.tv", bookedOn: "2026-10-19", monthKey: KEY }),
  ] };
  l.settings.display = "USD";
  return l;
}

export const CIFRAS = {};
