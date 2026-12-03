/* LIBRO DE REGLA — el libro mínimo de la familia REGLA,
 * escrito a mano (Regla de 50, programa de cobertura).
 *
 * FOTO DEL LIBRO (KEY 2026-10, TODAY 2026-10-22, USD):
 * - Octubre: Salario $1,500.00 (5 oct). Esenciales: Renta
 *   $450.00 (cuenta, 1 oct) y Súper $250.00 (compra,
 *   8 oct). Gustos: Zapatos $80.00 (12 oct) y Salida
 *   $120.00 (18 oct). Apartado $200.00 (15 oct).
 * - La lectura esperada, si los cubos se componen bien:
 *   necesidades $700.00 (el 47%), gustos $200.00 (el 13%),
 *   apartado $200.00 (el 13%) — contra 50 · 30 · 20.
 * - Agosto trae Salario, Renta y Súper $280.00: la Lectura
 *   clasifica lo esencial variable por su repetición, y sin
 *   el mes anterior el súper de septiembre se leería único.
 * - Septiembre (para la pregunta del mes pasado): Salario
 *   $1,500.00, Renta $450.00, Súper $300.00, Apartado
 *   $300.00: necesidades $750.00 (el 50%), gustos $0.00,
 *   apartado $300.00 (el 20%). */
import { createInitial } from "../src/lib/faro/defaults.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

function line(l, partial) {
  return {
    id: partial.id, seriesId: partial.id, concept: "", detail: "",
    categoryId: "f-otros", subId: null, kind: "purchase", currency: "USD",
    amountMinor: 0, on: partial.on, bookedOn: partial.on, active: true, fundId: null,
    fundHost: null, loanId: null, lentId: null, to: null,
    ...l, ...partial, bookedOn: partial.on,
  };
}

const L = {
  salario: (id, on) => line({}, { id, on, concept: "Salario", categoryId: "f-ingreso", kind: "income-fixed", amountMinor: 150000 }),
  renta: (id, on) => line({}, { id, on, concept: "Renta", categoryId: "f-casa", kind: "bill", amountMinor: 45000 }),
  super: (id, on, amt) => line({}, { id, on, concept: "Súper", categoryId: "f-alimentos", kind: "purchase", amountMinor: amt }),
  zapatos: (id, on) => line({}, { id, on, concept: "Zapatos", categoryId: "f-otros", kind: "purchase", amountMinor: 8000 }),
  salida: (id, on) => line({}, { id, on, concept: "Salida", categoryId: "f-ocio", kind: "purchase", amountMinor: 12000 }),
  apartado: (id, on, amt) => line({}, { id, on, concept: "Apartado", categoryId: "f-ahorro", subId: "f.ahorro.meta", kind: "transfer", amountMinor: amt }),
};

export function fixture() {
  let l = createInitial("es", "claro");
  l.settings.display = "USD";
  const buckets = {
    "2026-08": [
      L.renta("rg-a1", "2026-08-01"), L.salario("rg-a2", "2026-08-05"),
      L.super("rg-a3", "2026-08-08", 28000),
    ],
    "2026-09": [
      L.renta("rg-s1", "2026-09-01"), L.salario("rg-s2", "2026-09-05"),
      L.super("rg-s3", "2026-09-08", 30000), L.apartado("rg-s4", "2026-09-15", 30000),
    ],
    "2026-10": [
      L.renta("rg-o1", "2026-10-01"), L.salario("rg-o2", "2026-10-05"),
      L.super("rg-o3", "2026-10-08", 25000), L.zapatos("rg-o4", "2026-10-12"),
      L.apartado("rg-o5", "2026-10-15", 20000), L.salida("rg-o6", "2026-10-18"),
    ],
  };
  l.months = {};
  for (const [k, lines] of Object.entries(buckets)) {
    l.months[k] = { lines: lines.map((x) => ({ ...x, monthKey: k })) };
  }
  return l;
}

export const CIFRAS = {
  necesidades: 70000, gustos: 20000, apartado: 20000,
  sepNecesidades: 75000, sepApartado: 30000,
};
