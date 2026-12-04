import { createInitial } from "../src/lib/faro/defaults.ts";
import { putCard } from "../src/lib/faro/cards.ts";

/* EL LIBRO DE FRONTERA — el consejo que no se da, dicho en
 * voz alta, y las definiciones atadas a la cifra.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD.
 *
 * LA TARJETA: «Visa» con saldo $600.00 al 24% anual
 * (2400 bps): su interés del mes = 600 × 0.24 / 12 =
 * $12.00. Es la tasa más alta (y la única) anotada.
 *
 * EL AÑO: Salario +$1,500.00 en octubre (día 5). Impuestos
 * pagados en 2026: $200.00 en marzo y $150.00 en octubre
 * → $350.00 en 2 líneas.
 *
 * EL MES EN CURSO (octubre): Renta −$450.00 (la vivienda
 * anotada), Súper −$250.00, Farmacia −$80.00 (salud),
 * Impuestos −$150.00, Apartado −$100.00 a Emergencia.
 * Apartados de agosto y septiembre: $100.00 cada mes →
 * EL STOCK de ahorro = $300.00. */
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
  l.settings.display = "USD";
  l = putCard(l, { id: "visa", name: "Visa", issuer: "", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 200000, dueDay: 15, aprBps: 2400, autopay: null, rewards: "", snaps: [
    { on: "2026-10-20", at: "2026-10-20T12:00:00.000Z", balanceMinor: 60000, minMinor: 2000, src: "manual" },
  ] });
  l.months["2026-03"] = { lines: [
    line({ id: "imp-mar", kind: "expense-fixed", concept: "Impuestos", amountMinor: -20000, categoryId: "f-gobierno", subId: "", bookedOn: "2026-03-15", monthKey: "2026-03" }),
  ]};
  for (const mk of ["2026-08", "2026-09"]) {
    l.months[mk] = { lines: [
      line({ id: `eme-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
    ]};
  }
  l.months[KEY] = { lines: [
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: -45000, categoryId: "f-casa", subId: "f.casa.renta", bookedOn: "2026-10-01", monthKey: KEY }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: -25000, categoryId: "f-alimentos", subId: "f.alimentos.despensa", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "far-oct", kind: "expense-fixed", concept: "Farmacia", amountMinor: -8000, categoryId: "v-personales", subId: "v.personales.salud", bookedOn: "2026-10-18", monthKey: KEY }),
    line({ id: "imp-oct", kind: "expense-fixed", concept: "Impuestos", amountMinor: -15000, categoryId: "f-gobierno", subId: "", bookedOn: "2026-10-15", monthKey: KEY }),
    line({ id: "eme-oct", kind: "expense-fixed", concept: "Apartado", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-10-10", monthKey: KEY }),
  ]};
  return l;
}

export const CIFRAS = { interesMes: "$12.00", saldoVisa: "$600.00", impuestosAno: "$350.00", stock: "$300.00", renta: "$450.00", salud: "$80.00" };
