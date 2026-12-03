/* LIBRO DE HISTORIA — el libro mínimo de la familia, escrito para que
 * cada término de su respuesta sea un dato explícito y computable a
 * mano: totales por período × filtro, con su conteo de líneas.
 *
 * HOY: jueves 2026-10-22. AYER: miércoles 21. EL VIERNES PASADO: el 16.
 * EL FIN DE SEMANA: sábado 17 y domingo 18. ESTA SEMANA (lunes 19 al
 * jueves 22): solo caen el 21 y el 22.
 *
 * AGOSTO 2026: Salario +1,500 (5) · Renta 450 (1) · Súper 200 (10).
 *   Sale 650 · alimentos 200.
 * SEPTIEMBRE 2026: Salario +1,500 (5) · Renta 450 (1) · Súper 250 (10)
 *   · Gasolina 100 (15) · Remesa 170 a Mamá (10).
 *   Sale 970 · alimentos 250 · transporte 100 · remesas 170.
 * OCTUBRE 2026: Salario +1,500 (5) · Renta 450 (1) · Súper 250 (10)
 *   · Súper 90 (14) · Gasolina 120 (15) · Gasolina 30 (16, viernes)
 *   · Mercado 80 (17, sábado) · Gasolina 40 (18, domingo)
 *   · Súper 45 (21, ayer) · Café 6 (22, hoy).
 *   Sale 1,111 · entra 1,500 · alimentos 471 (5 líneas) ·
 *   transporte 190 (3 líneas) · casa 450 (1 línea).
 * EL AÑO 2026 (ago+sep+oct): sale 2,731 · entra 4,500 ·
 *   alimentos 921 · transporte 290.
 * AYER sale 45 · HOY sale 6 · VIERNES sale 30 ·
 * FIN DE SEMANA sale 120 (2 líneas) · ESTA SEMANA sale 51 (2 líneas).
 * SIN ALIMENTOS en octubre: 640. ALIMENTOS Y TRANSPORTE: 661.
 * MÁS DE $100 en octubre: 820 (3 líneas: 450, 250, 120).
 * MENOS DE $50 en octubre: 121 (4 líneas: 30, 40, 45, 6).
 */
import { createInitial } from "../src/lib/faro/defaults.ts";
import { addRemitPerson } from "../src/lib/faro/remit-people.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";

function line(partial) {
  return {
    seriesId: partial.id, monthKey: partial.monthKey, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}

export function fixture() {
  let l = createInitial("es", "oscuro");
  const put = (mk, rows) => { l.months[mk] = { lines: rows.map((r) => line({ monthKey: mk, ...r })) }; };
  put("2026-08", [
    { id: "a-sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-08-05" },
    { id: "a-ren", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-08-01" },
    { id: "a-sup", kind: "expense-fixed", concept: "Súper", amountMinor: 20000, categoryId: "f-alimentos", bookedOn: "2026-08-10" },
  ]);
  put("2026-09", [
    { id: "s-sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-09-05" },
    { id: "s-ren", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-09-01" },
    { id: "s-sup", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-09-10" },
    { id: "s-gas", kind: "expense-fixed", concept: "Gasolina", amountMinor: 10000, categoryId: "f-transporte", bookedOn: "2026-09-15" },
    { id: "s-rem", kind: "expense-fixed", concept: "Remesa", amountMinor: 17000, categoryId: "f-remesas", bookedOn: "2026-09-10", to: "mama" },
  ]);
  put(KEY, [
    { id: "o-ren", kind: "expense-fixed", concept: "Renta", amountMinor: 45000, categoryId: "f-casa", bookedOn: "2026-10-01" },
    { id: "o-sal", kind: "income-fixed", concept: "Salario", amountMinor: 150000, bookedOn: "2026-10-05" },
    { id: "o-sup1", kind: "expense-fixed", concept: "Súper", amountMinor: 25000, categoryId: "f-alimentos", bookedOn: "2026-10-10" },
    { id: "o-sup2", kind: "expense-fixed", concept: "Súper", amountMinor: 9000, categoryId: "f-alimentos", bookedOn: "2026-10-14" },
    { id: "o-gas1", kind: "expense-fixed", concept: "Gasolina", amountMinor: 12000, categoryId: "f-transporte", bookedOn: "2026-10-15" },
    { id: "o-gas2", kind: "expense-fixed", concept: "Gasolina", amountMinor: 3000, categoryId: "f-transporte", bookedOn: "2026-10-16" },
    { id: "o-mer", kind: "expense-fixed", concept: "Mercado", amountMinor: 8000, categoryId: "f-alimentos", bookedOn: "2026-10-17" },
    { id: "o-gas3", kind: "expense-fixed", concept: "Gasolina", amountMinor: 4000, categoryId: "f-transporte", bookedOn: "2026-10-18" },
    { id: "o-sup3", kind: "expense-fixed", concept: "Súper", amountMinor: 4500, categoryId: "f-alimentos", bookedOn: "2026-10-21" },
    { id: "o-caf", kind: "expense-fixed", concept: "Café", amountMinor: 600, categoryId: "f-alimentos", bookedOn: "2026-10-22" },
  ]);
  l = addRemitPerson(l, "Mamá", "mama").state;
  l.settings.display = "USD";
  l.settings.rateE4 = 366243;
  return l;
}
