/* LIBRO DE AUSENCIA — lo que debería estar y no está.
 * KEY 2026-10 · TODAY 2026-10-22 · display USD.
 *
 * Seis meses de historia (mayo a octubre). El salario ($1,500,
 * día 5) y la renta ($450, día 3) llegan a su ritmo, y el súper
 * ($200, día 8) también. El Gimnasio cobraba $30 el día 5 en
 * Personales de mayo a agosto y no volvió: su serie lleva 78
 * días contra un paso de 31 (la ausencia de la deriva) y su
 * categoría trae cuatro meses con gasto, el mes en curso en
 * cero y su día típico (el 5) ya pasado — las dos lecturas de la
 * familia leen la misma ausencia. El transporte gasta $100 el
 * día 25 de cada mes: octubre va en cero, pero su día típico
 * (el 25) todavía no llega — la vara de la familia dice que
 * eso NO es ausencia todavía. Las remesas solo viven en
 * septiembre y octubre: sin los cuatro meses de historia, su
 * ritmo no se juzga. */
import { createInitial } from "../src/lib/faro/defaults.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

function line(partial) {
  return {
    active: true, amountMinor: 0, bookedOn: "", concept: "", currency: "USD",
    fund: null, fundHost: null, id: "", kind: "purchase", loanId: null,
    monthKey: KEY, nextDue: null, note: "", photoRef: null, quota: null,
    recurring: false, seriesId: null, storeId: "", providerId: "", subId: null,
    to: null, xfer: null, categoryId: "", ...partial,
  };
}

export function fixture() {
  const l = createInitial("es", "oscuro");
  l.settings.display = "USD";
  const months = ["2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10"];
  for (const mk of months) {
    const lines = [
      line({ id: `sal-${mk}`, kind: "income-fixed", concept: "Salario", amountMinor: 150000, categoryId: "i-salario", bookedOn: `${mk}-05`, monthKey: mk }),
      line({ id: `ren-${mk}`, kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: `${mk}-03`, monthKey: mk }),
      line({ id: `sup-${mk}`, kind: "purchase", concept: "Súper", amountMinor: 20000, categoryId: "f-alimentos", bookedOn: `${mk}-08`, monthKey: mk }),
    ];
    if (mk !== "2026-10") {
      lines.push(line({ id: `gas-${mk}`, kind: "purchase", concept: "Gasolina", amountMinor: 10000, categoryId: "f-transporte", bookedOn: `${mk}-25`, monthKey: mk }));
    }
    if (["2026-05", "2026-06", "2026-07", "2026-08"].includes(mk)) {
      lines.push(line({ id: `gim-${mk}`, kind: "subscription", concept: "Gimnasio", amountMinor: 3000, categoryId: "v-personales", subId: "v.personales.salud", seriesId: "gim-serie", bookedOn: `${mk}-05`, monthKey: mk }));
    }
    if (mk === "2026-09") lines.push(line({ id: "rem-sep", kind: "expense-fixed", concept: "Remesa", amountMinor: 15000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: "2026-09-10", monthKey: mk, to: "mama" }));
    if (mk === "2026-10") lines.push(line({ id: "rem-oct", kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", subId: "f.remesas.envios", bookedOn: "2026-10-12", monthKey: mk, to: "mama" }));
    l.months[mk] = { lines };
  }
  return l;
}

export const CIFRAS = {};
