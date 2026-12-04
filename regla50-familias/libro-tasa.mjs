import { createInitial } from "../src/lib/faro/defaults.ts";

/* EL LIBRO DE TASA — la tasa de ahorro contra las dos varas.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · SIN guía
 * propia en Ajustes (la referencia publicada es la segunda
 * vara).
 *
 * Tres meses con ingreso, el apartado subiendo:
 *   2026-08: Salario +$1,500.00 (día 5) · apartado $150.00
 *     (Emergencia $100 + Retiro $50, día 10) → tasa 10%.
 *   2026-09: Salario +$1,500.00 · apartado $300.00
 *     (Emergencia $200 + Retiro $100) → tasa 20%.
 *   2026-10: Salario +$1,500.00 · apartado $450.00
 *     (Emergencia $300 + Retiro $150) → tasa 30%.
 * Renta −$450.00 (día 1) y Súper −$250.00 (día 10) cada mes:
 * no mueven la tasa (no son apartado ni ingreso), solo dan
 * cuerpo al mes.
 *
 * LA FOTO DE LA CABEZA (octubre, el mes en curso):
 *   tasa = 450 / 1500 = 30%.
 *   tendencia: subió desde el 20% de septiembre.
 *   la vara propia: (150+300+450) / (1500×3) = 900/4500
 *     = 20% → este mes va POR ENCIMA de su promedio.
 *   la vara publicada: 50·30·20 pone el ahorro en el 20%
 *     → está en esa marca o por encima. */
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
  l.settings.display = "USD";
  const apart = { "2026-08": [10000, 5000], "2026-09": [20000, 10000], "2026-10": [30000, 15000] };
  for (const mk of ["2026-08", "2026-09", "2026-10"]) {
    const [eme, ret] = apart[mk];
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `ren-${mk}`, kind: "expense-fixed", concept: "Renta", amountMinor: -45000, categoryId: "f-casa", subId: "f.casa.renta", bookedOn: `${mk}-01`, monthKey: mk }),
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: -25000, categoryId: "f-alimentos", subId: "f.alimentos.despensa", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `eme-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: eme, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `ret-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: ret, categoryId: "f-ahorro", subId: "f.ahorro.retiro", bookedOn: `${mk}-10`, monthKey: mk }),
    ]};
  }
  return l;
}

export const CIFRAS = { tasaOctubre: "30%", tasaSeptiembre: "20%", promedio: "20%", apartado: "$450.00", ingreso: "$1,500.00" };
