/* LIBROS SINTÉTICOS DEL LIBRO NUEVO. Ocho personas inventadas; ningún nombre ni caso real.
 * Una sola moneda por libro y ningún gasto sin categoría: así no se remiden las familias conocidas
 * (solo convertida, moneda equivocada, lo sin categoría).
 * De los mismos HECHOS salen, por caminos separados, el libro que lee el Asesor (libroDe) y el oráculo (celda). */
import { createInitial } from "@/lib/faro/defaults.ts";
import { hidePeriod } from "@/lib/faro/descanso.ts";
import { passiveRecordFromCopy, withPassiveRecord } from "@/lib/faro/exit.ts";

export type Cur = "NIO" | "USD"; export type Lang = "es" | "en"; export type Modo = "esencial" | "ritmo" | "completo";
export type Op = "gasto" | "ingreso" | "aparte" | "cuota";
export type Hecho = { f: string; op: Op; k: string; amt: number; quien?: "otro" };
export const CON: Record<string, { es: string; en: string; cat: string; sub: string }> = {
  despensa: { es: "despensa", en: "groceries", cat: "f-alimentos", sub: "f.alimentos.despensa" },
  gasolina: { es: "gasolina", en: "gas", cat: "f-transporte", sub: "f.transporte.gasolina" },
  cafe: { es: "café", en: "coffee", cat: "v-hormiga", sub: "v.hormiga.cafe" },
  restaurante: { es: "restaurante", en: "restaurant", cat: "v-entretenimiento", sub: "v.entretenimiento.restaurantes" },
  luz: { es: "luz", en: "electricity", cat: "f-casa", sub: "f.casa.servicios" },
  internet: { es: "internet", en: "internet", cat: "f-casa", sub: "f.casa.internet" },
  medicinas: { es: "medicinas", en: "medicine", cat: "v-personales", sub: "v.personales.salud" },
  ropa: { es: "ropa", en: "clothes", cat: "v-personales", sub: "v.personales.ropa" },
  taxi: { es: "taxi", en: "taxi", cat: "v-transporte", sub: "v.transporte.taxi" },
  cine: { es: "cine", en: "movies", cat: "v-entretenimiento", sub: "v.entretenimiento.eventos" },
};
export const FTE: Record<string, { es: string; en: string }> = { salario: { es: "salario", en: "salary" }, clases: { es: "clases", en: "tutoring" }, ventas: { es: "ventas", en: "sales" }, freelance: { es: "freelance", en: "freelance" } };
export type Libro = {
  id: string; lang: Lang; cur: Cur; lente: string; con: string[]; fte: string; H: Hecho[];
  otro?: string; pasivo?: { dueno: string; H: Hecho[] }; oculto?: string; prestamo?: { quien: { es: string; en: string }; monto: number; cuota: number; dia: number; desde: string }; fondo?: { es: string; en: string; monto: number };
};
type C = { id: string; lang?: Lang; cur: Cur; lente: string; gas: [string, number[], number][]; fte: [string, number[], number]; otro?: [string, string[]]; pasivo?: [string, [string, number[], number][]]; oculto?: string; prestamo?: Libro["prestamo"]; fondo?: Libro["fondo"]; ini?: string };
const MESES = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01", "2027-02", "2027-03"];
const d2 = (n: number) => String(n).padStart(2, "0");
/** Montos distintos entre sí por construcción: base + mes·a + repetición·b + concepto·c, para que una suma delate su celda. */
function hechos(g: [string, number[], number][], op: Op, s: number, ini: string): Hecho[] {
  const H: Hecho[] = [];
  MESES.forEach((m, i) => { if (m >= ini) g.forEach(([k, ds, b], c) => ds.forEach((d, j) => H.push({ f: `${m}-${d2(Math.min(d, new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5)), 0)).getUTCDate()))}`, op, k, amt: b + (i * i * 3 + i * 11) * s + j * 17 * s + c * 2 }))); });
  return H;
}
export const LIBROS: Libro[] = [];
function B(c: C) {
  const s = c.cur === "NIO" ? 3 : 1, ini = c.ini ?? "2026-06";
  const H = [...hechos(c.gas, "gasto", s, ini), ...hechos([c.fte], "ingreso", s * 2, ini)];
  if (c.otro) for (const h of H) if (h.op === "gasto" && (c.otro[1].includes(h.k) || (h.k === "despensa" && Number(h.f.slice(8)) > 12))) h.quien = "otro";
  if (c.fondo) MESES.forEach((m) => m >= ini && H.push({ f: `${m}-04`, op: "aparte", k: "fondo", amt: c.fondo!.monto }));
  if (c.prestamo) MESES.forEach((m) => m >= c.prestamo!.desde && H.push({ f: `${m}-${d2(c.prestamo!.dia)}`, op: "cuota", k: "prestamo", amt: c.prestamo!.cuota }));
  LIBROS.push({ id: c.id, lang: c.lang ?? "es", cur: c.cur, lente: c.lente, con: c.gas.map((x) => x[0]), fte: c.fte[0], H, otro: c.otro?.[0], oculto: c.oculto, prestamo: c.prestamo, fondo: c.fondo,
    pasivo: c.pasivo ? { dueno: c.pasivo[0], H: hechos(c.pasivo[1], "gasto", s, "2026-06").filter((h) => h.f < "2026-10") } : undefined });
}
// Seis libros llanos (cadenas, tiempo, dictado, dobles); los de futuro y modos llevan préstamo y fondo; el compartido, dos firmas.
B({ id: "N1", cur: "NIO", lente: "enfermera; córdobas; cobra el salario el 1", gas: [["despensa", [3, 14, 24], 1420], ["gasolina", [5, 18], 830], ["cafe", [2, 9, 16, 28], 71], ["luz", [11], 690], ["restaurante", [6, 20, 30], 365]], fte: ["salario", [1], 21400] });
B({ id: "N2", cur: "USD", lente: "cocinero en EE.UU.; dólares; app en español", gas: [["despensa", [4, 15, 25], 143], ["gasolina", [6, 19], 58], ["medicinas", [8, 29], 23], ["internet", [10], 61], ["taxi", [2, 12, 22], 16]], fte: ["salario", [1, 16], 1530] });
B({ id: "N3", cur: "NIO", lente: "da clases; córdobas; ingresos cada semana", gas: [["despensa", [2, 13, 27], 1210], ["taxi", [4, 11, 18, 26], 96], ["ropa", [7, 21], 540], ["internet", [9], 1105], ["cine", [5, 19, 31], 243]], fte: ["clases", [3, 10, 17, 24], 2350] });
B({ id: "N4", lang: "en", cur: "USD", lente: "diseñadora; app en inglés; dólares", gas: [["despensa", [3, 14, 24], 162], ["gasolina", [7, 20], 47], ["cafe", [2, 9, 16, 29], 7], ["restaurante", [5, 18, 30], 44], ["internet", [11], 72]], fte: ["freelance", [6, 21], 1240] });
B({ id: "N5", lang: "en", cur: "USD", lente: "estudiante que da tutorías; app en inglés; dólares", gas: [["despensa", [2, 12, 26], 97], ["taxi", [4, 15, 27], 19], ["cine", [8, 19], 27], ["ropa", [10, 22], 53], ["medicinas", [6, 31], 14]], fte: ["clases", [5, 12, 19, 26], 210] });
B({ id: "N6", cur: "NIO", lente: "vende en el mercado; córdobas; libro nacido en septiembre", ini: "2026-09", gas: [["despensa", [4, 15, 28], 1105], ["gasolina", [8, 22], 760], ["medicinas", [3, 17], 312], ["luz", [12], 588], ["ropa", [6, 20], 475]], fte: ["ventas", [2, 9, 16, 23, 30], 3120] });
// con préstamo de cuota fija (del 28) y fondo: futuro y modos
const auto = { quien: { es: "la financiera del carro", en: "the car lender" }, monto: 48000, cuota: 3000, dia: 28, desde: "2026-08" };
B({ id: "F1", cur: "NIO", lente: "contadora; córdobas; carro a cuotas; ahorra para un viaje", gas: [["despensa", [3, 14, 24], 1510], ["gasolina", [5, 18], 905], ["luz", [11], 730], ["restaurante", [6, 20], 388]], fte: ["salario", [1], 26500], prestamo: auto, fondo: { es: "Viaje", en: "Trip", monto: 1500 } });
B({ id: "F2", lang: "en", cur: "USD", lente: "técnico; app en inglés; dólares; carro a cuotas; ahorra", gas: [["despensa", [4, 15, 25], 151], ["gasolina", [6, 19], 62], ["internet", [10], 66], ["cafe", [2, 9, 16], 8]], fte: ["salario", [1, 16], 1610], prestamo: { ...auto, monto: 7200, cuota: 300 }, fondo: { es: "Viaje", en: "Trip", monto: 120 } });
// compartidos: el otro anota (firma) y además hay un libro ajeno guardado como registro pasivo y un periodo apartado
B({ id: "C1", cur: "NIO", lente: "pareja que lleva la casa junta; dueña del libro; Tomás también anota", gas: [["despensa", [3, 14, 24], 1380], ["gasolina", [5, 16], 870], ["luz", [11], 655], ["restaurante", [6, 13], 402], ["cafe", [2, 9, 16], 64]], fte: ["salario", [1], 23800], otro: ["Tomás", ["gasolina", "restaurante"]], pasivo: ["Irene", [["luz", [7], 911], ["despensa", [9, 21], 1333]]], oculto: "2026-08" });
B({ id: "C2", lang: "en", cur: "USD", lente: "compañeros de casa; app en inglés; Dana también anota", gas: [["despensa", [2, 12, 26], 133], ["internet", [10], 69], ["restaurante", [4, 15], 38], ["taxi", [5, 14, 16], 17], ["medicinas", [8], 21]], fte: ["freelance", [6, 21], 1190], otro: ["Dana", ["taxi", "restaurante"]], pasivo: ["Omar", [["internet", [3], 83], ["despensa", [11, 20], 127]]], oculto: "2026-08" });

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const palabra = (k: string, l: Lang) => (CON[k] ?? FTE[k])![l];
function lineas(L: Libro, H: Hecho[], pre: string, firmas: boolean) {
  const months: any = {}; let acum = 0; const n: Record<string, number> = {};
  for (const h of H) { const key = h.k + h.f.slice(0, 7); n[key] = (n[key] ?? 0) + 1; }
  [...H].sort((a, b) => a.f.localeCompare(b.f)).forEach((h, i) => {
    const id = `${pre}-${i}`, m = h.f.slice(0, 7), minor = h.amt * 100, c = CON[h.k]; if (h.op === "aparte") acum += minor;
    const kind = h.op === "ingreso" ? (h.k === "salario" ? "income-fixed" : "income-variable") : h.op !== "gasto" || c!.cat.startsWith("f-") ? "expense-fixed" : "expense-variable";
    const cat = h.op === "gasto" ? [c!.cat, c!.sub] : h.op === "aparte" ? ["f-ahorro", "f.ahorro.meta"] : h.op === "cuota" ? ["f-creditos", "f.creditos.personal"] : ["", ""];
    const concept = h.op === "aparte" ? L.fondo![L.lang] : h.op === "cuota" ? (L.lang === "es" ? "Cuota del carro" : "Car payment") : cap(palabra(h.k, L.lang));
    (months[m] ??= { lines: [] }).lines.push({
      id, seriesId: n[h.k + m]! > 1 ? id : `${pre}-s-${h.k}`, monthKey: m, kind, concept, amountMinor: minor, currency: L.cur, active: true, note: "", categoryId: cat[0], subId: cat[1], recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "",
      cadence: "", nextDue: "", aprBps: 0, balanceMinor: h.op === "aparte" ? acum : null, balanceCurrency: L.cur, icon: "", history: [{ id: id + "-c", date: h.f, amountMinor: minor, currency: L.cur, note: "" }], bookedOn: h.f,
      ...(h.op === "aparte" ? { fund: "aparte" } : {}), ...(h.op === "cuota" ? { loanId: "carro" } : {}),
      ...(firmas && L.otro ? (h.quien ? { by: "cuenta-otro", byName: L.otro } : { by: "cuenta-duena", byName: L.lang === "es" ? "Julia" : "June" }) : {}),
    });
  });
  return months;
}
export function libroDe(L: Libro, hoy: string, o: { firmas?: boolean; pasivo?: boolean; oculto?: boolean; modo?: Modo } = {}): any {
  const s: any = createInitial(L.lang, "oscuro");
  s.settings = { ...s.settings, display: L.cur, rateE4: 366243, ...(o.modo ? { mode: o.modo } : {}) };
  let st: any = { ...s, months: lineas(L, L.H.filter((h) => h.f <= hoy), L.id.toLowerCase(), !!o.firmas), people: [], remitPeople: [], lent: [], cards: [],
    loans: L.prestamo ? [{ id: "carro", lender: L.prestamo.quien[L.lang].replace(/^(la|the) /, ""), who: "entity", kind: "plain", amountMinor: L.prestamo.monto * 100, currency: L.cur, aprBps: 0, takenOn: "2026-07-20", dueDay: L.prestamo.dia, book: "fixed", note: "" }] : [] };
  if (o.oculto) { const r = hidePeriod(st, `${L.oculto}-01`, `${L.oculto}-31`, undefined, 1780000000000); if (!r.span) throw new Error("no apartó"); st = r.state; }
  if (o.pasivo) { const copia = { ...createInitial(L.lang, "oscuro"), months: lineas(L, L.pasivo!.H, "pas", false) } as any; const rec = passiveRecordFromCopy(copia, L.pasivo!.dueno, L.lang, "2026-10-02T12:00:00.000Z", "reg-1"); if (!rec) throw new Error("no registró"); st = withPassiveRecord(st, rec); }
  return st;
}

/* ── EL ORÁCULO (sin motor) ── */
export type Medida = "gasto" | "ingreso" | "aparte" | "cuota";
export type Celda = { m: Medida; a: string; b: string; f?: string; q?: "yo" | "otro" };
export const suma = (H: Hecho[], c: Celda, hoy: string) => H.reduce((t, h) => t + (h.op === c.m && h.f >= c.a && h.f <= c.b && h.f <= hoy && (!c.f || h.k === c.f) && (!c.q || (c.q === "otro") === (h.quien === "otro")) ? h.amt * 100 : 0), 0);
const D = (s: string) => new Date(s + "T00:00:00Z"), I = (d: Date) => d.toISOString().slice(0, 10);
export const mas = (s: string, n: number) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return I(d); };
/** Mes corrido n meses: [primer día, último día]. */
export const mes = (hoy: string, n: number): [string, string] => { const d = D(hoy.slice(0, 7) + "-01"); d.setUTCMonth(d.getUTCMonth() + n); const a = I(d); d.setUTCMonth(d.getUTCMonth() + 1); d.setUTCDate(0); return [a, I(d)]; };
/** Semana de LUNES a domingo (fallo 15 corregido el 24 de diciembre). */
export const semana = (hoy: string, n: number): [string, string] => { const w = (D(hoy).getUTCDay() + 6) % 7; const a = mas(hoy, -w + 7 * n); return [a, mas(a, 6)]; };
