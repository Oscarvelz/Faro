// EL LIBRO DE PUENTE (Regla de 50, familias) — la foto a mano.
//
// KEY 2026-10 · TODAY 2026-10-22 (jueves) · display USD · tasa 36.6243.
//
// El puente no contesta: LLEVA. Cada cifra de este libro vive en un
// área de la app, y la respuesta debe decir la cifra y llevar su
// puerta (target de askmap). Las cifras contadas a mano:
//   ahorros (bóveda banco, foto del 5 de octubre): $1,000.00
//   colchón: el piso de emergencia sale del stock sin declarar
//     (la bóveda es «cuenta», no colchón) — el veredicto del colchón
//     nombra su propio número; el banco fija la puerta, no la cifra.
//   súper de octubre: $250.00 (8) + $90.00 (14) = $340.00
//   remesas a Mamá: $170.00 (oct) + $150.00 (sep) = $320.00
//   Visa: saldo $200.00 · mínimo $25.00 · vence el 28 · tope $1,000.00
//   Internet (cuota): $49.99, bookedOn 28-sep, nextDue 28-oct
//   préstamo Banco: $500.00 tomado el 5-sep, cuota el día 20
//   gastos de septiembre (para «el mes pasado»): solo la remesa,
//     $150.00 — el flujo de septiembre es esa única salida.
//   calculadora: 250 + 175 = $425.00 · el 15% de 200 = $30.00
//   simulador: $100 al mes por un año = $1,200.00
import { createInitial } from "../src/lib/faro/defaults.ts";
import { addLoan } from "../src/lib/faro/loans.ts";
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
    line({ id: "rem-sep", kind: "expense-fixed", concept: "Remesa", amountMinor: 15000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: "2026-09-10", monthKey: "2026-09", to: "mama" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05" }),
    line({ id: "renta", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-03" }),
    line({ id: "super1", kind: "purchase", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-08" }),
    line({ id: "super2", kind: "purchase", concept: "Súper", amountMinor: 9000, categoryId: "f-alimentos", bookedOn: "2026-10-14" }),
    line({ id: "gas", kind: "purchase", concept: "Gasolina", amountMinor: 12000, categoryId: "v-transporte", bookedOn: "2026-10-10" }),
    line({ id: "internet", kind: "subscription", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", recurring: true, nextDue: "2026-10-28", bookedOn: "2026-09-28" }),
    line({ id: "rem-oct", kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: "2026-10-12", to: "mama" }),
    line({ id: "vault", kind: "expense-fixed", concept: "Banco", amountMinor: 0, categoryId: "f-ahorro", subId: "f.ahorro.banco", bookedOn: "2026-10-05", balanceMinor: 100000 }),
  ] };
  l.cards = [{ id: "visa", name: "Visa", issuer: "Banco", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 100000, dueDay: 28, aprBps: 0, autopay: null, rewards: "", snaps: [{ on: "2026-10-01", at: "2026-10-01T00:00:00.000Z", balanceMinor: 20000, minMinor: 2500, src: "manual" }] }];
  l = addLoan(l, { id: "loan-banco", lender: "Banco", who: "entity", kind: "plain", amountMinor: 50000, currency: "USD", aprBps: 0, takenOn: "2026-09-05", dueDay: 20, book: "fixed", note: "" });
  l = addRemitPerson(l, "Mamá", "mama").state;
  l.settings.display = "USD";
  l.settings.rateE4 = 366243;
  return l;
}

export const CIFRAS = {
  stock: 100000, superMes: 34000, remesasMama: 32000, visaSaldo: 20000, sepFlujo: 15000,
};
