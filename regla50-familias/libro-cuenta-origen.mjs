import { createInitial } from "../src/lib/faro/defaults.ts";

/* EL LIBRO DE CUENTA-ORIGEN — de qué cuenta sale un dinero.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD.
 *
 * DOS CUENTAS ANFITRIONAS (subs bóveda de Ahorro):
 *   Cuenta del banco (f.ahorro.banco): saldo $800.00 (su foto
 *     de saldo del 1 de octubre). Sobre ella monta el fondo
 *     de emergencia DEL SALDO: dos depósitos de $100.00
 *     (septiembre y octubre) con naturaleza «saldo» y
 *     anfitriona la cuenta — lo comprometido es $200.00.
 *     LIBRE DEL BANCO = 800 − 200 = $600.00.
 *   Vaquita (f.ahorro.vaquita): saldo $150.00, sin amarres.
 *     LIBRE DE LA VAQUITA = $150.00.
 *
 * LA FOTO DE LA FAMILIA:
 *   $20, $50, $100 → las dos cubren: la familia PREGUNTA de
 *     vuelta con las dos opciones y su libre.
 *   $200, $450, $500 → solo el banco: lo nombra con $600.
 *   $700, $1,000 → ninguna cubre sin tocar lo apartado: se
 *     dice antes de sugerir ninguna.
 *   Sin monto → pide el monto (need-amount), no recomienda
 *     una cuenta en el vacío.
 *
 * EL MES, PARA LAS VECINAS: Salario +$1,500 (5 oct), Renta
 * −$450 (1 oct), Súper −$250 (10 oct), Internet −$49.99
 * (vence el 28). El guardado total: $800 + $150 de cuentas
 * y el fondo ya contado dentro del banco. */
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
  if (ahorro && !ahorro.subs.some((s) => s.id === "f.ahorro.banco")) {
    ahorro.subs.push({ id: "f.ahorro.banco", nameKey: "f.ahorro.banco", customName: "Cuenta del banco", icon: "vault", hidden: false, order: 98 });
  }
  if (ahorro && !ahorro.subs.some((s) => s.id === "f.ahorro.vaquita")) {
    ahorro.subs.push({ id: "f.ahorro.vaquita", nameKey: "f.ahorro.vaquita", customName: "Vaquita", icon: "vault", hidden: false, order: 99 });
  }
  l.months["2026-09"] = { lines: [
    line({ id: "sal-sep", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05", monthKey: "2026-09" }),
    line({ id: "fdo-sep", kind: "expense-fixed", concept: "Fondo de emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-09-10", monthKey: "2026-09", fund: "saldo", fundHost: "f.ahorro.banco" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "cta-oct", kind: "expense-fixed", concept: "Cuenta del banco", amountMinor: 0, categoryId: "f-ahorro", subId: "f.ahorro.banco", bookedOn: "2026-10-01", balanceMinor: 80000 }),
    line({ id: "vaq-oct", kind: "expense-fixed", concept: "Vaquita", amountMinor: 0, categoryId: "f-ahorro", subId: "f.ahorro.vaquita", bookedOn: "2026-10-01", balanceMinor: 15000 }),
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05", monthKey: KEY }),
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", recurring: true, bookedOn: "2026-10-01", monthKey: KEY }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10", monthKey: KEY }),
    line({ id: "fdo-oct", kind: "expense-fixed", concept: "Fondo de emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-10-10", monthKey: KEY, fund: "saldo", fundHost: "f.ahorro.banco" }),
    line({ id: "int-oct", kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-10-28", monthKey: KEY, nextDue: "2026-10-28", recurring: true }),
  ] };
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  return l;
}
