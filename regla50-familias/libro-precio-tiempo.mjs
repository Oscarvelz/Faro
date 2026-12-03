/* LIBRO DE PRECIO-TIEMPO — el libro mínimo de la familia
 * PRECIO-TIEMPO, escrito a mano (Regla de 50, programa de
 * cobertura).
 *
 * FOTO DEL LIBRO (KEY 2026-10, TODAY 2026-10-22, USD):
 * - Salario $1,500.00 el 5 de cada mes (ago, sep, oct):
 *   ingreso promedio $1,500.00 → el día $50.00 (mes de 30)
 *   y la hora $6.25 (día de 8).
 * - Renta $450.00 el 1 de cada mes: su precio en tiempo =
 *   9.0 días.
 * - Internet $49.99 (10 oct): 1.0 día · 8.3 horas.
 * - Zapatos $80.00 (12 oct): 1.6 días · 13.3 horas.
 * - Súper: 8 sep $250.00 y 10 oct $180.00 — su línea
 *   típica $215.00: 4.3 días.
 * - Un carro de $5,000 traído en la pregunta: 100.0 días. */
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
  internet: (id, on) => line({}, { id, on, concept: "Internet", categoryId: "f-otros", kind: "bill", amountMinor: 4999 }),
  zapatos: (id, on) => line({}, { id, on, concept: "Zapatos", categoryId: "f-otros", kind: "purchase", amountMinor: 8000 }),
};

export function fixture() {
  let l = createInitial("es", "claro");
  l.settings.display = "USD";
  const buckets = {
    "2026-08": [L.renta("pt-a1", "2026-08-01"), L.salario("pt-a2", "2026-08-05")],
    "2026-09": [L.renta("pt-s1", "2026-09-01"), L.salario("pt-s2", "2026-09-05"), L.super("pt-s3", "2026-09-08", 25000)],
    "2026-10": [
      L.renta("pt-o1", "2026-10-01"), L.salario("pt-o2", "2026-10-05"),
      L.super("pt-o3", "2026-10-10", 18000), L.internet("pt-o4", "2026-10-10"),
      L.zapatos("pt-o5", "2026-10-12"),
    ],
  };
  l.months = {};
  for (const [k, lines] of Object.entries(buckets)) {
    l.months[k] = { lines: lines.map((x) => ({ ...x, monthKey: k })) };
  }
  return l;
}

export const CIFRAS = {
  dia: 5000, hora: 625,
  zapatosDias: 1.6, zapatosHoras: 12.8,
  internetDias: 1.0, internetHoras: 8.0,
  rentaDias: 9.0, carroDias: 100.0, superDias: 4.3,
};
