/* Cura C (faro ligero) · CERCA PERMANENTE DE LA LECTURA CORTA.
 *
 * buildAdvice (engine.ts) promedia el ingreso y el sobrante base de cada mes. Desde la cura C los
 * otros meses los lee readMonthBase (advisor.ts), una lectura corta que repite las expresiones de
 * readAdvisorFresh para esos dos números. Esta prueba existe para que la lógica duplicada no
 * diverja nunca en silencio: corre la lectura corta contra la lectura entera, mes por mes, sobre un
 * corpus inventado con tarjetas, préstamos recibidos, cobros (Me deben), cuotas vencidas, ahorro,
 * dos monedas, líneas inactivas y apartadas, en español e inglés, con historias de 1 a 72 meses.
 * Si algún mes da un número distinto, falla. Datos inventados: ningún nombre ni caso real.
 */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readAdvisor, readMonthBase } from "./advisor";
import { createInitial, makeNamer } from "./defaults";
import { duesWindow } from "./dues";
import { shiftMonthKey } from "./sample";
import type { CreditCard, LedgerState, Lent, Line, Loan } from "./types";

const END = "2026-12";
const TODAY = "2026-12-18";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const CONCEPTOS = [
  "Pulpería Las Brisas", "Farmacia Luna", "Taxi", "Mercado Ficticio", "Almuerzo oficina", "Panadería Sol",
  "Ferretería El Clavo", "Recarga", "Café Nube", "Gasolinera Norte", "Librería Tinta", "Zapatería Paso",
  "Cine Estrella", "Barbería Filo", "Hotel Playa Inventada", "Consulta médica", "Internet casa", "",
];

function blank(over: Partial<Line> & { id: string; monthKey: string; kind: Line["kind"]; amountMinor: number; categoryId: string }): Line {
  return {
    seriesId: over.id, concept: "", currency: "NIO", active: true, note: "", subId: "", recurring: false, storeId: "",
    providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null,
    balanceCurrency: "NIO", icon: "", history: [], bookedOn: `${over.monthKey}-10`, ...over,
  } as Line;
}

type Opts = { months: number; seed: number; lang: "es" | "en"; display?: "NIO" | "USD"; rateE4?: number; mode?: string; extra?: number };

/** Un libro inventado con todo lo que la ventana de pagos y la clasificación pueden ver. */
export function corpusBook(o: Opts): LedgerState {
  const r = rng(o.seed);
  const base = createInitial(o.lang, "claro");
  const cats = base.structure.categories;
  const byRole = (role: string, group?: string) => cats.filter((c) => c.role === role && (!group || c.group === group));
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)]!;
  const subOf = (c: { subs?: { id: string }[] }) => (c.subs && c.subs.length ? pick(c.subs).id : "");
  const debt = byRole("debt")[0]!;
  const savings = byRole("savings")[0]!;
  const travel = byRole("travel")[0]!;
  const food = byRole("food")[0]!;
  const housing = byRole("housing", "fixed")[0]!;
  const loans: Loan[] = [
    { id: "pr-banco", lender: "Banco Inventado", who: "entity", kind: "interest", amountMinor: 900_000, currency: "NIO", aprBps: 1800, takenOn: shiftMonthKey(END, -(o.months + 2)) + "-03", dueDay: 5, book: "personal" as Loan["book"], note: "" },
    { id: "pr-tia", lender: "Tía Ficticia", who: "person", kind: "plain", amountMinor: 80_000, currency: "USD", aprBps: 0, takenOn: shiftMonthKey(END, -(o.months + 1)) + "-12", dueDay: 15, book: "personal" as Loan["book"], note: "" },
  ];
  const lent: Lent[] = [
    { id: "md-amigo", person: "Amigo Inventado", kind: "plain", amountMinor: 50_000, currency: "NIO", aprBps: 0, startedOn: shiftMonthKey(END, -o.months) + "-02", dueOn: `${END}-10`, note: "" },
    { id: "md-vecina", person: "Vecina Ficticia", kind: "interest", amountMinor: 20_000, currency: "USD", aprBps: 1200, startedOn: shiftMonthKey(END, -o.months) + "-04", dueOn: `${END}-28`, note: "" },
  ];
  const card: CreditCard = {
    id: "tj-inventada", name: "Tarjeta Inventada", issuer: "Banco Inventado", mark: "", color: "#335", last4: "0000", currency: "NIO",
    limitMinor: 1_500_000, dueDay: 8, aprBps: 3600, autopay: false, rewards: "",
    snaps: [
      { on: `${shiftMonthKey(END, -1)}-25`, at: `${shiftMonthKey(END, -1)}-25T12:00:00.000Z`, balanceMinor: 420_000, minMinor: 35_000, dueOn: `${END}-08`, src: "manual" },
    ],
  } as CreditCard;
  const months: Record<string, { lines: Line[] }> = {};
  for (let m = 0; m < o.months; m++) {
    const key = shiftMonthKey(END, -m);
    const L: Line[] = [];
    const id = (s: string) => `${s}-${key}`;
    const amt = (lo: number, hi: number) => Math.round(lo + r() * (hi - lo));
    // Ingresos: sueldo fijo (a veces en dólares), variables, y a veces un mes sin ingreso.
    if (r() > 0.08) L.push(blank({ id: id("sueldo"), seriesId: "sueldo", monthKey: key, kind: "income-fixed", concept: "Sueldo inventado", amountMinor: amt(1_800_000, 2_400_000), categoryId: "", currency: r() < 0.2 ? "USD" : "NIO", recurring: true }));
    if (r() < 0.6) L.push(blank({ id: id("extra"), monthKey: key, kind: "income-variable", concept: "Trabajo extra", amountMinor: amt(50_000, 600_000), categoryId: "" }));
    // Cobro de lo prestado (Me deben): ingreso con lentId.
    if (r() < 0.35) L.push(blank({ id: id("abono"), monthKey: key, kind: "income-variable", concept: "Abono", amountMinor: amt(5_000, 15_000), categoryId: "", lentId: pick(["md-amigo", "md-vecina"]) }));
    // Fijos del hogar y suscripciones, con nextDue (las del mes actual quedan vencidas).
    L.push(blank({ id: id("renta"), seriesId: "renta", monthKey: key, kind: "expense-fixed", concept: "Renta", amountMinor: amt(500_000, 700_000), categoryId: housing.id, subId: subOf(housing), recurring: true, nextDue: `${key}-05` }));
    L.push(blank({ id: id("stream"), seriesId: "stream", monthKey: key, kind: "subscription", concept: r() < 0.5 ? "Servicio de video ficticio" : "Internet casa", amountMinor: amt(20_000, 40_000), categoryId: housing.id, subId: subOf(housing), nextDue: `${key}-07`, currency: r() < 0.5 ? "USD" : "NIO" }));
    // Ahorro (transferencia).
    if (r() < 0.7) L.push(blank({ id: id("ahorro"), seriesId: "ahorro", monthKey: key, kind: "expense-fixed", concept: "Ahorro meta", amountMinor: amt(50_000, 200_000), categoryId: savings.id, subId: subOf(savings), recurring: true }));
    // Préstamos recibidos: pagos con loanId en la categoría de créditos.
    if (r() < 0.8) L.push(blank({ id: id("pago-banco"), seriesId: "pago-banco", monthKey: key, kind: "expense-fixed", concept: "Cuota banco", amountMinor: amt(60_000, 90_000), categoryId: debt.id, subId: subOf(debt), loanId: "pr-banco", interestMinor: amt(5_000, 12_000), bookedOn: `${key}-0${1 + Math.floor(r() * 9)}` }));
    if (r() < 0.4) L.push(blank({ id: id("pago-tia"), monthKey: key, kind: "expense-variable", concept: "", amountMinor: amt(3_000, 9_000), currency: "USD", categoryId: debt.id, subId: subOf(debt), loanId: "pr-tia" }));
    // Tarjeta: en Faro, cardId marca el PAGO a la tarjeta (cards.ts, cardPays). Las compras van sin él.
    // Pagos en los meses pasados, en sus dos formas (traslado inactivo y gasto activo); el mes actual
    // no trae pago, así que la tarjeta queda vencida tras su fecha del día 8.
    for (let i = 0; i < 3; i++) L.push(blank({ id: id(`tj${i}`), monthKey: key, kind: r() < 0.5 ? "purchase" : "expense-variable", concept: pick(CONCEPTOS), amountMinor: amt(10_000, 250_000), categoryId: pick(cats).id }));
    if (m > 0 && r() < 0.6) {
      const xfer = r() < 0.5;
      L.push(blank({ id: id("pago-tj"), monthKey: key, kind: "expense-fixed", concept: "Pago tarjeta", amountMinor: amt(35_000, 120_000), categoryId: debt.id, subId: subOf(debt), cardId: "tj-inventada", ...(xfer ? { xfer: true, active: false } : {}) }));
    }
    // Viaje y gasto grande de una vez (pruebas de «único» contra el 15 % y el 30 % del ingreso).
    if (r() < 0.25) L.push(blank({ id: id("viaje"), monthKey: key, kind: "expense-variable", concept: "Hotel Playa Inventada", amountMinor: amt(100_000, 900_000), categoryId: travel.id, subId: subOf(travel) }));
    if (r() < 0.3) L.push(blank({ id: id("grande"), monthKey: key, kind: "expense-variable", concept: pick(CONCEPTOS), amountMinor: amt(300_000, 1_200_000), categoryId: pick(cats).id }));
    if (r() < 0.5) L.push(blank({ id: id("super"), seriesId: "super", monthKey: key, kind: "purchase", concept: "Supermercado ficticio", amountMinor: amt(150_000, 400_000), categoryId: food.id, subId: subOf(food) }));
    // Gastos del día a día; algunos repiten serie entre meses, algunos inactivos o apartados.
    const extra = o.extra ?? 12;
    for (let i = 0; i < extra; i++) {
      const c = pick(cats);
      const serie = r() < 0.3 ? `rep-${i % 4}` : id(`d${i}`);
      L.push(blank({
        id: id(`d${i}`), seriesId: serie, monthKey: key, kind: pick(["expense-variable", "expense-variable", "purchase", "expense-fixed", "subscription"] as Line["kind"][]),
        concept: pick(CONCEPTOS), amountMinor: amt(500, 180_000), currency: r() < 0.15 ? "USD" : "NIO", categoryId: c.id, subId: subOf(c),
        recurring: r() < 0.15, active: r() > 0.07, rest: r() < 0.05, nextDue: r() < 0.2 ? `${key}-${String(1 + Math.floor(r() * 27)).padStart(2, "0")}` : "",
      }));
    }
    months[key] = { lines: L };
  }
  const settings = { ...base.settings, display: o.display ?? base.settings.display, rateE4: o.rateE4 ?? base.settings.rateE4, ...(o.mode ? { mode: o.mode } : {}) };
  return { ...base, settings, months, loans, lent, cards: [card], revision: 100 + o.seed, updatedAt: `${TODAY}T12:00:00.000Z` } as LedgerState;
}

const SIZES = [1, 2, 3, 6, 13, 25, 37, 61, 72];
const BOOKS: { name: string; opts: Opts }[] = [];
for (const lang of ["es", "en"] as const) for (const months of SIZES) BOOKS.push({ name: `${lang}-${months}m`, opts: { months, seed: months * 31 + (lang === "en" ? 7 : 0), lang } });
for (const lang of ["es", "en"] as const) {
  BOOKS.push({ name: `${lang}-usd-25m`, opts: { months: 25, seed: 901, lang, display: "USD" } });
  BOOKS.push({ name: `${lang}-tasa-cero-13m`, opts: { months: 13, seed: 902, lang, rateE4: 0 } });
  BOOKS.push({ name: `${lang}-esencial-13m`, opts: { months: 13, seed: 903, lang, mode: "esencial" } });
  BOOKS.push({ name: `${lang}-ritmo-13m`, opts: { months: 13, seed: 904, lang, mode: "ritmo" } });
}

describe("cura C: la lectura corta da el mismo ingreso y sobrante base que la lectura entera", () => {
  test("el corpus trae tarjeta, préstamo, cobro y cuota vencidos (si deja de traerlos, la cerca no cubre lo que dice)", () => {
    const L = corpusBook({ months: 25, seed: 25 * 31, lang: "es" });
    const overdue = duesWindow(L, 0, TODAY).filter((e) => e.on < TODAY);
    const kinds = new Set(overdue.map((e) => e.kind));
    for (const k of ["card", "loan", "lent", "cuota"]) assert.ok(kinds.has(k as never), `falta un vencido de tipo ${k}`);
  });

  for (const { name, opts } of BOOKS) {
    test(`mes por mes · ${name}`, () => {
      const L = corpusBook(opts);
      const names = makeNamer(L.structure, opts.lang);
      const keys = Object.keys(L.months).sort();
      assert.equal(keys.length, opts.months);
      for (const k of keys) {
        const light = readMonthBase(L, k);
        const full = readAdvisor(L, k, opts.lang, names);
        const fixed = readAdvisor(L, k, opts.lang, names, { today: new Date(`${TODAY}T12:00:00`) });
        assert.ok(Object.is(light.income, full.income), `${name} ${k}: ingreso ${light.income} contra ${full.income}`);
        assert.ok(Object.is(light.baseSurplus, full.baseSurplus), `${name} ${k}: sobrante base ${light.baseSurplus} contra ${full.baseSurplus}`);
        assert.ok(Object.is(light.income, fixed.income) && Object.is(light.baseSurplus, fixed.baseSurplus), `${name} ${k}: con fecha fija`);
      }
    });
  }

  test("un mes que no existe da cero en las dos lecturas", () => {
    const L = corpusBook({ months: 3, seed: 5, lang: "es" });
    const names = makeNamer(L.structure, "es");
    const full = readAdvisor(L, "1999-01", "es", names);
    assert.deepEqual(readMonthBase(L, "1999-01"), { income: full.income, baseSurplus: full.baseSurplus });
  });
});
