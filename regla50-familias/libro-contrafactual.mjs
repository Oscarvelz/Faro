// Libro de la pasada de CONTRAFACTUAL (Regla de 50, familia 23).
// Tres meses para que lo medido y lo típico tengan de dónde
// salir: el promedio del filtro, la mediana de cada fuente de
// ingreso y el mes típico entero se calculan a mano aquí.
//
// LA FOTO DE MANO (KEY 2026-10, TODAY 2026-10-22, USD):
//   AGO: salario 1500 · negocio 500 · extra 300 · renta 450 ·
//        súper 240 · apartado 200.
//   SEP: salario 1500 · negocio 600 · extra 300 · renta 450 ·
//        súper 230 · comida rápida 80 · apartado 200.
//   OCT: salario 1500 · renta 450 · súper 250 · comida rápida
//        60 y 40 · apartado 200. (El negocio y el extra NO
//        entran en octubre: su contrafactual corre típico.)
//   Guardado (stock): $600.00 · apartado total: $600.00.
//   Comida rápida: promedio mensual medido $90.00 (80 y 100
//   en los meses con líneas), ticket promedio $60.00
//   (180 entre 3 veces). Súper: promedio $240.00. Renta: $450.
//   Típicos (mediana): negocio $500 · extra $300 · salario
//   $1,500 · ingreso típico $2,300 · gasto típico $760 ·
//   cierre típico $1,540. Octubre leído: entró $1,500, salió
//   $1,000 (con el apartado), queda $500.
import { createInitial } from "../src/lib/faro/defaults.ts";

export const KEY = "2026-10";
export const TODAY = "2026-10-22";
export const CIFRAS = { stock: 60000, comidaMes: 9000, comidaAno: 108000 };

function line(monthKey, partial) {
  return {
    monthKey, currency: "USD", active: true, note: "",
    categoryId: "", subId: "", recurring: false, storeId: "", providerId: "",
    productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
    balanceMinor: null, balanceCurrency: "USD", icon: "", history: [], ...partial,
  };
}
const L = (mk, id, series, kind, concept, amountMinor, categoryId, day) =>
  line(mk, { id: `${id}-${mk}`, seriesId: series, kind, concept, amountMinor, categoryId, bookedOn: `${mk}-${day}` });

export function fixture() {
  const l = createInitial("es", "oscuro");
  l.settings.display = "USD";
  l.settings.rateE4 = 366243;
  l.months["2026-08"] = { lines: [
    L("2026-08", "sal", "s-salario", "income-fixed", "Salario", 150000, "f-ingresos", "05"),
    L("2026-08", "neg", "s-negocio", "income-variable", "Negocio", 50000, "f-ingresos", "12"),
    L("2026-08", "ext", "s-extra", "income-variable", "Extra", 30000, "f-ingresos", "20"),
    L("2026-08", "ren", "s-renta", "expense-fixed", "Renta", 45000, "f-casa", "01"),
    L("2026-08", "sup", "s-super", "expense-fixed", "Súper", 24000, "f-alimentos", "10"),
    L("2026-08", "apa", "s-apartado", "expense-fixed", "Apartado", 20000, "f-ahorro", "15"),
  ] };
  l.months["2026-09"] = { lines: [
    L("2026-09", "sal", "s-salario", "income-fixed", "Salario", 150000, "f-ingresos", "05"),
    L("2026-09", "neg", "s-negocio", "income-variable", "Negocio", 60000, "f-ingresos", "12"),
    L("2026-09", "ext", "s-extra", "income-variable", "Extra", 30000, "f-ingresos", "20"),
    L("2026-09", "ren", "s-renta", "expense-fixed", "Renta", 45000, "f-casa", "01"),
    L("2026-09", "sup", "s-super", "expense-fixed", "Súper", 23000, "f-alimentos", "10"),
    L("2026-09", "com", "s-comida", "expense-fixed", "Comida rápida", 8000, "f-alimentos", "08"),
    L("2026-09", "apa", "s-apartado", "expense-fixed", "Apartado", 20000, "f-ahorro", "15"),
  ] };
  l.months[KEY] = { lines: [
    L("2026-10", "sal", "s-salario", "income-fixed", "Salario", 150000, "f-ingresos", "05"),
    L("2026-10", "ren", "s-renta", "expense-fixed", "Renta", 45000, "f-casa", "01"),
    L("2026-10", "sup", "s-super", "expense-fixed", "Súper", 25000, "f-alimentos", "10"),
    L("2026-10", "co1", "s-comida", "expense-fixed", "Comida rápida", 6000, "f-alimentos", "08"),
    L("2026-10", "co2", "s-comida", "expense-fixed", "Comida rápida", 4000, "f-alimentos", "18"),
    L("2026-10", "apa", "s-apartado", "expense-fixed", "Apartado", 20000, "f-ahorro", "15"),
  ] };
  return l;
}
