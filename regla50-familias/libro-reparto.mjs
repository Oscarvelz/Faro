/* LIBRO DE REPARTO — el libro mínimo de la familia
 * REPARTO, escrito a mano (Regla de 50, programa de
 * cobertura).
 *
 * FOTO DEL LIBRO (KEY 2026-10, TODAY 2026-10-22, USD):
 * - La gente que el libro conoce: Mamá (persona de
 *   remesas), Carlos (me debe $200.00) y Alvin (me debe
 *   $50.00). Octubre trae el Salario de $1,500.00.
 * - El reparto canónico: de $120.00 — Mamá $40.00, Carlos
 *   $30.00, yo $50.00 (suma exacta). La cuenta de $90.00
 *   entre los tres sale a $30.00 por cabeza; la de
 *   $100.00, a $33.34 / $33.33 / $33.33 con el centavo
 *   declarado. El reparto por cuenta sin nombres (entre
 *   3 personas) es de la calculadora: $33.33 por parte. */
import { createInitial } from "../src/lib/faro/defaults.ts";
import { addLent } from "../src/lib/faro/debts.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

export function fixture() {
  let l = createInitial("es", "claro");
  l.settings.display = "USD";
  l = addRemitPerson(l, "Mamá", "mama").state;
  l = addLent(l, { id: "lent-carlos", person: "Carlos", kind: "plain", amountMinor: 20000, currency: "USD", aprBps: 0, startedOn: "2026-10-03", dueOn: "2026-11-03", note: "" });
  l = addLent(l, { id: "lent-alvin", person: "Alvin", kind: "plain", amountMinor: 5000, currency: "USD", aprBps: 0, startedOn: "2026-10-04", dueOn: "2026-11-04", note: "" });
  const line = (id, concept, categoryId, subId, kind, amountMinor, on, extra = {}) => ({ id, seriesId: id, concept, detail: "", categoryId, subId, kind, currency: "USD", amountMinor, on, bookedOn: on, monthKey: KEY, active: true, fundId: null, fundHost: null, loanId: null, lentId: null, to: null, ...extra });
  l.months = { [KEY]: { lines: [
    line("rp-s1", "Salario", "f-ingreso", null, "income-fixed", 150000, "2026-10-05"),
  ] } };
  return l;
}

export const CIFRAS = { total120: 12000, cuenta90: 9000, porCabeza90: 3000 };
