/* LIBRO DE COMPARAR — dos meses y un tercero para los
 * meses nombrados, con la foto calculada a mano.
 * KEY 2026-10 · TODAY 2026-10-22.
 *
 * SALIÓ TODO (sin ahorro, todas las líneas):
 *   agosto $950.00 · septiembre $929.99 · octubre
 *   $1,109.99. A igual tramo (día 22) los tres meses van
 *   completos: ninguna línea pasa del día 19. Es la
 *   misma cifra que summarize llama gasto en este libro.
 * TIENDAS (el ciudadano de las compras, líneas de clase
 *   purchase): agosto $350.00 · septiembre $280.00 ·
 *   octubre $410.00 — la canónica del registro pregunta
 *   por «tiendas» y ese es su significado asentado.
 * ENTRÓ: $1,500.00 de salario cada mes.
 * COMIDA (súper): sep $200.00 · oct $350.00.
 * TRANSPORTE (gasolina): sep $80.00 · oct $60.00.
 * DEUDA: un préstamo Banco de $800.00 sin pagos — debo
 *   menos de lo que gano ($1,500.00). */
import { createInitial } from "../src/lib/faro/defaults.ts";
import { addLoan } from "../src/lib/faro/loans.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

let seq = 0;
function line(partial) {
  seq += 1;
  return {
    id: "co-" + seq, active: true, concept: "", note: "",
    currency: "USD", subId: null, fund: null, fundHost: null,
    loanId: null, lentId: null, recurring: false, nextDue: null,
    seriesId: partial.id, to: null,
    ...partial,
  };
}
const L = (id, kind, concept, amountMinor, categoryId, monthKey, bookedOn, extra = {}) =>
  line({ id, kind, concept, amountMinor, categoryId, monthKey, bookedOn, ...extra });

export function fixture() {
  let l = createInitial("es", "cyberpunk");
  l.settings.display = "USD";
  l.months["2026-08"] = { lines: [
    L("co-a1", "income-fixed", "Salario", 150000, "f-ingresos", "2026-08", "2026-08-01"),
    L("co-a2", "expense-fixed", "Renta", 60000, "f-casa", "2026-08", "2026-08-01", { subId: "f.casa.renta" }),
    L("co-a3", "purchase", "Súper", 30000, "f-alimentos", "2026-08", "2026-08-10"),
    L("co-a4", "purchase", "Gasolina", 5000, "f-transporte", "2026-08", "2026-08-12"),
  ]};
  l.months["2026-09"] = { lines: [
    L("co-s1", "income-fixed", "Salario", 150000, "f-ingresos", "2026-09", "2026-09-01"),
    L("co-s2", "expense-fixed", "Renta", 60000, "f-casa", "2026-09", "2026-09-01", { subId: "f.casa.renta" }),
    L("co-s3", "expense-fixed", "Internet", 4999, "f-casa", "2026-09", "2026-09-05", { subId: "f.casa.internet" }),
    L("co-s4", "purchase", "Súper", 20000, "f-alimentos", "2026-09", "2026-09-10"),
    L("co-s5", "purchase", "Gasolina", 8000, "f-transporte", "2026-09", "2026-09-15"),
  ]};
  l.months[KEY] = { lines: [
    L("co-o1", "income-fixed", "Salario", 150000, "f-ingresos", "2026-10", "2026-10-01"),
    L("co-o2", "expense-fixed", "Renta", 65000, "f-casa", "2026-10", "2026-10-01", { subId: "f.casa.renta" }),
    L("co-o3", "expense-fixed", "Internet", 4999, "f-casa", "2026-10", "2026-10-05", { subId: "f.casa.internet" }),
    L("co-o4", "purchase", "Súper", 26000, "f-alimentos", "2026-10", "2026-10-08"),
    L("co-o5", "purchase", "Gasolina", 6000, "f-transporte", "2026-10", "2026-10-12"),
    L("co-o6", "purchase", "Súper", 9000, "f-alimentos", "2026-10", "2026-10-19"),
  ]};
  l = addLoan(l, { id: "loan-banco", lender: "Banco", who: "", kind: "bank", amountMinor: 80000, currency: "USD", aprBps: 0, takenOn: "2026-08-15", dueDay: 5, book: "", note: "" });
  return l;
}

export const CIFRAS = {};
