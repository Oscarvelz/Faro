/* LIBRO DE REACH (EL CAMINO) — la caminata del saldo.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD.
 *
 * LA CAMINATA DE LA MANO: la Cuenta del banco trae su foto
 * de saldo del 1 de octubre: $1,000.00, y es el saldo de
 * partida (sin compromisos: lo libre es el saldo). Los
 * patrones del libro, por su día del mes:
 *   Salario +$1,500 el día 5 (5 de septiembre y 5 de
 *     octubre) → esperado el 5 de noviembre.
 *   Renta −$450 el día 1 (1 de septiembre y 1 de octubre)
 *     → esperada el 1 de noviembre.
 *   Internet −$50 el día 28 (28 de septiembre y el 28 de
 *     octubre, que es real y futuro) → el 28 de octubre
 *     camina real y el 28 de noviembre esperado.
 * EL CAMINO: 22 oct $1,000 · 28 oct $950 · 31 oct (fin de
 * mes) $950 · 1 nov $500 · 5 nov $2,000 · 28 nov $1,950 ·
 * 30 nov $1,950. EL DÍA MÁS APRETADO: el 1 de noviembre,
 * con $500.00 libres, y su causa es la Renta. Nunca se
 * hunde: se llega a fin de mes con $950.00. */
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
  const ahorro = l.structure.categories.find((c) => c.id === "f-ahorro");
  if (ahorro && !ahorro.subs.some((s) => s.id === "f.ahorro.banco")) {
    ahorro.subs.push({ id: "f.ahorro.banco", nameKey: "f.ahorro.banco", customName: "Cuenta del banco", icon: "vault", hidden: false, order: 98 });
  }
  l.months["2026-09"] = { lines: [
    line({ id: "ren-sep", seriesId: "ren-serie", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-09-01", monthKey: "2026-09" }),
    line({ id: "sal-sep", seriesId: "sal-serie", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05", monthKey: "2026-09" }),
    line({ id: "int-sep", seriesId: "int-serie", kind: "subscription", concept: "Internet", amountMinor: 5000, bookedOn: "2026-09-28", monthKey: "2026-09" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "cta-oct", kind: "expense-fixed", concept: "Cuenta del banco", amountMinor: 0, categoryId: "f-ahorro", subId: "f.ahorro.banco", bookedOn: "2026-10-01", balanceMinor: 100000 }),
    line({ id: "ren-oct", seriesId: "ren-serie", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: KEY }),
    line({ id: "sal-oct", seriesId: "sal-serie", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "int-oct", seriesId: "int-serie", kind: "subscription", concept: "Internet", amountMinor: 5000, bookedOn: "2026-10-28", monthKey: KEY }),
  ] };
  l.settings.display = "USD";
  return l;
}

export const CIFRAS = {};
