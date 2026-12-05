// @ts-nocheck — módulo de trabajo de la granja de bancos; lo importa un test de la app desde la 1.3.611 y no forma parte del programa de tipos.
// EL LIBRO DE SEGUIMIENTO (Regla de 50, familias) — la foto a mano.
//
// KEY 2026-10 · TODAY 2026-10-22 (jueves) · display USD · tasa 36.6243.
//
// El seguimiento no contesta una pregunta suelta: sigue la anterior
// cambiando UN eje. Este libro trae dos meses contados a mano para
// que cada eje tenga su cifra esperada:
//   súper:        octubre $340.00 (250 + 90) · septiembre $200.00
//   gasolina:     octubre $120.00 · septiembre $100.00
//   renta:        $450.00 en cada mes (f-casa)
//   zapatos:      octubre $80.00 (ropa)
//   internet:     cuota $49.99, nextDue 28-oct (vive en la cubeta de
//                 octubre, como en el libro de la ola 2)
//   remesa Mamá:  octubre $170.00 · septiembre $150.00
//   TOTAL de salidas: octubre $1,209.99 · septiembre $900.00
//   sin la renta:     octubre $759.99 · septiembre $450.00
//   ahorros (bóveda banco, foto del 5 de octubre): $1,000.00
//   Carlos (préstamo dado, sin abonos): me debe $300.00
//   Visa: saldo $200.00 · mínimo $25.00 · vence el 28
//   salario: $1,500.00 en cada mes
import { createInitial } from "../src/lib/faro/defaults.ts";
import { addLoan } from "../src/lib/faro/loans.ts";
import { addLent } from "../src/lib/faro/debts.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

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
  const ahorro = l.structure.categories.find((c) => c.id === "f-ahorro");
  ahorro.subs.push({ id: "f.ahorro.banco", nameKey: "f.ahorro.banco", customName: "Banco", icon: "vault:banco", hidden: false, order: 10 });
  l.months["2026-09"] = { lines: [
    line({ id: "sal-sep", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05", monthKey: "2026-09" }),
    line({ id: "renta-sep", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-09-03", monthKey: "2026-09" }),
    line({ id: "super-sep", kind: "purchase", concept: "Súper", amountMinor: 20000, categoryId: "f-alimentos", bookedOn: "2026-09-08", monthKey: "2026-09" }),
    line({ id: "gas-sep", kind: "purchase", concept: "Gasolina", amountMinor: 10000, categoryId: "f-transporte", bookedOn: "2026-09-10", monthKey: "2026-09" }),
    line({ id: "rem-sep", kind: "expense-fixed", concept: "Remesa", amountMinor: 15000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: "2026-09-10", monthKey: "2026-09", to: "mama" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05" }),
    line({ id: "renta", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-03" }),
    line({ id: "super1", kind: "purchase", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-08" }),
    line({ id: "super2", kind: "purchase", concept: "Súper", amountMinor: 9000, categoryId: "f-alimentos", bookedOn: "2026-10-14" }),
    line({ id: "zap", kind: "purchase", concept: "Zapatos", amountMinor: 8000, categoryId: "ropa", bookedOn: "2026-10-15" }),
    line({ id: "gas", kind: "purchase", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: "2026-10-10" }),
    line({ id: "internet", kind: "subscription", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", recurring: true, nextDue: "2026-10-28", bookedOn: "2026-09-28" }),
    line({ id: "rem-oct", kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: "2026-10-12", to: "mama" }),
    line({ id: "vault", kind: "expense-fixed", concept: "Banco", amountMinor: 0, categoryId: "f-ahorro", subId: "f.ahorro.banco", bookedOn: "2026-10-05", balanceMinor: 100000 }),
  ] };
  l.cards = [{ id: "visa", name: "Visa", issuer: "Banco", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 100000, dueDay: 28, aprBps: 0, autopay: null, rewards: "", snaps: [{ on: "2026-10-01", at: "2026-10-01T00:00:00.000Z", balanceMinor: 20000, minMinor: 2500, src: "manual" }] }];
  l = addLoan(l, { id: "loan-banco", lender: "Banco", who: "entity", kind: "plain", amountMinor: 50000, currency: "USD", aprBps: 0, takenOn: "2026-09-05", dueDay: 20, book: "fixed", note: "" });
  l = addLent(l, { id: "lent-carlos", person: "Carlos", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-09-01", dueOn: "2026-12-01", note: "" });
  l = addRemitPerson(l, "Mamá", "mama").state;
  l.settings.display = "USD";
  l.settings.rateE4 = 366243;
  return l;
}

export const CIFRAS = {
  superOct: 34000, superSep: 20000, gasOct: 12000, gasSep: 10000,
  totalOct: 120999, totalSep: 90000, sinRentaOct: 75999, sinRentaSep: 45000,
  remOct: 17000, remSep: 15000, stock: 100000, carlos: 30000, visaSaldo: 20000,
};
