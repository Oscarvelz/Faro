/* LIBRO DE FRECUENCIA — el libro mínimo de la familia
 * FRECUENCIA, escrito a mano (Regla de 50, programa de
 * cobertura).
 *
 * FOTO DEL LIBRO (KEY 2026-10, TODAY 2026-10-22, USD):
 * - Súper: 4 líneas (8 ago $200.00, 8 sep $250.00, 20 sep
 *   $90.00, 10 oct $180.00). Conteo: septiembre 2 veces
 *   ($340.00), octubre 1 vez ($180.00). Cadencia: del 8 de
 *   agosto al 10 de octubre van 63 días entre 4 fechas —
 *   cada 21 días.
 * - Renta: 3 líneas (1 ago, 1 sep, 1 oct, $450.00 cada
 *   una). Cadencia: 61 días entre 3 fechas — cada 31 días.
 *   Conteo de octubre: 1 vez.
 * - Salario: entró el 5 de cada mes ($1,500.00).
 * - Suscripciones: «Música» $10.00 (15 sep, vence 15 oct;
 *   15 oct, vence 15 nov) y «Gimnasio» $30.00 (SOLO el 2 de
 *   septiembre, vence 2 de octubre): la lista del mes en
 *   curso solo ve «Música»; la del libro entero ve las dos.
 * - Zapatos: una sola línea (12 oct, $80.00): sin cadencia.
 * - Duplicados de octubre: «Café» $5.00 dos veces (3 y 17).
 * - El gasto más frecuente: «Súper», 4 veces, $720.00.
 * - El día fuerte: el sábado, $840.00 (Renta 450 + Súper
 *   200 + Súper 180 + Café 5 + Café 5); el martes le sigue
 *   con $710.00. */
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
  cafe: (id, on) => line({}, { id, on, concept: "Café", categoryId: "f-otros", kind: "purchase", amountMinor: 500 }),
  zapatos: (id, on) => line({}, { id, on, concept: "Zapatos", categoryId: "f-otros", kind: "purchase", amountMinor: 8000 }),
  musica: (id, on, nextDue) => line({}, { id, on, concept: "Música", categoryId: "f-ocio", kind: "subscription", amountMinor: 1000, nextDue }),
  gimnasio: (id, on, nextDue) => line({}, { id, on, concept: "Gimnasio", categoryId: "f-salud", kind: "subscription", amountMinor: 3000, nextDue }),
};

export function fixture() {
  let l = createInitial("es", "claro");
  l.settings.display = "USD";
  const buckets = {
    "2026-08": [
      L.renta("fr-a1", "2026-08-01"), L.salario("fr-a2", "2026-08-05"),
      L.super("fr-a3", "2026-08-08", 20000),
    ],
    "2026-09": [
      L.renta("fr-s1", "2026-09-01"), L.gimnasio("fr-s2", "2026-09-02", "2026-10-02"),
      L.salario("fr-s3", "2026-09-05"), L.super("fr-s4", "2026-09-08", 25000),
      L.musica("fr-s5", "2026-09-15", "2026-10-15"), L.super("fr-s6", "2026-09-20", 9000),
    ],
    "2026-10": [
      L.renta("fr-o1", "2026-10-01"), L.cafe("fr-o2", "2026-10-03"),
      L.salario("fr-o3", "2026-10-05"), L.super("fr-o4", "2026-10-10", 18000),
      L.zapatos("fr-o5", "2026-10-12"), L.musica("fr-o6", "2026-10-15", "2026-11-15"),
      L.cafe("fr-o7", "2026-10-17"),
    ],
  };
  l.months = {};
  for (const [k, lines] of Object.entries(buckets)) {
    l.months[k] = { lines: lines.map((x) => ({ ...x, monthKey: k })) };
  }
  return l;
}

export const CIFRAS = {
  superSepVeces: 2, superSepTotal: 34000, superOctVeces: 1, superOctTotal: 18000,
  cadenciaSuper: 21, cadenciaRenta: 31,
  frecuenteTotal: 72000, sabado: 84000,
};
