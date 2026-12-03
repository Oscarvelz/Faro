import { createInitial } from "../src/lib/faro/defaults.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

/* EL LIBRO DE FREE — el dinero libre sin tocar lo apartado.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD · tasa 36.6243.
 *
 * LA RESTA, PIEZA POR PIEZA (la forma de la familia):
 *   Saldo en cuentas $800.00 — la cuenta del banco, declarada
 *     con su foto de saldo (balanceMinor) el 1 de octubre en su
 *     sub de bóveda (f.ahorro.banco, icono «vault»).
 *   − Apartado del saldo $200.00 — el fondo de emergencia DEL
 *     SALDO: dos depósitos de $100.00 (septiembre y octubre)
 *     con su naturaleza «saldo» y su anfitriona la cuenta; lo
 *     comprometido (pledged) es su suma.
 *   − Vence en 14 días $49.99 — la cuota de Internet, su línea
 *     en el mes con nextDue el 28 de octubre (a 6 días).
 *   − Colchón por cubrir $0.00 — el piso de emergencia del
 *     fondo ($200.00) cabe entero en lo libre de su anfitriona
 *     ($800.00 − $0.00 de compromisos que no son de emergencia):
 *     floorShortfall = 200 − min(200, 800) = 0.
 *   = LIBRE $550.01.
 *
 * EL MES, PARA LAS VECINAS: Salario +$1,500.00 (5 oct), Renta
 * −$450.00 (1 oct), Súper −$250.00 (10 oct), Gasolina −$120.00
 * (15 oct), Internet −$49.99 (contada en el mes) y el depósito
 * del fondo −$100.00 (10 oct): QUEDA = 150000 − 96999 =
 * $530.01. El guardado total: $800.00 de la cuenta + $200.00
 * del fondo = $1,000.00.
 *
 * Agosto trae solo Salario y Súper; septiembre suma el primer
 * depósito del fondo. */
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
    ahorro.subs.push({ id: "f.ahorro.banco", nameKey: "f.ahorro.banco", customName: "Cuenta del banco", icon: "vault", hidden: false, order: 99 });
  }
  l.months["2026-08"] = { lines: [
    line({ id: "sal-ago", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-08-05", monthKey: "2026-08" }),
    line({ id: "sup-ago", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-08-10", monthKey: "2026-08" }),
  ] };
  l.months["2026-09"] = { lines: [
    line({ id: "sal-sep", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05", monthKey: "2026-09" }),
    line({ id: "sup-sep", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-09-10", monthKey: "2026-09" }),
    line({ id: "fdo-sep", kind: "expense-fixed", concept: "Fondo de emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-09-10", monthKey: "2026-09", fund: "saldo", fundHost: "f.ahorro.banco" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "cta-oct", kind: "expense-fixed", concept: "Cuenta del banco", amountMinor: 0, categoryId: "f-ahorro", subId: "f.ahorro.banco", bookedOn: "2026-10-01", balanceMinor: 80000 }),
    line({ id: "sal-oct", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05" }),
    line({ id: "ren-oct", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01", recurring: true }),
    line({ id: "sup-oct", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10" }),
    line({ id: "gas-oct", kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: "2026-10-15" }),
    line({ id: "fdo-oct", kind: "expense-fixed", concept: "Fondo de emergencia", amountMinor: 10000, categoryId: "f-ahorro", subId: "f.ahorro.emergencia", bookedOn: "2026-10-10", fund: "saldo", fundHost: "f.ahorro.banco" }),
    line({ id: "int-oct", kind: "expense-fixed", concept: "Internet", amountMinor: 4999, categoryId: "f-casa", subId: "f.casa.internet", bookedOn: "2026-09-28", recurring: true, cadence: "monthly", nextDue: "2026-10-28" }),
  ] };
  l = addRemitPerson(l, "Mamá", "mama").state;
  l.settings.display = "USD";
  l.settings.emergencyMonths = 3;
  l.settings.rateE4 = 366243;
  return l;
}

/* LAS CIFRAS DEL LIBRO: saldo $800.00 · apartado $200.00 ·
 * vence en 14 días $49.99 · colchón por cubrir $0.00 · libre
 * $550.01 · queda del mes $530.01 · guardado total $1,000.00. */
export const CIFRAS = {
  saldo: 80000, apartado: 20000, vence14: 4999, porCubrir: 0,
  libre: 55001, queda: 53001, guardado: 100000,
};
