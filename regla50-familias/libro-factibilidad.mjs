import { createInitial } from "../src/lib/faro/defaults.ts";
import { addLent } from "../src/lib/faro/debts.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

/* EL LIBRO DE FACTIBILIDAD — la prueba sobre lo anotado (Ola 29).
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · tasa 36.6243.
 *
 * Octubre, el escenario: Salario +$1,500.00 (5 oct), Renta −$450.00
 * (1 oct, f-casa), Súper −$250.00 (10 oct, f-alimentos), Gasolina
 * −$120.00 (15 oct, f-transporte) y la cuota de Internet −$49.99
 * asentada el 28 de septiembre con su línea en el mes (monthKey
 * 2026-10) y nextDue el 28 de octubre: ya está contada en la queda
 * y la prueba la nombra, no la camina.
 * QUEDA DE OCTUBRE = 150000 − (45000+25000+12000+4999) = $630.01.
 *
 * Lo programado que camina: la Cuota del carro, −$700.00, su línea
 * vive en septiembre (monthKey 2026-09, asentada el 30 de
 * septiembre) con nextDue el 30 de octubre y cadencia mensual — la
 * queda de octubre NO la trae, la prueba sí. Y Carlos, a quien se le
 * prestaron $300.00, paga el 31 de octubre (+$300.00).
 *
 * EL PASEO DE OCTUBRE: 630.01 → 30 oct: −69.99 (el conflicto, la
 * Cuota del carro) → 31 oct: $230.01 (Carlos tapa el bache). El
 * problema es el día, no el mes. Punto bajo del mes: −$69.99 el 30.
 * Lo gastado del mes sin ahorro (para el ritmo): $869.99 en 22 días
 * → ritmo $39.55 al día · $276.81 a la semana.
 *
 * EL PUNTO BAJO DE 13 SEMANAS (solo lo programado): la Cuota vuelve
 * el 30 de noviembre y el 30 de diciembre; Internet vuelve el 28 de
 * noviembre y el 28 de diciembre (−$49.99). Cierres por semana:
 * 630.01 · 230.01 · 230.01 · 230.01 · 230.01 · −519.98 · −519.98 ·
 * −519.98 · −519.98 · −1,269.97 · −1,269.97 · −1,269.97 · −1,269.97.
 * La más baja es la 10 (24 al 30 de diciembre), empujada por la
 * Cuota del carro ($700.00).
 *
 * Agosto y septiembre traen su historia quieta (Salario, Súper y el
 * apartado a Emergencia de $100.00): el libro tiene meses, la prueba
 * no los camina. */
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
  for (const mk of ["2026-08", "2026-09"]) {
    l.months[mk] = { lines: [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `apa-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
    ] };
  }
  l.months["2026-09"].lines.push(
    line({ id: "cuo-sep", kind: "expense-fixed", concept: "Cuota del carro", amountMinor: 70000, categoryId: "f-transporte", bookedOn: "2026-09-30", monthKey: "2026-09", recurring: true, cadence: "monthly", nextDue: "2026-10-30" }),
  );
  l.months[KEY] = { lines: [
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05" }),
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", recurring: true }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10" }),
    line({ id: "gas-oct", kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: "2026-10-15" }),
    line({ id: "int-oct", kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", recurring: true, cadence: "monthly", nextDue: "2026-10-28" }),
  ] };
  l = addRemitPerson(l, "Mamá", "mama").state;
  l = addLent(l, { id: "len-carlos", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-10", dueOn: "2026-10-31", note: "" });
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}
