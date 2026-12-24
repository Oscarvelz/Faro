/* LOS HECHOS DE UN LIBRO PLANTADO (libros ciegos 3 y 4, 2026-12-24).
 * Un libro se escribe como una lista de hechos en forma llana; de aquí
 * salen dos cosas por caminos separados:
 *  1. el estado del libro (LedgerState), por las recetas de la casa
 *     (settleRelatoDrafts, addLoan, payLoan, addLent, payLent, payCard),
 *     la misma vía que deja un dictado confirmado;
 *  2. las claves, que el oráculo (oraculo.ts) calcula sobre estos
 *     hechos, nunca sobre el estado ni sobre el motor.
 * Datos sintéticos: ninguna persona ni caso real. */
import { createInitial } from "@/lib/faro/defaults";
import { settleRelatoDrafts } from "@/lib/faro/relato-settle";
import { addLoan, payLoan } from "@/lib/faro/loans";
import { addLent, payLent } from "@/lib/faro/debts";
import { payCard } from "@/lib/faro/cards";
import type { RelatoDraft } from "@/lib/faro/relato";
import type { CreditCard, Currency, LedgerState, Line, Person, RemitPerson } from "@/lib/faro/types";

export type Op =
  | "gasto"      // dinero que sale por algo (compra, servicio, remesa enviada)
  | "ingreso"    // dinero que nace en una fuente donde se gana
  | "mover"      // de un sitio propio a otro (banco → efectivo, cuenta → bolsillo)
  | "abono"      // pago de la tarjeta (no es gasto)
  | "meprestan"  // me prestaron (nace la deuda; no es ingreso)
  | "pagoprest"  // pago de un préstamo recibido
  | "presto"     // yo presté (nace lo que me deben; no es gasto)
  | "cobro";     // me devolvieron lo prestado

export type Hecho = {
  id: string;
  d: string;            // YYYY-MM-DD
  op: Op;
  m: number;            // monto en unidades mayores
  cur: Currency;
  c: string;            // concepto tal como quedó anotado
  cat?: string;         // "categoria" o "categoria/sub"; vacío = sin categoría
  fuente?: string;      // ingreso: ventas | pension | clases | salario | freelance | remesa | plataforma | propinas | reembolso | otro
  cuenta?: string;      // gasto: de qué cuenta salió; ingreso: a cuál entró; mover: origen
  hacia?: string;       // mover: destino (cuenta o bolsillo)
  tarjeta?: string;     // gasto pagado con tarjeta (id de tarjeta), o abono: la tarjeta que se paga
  persona?: string;     // persona del hecho (remesa, préstamo, regalo)
  prestamo?: string;    // id del préstamo (meprestan / pagoprest / presto / cobro)
  quien?: "person" | "entity";
  fijo?: boolean;       // línea fija recurrente (renta, pensión, internet)
};

export type Cuenta = { id: string; nombre: string; tipo: "checking" | "savings" | "cash" };
export type Bolsillo = { sub: string; nombre: string };
export type Tarjeta = { id: string; nombre: string; banco: string; cur: Currency; limite: number; cortes: { on: string; saldo: number }[] };

export type Libro = {
  nombre: string;
  lang: "es" | "en";
  display: Currency;
  rateE4: number;
  hoy: string;
  inicio: string;               // primer día de la cobertura del libro
  cuentas: Cuenta[];
  bolsillos: Bolsillo[];
  tarjetas: Tarjeta[];
  personas: { id: string; nombre: string; parentesco?: string }[];
  remesaPersonas?: { id: string; nombre: string }[];
  hechos: Hecho[];
};

let seq = 0;
const nid = (p: string) => `${p}-${(++seq).toString(36)}`;

function baseLine(h: Hecho, kind: Line["kind"]): Line {
  return {
    id: nid("l"), seriesId: nid("s"), monthKey: h.d.slice(0, 7), kind,
    concept: h.c, amountMinor: Math.round(h.m * 100), currency: h.cur,
    active: true, note: "", categoryId: "", subId: "", recurring: false,
    storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "",
    nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: h.cur,
    icon: "", history: [], bookedOn: h.d, startedOn: "",
  };
}

const catOf = (h: Hecho) => {
  const [c, s] = (h.cat ?? "").split("/");
  return { categoryId: c ?? "", subId: s ?? "" };
};

/** El estado del libro, por las recetas de la casa. */
export function construir(libro: Libro): LedgerState {
  seq = 0;
  let s = createInitial() as LedgerState;
  s = { ...s, settings: { ...s.settings, lang: libro.lang, display: libro.display, rateE4: libro.rateE4, rateSource: "manual", rateAsOf: libro.inicio } };
  // Las cuentas: entradas «acct» del catálogo (las que el relato y el Asesor nombran) y su fuente bancaria.
  const catalog = [...s.structure.catalog];
  libro.cuentas.forEach((a, i) => catalog.push({ id: a.id, kind: "acct", nameKey: "", customName: a.nombre, icon: "Landmark", hidden: false, order: 900 + i, urlTemplate: "" } as never));
  const categories = s.structure.categories.map((c) => c.id !== "f-ahorro" ? c : {
    ...c, subs: c.subs.map((sb) => { const b = libro.bolsillos.find((x) => x.sub === sb.id); return b ? { ...sb, customName: b.nombre } : sb; }),
  });
  s = { ...s, structure: { ...s.structure, catalog, categories } };
  s = { ...s, imports: { sources: libro.cuentas.map((a) => ({ id: a.id, bank: a.nombre, kind: a.tipo === "savings" ? "savings" : "checking", rates: {}, mine: true })) as never, rules: [], maps: {} } };
  const people: Person[] = libro.personas.map((p) => ({ id: p.id, name: p.nombre, birthday: "", dates: [], note: "", ...(p.parentesco ? { relation: p.parentesco } : {}) }) as Person);
  s = { ...s, people };
  if (libro.remesaPersonas) s = { ...s, remitPeople: libro.remesaPersonas.map((r) => ({ id: r.id, name: r.nombre })) as RemitPerson[] };
  const cards: CreditCard[] = libro.tarjetas.map((t) => ({
    id: t.id, name: t.nombre, issuer: t.banco, mark: "", color: "#555555", art: "plain", network: "visa", last4: "0000",
    currency: t.cur, limitMinor: Math.round(t.limite * 100), dueDay: 20, aprBps: 3600, autopay: null, rewards: "",
    snaps: t.cortes.map((k) => ({ on: k.on, at: `${k.on}T12:00:00.000Z`, balanceMinor: Math.round(k.saldo * 100), src: "manual" as const })),
  }));
  s = { ...s, cards };
  const hechos = [...libro.hechos].sort((a, b) => a.d.localeCompare(b.d));
  const loanIds = new Map<string, string>();
  const lentIds = new Map<string, string>();
  const placeOf = (id?: string) => {
    if (!id) return null;
    const a = libro.cuentas.find((x) => x.id === id);
    if (a) return { id: a.id, kind: "acct" as const, label: a.nombre };
    const b = libro.bolsillos.find((x) => x.sub === id);
    if (b) return { id: b.sub, kind: "bolsillo" as const, label: b.nombre };
    return null;
  };
  for (const h of hechos) {
    const minor = Math.round(h.m * 100);
    if (h.op === "meprestan") {
      const id = nid("loan"); loanIds.set(h.prestamo!, id);
      s = addLoan(s, { id, lender: h.persona ?? h.c, who: h.quien ?? "person", kind: "plain", amountMinor: minor, currency: h.cur, aprBps: 0, takenOn: h.d, book: "fixed", note: "" });
      continue;
    }
    if (h.op === "pagoprest") { s = payLoan(s, loanIds.get(h.prestamo!)!, minor, h.d, nid("pl"), h.c); continue; }
    if (h.op === "presto") {
      const id = nid("lent"); lentIds.set(h.prestamo!, id);
      s = addLent(s, { id, person: h.persona ?? h.c, kind: "plain", amountMinor: minor, currency: h.cur, aprBps: 0, startedOn: h.d, dueOn: "", note: "" });
      continue;
    }
    if (h.op === "cobro") { s = payLent(s, lentIds.get(h.prestamo!)!, minor, h.d, nid("cb"), h.c); continue; }
    if (h.op === "abono") { s = payCard(s, h.tarjeta!, minor, h.d, nid("ab"), h.c); continue; }
    if (h.fijo && (h.op === "gasto" || h.op === "ingreso")) {
      const line = baseLine(h, h.op === "gasto" ? "expense-fixed" : "income-fixed");
      Object.assign(line, catOf(h));
      line.recurring = true; line.cadence = "monthly";
      line.history = h.op === "gasto" ? [{ id: `${line.id}-c1`, date: h.d, amountMinor: minor, currency: h.cur, note: "" }] : [];
      if (h.cuenta) line.sourceId = h.cuenta;
      if (h.tarjeta) line.sourceId = h.tarjeta;
      s = push(s, line);
      continue;
    }
    const draft: RelatoDraft = {
      op: h.op as RelatoDraft["op"], amountMinor: minor, currency: h.cur, concept: h.c,
      ...catOf(h), from: h.op === "ingreso" ? null : placeOf(h.cuenta), to: h.op === "ingreso" ? placeOf(h.cuenta) : placeOf(h.hacia),
      date: h.d, clause: h.c.toLowerCase(), duplicate: null,
    };
    const before = new Set(Object.values(s.months).flatMap((b) => b.lines.map((l) => l.id)));
    s = settleRelatoDrafts(s, [draft], libro.lang);
    // Lo que el dictado no lleva y el libro sí guarda: la tarjeta con que se pagó y la persona.
    if (h.tarjeta || h.persona) {
      const months = { ...s.months };
      const bucket = months[h.d.slice(0, 7)]!;
      months[h.d.slice(0, 7)] = { lines: bucket.lines.map((l) => {
        if (before.has(l.id)) return l;
        const x = { ...l };
        if (h.tarjeta) x.sourceId = h.tarjeta;
        if (h.persona) {
          const rp = libro.remesaPersonas?.find((r) => r.nombre === h.persona);
          const pp = libro.personas.find((p) => p.nombre === h.persona);
          if (rp && h.op === "gasto") x.to = rp.id;
          else if (pp) x.personId = pp.id;
        }
        return x;
      }) };
      s = { ...s, months };
    }
  }
  return s;
}

function push(s: LedgerState, line: Line): LedgerState {
  const bucket = s.months[line.monthKey] ?? { lines: [] };
  return { ...s, months: { ...s.months, [line.monthKey]: { lines: [...bucket.lines, line] } } };
}
