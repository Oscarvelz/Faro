/* LIBROS SINTÉTICOS de las tajadas. Gente inventada; ningún nombre ni caso real. X* = examen; P* = piloto (con él se prueba el juez y se ajusta).
 * Una moneda por libro. De los mismos HECHOS salen, por caminos separados, el libro que lee el Asesor (libroDe) y la verdad (suma, deudas). */
import { createInitial } from "@/lib/faro/defaults.ts";
export type Lang = "es" | "en"; export type Cur = "NIO" | "USD"; export type Hecho = { f: string; op: "gasto" | "ingreso"; k: string; amt: number };
export const CON: Record<string, { es: string; en: string; cat: string; sub: string; re: RegExp }> = {
  renta: { es: "renta", en: "rent", cat: "f-casa", sub: "f.casa.renta", re: /\brenta\b|\brent\b/i }, agua: { es: "agua", en: "water", cat: "f-casa", sub: "f.casa.agua", re: /\bagua\b|\bwater\b/i },
  verduras: { es: "verduras", en: "vegetables", cat: "f-alimentos", sub: "f.alimentos.despensa", re: /verdura|vegetable/i }, pasaje: { es: "pasaje", en: "bus fare", cat: "f-transporte", sub: "f.transporte.publico", re: /pasaje|bus fare/i },
  zapatos: { es: "zapatos", en: "shoes", cat: "v-personales", sub: "v.personales.ropa", re: /zapato|shoes/i }, farmacia: { es: "farmacia", en: "pharmacy", cat: "v-personales", sub: "v.personales.salud", re: /farmacia|pharmacy/i },
  regalos: { es: "regalos", en: "gifts", cat: "v-viajes", sub: "v.viajes.regalos", re: /regalo|gift/i }, veterinario: { es: "veterinario", en: "vet", cat: "v-mascotas", sub: "v.mascotas.vet", re: /veterinari|\bvet\b/i },
  helados: { es: "helados", en: "ice cream", cat: "v-hormiga", sub: "v.hormiga.dulces", re: /helado|ice cream/i }, peluqueria: { es: "peluquería", en: "haircuts", cat: "v-personales", sub: "v.personales.belleza", re: /peluquer|haircut/i },
};
export const FTE: Record<string, { es: string; en: string; re: RegExp }> = { ventas: { es: "ventas", en: "sales", re: /venta|vendi|sale|sold/i }, salario: { es: "salario", en: "salary", re: /salario|salary/i }, clases: { es: "clases", en: "tutoring", re: /clases|tutoring/i }, costura: { es: "costura", en: "sewing", re: /costura|sewing/i }, propinas: { es: "propinas", en: "tips", re: /propina|\btips\b/i } };
type Trato = { quien: string; ent?: boolean; amt: number };
export type Libro = { id: string; lang: Lang; cur: Cur; tasa: number; H: Hecho[]; gas: string[]; fte: string[]; debo: Trato[]; medeben: Trato[]; tarjeta?: number };
const MESES = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
export const LIBROS: Libro[] = [];
function B(id: string, lang: Lang, cur: Cur, tasa: number, gas: [string, number[], number][], fte: [string, number[], number][], debo: Trato[], medeben: Trato[], tarjeta?: number) {
  const s = cur === "NIO" ? 7 : 1, H: Hecho[] = [];
  for (const [op, G] of [["gasto", gas], ["ingreso", fte]] as const) MESES.forEach((m, i) => G.forEach(([k, ds, b], c) => ds.forEach((d, j) => H.push({ f: `${m}-${String(d).padStart(2, "0")}`, op, k, amt: b + (i * i * 2 + i * 13) * s + j * 19 + c * 5 }))));
  LIBROS.push({ id, lang, cur, tasa, H, gas: gas.map((x) => x[0]), fte: fte.map((x) => x[0]), debo, medeben, tarjeta });
}
B("X1", "es", "NIO", 36.6243, [["renta", [2], 4100], ["verduras", [5, 12, 26], 380], ["pasaje", [3, 10, 15], 90], ["zapatos", [9], 1210]], [["ventas", [4, 11, 14, 25], 3300], ["clases", [8, 22], 1450]], [{ quien: "Mariela", amt: 2350 }, { quien: "Caja Rural", ent: true, amt: 11800 }], [{ quien: "Oneyda", amt: 940 }]);
B("X2", "es", "USD", 36.71, [["agua", [6], 34], ["farmacia", [1, 13, 24], 21], ["regalos", [15, 28], 47], ["peluqueria", [10], 18]], [["salario", [1, 15], 910], ["propinas", [7, 14, 21], 65]], [{ quien: "Fermín", amt: 415 }], [{ quien: "Camilo", amt: 130 }, { quien: "Néstor", amt: 275 }]);
B("X3", "es", "NIO", 36.55, [["verduras", [4, 14, 23], 510], ["veterinario", [11], 820], ["helados", [6, 13, 20], 75], ["agua", [9], 260]], [["ventas", [2, 9, 15, 27], 2700]], [], [{ quien: "Yasmina", amt: 3150 }]);
B("X4", "en", "USD", 36.8, [["rent", [1], 780], ["pharmacy", [8, 15], 26], ["shoes", [12], 71], ["ice cream", [5, 13, 22], 9]].map(([k, d, b]: any) => [{ rent: "renta", pharmacy: "farmacia", shoes: "zapatos", "ice cream": "helados" }[k as string], d, b]) as any, [["clases", [3, 10, 24], 240], ["salario", [15], 1650]], [{ quien: "Gwen", amt: 320 }], [{ quien: "Percy", amt: 185 }]);
B("X5", "en", "NIO", 36.6, [["verduras", [3, 14, 25], 455], ["pasaje", [6, 11, 20], 110], ["peluqueria", [9], 350], ["regalos", [15], 640]], [["ventas", [5, 12, 26], 4100], ["costura", [8, 16], 960]], [{ quien: "Alpha Credit", ent: true, amt: 9200 }, { quien: "Doris", amt: 1500 }], []);
B("P1", "es", "NIO", 36.4, [["pasaje", [2, 9, 19], 130], ["farmacia", [7, 15], 290], ["zapatos", [11], 990], ["renta", [1], 3700]], [["ventas", [3, 13, 23], 2950], ["costura", [6, 16], 1220]], [{ quien: "Ismael", amt: 1880 }, { quien: "Banco Sur", ent: true, amt: 7400 }], [{ quien: "Lidia", amt: 660 }, { quien: "Tobías", amt: 1490 }]);
B("P2", "en", "USD", 36.9, [["agua", [4], 41], ["verduras", [5, 15, 25], 58], ["veterinario", [12], 95]], [["ventas", [2, 14, 28], 610], ["propinas", [8, 15], 77]], [{ quien: "Marvin", amt: 540 }], [{ quien: "Ingrid", amt: 225 }]);
export const HOY = "2026-12-16";
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export function libroDe(L: Libro): any {
  const s: any = createInitial(L.lang, "oscuro"), months: any = {}, n: Record<string, number> = {}; s.settings = { ...s.settings, display: L.cur, rateE4: Math.round(L.tasa * 1e4) };
  const H = L.H.filter((h) => h.f <= HOY); for (const h of H) n[h.k + h.f.slice(0, 7)] = (n[h.k + h.f.slice(0, 7)] ?? 0) + 1;
  [...H].sort((a, b) => a.f.localeCompare(b.f)).forEach((h, i) => { const id = `${L.id.toLowerCase()}-${i}`, m = h.f.slice(0, 7), c = CON[h.k];
    (months[m] ??= { lines: [] }).lines.push({ id, seriesId: n[h.k + m] > 1 ? id : `${L.id}-s-${h.k}`, monthKey: m, kind: h.op === "ingreso" ? (h.k === "salario" ? "income-fixed" : "income-variable") : c.cat.startsWith("f-") ? "expense-fixed" : "expense-variable", concept: cap((h.op === "gasto" ? CON : FTE)[h.k][L.lang]), amountMinor: h.amt * 100, currency: L.cur, active: true, note: "", categoryId: h.op === "gasto" ? c.cat : "", subId: h.op === "gasto" ? c.sub : "", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: L.cur, icon: "", history: [{ id: id + "-c", date: h.f, amountMinor: h.amt * 100, currency: L.cur, note: "" }], bookedOn: h.f }); });
  return { ...s, months, people: [], remitPeople: [], loans: L.debo.map((x, i) => ({ id: "d" + i, lender: x.quien, who: x.ent ? "entity" : "person", kind: "plain", amountMinor: x.amt * 100, currency: L.cur, aprBps: 0, takenOn: "2026-09-10", dueDay: 28, book: "fixed", note: "" })),
    lent: L.medeben.map((x, i) => ({ id: "p" + i, person: x.quien, kind: "plain", amountMinor: x.amt * 100, currency: L.cur, aprBps: 0, startedOn: "2026-09-20", dueOn: "2027-02-01", note: "" })), cards: [] };
}
/** LA VERDAD, sin motor. */
export const suma = (L: Libro, op: Hecho["op"], a: string, b: string, k?: string) => L.H.reduce((t, h) => t + (h.op === op && h.f >= a && h.f <= b && h.f <= HOY && (!k || h.k === k) ? h.amt * 100 : 0), 0);
/** Periodos: cómo se dicen, sus fechas y el rótulo con que la respuesta debe nombrarlos. */
export type Per = { id: string; a: string; b: string; re: RegExp };
export const PER: Record<string, Per> = {
  mes: { id: "mes", a: "2026-12-01", b: "2026-12-31", re: /este mes|this month|diciembre|december/i }, mesp: { id: "mesp", a: "2026-11-01", b: "2026-11-30", re: /mes pasado|last month|noviembre|november/i },
  oct: { id: "oct", a: "2026-10-01", b: "2026-10-31", re: /octubre|october/i }, sep: { id: "sep", a: "2026-09-01", b: "2026-09-30", re: /septiembre|september/i }, nov: { id: "nov", a: "2026-11-01", b: "2026-11-30", re: /noviembre|november|mes pasado|last month/i },
  anio: { id: "anio", a: "2026-01-01", b: "2026-12-31", re: /este a[nñ]o|this year|2026/i }, ult3: { id: "ult3", a: "2026-10-01", b: HOY, re: /[uú]ltimos (3|tres) meses|last (3|three) months/i },
  sem: { id: "sem", a: "2026-12-14", b: "2026-12-20", re: /esta semana|this week/i }, semp: { id: "semp", a: "2026-12-07", b: "2026-12-13", re: /semana pasada|last week/i }, ayer: { id: "ayer", a: "2026-12-15", b: "2026-12-15", re: /ayer|yesterday|15/i },
  nada: { id: "nada", a: "2026-01-01", b: "2026-12-31", re: /./ },
};
