import { createInitial } from "../src/lib/faro/defaults.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

/* EL LIBRO DE RECENCIA — lo último que pasó, por cada eje.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · tasa 36.6243.
 * Las fechas están puestas a mano para que cada «lo último»
 * tenga UNA sola respuesta, contable sin correr nada:
 *   Última paga: Salario, 5 de octubre, $1,500.00 (también
 *     5 de agosto y 5 de septiembre).
 *   Última compra: Café, 21 de octubre, $6.00.
 *   Última compra en el súper: Súper, 14 de octubre, $90.00
 *     (las otras: 10 de octubre $250.00, septiembre $250.00).
 *   Última remesa a Mamá: 3 de octubre, $170.00 (la otra:
 *     18 de septiembre, $170.00).
 *   Último pago de cuota: la cuota del préstamo, 15 de
 *     octubre, $68.26 (las otras: 15 de agosto y 15 de
 *     septiembre, el mismo monto).
 *   Último registro de todo el libro: el Café del 21.
 *   El mes de octubre, para las vecinas: entró $1,500.00,
 *   salió $1,254.26 (renta 450 + remesa 170 + súper 250 +
 *   súper 90 + gasolina 120 + café 6 + cuota 68.26 +
 *   apartado 100); queda $245.74.
 *   Guardado: $300.00 (tres apartados de $100.00). */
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
      line({ id: `cuo-${mk}`, kind: "expense-fixed", concept: "Cuota préstamo", amountMinor: 6826, categoryId: "f-deudas", bookedOn: `${mk}-15`, monthKey: mk, recurring: true, cadence: "monthly", nextDue: mk === KEY ? "2026-11-15" : `${mk}-15` }),
      line({ id: `apa-${mk}`, kind: "expense-fixed", concept: "Apartado", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: `${mk}-10`, monthKey: mk }),
    ] };
  }
  l.months["2026-09"].lines.push(
    line({ id: "sup-sep", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-09-10", monthKey: "2026-09" }),
    line({ id: "rem-sep", kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", to: "mama", bookedOn: "2026-09-18", monthKey: "2026-09" }),
  );
  l.months[KEY].lines.push(
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", monthKey: KEY, recurring: true }),
    line({ id: "rem-oct", kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", to: "mama", bookedOn: "2026-10-03", monthKey: KEY }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "sup-oct2", kind: "expense-fixed", concept: "Súper", amountMinor: 9000, categoryId: "f-alimentos", bookedOn: "2026-10-14", monthKey: KEY }),
    line({ id: "gas-oct", kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: "2026-10-15", monthKey: KEY }),
    line({ id: "cafe-oct", kind: "expense-fixed", concept: "Café", amountMinor: 600, categoryId: "f-alimentos", bookedOn: "2026-10-21", monthKey: KEY }),
  );
  l = addRemitPerson(l, "Mamá", "mama").state;
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}

/* LAS CIFRAS DEL LIBRO: última paga $1,500.00 (5 oct) ·
 * última compra $6.00 (Café, 21 oct) · último súper $90.00
 * (14 oct) · última remesa a Mamá $170.00 (3 oct) · última
 * cuota $68.26 (15 oct) · queda del mes $245.74 · guardado
 * $300.00. */
export const CIFRAS = {
  paga: 150000, compra: 600, super: 9000, remesa: 17000, cuota: 6826, queda: 24574, guardado: 30000,
};
