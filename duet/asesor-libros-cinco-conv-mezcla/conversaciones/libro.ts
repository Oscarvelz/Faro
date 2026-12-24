// LIBRO DE CONVERSACIONES (a ciegas, 2026-12-24). Persona sintética:
// Tomás, 29, repartidor en moto, libro en dólares (vista USD). Comparte
// la renta con su compañero de cuarto, Iván. Hoy: 2026-12-24 (jueves).
// El libro nace el 2026-09-01 (mes entero). La cuota de la moto cae el
// día 26: la de diciembre aún no está pagada en el libro base.
import { createInitial } from "../../../src/lib/faro/defaults.ts";
import { addLoan, payLoan } from "../../../src/lib/faro/loans.ts";
import { addRemitPerson } from "../../../src/lib/faro/remit-people.ts";
import type { LedgerState } from "../../../src/lib/faro/types.ts";
import { mkLine, addDays, dow, type Spec } from "../comun/base.ts";

export const HOY = "2026-12-24";
export const KEY = "2026-12";
export const MESES = ["2026-09", "2026-10", "2026-11", "2026-12"];

export function specs(): { lines: Spec[]; cuotas: { date: string; amount: number; id: string }[] } {
  const L: Spec[] = []; let n = 0; const id = (p: string) => `${p}-${++n}`;
  const pago = [380, 420, 395, 460, 410];
  let w = 0;
  for (let d = "2026-09-07"; d <= HOY; d = addDays(d, 7)) { L.push({ id: id("app"), date: d, kind: "income-variable", amount: pago[w % 5], currency: "USD", concept: "Pago de la app" }); w++; }
  const gas = [14, 12.5, 16, 13];
  let g = 0;
  for (let d = "2026-09-01"; d <= HOY; d = addDays(d, 1)) {
    const wd = dow(d);
    if (wd === 2 || wd === 5) { L.push({ id: id("gas"), date: d, kind: "expense-variable", amount: gas[g % 4], currency: "USD", concept: "Gasolina", categoryId: "f-transporte", subId: "f.transporte.gasolina" }); g++; }
    if (wd === 0) L.push({ id: id("super"), date: d, kind: "expense-variable", amount: 62, currency: "USD", concept: "Súper", categoryId: "f-alimentos", subId: "f.alimentos.despensa" });
    if (wd === 3) L.push({ id: id("almuerzo"), date: d, kind: "expense-variable", amount: 9.5, currency: "USD", concept: "Almuerzo", categoryId: "v-entretenimiento", subId: "v.entretenimiento.restaurantes" });
  }
  for (const mk of MESES) {
    const d = (x: number) => `${mk}-${String(x).padStart(2, "0")}`;
    L.push({ id: id("renta"), date: d(1), kind: "expense-fixed", amount: 900, currency: "USD", concept: "Renta", categoryId: "f-casa", subId: "f.casa.renta" });
    if (d(10) <= HOY) L.push({ id: id("cel"), date: d(10), kind: "expense-fixed", amount: 45, currency: "USD", concept: "Plan del celular", categoryId: "f-casa", subId: "f.casa.celular" });
    if (d(20) <= HOY) L.push({ id: id("rem"), date: d(20), kind: "expense-variable", amount: 100, currency: "USD", concept: "Remesa", categoryId: "f-remesas", subId: "f.remesas.envios", to: "mama" });
  }
  L.push({ id: id("moto"), date: "2026-10-14", kind: "expense-variable", amount: 85, currency: "USD", concept: "Aceite y frenos", categoryId: "v-transporte", subId: "v.transporte.mantenimiento" });
  L.push({ id: id("moto"), date: "2026-11-20", kind: "expense-variable", amount: 40, currency: "USD", concept: "Llanta trasera", categoryId: "v-transporte", subId: "v.transporte.mantenimiento" });
  const cuotas = ["2026-09-26", "2026-10-26", "2026-11-26"].map((d, i) => ({ date: d, amount: 120, id: `cuota-moto-${i + 1}` }));
  return { lines: L, cuotas };
}

export function base(): LedgerState {
  let l = createInitial("es", "claro");
  l.settings.display = "USD";
  l = addRemitPerson(l, "Mamá", "mama").state;
  const { lines, cuotas } = specs();
  for (const s of lines) { const line = mkLine(s); (l.months[line.monthKey] ??= { lines: [] }).lines.push(line); }
  l = addLoan(l, { id: "loan-moto", lender: "Banco Central de Crédito", who: "entity", kind: "plain", amountMinor: 240000, currency: "USD", aprBps: 0, takenOn: "2026-08-26", dueDay: 26, book: "fixed", note: "Crédito de la moto" } as any);
  for (const c of cuotas) l = payLoan(l, "loan-moto", c.amount * 100, c.date, c.id, "Cuota de la moto");
  return l;
}
