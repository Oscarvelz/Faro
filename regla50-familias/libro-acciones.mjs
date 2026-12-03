// Libro de la pasada de ACCIONES (Regla de 50, familia 22).
// La familia propone el hacer: la remesa a la persona, la
// conversión en la Mesa y dejarlo calculado en la bandeja —
// propone con los montos TRAÍDOS y no toca el libro; el libro
// existe para las vecinas (las remesas preguntadas, el
// hipotético sobre la queda, la tasa).
//
// LA FOTO DE MANO (KEY 2026-10, TODAY 2026-10-22, USD):
//   Salario +$1,500.00 (día 5) · Renta −$450.00 (día 1) ·
//   Súper −$250.00 (día 10) · Remesa a Mamá −$170.00 (día 3).
//   Queda del mes: $630.00 · enviado a Mamá: $170.00 (un mes
//   con envíos: el promedio de remesas es $170.00).
//   Personas de remesa: Mamá y Carlos. Tasa: 36.6243.
import { createInitial } from "../src/lib/faro/defaults.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";
export const CIFRAS = { salario: 150000, renta: 45000, super: 25000, remesa: 17000, queda: 63000 };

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
  l.settings.display = "USD";
  l.settings.rateE4 = 366243;
  l.months[KEY] = { lines: [
    line({ id: "sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, categoryId: "f-ingresos", bookedOn: "2026-10-05" }),
    line({ id: "ren", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01" }),
    line({ id: "sup", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10" }),
    line({ id: "rem1", kind: "expense-fixed", concept: "Remesa a Mamá", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", to: "mama", bookedOn: "2026-10-03" }),
  ] };
  l = addRemitPerson(l, "Mamá", "mama").state;
  l = addRemitPerson(l, "Carlos", "carlos").state;
  return l;
}
