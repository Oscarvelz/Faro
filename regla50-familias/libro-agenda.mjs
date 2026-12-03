// EL LIBRO DE AGENDA (Regla de 50, familias) — la foto a mano.
//
// KEY 2026-10 · TODAY 2026-10-22 (jueves) · display USD.
//
// La ventana de duesWindow, contada a mano (sin cota inferior: lo
// vencido entra; ordenada por fecha):
//   1. Luz (cuota)      2026-10-15 · $38.50   — VENCIDA
//   2. Banco (préstamo) 2026-10-20 · sin monto (el modelo no lo trae)
//   3. Internet (cuota) 2026-10-24 · $49.99
//   4. Visa (tarjeta)   2026-10-28 · $25.00 (el mínimo; saldo $200.00)
//   5. Carlos (me debe) 2026-10-30 · $100.00
//   6. Streaming        2026-11-03 · $15.00
//
// Ventanas por horizonte (hoy es jueves 22):
//   hoy (0) y mañana (1): [Luz, Banco]
//   pasado mañana (2), esta semana (al domingo 25), próximos 3 y 5
//   días: [Luz, Banco, Internet]
//   próximos 7 días (al 29): + Visa
//   este mes (al 31) y semana que viene (al 1 de nov): + Carlos (5)
//   14 días / dos semanas (al 5 de nov), 30, 31 días, un mes, un
//   año: las 6 — el veredicto nombra la primera y las piezas cortan
//   en 5, con nota «Y 1 más».
// En TODA ventana la primera es la Luz, $38.50.
//
// Fuera de la ventana: el pago de la Luz de septiembre (15 de
// septiembre, $36.50) vive en el libro para la vecina de recencia;
// no anuncia nada (su línea no trae nextDue).
import { createInitial } from "../src/lib/faro/defaults.ts";
import { addLoan } from "../src/lib/faro/loans.ts";
import { addLent } from "../src/lib/faro/debts.ts";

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
  l.months["2026-09"] = { lines: [
    line({ id: "luz-sep", kind: "expense-fixed", concept: "Luz", amountMinor: 3650, categoryId: "f-casa", bookedOn: "2026-09-15", monthKey: "2026-09", seriesId: "luz" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05" }),
    line({ id: "luz", kind: "expense-fixed", concept: "Luz", amountMinor: 3850, categoryId: "f-casa", bookedOn: "2026-10-15", nextDue: "2026-10-15", seriesId: "luz", recurring: true }),
    line({ id: "internet", kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-10-24", nextDue: "2026-10-24", seriesId: "internet", recurring: true }),
  ] };
  l.months["2026-11"] = { lines: [
    line({ id: "streaming", kind: "expense-fixed", concept: "Streaming", amountMinor: 1500, categoryId: "v-entretenimiento", bookedOn: "2026-11-03", nextDue: "2026-11-03", seriesId: "streaming", recurring: true, monthKey: "2026-11" }),
  ] };
  l.cards = [{ id: "visa", name: "Visa", issuer: "Banco", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 100000, dueDay: 28, aprBps: 0, autopay: null, rewards: "", snaps: [{ on: "2026-10-01", at: "2026-10-01T00:00:00.000Z", balanceMinor: 20000, minMinor: 2500, src: "manual" }] }];
  l = addLoan(l, { id: "loan-banco", lender: "Banco", who: "entity", kind: "plain", amountMinor: 50000, currency: "USD", aprBps: 0, takenOn: "2026-09-05", dueDay: 20, book: "fixed", note: "" });
  l = addLent(l, { id: "len-carlos", person: "Carlos", kind: "plain", amountMinor: 10000, currency: "USD", aprBps: 0, startedOn: "2026-10-01", dueOn: "2026-10-30", note: "" });
  l.settings.display = "USD";
  return l;
}

export const CIFRAS = {
  luz: 3850, internet: 4999, visaMin: 2500, carlos: 10000, streaming: 1500,
};
