/* LIBRO DE DERIVA — la vigilancia con dos avisos medidos.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD.
 *
 * Siete meses (abril a octubre). Salario $1,500 y Renta $450
 * estables todos los meses: ninguna deriva por ahí. La
 * categoría de alimentos camina $200, $210, $190, $205, $195,
 * $205 y SALTA a $320 en octubre: pasa la cerca de Tukey de su
 * base (220) y el mes pasado no pasaba — el detector del SALTO
 * dispara con su impacto de $120. El Gimnasio cobró $30 el día
 * 5 de abril a agosto y no volvió: su paso es 31 días y lleva
 * 78 sin volver, más de paso y medio — el detector de la
 * AUSENCIA dispara. Ningún otro detector tiene materia: no hay
 * duplicados en el mes, ningún compromiso cobra por primera
 * vez y lo que vence no supera la queda ($730). */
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

const MESES = ["2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10"];
const SUPER = { "2026-04": 20000, "2026-05": 21000, "2026-06": 19000, "2026-07": 20500, "2026-08": 19500, "2026-09": 20500, "2026-10": 32000 };
const GIMNASIO = ["2026-04", "2026-05", "2026-06", "2026-07", "2026-08"];

export function fixture() {
  const l = createInitial("es", "oscuro");
  for (const k of MESES) {
    const lines = [
      line({ id: `sal-${k}`, seriesId: "sal-serie", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: `${k}-05`, monthKey: k }),
      line({ id: `ren-${k}`, seriesId: "ren-serie", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", subId: "f.casa.renta", bookedOn: `${k}-01`, monthKey: k }),
      line({ id: `sup-${k}`, kind: "purchase", concept: "Súper", amountMinor: SUPER[k], categoryId: "f-alimentos", subId: "f.alimentos.despensa", bookedOn: `${k}-10`, monthKey: k }),
    ];
    if (GIMNASIO.includes(k)) {
      lines.push(line({ id: `gim-${k}`, seriesId: "gim-serie", kind: "subscription", concept: "Gimnasio", amountMinor: 3000, categoryId: "v-personales", subId: "v.personales.salud", bookedOn: `${k}-05`, monthKey: k }));
    }
    l.months[k] = { lines };
  }
  l.settings.display = "USD";
  return l;
}

export const CIFRAS = {};
