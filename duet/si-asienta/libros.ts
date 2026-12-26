/* LIBROS SINTÉTICOS · libro de preguntas cortas (cortas-v1).
 * Ocho perfiles inventados; ningún nombre ni caso real. Cada línea del libro nace de la
 * especificación S (la misma que lee claves.ts, que NO llama al motor). Hoy = 2026-12-24 (jueves). */
import { createInitial } from "../../src/lib/faro/defaults.ts";
import type { LedgerState, Line, LineKind, Currency } from "../../src/lib/faro/types.ts";

export const HOY = "2026-12-24";
export type Spec = {
  m: string; d: number; kind: LineKind; concept: string; amt: number; cur: Currency;
  cat?: string; sub?: string; loanId?: string; lentId?: string; bal?: number; fund?: "saldo" | "aparte";
};
export type Perfil = {
  id: string; lente: string; moneda: Currency; inicio: string; rateE4: number;
  spec: Spec[];
  loans: { id: string; lender: string; who: "person" | "entity"; amt: number; cur: Currency; takenOn: string; dueDay: number }[];
  lent: { id: string; person: string; amt: number; cur: Currency; startedOn: string; dueOn: string }[];
  cards: { id: string; name: string; cur: Currency; bal: number; snapOn: string }[];
};

const MESES = ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
function desde(inicio: string) { return MESES.filter((k) => k >= inicio.slice(0, 7)); }
/** Repite una plantilla mensual, sin días futuros ni días anteriores al nacimiento del libro. */
function mensual(inicio: string, rows: (k: string) => Spec[]): Spec[] {
  const out: Spec[] = [];
  for (const k of desde(inicio)) for (const r of rows(k)) {
    const iso = `${r.m}-${String(r.d).padStart(2, "0")}`;
    if (iso < inicio || iso > HOY) continue;
    out.push(r);
  }
  return out;
}
const E = (m: string, d: number, concept: string, amt: number, cat: string, sub: string, cur: Currency, kind: LineKind = "expense-variable"): Spec => ({ m, d, kind, concept, amt, cur, cat, sub });
const I = (m: string, d: number, concept: string, amt: number, cur: Currency, kind: LineKind = "income-variable"): Spec => ({ m, d, kind, concept, amt, cur });

export const PERFILES: Perfil[] = [];

/* P1 · vendedora de mercado, córdobas, libro desde el 7 de septiembre; tarjeta en dólares. */
{
  const ini = "2026-09-07", c: Currency = "NIO";
  const spec = mensual(ini, (k) => {
    const dic = k === "2026-12";
    const r: Spec[] = [
      I(k, 6, "Ventas del mercado", dic ? 8200 : 8000, c),
      I(k, 20, "Ventas del mercado", dic ? 7900 : 7500, c),
      E(k, 2, "Remesa a mi hermana", 1000, "f-remesas", "f.remesas.envios", c, "expense-fixed"),
      E(k, 3, "Despensa", 3200, "f-alimentos", "f.alimentos.despensa", c, "expense-fixed"),
      E(k, 8, "Recarga celular", 200, "f-casa", "f.casa.celular", c, "expense-fixed"),
      E(k, 10, "Luz", 650, "f-casa", "f.casa.servicios", c, "expense-fixed"),
      E(k, 15, "Pasaje de bus", 300, "f-transporte", "f.transporte.publico", c),
    ];
    if (k >= "2026-10") r.push({ m: k, d: 22, kind: "expense-fixed", concept: "Cuota cooperativa", amt: 1500, cur: c, cat: "f-creditos", sub: "f.creditos.personal", loanId: "p1-coop" });
    if (dic) { r.push(E(k, 23, "Comida en la fritanga", 380, "v-entretenimiento", "v.entretenimiento.restaurantes", c)); r.push(E(k, 24, "Pan dulce", 60, "v-hormiga", "v.hormiga.dulces", c)); }
    else r.push(E(k, 18, "Comida en la fritanga", 450, "v-entretenimiento", "v.entretenimiento.restaurantes", c));
    if (k < "2026-12") r.push({ m: k, d: 25, kind: "expense-fixed", concept: "Emergencia", amt: 500, cur: c, cat: "f-ahorro", sub: "f.ahorro.emergencia", bal: 0, fund: "saldo" });
    return r;
  });
  PERFILES.push({ id: "P1", lente: "vendedora de mercado; córdobas; tarjeta en dólares; cuota a la cooperativa", moneda: c, inicio: ini, rateE4: 366243, spec,
    loans: [{ id: "p1-coop", lender: "Cooperativa", who: "entity", amt: 12000, cur: c, takenOn: "2026-09-10", dueDay: 22 }], lent: [],
    cards: [{ id: "p1-visa", name: "Tarjeta Visa", cur: "USD", bal: 180, snapOn: "2026-12-01" }] });
}
/* P2 · enfermero en EE.UU., dólares, libro desde agosto; préstamo del carro y tarjeta. */
{
  const ini = "2026-08-01", c: Currency = "USD";
  const spec = mensual(ini, (k) => {
    const dic = k === "2026-12";
    const r: Spec[] = [
      I(k, 1, "Salario hospital", 2100, c, "income-fixed"),
      I(k, 15, "Salario hospital", 2100, c, "income-fixed"),
      E(k, 1, "Renta", 1400, "f-casa", "f.casa.renta", c, "expense-fixed"),
      E(k, 3, "Remesa a mamá", 300, "f-remesas", "f.remesas.envios", c, "expense-fixed"),
      { m: k, d: 5, kind: "expense-fixed", concept: "Pago del carro", amt: 350, cur: c, cat: "f-creditos", sub: "f.creditos.automotriz", loanId: "p2-carro" },
      E(k, 6, "Supermercado", 380, "f-alimentos", "f.alimentos.despensa", c),
      E(k, 9, "Gasolina", 120, "f-transporte", "f.transporte.gasolina", c),
      E(k, 11, "Celular", 65, "f-casa", "f.casa.celular", c, "expense-fixed"),
      { m: k, d: 14, kind: "subscription", concept: "Netflix", amt: 15.5, cur: c },
      { m: k, d: 16, kind: "expense-fixed", concept: "Viaje", amt: 250, cur: c, cat: "f-ahorro", sub: "f.ahorro.meta", bal: 0, fund: "aparte" },
      E(k, 20, "Supermercado", 410, "f-alimentos", "f.alimentos.despensa", c),
    ];
    if (k === "2026-11") r.push(E(k, 18, "Pago tarjeta Chase", 200, "f-creditos", "f.creditos.tarjetas", c, "expense-fixed"));
    if (dic) { r.push(E(k, 23, "Cena", 36.75, "v-entretenimiento", "v.entretenimiento.restaurantes", c)); r.push(E(k, 24, "Café", 5.25, "v-hormiga", "v.hormiga.cafe", c)); }
    else r.push(E(k, 22, "Cena", 48, "v-entretenimiento", "v.entretenimiento.restaurantes", c));
    return r;
  });
  PERFILES.push({ id: "P2", lente: "enfermero en EE.UU.; dólares; préstamo del carro; tarjeta; ahorro para viaje", moneda: c, inicio: ini, rateE4: 366243, spec,
    loans: [{ id: "p2-carro", lender: "Financiera del carro", who: "entity", amt: 9000, cur: c, takenOn: "2026-06-01", dueDay: 5 }], lent: [],
    cards: [{ id: "p2-chase", name: "Chase Freedom", cur: c, bal: 1240, snapOn: "2026-12-01" }] });
}
/* P3 · estudiante, córdobas, libro desde el 15 de octubre; sin deudas, sin ahorro, sin préstamos. */
{
  const ini = "2026-10-15", c: Currency = "NIO";
  const spec = mensual(ini, (k) => {
    const r: Spec[] = [
      I(k, 1, "Mesada de mi papá", 3000, c, "income-fixed"),
      I(k, 12, "Clases particulares", 1200, c),
      E(k, 2, "Pasaje", 400, "f-transporte", "f.transporte.publico", c),
      E(k, 5, "Recarga celular", 250, "f-casa", "f.casa.celular", c),
      E(k, 9, "Fotocopias", 180, "v-personales", "v.personales.otros", c),
      E(k, 10, "Almuerzos", 900, "f-alimentos", "f.alimentos.despensa", c),
      E(k, 17, "Salida con amigos", 350, "v-entretenimiento", "v.entretenimiento.eventos", c),
    ];
    if (k === "2026-10") r.push(E(k, 20, "Libro de texto", 520, "v-familia", "v.familia.libros", c));
    if (k === "2026-12") r.push(E(k, 21, "Regalo de navidad", 600, "v-viajes", "v.viajes.regalos", c));
    return r;
  });
  PERFILES.push({ id: "P3", lente: "estudiante universitaria; córdobas; sin deudas, sin ahorro ni préstamos dados", moneda: c, inicio: ini, rateE4: 366243, spec, loans: [], lent: [], cards: [] });
}
/* P4 · taxista de plataforma, córdobas; préstamo del carro con cuota el 28 (diciembre aún sin pagar); le prestó al compadre. */
{
  const ini = "2026-08-01", c: Currency = "NIO";
  const spec = mensual(ini, (k) => {
    const dic = k === "2026-12";
    const r: Spec[] = [
      I(k, 7, "Viajes de la plataforma", dic ? 4600 : 4500, c),
      I(k, 14, "Viajes de la plataforma", dic ? 4900 : 4800, c),
      I(k, 21, "Viajes de la plataforma", dic ? 5300 : 5100, c),
      E(k, 3, "Gasolina", 2800, "f-transporte", "f.transporte.gasolina", c),
      E(k, 4, "Despensa", 2500, "f-alimentos", "f.alimentos.despensa", c, "expense-fixed"),
      E(k, 6, "Celular", 300, "f-casa", "f.casa.celular", c, "expense-fixed"),
      E(k, 17, "Gasolina", 2600, "f-transporte", "f.transporte.gasolina", c),
      { m: k, d: 28, kind: "expense-fixed", concept: "Cuota del carro", amt: 4000, cur: c, cat: "f-creditos", sub: "f.creditos.automotriz", loanId: "p4-carro" },
    ];
    if (k === "2026-11") r.push(E(k, 11, "Mantenimiento del carro", 3500, "v-transporte", "v.transporte.mantenimiento", c));
    if (dic) { r.push({ m: k, d: 10, kind: "income-variable", concept: "Abono de mi compadre", amt: 500, cur: c, lentId: "p4-compadre" }); r.push(E(k, 24, "Lavado del carro", 150, "v-transporte", "v.transporte.mantenimiento", c)); }
    return r;
  });
  PERFILES.push({ id: "P4", lente: "taxista de plataforma; córdobas; cuota del carro el 28; le prestó al compadre", moneda: c, inicio: ini, rateE4: 366243, spec,
    loans: [{ id: "p4-carro", lender: "Financiera", who: "entity", amt: 60000, cur: c, takenOn: "2026-07-15", dueDay: 28 }],
    lent: [{ id: "p4-compadre", person: "mi compadre", amt: 2000, cur: c, startedOn: "2026-11-05", dueOn: "2027-01-05" }], cards: [] });
}
/* P5 · jubilada, córdobas, pensión y remesa recibida en dólares; le prestó a la vecina; sin deudas. */
{
  const ini = "2026-09-01", c: Currency = "NIO";
  const spec = mensual(ini, (k) => {
    const r: Spec[] = [
      I(k, 1, "Pensión", 9800, c, "income-fixed"),
      I(k, 15, "Remesa de mi hijo", 150, "USD"),
      E(k, 3, "Plan funerario", 300, "f-familia", "f.familia.funeraria", c, "expense-fixed"),
      E(k, 5, "Medicinas", 1450, "v-personales", "v.personales.salud", c),
      E(k, 6, "Despensa", 3100, "f-alimentos", "f.alimentos.despensa", c, "expense-fixed"),
      E(k, 7, "Ofrenda", 200, "v-personales", "v.personales.otros", c),
      E(k, 12, "Luz", 520, "f-casa", "f.casa.servicios", c, "expense-fixed"),
      E(k, 12, "Agua", 180, "f-casa", "f.casa.agua", c, "expense-fixed"),
    ];
    if (k === "2026-12") r.push(E(k, 20, "Medicinas", 640, "v-personales", "v.personales.salud", c));
    return r;
  });
  PERFILES.push({ id: "P5", lente: "jubilada; córdobas; pensión y remesa recibida en dólares; le prestó a la vecina", moneda: c, inicio: ini, rateE4: 366243, spec, loans: [],
    lent: [{ id: "p5-vecina", person: "mi vecina", amt: 1000, cur: c, startedOn: "2026-10-02", dueOn: "2027-02-01" }], cards: [] });
}
/* P6 · diseñadora freelance, dólares, libro desde octubre; suscripciones; tarjeta; le prestó a Leo; fondo de emergencia. */
{
  const ini = "2026-10-01", c: Currency = "USD";
  const spec = mensual(ini, (k) => {
    const dic = k === "2026-12";
    const r: Spec[] = [
      I(k, 10, "Freelance diseño", dic ? 2000 : 1800, c),
      I(k, 18, "Propinas", 120, c),
      E(k, 1, "Renta", 950, "f-casa", "f.casa.renta", c, "expense-fixed"),
      { m: k, d: 3, kind: "subscription", concept: "Spotify", amt: 12, cur: c },
      { m: k, d: 4, kind: "subscription", concept: "Adobe", amt: 60, cur: c },
      E(k, 8, "Groceries", 260, "f-alimentos", "f.alimentos.despensa", c),
      E(k, 9, "Internet", 55, "f-casa", "f.casa.internet", c, "expense-fixed"),
      E(k, 19, "Restaurante", 70, "v-entretenimiento", "v.entretenimiento.restaurantes", c),
    ];
    if (!dic) { r.push(I(k, 25, "Freelance diseño", 1500, c)); r.push({ m: k, d: 26, kind: "expense-fixed", concept: "Emergencia", amt: 200, cur: c, cat: "f-ahorro", sub: "f.ahorro.emergencia", bal: 0, fund: "aparte" }); }
    if (dic) r.push(E(k, 22, "Uber", 18.4, "v-transporte", "v.transporte.taxi", c));
    return r;
  });
  PERFILES.push({ id: "P6", lente: "diseñadora freelance; dólares; suscripciones; tarjeta; le prestó a Leo", moneda: c, inicio: ini, rateE4: 366243, spec, loans: [],
    lent: [{ id: "p6-leo", person: "Leo", amt: 300, cur: c, startedOn: "2026-11-20", dueOn: "2027-01-20" }],
    cards: [{ id: "p6-visa", name: "Visa Capital One", cur: c, bal: 640, snapOn: "2026-12-01" }] });
}
/* P7 · dueño de pulpería, córdobas; la mercadería va sin categoría; préstamo del banco. */
{
  const ini = "2026-08-01", c: Currency = "NIO";
  const spec = mensual(ini, (k) => {
    const dic = k === "2026-12";
    const r: Spec[] = [
      I(k, 3, "Ventas de la pulpería", dic ? 6200 : 6000, c),
      I(k, 10, "Ventas de la pulpería", dic ? 6600 : 6400, c),
      I(k, 17, "Ventas de la pulpería", dic ? 7000 : 6800, c),
      I(k, 24, "Ventas de la pulpería", dic ? 7400 : 7100, c),
      E(k, 2, "Compra de mercadería", 9000, "", "", c),
      E(k, 5, "Despensa", 2800, "f-alimentos", "f.alimentos.despensa", c, "expense-fixed"),
      E(k, 10, "Luz", 1100, "f-casa", "f.casa.servicios", c, "expense-fixed"),
    ];
    if (k >= "2026-11") r.push({ m: k, d: 15, kind: "expense-fixed", concept: "Cuota Banpro", amt: 2500, cur: c, cat: "f-creditos", sub: "f.creditos.consumo", loanId: "p7-banco" });
    if (dic) r.push(E(k, 23, "Hielo y bolsas", 240, "", "", c));
    return r;
  });
  PERFILES.push({ id: "P7", lente: "dueño de pulpería; córdobas; mercadería sin categoría; préstamo del banco", moneda: c, inicio: ini, rateE4: 366243, spec,
    loans: [{ id: "p7-banco", lender: "Banpro", who: "entity", amt: 25000, cur: c, takenOn: "2026-10-01", dueDay: 15 }], lent: [], cards: [] });
}
/* P8 · libro recién nacido el 10 de diciembre, córdobas. */
{
  const ini = "2026-12-10", c: Currency = "NIO";
  const spec: Spec[] = [
    E("2026-12", 11, "Despensa", 2200, "f-alimentos", "f.alimentos.despensa", c),
    E("2026-12", 12, "Pasaje", 350, "f-transporte", "f.transporte.publico", c),
    E("2026-12", 14, "Recarga celular", 300, "f-casa", "f.casa.celular", c),
    I("2026-12", 15, "Salario", 12000, c, "income-fixed"),
    E("2026-12", 20, "Cine", 500, "v-entretenimiento", "v.entretenimiento.eventos", c),
    E("2026-12", 23, "Despensa", 900, "f-alimentos", "f.alimentos.despensa", c),
  ];
  PERFILES.push({ id: "P8", lente: "libro recién nacido el 10 de diciembre; córdobas", moneda: c, inicio: ini, rateE4: 366243, spec, loans: [], lent: [], cards: [] });
}

/* Saldos de fondos: acumulados por serie (concepto) en el orden del calendario. */
for (const p of PERFILES) {
  const acc: Record<string, number> = {};
  for (const s of [...p.spec].sort((a, b) => (a.m + a.d).localeCompare(b.m + b.d))) {
    if (s.cat === "f-ahorro") { acc[s.concept] = (acc[s.concept] ?? 0) + s.amt; s.bal = acc[s.concept]; }
  }
}

const day = (m: string, d: number) => `${m}-${String(d).padStart(2, "0")}`;
export function libroDe(p: Perfil): LedgerState {
  const base = createInitial("es", "oscuro");
  const months: LedgerState["months"] = {};
  p.spec.forEach((s, i) => {
    const id = `${p.id.toLowerCase()}-${i}`;
    const series = `${p.id.toLowerCase()}-${s.concept.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const l: Line = {
      id, seriesId: series, monthKey: s.m, kind: s.kind, concept: s.concept,
      amountMinor: Math.round(s.amt * 100), currency: s.cur, active: true, note: "",
      categoryId: s.cat ?? "", subId: s.sub ?? "", recurring: s.kind === "income-fixed" || s.kind === "expense-fixed" || s.kind === "subscription",
      storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0,
      balanceMinor: s.bal === undefined ? null : Math.round(s.bal * 100), balanceCurrency: s.cur, icon: "",
      history: [{ id: `${id}-c1`, date: day(s.m, s.d), amountMinor: Math.round(s.amt * 100), currency: s.cur, note: "" }],
      bookedOn: day(s.m, s.d),
      ...(s.loanId ? { loanId: s.loanId } : {}), ...(s.lentId ? { lentId: s.lentId } : {}),
      ...(s.fund ? { fund: s.fund } : {}),
    } as Line;
    (months[s.m] ??= { lines: [] }).lines.push(l);
  });
  return {
    ...base, months,
    loans: p.loans.map((x) => ({ id: x.id, lender: x.lender, who: x.who, kind: "plain", amountMinor: Math.round(x.amt * 100), currency: x.cur, aprBps: 0, takenOn: x.takenOn, dueDay: x.dueDay, book: "fixed", note: "" })),
    lent: p.lent.map((x) => ({ id: x.id, person: x.person, kind: "plain", amountMinor: Math.round(x.amt * 100), currency: x.cur, aprBps: 0, startedOn: x.startedOn, dueOn: x.dueOn, note: "" })),
    cards: p.cards.map((x) => ({ id: x.id, name: x.name, issuer: "", mark: "", color: "#334455", art: "", network: "visa", last4: "0000", currency: x.cur, limitMinor: 300000, dueDay: 21, aprBps: 2499, autopay: null, rewards: "",
      snaps: [{ on: x.snapOn, at: `${x.snapOn}T12:00:00.000Z`, balanceMinor: Math.round(x.bal * 100), minMinor: 2500, statementMinor: Math.round(x.bal * 100), src: "manual" }] })) as any,
    people: [], remitPeople: [],
    settings: { ...base.settings, display: p.moneda, rateE4: p.rateE4 },
  } as LedgerState;
}
