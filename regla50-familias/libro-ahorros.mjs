import { createInitial } from "../src/lib/faro/defaults.ts";
import { putCard } from "../src/lib/faro/cards.ts";
import { addLent } from "../src/lib/faro/debts.ts";

/* EL LIBRO DE AHORROS — cuánto hay, dónde y a qué ritmo.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · tasa 36.6243 ·
 * meses de colchón fijados en Ajustes: 3.
 *
 * Tres meses con la misma forma (agosto, septiembre, octubre):
 * Salario +$1,500.00 (día 5), Renta −$450.00 (día 1, f-casa),
 * Súper −$250.00 (día 10, f-alimentos), Gasolina −$120.00
 * (día 15, f-transporte), y dos apartados: Emergencia −$100.00
 * y Retiro −$50.00 (día 10, f-ahorro). La Meta nace en
 * septiembre: −$40.00 en septiembre y −$80.00 en octubre.
 *
 * EL STOCK (la caminata de savings.ts, sin declaraciones: cada
 * serie es la suma de sus depósitos): Emergencia $300.00 ·
 * Retiro $150.00 · Meta $120.00 · TOTAL $570.00. En cuentas no
 * hay nada ($0.00: el libro no trae cuentas con bóveda). El
 * colchón, sin declaraciones, es el total menos el retiro:
 * $420.00.
 *
 * EL FLUJO: agosto $150.00 · septiembre $190.00 · octubre
 * $230.00 → promedio $190.00 al mes. Lo que sale sin ahorro:
 * $820.00 cada mes; lo que entra: $1,500.00 cada mes; lo neto
 * típico (la mediana de 530, 490, 450): $490.00.
 *
 * EL COLCHÓN MEDIDO (readAdvisor): lo esencial de octubre es
 * la Renta, el Súper y la Gasolina: $820.00 al mes. La meta =
 * redondeo amable de 820 × 3 = $2,460.00. El colchón cubre
 * 420/820 = 0.5 meses de lo esencial contra la meta de 3.
 * El porcentaje del mes: 230/1500 = 15.3% de lo que entró.
 *
 * LA DEUDA DEL OTRO LADO: una Visa con saldo $600.00 al 24%
 * anual (2400 bps): su interés mensual es 600 × 0.24 / 12 =
 * $12.00. No trae líneas en los meses: no mueve ni la queda
 * ni lo esencial — solo pesa en «¿ahorros o deudas?».
 *
 * LA PERSONA DEL LIBRO: a Carlos se le prestaron $300.00
 * (vence el 1 de diciembre). No es ahorro ni deuda mía: solo
 * hace a Carlos una persona que el libro conoce, para que su
 * dinero — el de su cuenta — se declare ajeno y no se sirva
 * el mío como si fuera el suyo. */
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
      line({ id: `ren-${mk}`, kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: `${mk}-01`, monthKey: mk, recurring: true }),
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `gas-${mk}`, kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: `${mk}-15`, monthKey: mk }),
      line({ id: `eme-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `ret-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 5000, categoryId: "f-ahorro", subId: "f.ahorro.retiro", bookedOn: `${mk}-10`, monthKey: mk }),
    ] };
  }
  l.months["2026-09"].lines.push(
    line({ id: "met-sep", kind: "expense-fixed", concept: "Apartado", amountMinor: 4000, categoryId: "f-ahorro", subId: "f.ahorro.meta", bookedOn: "2026-09-12", monthKey: "2026-09" }),
  );
  l.months["2026-10"].lines.push(
    line({ id: "met-oct", kind: "expense-fixed", concept: "Apartado", amountMinor: 8000, categoryId: "f-ahorro", subId: "f.ahorro.meta", bookedOn: "2026-10-12", monthKey: "2026-10" }),
  );
  l = putCard(l, { id: "visa", name: "Visa", issuer: "", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 200000, dueDay: 15, aprBps: 2400, autopay: null, rewards: "", snaps: [
    { on: "2026-10-20", at: "2026-10-20T12:00:00.000Z", balanceMinor: 60000, minMinor: 2000, src: "manual" },
  ] });
  l = addLent(l, { id: "len-carlos", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-12-01", note: "" });
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}
