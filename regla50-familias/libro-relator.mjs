/* LIBRO DE RELATOR — el libro mínimo de la familia RELATOR,
 * escrito a mano (Regla de 50, programa de cobertura).
 *
 * FOTO DEL LIBRO (KEY 2026-10, TODAY 2026-10-22, USD):
 * - Agosto 2026: cubeta VACÍA (el mes en blanco del registro).
 * - Septiembre 2026: entró $1,500.00; salió $890.00 (Renta
 *   $450.00 el 1, Súper $250.00 el 8, Súper $90.00 el 20,
 *   Salida $100.00 el 25); partida mayor Casa $450.00 (el 51%
 *   de lo que salió); línea mayor «Renta» $450.00; apartado
 *   $200.00 (ahorro, fuera del gasto).
 * - Octubre 2026 (el mes en curso): entró $1,500.00; salió
 *   $710.00 (Renta $450.00 el 1, Súper $180.00 el 10, Zapatos
 *   $80.00 el 12); partida mayor Casa $450.00 (el 63%); línea
 *   mayor «Renta» $450.00; apartado $200.00.
 * - El año 2026 anotado: entró $3,000.00, salió $1,600.00,
 *   Casa $900.00 (el 56%).
 * - Julio 2026 NO tiene cubeta: el relato de ese mes no se
 *   narra (la cesión de síntesis, 571). */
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
  salida: (id, on) => line({}, { id, on, concept: "Salida", categoryId: "f-otros", kind: "purchase", amountMinor: 10000 }),
  zapatos: (id, on) => line({}, { id, on, concept: "Zapatos", categoryId: "f-otros", kind: "purchase", amountMinor: 8000 }),
  apartado: (id, on) => line({}, { id, on, concept: "Apartado", categoryId: "f-ahorro", subId: "f.ahorro.apartado", kind: "transfer", amountMinor: 20000 }),
};

export function fixture() {
  let l = createInitial("es", "claro");
  l.settings.display = "USD";
  const buckets = {
    "2026-08": [],
    "2026-09": [
      L.renta("re-s1", "2026-09-01"), L.salario("re-s2", "2026-09-05"),
      L.super("re-s3", "2026-09-08", 25000), L.apartado("re-s4", "2026-09-15"),
      L.super("re-s5", "2026-09-20", 9000), L.salida("re-s6", "2026-09-25"),
    ],
    "2026-10": [
      L.renta("re-o1", "2026-10-01"), L.salario("re-o2", "2026-10-05"),
      L.super("re-o3", "2026-10-10", 18000), L.apartado("re-o4", "2026-10-15"),
      L.zapatos("re-o5", "2026-10-12"),
    ],
  };
  l.months = {};
  for (const [k, lines] of Object.entries(buckets)) {
    l.months[k] = { lines: lines.map((x) => ({ ...x, monthKey: k })) };
  }
  return l;
}

export const CIFRAS = {
  inSep: 150000, outSep: 89000, topSep: 45000,
  inOct: 150000, outOct: 71000, topOct: 45000,
  inYear: 300000, outYear: 160000, topYear: 90000,
};
