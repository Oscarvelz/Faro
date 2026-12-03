// Libro de la pasada de CALCULADORA (Regla de 50, familia 21).
// La calculadora NO toca el libro: opera sobre los números
// TRAÍDOS. El libro existe para las vecinas (el hipotético
// camina sobre la queda, la historia suma el mes, el promedio
// lee el súper) y para que ninguna respuesta de la calculadora
// se disfrace con cifras del libro.
//
// LA FOTO DE MANO (KEY 2026-10, TODAY 2026-10-22, USD):
//   Salario +$1,500.00 (día 5) · Renta −$450.00 (día 1) ·
//   Súper −$250.00 (día 10).
//   Queda del mes: $800.00 · gastado sin la renta: $250.00 ·
//   promedio del súper: $250.00 (un solo mes en el libro).
//   Tasa: 36.6243 (100 dólares = C$3,662.43).
import { createInitial } from "../src/lib/faro/defaults.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";
export const CIFRAS = { salario: 150000, renta: 45000, super: 25000, queda: 80000 };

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
  l.settings.display = "USD";
  l.settings.rateE4 = 366243;
  l.months[KEY] = { lines: [
    line({ id: "sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, categoryId: "f-ingresos", bookedOn: "2026-10-05" }),
    line({ id: "ren", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01" }),
    line({ id: "sup", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10" }),
  ] };
  return l;
}
