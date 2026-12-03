/* LIBRO DE PROMEDIO — la foto calculada a mano.
 * KEY 2026-10 · TODAY 2026-10-22 (día 22 de 31; quedan 10 días,
 * hoy incluido) · USD · tasa 36.6243.
 *
 * Tres meses anotados, con la media y la mediana DISTINTAS a
 * propósito (la media no es la mediana y el mes en curso no es
 * ninguna de las dos):
 *   Agosto:    entró $1,500.00 · salió $700.00 (Renta $450 el 1,
 *              Súper $200 el 8, Farmacia $50 el 20) · Apartado $200.
 *   Septiembre: entró $1,500.00 · salió $800.00 (Renta $450 el 1,
 *              Súper $250 el 8, Salida $100 el 25) · Apartado $200.
 *   Octubre:   entró $1,500.00 (el 5) · va saliendo $710.00
 *              (Renta $450 el 1, Súper $180 el 10, Zapatos $80
 *              el 12) · Apartado $200 (el 15).
 *
 * LAS CIFRAS DE LA FAMILIA:
 *   Promedio medido (monthlyAvgSpend, todos los meses):
 *     total $2,210.00 ÷ 3 meses = $736.67.
 *   Promedio del súper: $630.00 ÷ 3 = $210.00 (3 líneas).
 *   Promedio de la renta: $1,350.00 ÷ 3 = $450.00.
 *   Ritmo diario de octubre: $710.00 ÷ 22 días = $32.27.
 *   Ritmo del súper: $180.00 ÷ 22 = $8.18.
 *   Gasto seguro de hoy: queda $590.00 (1,500 − 710 − 200)
 *     ÷ 10 días = $59.00.
 *   Mes típico (la mediana de costoVidaAnswer): salidas
 *     700 · 800 · 710 → $710.00; entradas 1,500 × 3 → $1,500.00.
 *   ¿Me alcanza?: $1,500.00 − $710.00 = $790.00 libres.
 *   La parte de la renta: $450.00 ÷ $1,500.00 = 30% ($30 de
 *     cada $100). La del súper: $210.00 ÷ $1,500.00 = 14%.
 *   El tramo de síntesis (la vecina): septiembre al día 22
 *     suma $700.00 (450 + 250); octubre va en $710.00.
 *   El guardado (la vecina de ahorros): $200 × 3 = $600.00.
 */
import { createInitial } from "../src/lib/faro/defaults.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

export const CIFRAS = {
  promedioMes: 73667, promedioSuper: 21000, promedioRenta: 45000,
  ritmoDia: 3227, ritmoSuper: 818, seguroHoy: 5900, queda: 59000,
  tipicoOut: 71000, tipicoIn: 150000, libreTipico: 79000,
  gastoOctubre: 71000, tramoSeptiembre: 70000, guardado: 60000,
};

function line(l, partial) {
  return {
    id: partial.id, seriesId: partial.id, concept: "", detail: "",
    categoryId: "f-otros", subId: null, kind: "purchase", currency: "USD",
    amountMinor: 0, on: partial.on, bookedOn: partial.on, active: true, fundId: null,
    fundHost: null, loanId: null, lentId: null, to: null,
    ...l, ...partial, bookedOn: partial.on,
  };
}

export function fixture() {
  const l = createInitial("es", "claro");
  l.settings.display = "USD";
  l.settings.rateE4 = 366243;
  const months = {
    "2026-08": [
      line(l, { id: "pm-a-sal", concept: "Salario", categoryId: "f-ingresos", kind: "income-fixed", amountMinor: 150000, on: "2026-08-05" }),
      line(l, { id: "pm-a-ren", concept: "Renta", categoryId: "f-casa", kind: "bill", amountMinor: 45000, on: "2026-08-01" }),
      line(l, { id: "pm-a-sup", concept: "Súper", categoryId: "f-alimentos", kind: "purchase", amountMinor: 20000, on: "2026-08-08" }),
      line(l, { id: "pm-a-far", concept: "Farmacia", categoryId: "f-salud", kind: "purchase", amountMinor: 5000, on: "2026-08-20" }),
      line(l, { id: "pm-a-apa", concept: "Apartado", categoryId: "f-ahorro", subId: "f.ahorro.apartado", kind: "transfer", amountMinor: 20000, on: "2026-08-15" }),
    ],
    "2026-09": [
      line(l, { id: "pm-s-sal", concept: "Salario", categoryId: "f-ingresos", kind: "income-fixed", amountMinor: 150000, on: "2026-09-05" }),
      line(l, { id: "pm-s-ren", concept: "Renta", categoryId: "f-casa", kind: "bill", amountMinor: 45000, on: "2026-09-01" }),
      line(l, { id: "pm-s-sup", concept: "Súper", categoryId: "f-alimentos", kind: "purchase", amountMinor: 25000, on: "2026-09-08" }),
      line(l, { id: "pm-s-sal2", concept: "Salida", categoryId: "f-otros", kind: "purchase", amountMinor: 10000, on: "2026-09-25" }),
      line(l, { id: "pm-s-apa", concept: "Apartado", categoryId: "f-ahorro", subId: "f.ahorro.apartado", kind: "transfer", amountMinor: 20000, on: "2026-09-15" }),
    ],
    "2026-10": [
      line(l, { id: "pm-o-sal", concept: "Salario", categoryId: "f-ingresos", kind: "income-fixed", amountMinor: 150000, on: "2026-10-05" }),
      line(l, { id: "pm-o-ren", concept: "Renta", categoryId: "f-casa", kind: "bill", amountMinor: 45000, on: "2026-10-01" }),
      line(l, { id: "pm-o-sup", concept: "Súper", categoryId: "f-alimentos", kind: "purchase", amountMinor: 18000, on: "2026-10-10" }),
      line(l, { id: "pm-o-zap", concept: "Zapatos", categoryId: "f-otros", kind: "purchase", amountMinor: 8000, on: "2026-10-12" }),
      line(l, { id: "pm-o-apa", concept: "Apartado", categoryId: "f-ahorro", subId: "f.ahorro.apartado", kind: "transfer", amountMinor: 20000, on: "2026-10-15" }),
    ],
  };
  for (const [k, lines] of Object.entries(months)) l.months[k] = { lines: lines.map((x) => ({ ...x, monthKey: k })) };
  return l;
}
