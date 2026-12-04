/* LIBRO DE ESTACIONALIDAD — el libro mínimo de la
 * familia ESTACIONALIDAD, escrito a mano (Regla de 50,
 * programa de cobertura).
 *
 * FOTO DEL LIBRO (TODAY 2026-10-22, USD): cuatro meses
 * anotados con gasto, cada uno con su total cerrado a
 * mano:
 * - 2026-07: Súper $200.00 → el mes suma $200.00
 * - 2026-08: Súper $300.00 → el mes suma $300.00
 * - 2026-09: Súper $500.00 + Gasolina $100.00 → $600.00
 *   (el mes más fuerte; en el súper solo, $500.00)
 * - 2026-10 (el en curso): Súper $250.00 → $250.00
 * La media por mes anotado: $1,350.00 entre 4 = $337.50;
 * septiembre corre $262.50 por encima. En el súper: la
 * media es $312.50 y septiembre también manda. El mes
 * más suave es julio, $200.00. */
import { createInitial } from "../src/lib/faro/defaults.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

export function fixture() {
  const l = createInitial("es", "claro");
  l.settings.display = "USD";
  const line = (id, concept, categoryId, subId, amountMinor, on) => ({ id, seriesId: id, concept, detail: "", categoryId, subId, kind: "expense-variable", currency: "USD", amountMinor, on, bookedOn: on, monthKey: on.slice(0, 7), active: true, fundId: null, fundHost: null, loanId: null, lentId: null, to: null });
  l.months = {
    "2026-07": { lines: [line("es-j1", "Súper", "f-alimentos", null, 20000, "2026-07-10")] },
    "2026-08": { lines: [line("es-a1", "Súper", "f-alimentos", null, 30000, "2026-08-10")] },
    "2026-09": { lines: [line("es-s1", "Súper", "f-alimentos", null, 50000, "2026-09-10"), line("es-s2", "Gasolina", "f-transporte", null, 10000, "2026-09-12")] },
    [KEY]: { lines: [line("es-o1", "Súper", "f-alimentos", null, 25000, "2026-10-10")] },
  };
  return l;
}

export const CIFRAS = { fuerte: 60000, media: 33750, superFuerte: 50000 };
