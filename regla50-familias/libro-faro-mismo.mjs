/* LIBRO DE FARO-MISMO — la familia responde desde el mapa
 * de funciones y la tabla cerrada del cómo, no desde el
 * libro; el libro solo existe para que las vecinas de dinero
 * tengan algo que contar: un salario, un gasto, una remesa
 * y una tarjeta con saldo de octubre.
 * FOTO A MANO: entró $1,500.00 · salió $420.00 (Súper
 * $250.00 + Remesa $170.00) · queda $1,080.00 · la Visa debe
 * $300.00 (lectura del 20 de octubre).
 * KEY 2026-10 · TODAY 2026-10-22. */
import { createInitial } from "../src/lib/faro/defaults.ts";
import { putCard } from "../src/lib/faro/cards.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

let seq = 0;
function line(partial) {
  seq += 1;
  return {
    id: "fm-" + seq, active: true, concept: "", note: "",
    currency: "USD", subId: null, fund: null, fundHost: null,
    loanId: null, lentId: null, recurring: false, nextDue: null,
    seriesId: partial.id, to: null,
    ...partial,
  };
}

export function fixture() {
  let l = createInitial("es", "cyberpunk");
  l.settings.display = "USD";
  l.months[KEY] = { lines: [
    line({ id: "fm-sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, categoryId: "i-salario", monthKey: KEY, bookedOn: "2026-10-05" }),
    line({ id: "fm-sup", kind: "expense-variable", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", monthKey: KEY, bookedOn: "2026-10-10" }),
    line({ id: "fm-rem", kind: "expense-fixed", concept: "Remesa a Mamá", amountMinor: 17000, categoryId: "f-remesas", monthKey: KEY, bookedOn: "2026-10-12", to: "mama", subId: "f.remesas.envios" }),
  ]};
  l = putCard(l, { id: "visa", name: "Visa", issuer: "", mark: "", color: "", network: "visa", last4: "1234", currency: "USD", limitMinor: 200000, dueDay: 15, aprBps: 2400, autopay: null, rewards: "", snaps: [
    { on: "2026-10-20", at: "2026-10-20T12:00:00.000Z", balanceMinor: 30000, minMinor: 2000, src: "manual" },
  ] });
  return l;
}

export const CIFRAS = {};
