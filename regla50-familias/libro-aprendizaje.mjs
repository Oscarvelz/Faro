/* LIBRO DE APRENDIZAJE — el libro mínimo de la familia
 * APRENDIZAJE, escrito a mano (Regla de 50, programa de
 * cobertura).
 *
 * FOTO DEL LIBRO (KEY 2026-10, TODAY 2026-10-22, USD):
 * - El almacén de patrones (LEARNED, la entrada del motor
 *   que la caja enhebra): dos palabras confirmadas —
 *   «la luz» son los Servicios de la casa (f.casa.servicios,
 *   usada 4 veces: trae propuesta) y «mami» es Mamá
 *   (persona de remesas, usada 1 vez).
 * - Octubre: Salario $1,500.00 (día 5); Servicios $60.00
 *   (día 12, la línea que «la luz» nombra); Remesa a Mamá
 *   $170.00 (día 8, la que «mami» nombra).
 * - Con el alias vivo: «¿cuánto gasté en la luz?» es una
 *   suma de historia de $60.00 y «¿cuánto le mandé a mami?»
 *   es una remesa de $170.00. */
import { createInitial } from "../src/lib/faro/defaults.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

export const LEARNED = [
  { word: "la luz", targetId: "f.casa.servicios", kind: "sub", hits: 1, learnedFrom: "card-tap", uses: 4 },
  { word: "mami", targetId: "mama", kind: "person", hits: 2, learnedFrom: "correction", uses: 1 },
];

export function fixture() {
  let l = createInitial("es", "claro");
  l.settings.display = "USD";
  l = addRemitPerson(l, "Mamá", "mama").state;
  const line = (id, concept, categoryId, subId, kind, amountMinor, on, extra = {}) => ({ id, seriesId: id, concept, detail: "", categoryId, subId, kind, currency: "USD", amountMinor, on, bookedOn: on, monthKey: KEY, active: true, fundId: null, fundHost: null, loanId: null, lentId: null, to: null, ...extra });
  l.months = { [KEY]: { lines: [
    line("ap-s1", "Salario", "f-ingreso", null, "income-fixed", 150000, "2026-10-05"),
    line("ap-l1", "Servicios", "f-casa", "f.casa.servicios", "bill", 6000, "2026-10-12"),
    line("ap-r1", "Remesa", "f-remesas", "f.remesas.envios", "expense-variable", 17000, "2026-10-08", { to: "mama" }),
  ] } };
  return l;
}

export const CIFRAS = { luz: 6000, remesaMami: 17000, salario: 150000 };
