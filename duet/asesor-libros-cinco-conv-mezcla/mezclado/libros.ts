// LIBRO MEZCLADO (a ciegas, 2026-12-24): dos mitades a propósito.
// Mitad A: Javi, 33, enfermero; app y asientos en inglés (Groceries, Gas, Rent…), preguntas en spanglish y español.
// Mitad B: Beto, 45, cocinero; app y asientos en español (Súper, Gasolina, Renta…), preguntas en spanglish e inglés.
// Ambos en dólares, hoy 2026-12-24, libros desde el 2026-09-01.
import { createInitial } from "../../../src/lib/faro/defaults.ts";
import { addLoan, payLoan } from "../../../src/lib/faro/loans.ts";
import { addLent, payLent } from "../../../src/lib/faro/debts.ts";
import { addRemitPerson } from "../../../src/lib/faro/remit-people.ts";
import type { LedgerState, Lang } from "../../../src/lib/faro/types.ts";
import { mkLine, addDays, dow, type Spec } from "../comun/base.ts";
export const HOY = "2026-12-24", KEY = "2026-12";
const MESES = ["2026-09", "2026-10", "2026-11", "2026-12"];
const ok = (d: string) => d >= "2026-09-01" && d <= HOY;
export type Mitad = { lang: Lang; lines: Spec[]; cuotas: { date: string; amount: number; id: string }[]; build: () => LedgerState };

function renombrar(l: LedgerState, subId: string, name: string) { for (const c of l.structure.categories) for (const s of c.subs) if (s.id === subId) s.customName = name; }

export function mitadA(): Mitad {
  const L: Spec[] = []; let n = 0; const id = (p: string) => `${p}-${++n}`; const U = "USD" as const;
  for (const mk of MESES) {
    const d = (x: number) => `${mk}-${String(x).padStart(2, "0")}`;
    for (const x of [1, 15]) if (ok(d(x))) L.push({ id: id("pay"), date: d(x), kind: "income-fixed", amount: 1850, currency: U, concept: "Paycheck" });
    if (ok(d(1))) L.push({ id: id("rent"), date: d(1), kind: "expense-fixed", amount: 1400, currency: U, concept: "Rent", categoryId: "f-casa", subId: "f.casa.renta" });
    if (ok(d(3))) L.push({ id: id("sam"), date: d(3), kind: "income-variable", amount: 700, currency: U, concept: "Sam rent share" });
    if (ok(d(9))) L.push({ id: id("phone"), date: d(9), kind: "expense-fixed", amount: 65, currency: U, concept: "Phone bill", categoryId: "f-casa", subId: "f.casa.celular" });
    if (ok(d(25))) L.push({ id: id("mom"), date: d(25), kind: "expense-variable", amount: 150, currency: U, concept: "Remittance", categoryId: "f-remesas", subId: "f.remesas.envios", to: "mom" });
  }
  const tut = [180, 220, 200];
  let t = 0, g = 0;
  for (let d = "2026-09-01"; d <= HOY; d = addDays(d, 1)) {
    const wd = dow(d);
    if (wd === 6) L.push({ id: id("groc"), date: d, kind: "expense-variable", amount: [84.2, 96.5, 78.1][g % 3], currency: U, concept: "Groceries", categoryId: "f-alimentos", subId: "f.alimentos.despensa" });
    if (wd === 1 || wd === 4) L.push({ id: id("gas"), date: d, kind: "expense-variable", amount: [38, 42.5][g % 2], currency: U, concept: "Gas", categoryId: "f-transporte", subId: "f.transporte.gasolina" });
    if (wd === 5) L.push({ id: id("eat"), date: d, kind: "expense-variable", amount: 46, currency: U, concept: "Eating out", categoryId: "v-entretenimiento", subId: "v.entretenimiento.restaurantes" });
    if (wd === 2 || wd === 3) L.push({ id: id("coffee"), date: d, kind: "expense-variable", amount: 5.75, currency: U, concept: "Coffee", categoryId: "v-hormiga", subId: "v.hormiga.cafe" });
    if (wd === 0 && Number(d.slice(8)) <= 7) { L.push({ id: id("tut"), date: d, kind: "income-variable", amount: tut[t % 3], currency: U, concept: "Tutoring" }); t++; }
    if (wd === 6) g++;
  }
  [["2026-10-17", 64], ["2026-12-05", 39.9], ["2026-11-21", 27.5]].forEach(([d, a]) => L.push({ id: id("misc"), date: d as string, kind: "expense-variable", amount: a as number, currency: U, concept: "Misc" }));
  const cuotas = ["2026-09-28", "2026-10-28", "2026-11-28"].map((d, i) => ({ date: d, amount: 310, id: `car-${i + 1}` }));
  return { lang: "en", lines: L, cuotas, build: () => {
    let l = createInitial("en", "claro"); l.settings.display = "USD"; l.settings.lang = "en";
    renombrar(l, "f.alimentos.despensa", "Groceries"); renombrar(l, "f.transporte.gasolina", "Gas"); renombrar(l, "v.entretenimiento.restaurantes", "Eating out"); renombrar(l, "v.hormiga.cafe", "Coffee");
    l = addRemitPerson(l, "Mom", "mom").state;
    for (const s of L) { const line = mkLine(s); (l.months[line.monthKey] ??= { lines: [] }).lines.push(line); }
    l = addLoan(l, { id: "loan-car", lender: "Credit Union", who: "entity", kind: "plain", amountMinor: 1488000, currency: "USD", aprBps: 0, takenOn: "2026-08-28", dueDay: 28, book: "fixed", note: "Car loan" } as any);
    for (const c of cuotas) l = payLoan(l, "loan-car", c.amount * 100, c.date, c.id, "Car payment");
    return l;
  } };
}

export function mitadB(): Mitad {
  const L: Spec[] = []; let n = 0; const id = (p: string) => `${p}-${++n}`; const U = "USD" as const;
  for (const mk of MESES) {
    const d = (x: number) => `${mk}-${String(x).padStart(2, "0")}`;
    for (const x of [7, 21]) if (ok(d(x))) L.push({ id: id("sal"), date: d(x), kind: "income-fixed", amount: 1600, currency: U, concept: "Salario" });
    if (ok(d(1))) L.push({ id: id("renta"), date: d(1), kind: "expense-fixed", amount: 1200, currency: U, concept: "Renta", categoryId: "f-casa", subId: "f.casa.renta" });
    if (ok(d(4))) L.push({ id: id("gym"), date: d(4), kind: "subscription", amount: 40, currency: U, concept: "Gimnasio", categoryId: "v-personales", subId: "v.personales.otros" });
  }
  let g = 0;
  for (let d = "2026-09-01"; d <= HOY; d = addDays(d, 1)) {
    const wd = dow(d);
    if (wd === 0) { L.push({ id: id("super"), date: d, kind: "expense-variable", amount: [110, 92.4, 105.6][g % 3], currency: U, concept: "Súper", categoryId: "f-alimentos", subId: "f.alimentos.despensa" }); g++; }
    if (wd === 3) L.push({ id: id("gaso"), date: d, kind: "expense-variable", amount: [44, 51.25][g % 2], currency: U, concept: "Gasolina", categoryId: "f-transporte", subId: "f.transporte.gasolina" });
    if (wd === 6) L.push({ id: id("fuera"), date: d, kind: "expense-variable", amount: 58, currency: U, concept: "Comida fuera", categoryId: "v-entretenimiento", subId: "v.entretenimiento.restaurantes" });
    if (wd === 1 || wd === 5) L.push({ id: id("cafe"), date: d, kind: "expense-variable", amount: 4.5, currency: U, concept: "Café", categoryId: "v-hormiga", subId: "v.hormiga.cafe" });
  }
  [["2026-09-19", 33], ["2026-11-08", 71], ["2026-12-12", 18.5]].forEach(([d, a]) => L.push({ id: id("varios"), date: d as string, kind: "expense-variable", amount: a as number, currency: U, concept: "Varios" }));
  const cuotas = ["2026-09-10", "2026-10-10", "2026-11-10", "2026-12-10"].map((d, i) => ({ date: d, amount: 280, id: `carro-${i + 1}` }));
  return { lang: "es", lines: L, cuotas, build: () => {
    let l = createInitial("es", "claro"); l.settings.display = "USD";
    for (const s of L) { const line = mkLine(s); (l.months[line.monthKey] ??= { lines: [] }).lines.push(line); }
    l = addLoan(l, { id: "loan-carro", lender: "Cooperativa", who: "entity", kind: "plain", amountMinor: 1008000, currency: "USD", aprBps: 0, takenOn: "2026-08-10", dueDay: 10, book: "fixed", note: "Crédito del carro" } as any);
    for (const c of cuotas) l = payLoan(l, "loan-carro", c.amount * 100, c.date, c.id, "Cuota del carro");
    l = addLent(l, { id: "lent-lalo", person: "Lalo", kind: "plain", amountMinor: 30000, currency: "USD", aprBps: 0, startedOn: "2026-10-02", dueOn: "2027-01-02", note: "" } as any);
    l = payLent(l, "lent-lalo", 10000, "2026-11-15", "ab-lalo-1", "Abono");
    return l;
  } };
}
