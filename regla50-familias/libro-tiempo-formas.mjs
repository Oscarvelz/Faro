// @ts-nocheck — módulo de trabajo de la granja de bancos.
// EL LIBRO DEL TIEMPO (ola 678) — la misma pregunta con la ventana movida.
//
// KEY 2026-10 · TODAY 2026-10-22 (jueves; la semana corre del lunes 19
// al domingo 25) · display USD · tasa 36.6243.
//
// Cuentas a mano:
//   semana (19–22, hasta hoy): entró $200.00 (Trabajo extra, 20-oct) ·
//     salió $150.00 (Súper $90 el 20 + Gasolina $60 el 21) · deja $50.00
//   año (ene–oct, lo anotado): entró $3,200.00 (1,500 + 1,500 + 200) ·
//     salió $1,470.00 (450 sep + 1,020 oct) · deja $1,730.00
//   conteo de salidas (expense|subscription, sin rol ahorro):
//     semana 2 · octubre 5 · el año 6
import { createInitial } from "../src/lib/faro/defaults.ts";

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
  const l = createInitial("es", "oscuro");
  l.months["2026-09"] = { lines: [
    line({ id: "sal-sep", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05", monthKey: "2026-09" }),
    line({ id: "renta-sep", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-09-03", monthKey: "2026-09" }),
  ] };
  l.months[KEY] = { lines: [
    line({ id: "sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05" }),
    line({ id: "extra", kind: "income-variable", concept: "Trabajo extra", amountMinor: 20000, bookedOn: "2026-10-20" }),
    line({ id: "renta", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-03" }),
    line({ id: "super1", kind: "expense-variable", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-08" }),
    line({ id: "super2", kind: "expense-variable", concept: "Súper", amountMinor: 9000, categoryId: "f-alimentos", bookedOn: "2026-10-20" }),
    line({ id: "gas", kind: "expense-variable", concept: "Gasolina", amountMinor: 6000, categoryId: "f-transporte", bookedOn: "2026-10-21" }),
    line({ id: "rem-oct", kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: "2026-10-12", to: "mama" }),
  ] };
  l.settings.display = "USD";
  l.settings.rateE4 = 366243;
  return l;
}
