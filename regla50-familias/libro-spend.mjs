import { createInitial } from "../src/lib/faro/defaults.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

/* EL LIBRO DE SPEND — el chequeo de un gasto antes de hacerlo.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · tasa 36.6243.
 *
 * Octubre: Salario +$1,500.00 (5 oct), Renta −$450.00 (1 oct,
 * f-casa), Súper −$250.00 (10 oct, f-alimentos), Gasolina
 * −$120.00 (15 oct, f-transporte), el apartado a Emergencia
 * −$100.00 (10 oct, f.ahorro.emergencia) y la cuota de Internet
 * −$49.99 asentada el 28 de septiembre con su línea en el mes
 * (monthKey 2026-10) y nextDue el 28 de octubre: ya está contada
 * en la queda y vence dentro de la semana del chequeo (el 22,
 * a 6 días) — la nota del delegado la nombra.
 * QUEDA DE OCTUBRE = 150000 − (45000+25000+12000+10000+4999)
 * = $530.01.
 *
 * EL CHEQUEO, A MANO: gastar $100 → quedan $430.01 (sí);
 * $50 → $480.01 (sí); $530 → $0.01 (sí, al borde); $531 →
 * −$0.99 (no); $600 → −$69.99 (no, faltan $69.99). Sin cuotas
 * sin contar en el camino: el paseo del mes no trae conflicto
 * de día — el problema, cuando lo hay, es del mes entero.
 *
 * EL GUARDADO: el apartado de Emergencia suma $100.00 por mes
 * (agosto, septiembre, octubre) = $300.00 de stock, todo en la
 * clase sin-declarar del bolsillo de emergencia.
 *
 * Agosto y septiembre traen su historia quieta (Salario, Súper
 * y el apartado): el libro tiene meses, el chequeo no los usa. */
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
      line({ id: `sup-${mk}`, kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: `${mk}-10`, monthKey: mk }),
      line({ id: `apa-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
    ] };
  }
  l.months[KEY].lines.push(
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: KEY, recurring: true }),
    line({ id: "gas-oct", kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: "2026-10-15", monthKey: KEY }),
    line({ id: "int-oct", kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", monthKey: KEY, recurring: true, cadence: "monthly", nextDue: "2026-10-28" }),
  );
  l = addRemitPerson(l, "Mamá", "mama").state;
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}

/* LAS CIFRAS DEL LIBRO, para fijar las respuestas a mano:
 * queda del mes $530.01 · con $100 → $430.01 · con $50 →
 * $480.01 · con $530 → $0.01 · con $531 → −$0.99 · con $600 →
 * −$69.99 · vencen esta semana $49.99 (Internet, 28 oct) ·
 * guardado $300.00 (emergencia). */
export const CIFRAS = {
  queda: 53001, con100: 43001, con50: 48001, con530: 1, con531: -99,
  con600: -6999, faltan600: 6999, semana: 4999, guardado: 30000,
};
