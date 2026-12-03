import { createInitial } from "../src/lib/faro/defaults.ts";

/* EL LIBRO DE RESPALDO — el guardado medido en tiempo.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · tasa 36.6243 ·
 * meses de colchón fijados en Ajustes: 3.
 *
 * Tres meses con la misma forma (agosto, septiembre, octubre):
 * Salario +$1,500.00 (día 5), Renta −$400.00 (día 1, f-casa),
 * Súper −$200.00 (día 10, f-alimentos), Gasolina −$100.00
 * (día 15, f-transporte), y dos apartados: Emergencia −$100.00
 * y Retiro −$50.00 (día 10, f-ahorro). La Meta nace en
 * septiembre: −$50.00 en septiembre y −$60.00 en octubre.
 *
 * EL STOCK (la caminata de savings.ts, sin declaraciones):
 * Emergencia $300.00 · Retiro $150.00 · Meta $110.00 ·
 * TOTAL $560.00.
 *
 * EL RITMO (monthlyAvgSpend: lo que sale sin el ahorro,
 * promediado por los meses del libro): $700.00 cada mes
 * (400 + 200 + 100), tres meses → promedio $700.00.
 *
 * LA MEDIDA DE LA FAMILIA: 560 / 700 = 0.8 meses — el régimen
 * de la deuda heredada: el guardado no llega a un mes entero,
 * y el veredicto tiene que decirlo sin redondear a cero
 * («te dura unos 0 meses» era la forma rota). En días, al
 * mismo ritmo: 0.8 × 30 = 24 días. */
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
  for (const mk of ["2026-08", "2026-09", "2026-10"]) {
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `ren-${mk}`, kind: "expense-fixed", concept: "Renta", amountMinor: 40000, categoryId: "f-casa", bookedOn: `${mk}-01`, monthKey: mk, recurring: true }),
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: 20000, categoryId: "f-alimentos", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `gas-${mk}`, kind: "expense-fixed", concept: "Gasolina", amountMinor: 10000, categoryId: "f-transporte", bookedOn: `${mk}-15`, monthKey: mk }),
      line({ id: `eme-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `ret-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 5000, categoryId: "f-ahorro", subId: "f.ahorro.retiro", bookedOn: `${mk}-10`, monthKey: mk }),
    ] };
  }
  l.months["2026-09"].lines.push(
    line({ id: "met-sep", kind: "expense-fixed", concept: "Apartado", amountMinor: 5000, categoryId: "f-ahorro", subId: "f.ahorro.meta", bookedOn: "2026-09-12", monthKey: "2026-09" }),
  );
  l.months["2026-10"].lines.push(
    line({ id: "met-oct", kind: "expense-fixed", concept: "Apartado", amountMinor: 6000, categoryId: "f-ahorro", subId: "f.ahorro.meta", bookedOn: "2026-10-12", monthKey: "2026-10" }),
  );
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}
