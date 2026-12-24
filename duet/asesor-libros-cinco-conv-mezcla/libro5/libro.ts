// LIBRO 5 (a ciegas, 2026-12-24). Persona sintética: Rosa Elena, 38,
// repostera en casa y secretaria de colegio. Libro en córdobas (vista
// NIO, tasa de fábrica 36.6243), con remesas recibidas en dólares.
// Hoy del libro: 2026-12-24 (jueves). El libro nace el 2026-04-10.
// Ángulos: ventas por fuente (pasteles, rosquillas, navideñas), costos
// del negocio, semanas y días, quincenas, remesa recibida en USD,
// cuotas de tienda (refrigeradora), dentista en tres pagos, préstamo
// dado a una vecina, líneas sin categoría, aguinaldo, primer mes a medias.
import { createInitial } from "../../../src/lib/faro/defaults.ts";
import { addLoan, payLoan } from "../../../src/lib/faro/loans.ts";
import { addLent, payLent } from "../../../src/lib/faro/debts.ts";
import type { LedgerState } from "../../../src/lib/faro/types.ts";
import { mkLine, dow, addDays, lastDay, type Spec } from "../comun/base.ts";

export const HOY = "2026-12-24";
export const KEY = "2026-12";
export const INICIO = "2026-04-10";
export const RATE = 36.6243;
export const MESES = ["2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];

export type Cuota = { date: string; amount: number; id: string };
export type Abono = { date: string; amount: number; id: string };

export function specs(): { lines: Spec[]; cuotas: Cuota[]; abonos: Abono[] } {
  const L: Spec[] = [];
  let n = 0; const id = (p: string) => `${p}-${++n}`;
  // Ventas de pastel: cada sábado desde el 11 de abril hasta hoy.
  const pat = [1200, 850, 1500, 950, 2200, 1100, 1750];
  let w = 0;
  for (let d = "2026-04-11"; d <= HOY; d = addDays(d, 7)) {
    L.push({ id: id("pastel"), date: d, kind: "income-variable", amount: pat[w % 7], concept: "Venta de pastel" }); w++;
  }
  // Rosquillas: cada miércoles de junio, agosto y octubre, C$300.
  for (let d = "2026-04-15"; d <= HOY; d = addDays(d, 7)) {
    const m = d.slice(5, 7);
    if (m === "06" || m === "08" || m === "10") L.push({ id: id("rosq"), date: d, kind: "income-variable", amount: 300, concept: "Venta de rosquillas" });
  }
  // Ventas navideñas: miércoles de diciembre.
  [["2026-12-02", 2400], ["2026-12-09", 3100], ["2026-12-16", 2800], ["2026-12-23", 4500]].forEach(([d, a]) =>
    L.push({ id: id("navi"), date: d as string, kind: "income-variable", amount: a as number, concept: "Venta navideña" }));
  // Salario quincenal C$6,500 (15 y último día).
  for (const mk of ["2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]) {
    for (const d of [`${mk}-15`, lastDay(mk)]) if (d >= "2026-04-10" && d <= HOY) L.push({ id: id("sal"), date: d, kind: "income-fixed", amount: 6500, concept: "Salario" });
  }
  L.push({ id: id("agui"), date: "2026-12-10", kind: "income-fixed", amount: 6500, concept: "Aguinaldo" });
  // Remesa de Kevin, US$100 el día 1 desde mayo; en diciembre US$150.
  for (const mk of ["2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"])
    L.push({ id: id("kevin"), date: `${mk}-01`, kind: "income-variable", amount: mk === "2026-12" ? 150 : 100, currency: "USD", concept: "Remesa de Kevin" });
  // Gastos fijos.
  const luz: Record<string, number> = { "04": 980, "05": 1040, "06": 1100, "07": 1060, "08": 990, "09": 950, "10": 910, "11": 880, "12": 920 };
  for (const mk of MESES) {
    const m = mk.slice(5, 7);
    const d = (x: number) => `${mk}-${String(x).padStart(2, "0")}`;
    const ok = (x: string) => x >= "2026-04-10" && x <= HOY;
    if (ok(d(5)) || mk > "2026-04") { if (ok(d(5))) L.push({ id: id("renta"), date: d(5), kind: "expense-fixed", amount: 4000, concept: "Renta", categoryId: "f-casa", subId: "f.casa.renta" }); }
    if (ok(d(12))) L.push({ id: id("luz"), date: d(12), kind: "expense-fixed", amount: luz[m], concept: "Luz", categoryId: "f-casa", subId: "f.casa.servicios" });
    if (ok(d(12))) L.push({ id: id("agua"), date: d(12), kind: "expense-fixed", amount: 220, concept: "Agua", categoryId: "f-casa", subId: "f.casa.agua" });
    if (ok(d(14))) L.push({ id: id("inter"), date: d(14), kind: "expense-fixed", amount: 900, concept: "Internet", categoryId: "f-casa", subId: "f.casa.internet" });
    for (const x of [3, 18]) if (ok(d(x))) L.push({ id: id("recarga"), date: d(x), kind: "expense-variable", amount: 200, concept: "Recarga celular", categoryId: "f-casa", subId: "f.casa.celular" });
    for (const x of [2, 16]) if (ok(d(x))) L.push({ id: id("gas"), date: d(x), kind: "expense-variable", amount: 520, concept: "Gas butano", categoryId: "f-casa", subId: "f.casa.gas" });
    for (const x of [6, 20]) if (ok(d(x))) L.push({ id: id("mercado"), date: d(x), kind: "expense-variable", amount: x === 6 ? 1150 : 980, concept: "Mercado", categoryId: "f-alimentos", subId: "f.alimentos.despensa" });
    if (m !== "12" && ok(d(10))) L.push({ id: id("cole"), date: d(10), kind: "expense-fixed", amount: 1800, concept: "Colegiatura de Daniela", categoryId: "f-familia", subId: "f.familia.colegiaturas" });
  }
  // Ingredientes del negocio: cada viernes desde el 10 de abril.
  const ing: [string, number][] = [["Harina y azúcar", 640], ["Huevos", 720], ["Mantequilla y leche", 580], ["Harina y azúcar", 910], ["Chocolate y vainilla", 690]];
  let k = 0;
  for (let d = "2026-04-10"; d <= HOY; d = addDays(d, 7)) { const [c, a] = ing[k % 5]; L.push({ id: id("ing"), date: d, kind: "expense-variable", amount: d.slice(5, 7) === "12" ? a + 400 : a, concept: c, categoryId: "f-negocio", subId: "f.negocio.inventario" }); k++; }
  // Taxi: algunos días.
  [["2026-05-21", 120], ["2026-07-03", 150], ["2026-09-25", 90], ["2026-11-13", 130], ["2026-12-19", 160], ["2026-12-22", 110]].forEach(([d, a]) =>
    L.push({ id: id("taxi"), date: d as string, kind: "expense-variable", amount: a as number, concept: "Taxi", categoryId: "v-transporte", subId: "v.transporte.taxi" }));
  // Dentista en tres pagos.
  ["2026-07-14", "2026-08-14", "2026-09-14"].forEach((d) => L.push({ id: id("dent"), date: d, kind: "expense-variable", amount: 2500, concept: "Dentista", categoryId: "v-personales", subId: "v.personales.salud" }));
  // Útiles y uniforme de Daniela.
  L.push({ id: id("util"), date: "2026-04-20", kind: "expense-variable", amount: 1350, concept: "Útiles de Daniela", categoryId: "v-familia", subId: "v.familia.libros" });
  L.push({ id: id("unif"), date: "2026-04-22", kind: "expense-variable", amount: 900, concept: "Uniforme de Daniela", categoryId: "v-personales", subId: "v.personales.ropa" });
  // Cumpleaños de Daniela en agosto (fiesta).
  L.push({ id: id("fiesta"), date: "2026-08-08", kind: "expense-variable", amount: 2600, concept: "Cumpleaños de Daniela", categoryId: "v-entretenimiento", subId: "v.entretenimiento.fiestas" });
  // Sin categoría.
  [["2026-10-19", 260, "Varios"], ["2026-11-07", 350, "Varios"], ["2026-12-04", 480, "Cosas para la casa"], ["2026-06-27", 190, "Varios"]].forEach(([d, a, c]) =>
    L.push({ id: id("sincat"), date: d as string, kind: "expense-variable", amount: a as number, concept: c as string }));
  // Cuotas de la refrigeradora (préstamo de la Tienda El Hogar): día 28, de julio a noviembre (diciembre aún no).
  const cuotas: Cuota[] = ["2026-07-28", "2026-08-28", "2026-09-28", "2026-10-28", "2026-11-28"].map((d, i) => ({ date: d, amount: 1500, id: `cuota-refri-${i + 1}` }));
  const abonos: Abono[] = [{ date: "2026-09-05", amount: 1000, id: "ab-chepita-1" }, { date: "2026-11-21", amount: 500, id: "ab-chepita-2" }];
  return { lines: L, cuotas, abonos };
}

export function libro5(): LedgerState {
  let l = createInitial("es", "claro");
  l.settings.display = "NIO";
  if (!l.structure.categories.some((c) => c.id === "f-negocio")) {
    l.structure.categories.push({ id: "f-negocio", nameKey: "f.negocio", customName: "", icon: "Briefcase", hidden: false, order: 40, group: "fixed", role: "business", subs: [
      { id: "f.negocio.inventario", nameKey: "f.negocio.inventario", customName: "", icon: "Package", hidden: false, order: 0 },
    ] } as any);
  }
  const { lines, cuotas, abonos } = specs();
  for (const s of lines) { const line = mkLine(s); (l.months[line.monthKey] ??= { lines: [] }).lines.push(line); }
  l = addLoan(l, { id: "loan-refri", lender: "Tienda El Hogar", who: "entity", kind: "plain", amountMinor: 1800000, currency: "NIO", aprBps: 0, takenOn: "2026-06-25", dueDay: 28, book: "fixed", note: "Refrigeradora en cuotas" } as any);
  for (const c of cuotas) l = payLoan(l, "loan-refri", c.amount * 100, c.date, c.id, "Cuota de la refrigeradora");
  l = addLent(l, { id: "lent-chepita", person: "Doña Chepita", kind: "plain", amountMinor: 300000, currency: "NIO", aprBps: 0, startedOn: "2026-08-17", dueOn: "2027-02-17", note: "" } as any);
  for (const a of abonos) l = payLent(l, "lent-chepita", a.amount * 100, a.date, a.id, "Abono");
  return l;
}
