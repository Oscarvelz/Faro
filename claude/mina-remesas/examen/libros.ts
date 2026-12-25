/* LIBROS SINTÉTICOS de la mina de remesas. Gente y cifras inventadas. R* = examen; Y* = piloto. El libro base sale de ../../mina-oido/examen/libros.ts; aquí se le suman los envíos. */
import { HOY, libroDe as base, type Hecho, type Lang, type Libro as Base } from "../../mina-oido/examen/libros.ts"; export { HOY, type Lang };
export type Envio = { f: string; a: string | null; amt: number; cur: "NIO" | "USD" }; export type Libro = Base & { R: Envio[]; personas: string[]; recibe: boolean; debe?: string };
export const LIBROS: Libro[] = [], MS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];
/** env: persona (null = sin persona), días por mes (vacío = ese mes no), monto base, moneda. */
function B(id: string, lang: Lang, cur: "NIO" | "USD", tasa: number, env: [string | null, number[][], number, "NIO" | "USD"][], gas: [string, number[], number][], fte: [string, number[], number][], x: { recibe?: boolean; debe?: string } = {}) {
  const H: Hecho[] = [], R: Envio[] = []; for (const [op, G] of [["gasto", gas], ["ingreso", fte]] as const) MS.forEach((m, i) => G.forEach(([k, ds, b], c) => ds.forEach((d, j) => H.push({ f: `${m}-${String(d).padStart(2, "0")}`, op, k, amt: b + i * 9 + j * 11 + c * 4 }))));
  env.forEach(([a, D, b, mon], c) => D.forEach((ds, i) => ds.forEach((d, j) => R.push({ f: `${MS[i]}-${String(d).padStart(2, "0")}`, a, amt: b + i * (mon === "NIO" ? 90 : 7) + j * (mon === "NIO" ? 40 : 3) + c, cur: mon }))));
  LIBROS.push({ id, lang, cur, tasa, H, gas: gas.map((g) => g[0]), fte: fte.map((g) => g[0]), debo: [], medeben: x.debe ? [{ quien: x.debe, amt: 640 }] : [], R: R.sort((p, q) => p.f.localeCompare(q.f)), personas: [...new Set(env.map((e) => e[0]).filter(Boolean))] as string[], recibe: !!x.recibe, debe: x.debe });
}
B("R1", "es", "USD", 36.62, [["Mamá", [[3], [4, 21], [5], [6, 20], [4, 11]], 120, "USD"], ["Efraín", [[], [15], [17], [], [17]], 60, "USD"]], [["luz", [8], 74], ["gasolina", [5, 14, 18], 32]], [["sueldo", [1, 15], 1120]]);
B("R2", "es", "NIO", 36.7, [["Abuela", [[9], [], [8, 22], [7], [6]], 1500, "NIO"], ["Tía Lupe", [[], [12], [], [14, 28], [18]], 45, "USD"], [null, [[], [], [25], [], [10]], 800, "NIO"]], [["pan", [2, 9, 17], 65], ["luz", [6], 810]], [["ventas", [3, 11, 16], 5200]], { debe: "Efraín" });
B("R3", "es", "USD", 36.55, [[null, [[5], [6, 19], [], [9], [3, 16]], 90, "USD"]], [["colegio", [4], 160], ["taxi", [7, 13], 11]], [["consultoria", [10, 17], 540]]);
B("R4", "en", "USD", 36.8, [["Mom", [[2], [3], [4, 18], [2, 16], [2, 16]], 150, "USD"], ["Denise", [[], [20], [], [23], [12]], 80, "USD"]], [["luz", [9], 91], ["gasolina", [4, 12, 18], 38]], [["sueldo", [1, 15], 1310]], { debe: "Denise" });
B("R5", "en", "USD", 36.75, [["Grandma", [[], [7], [9], [8, 21], []], 110, "USD"], ["Marlon", [[11], [], [13, 27], [15], [5, 18]], 2600, "NIO"], [null, [[], [28], [], [], [9]], 40, "USD"]], [["medicinas", [6, 15], 27], ["cine", [13], 18]], [["reposteria", [5, 14], 690]]);
B("R6", "en", "NIO", 36.6, [["Mom", [[10], [11], [], [12], [13]], 1900, "NIO"]], [["pan", [3, 11], 70], ["jabon", [8], 140]], [["ventas", [4, 12, 17], 4100]], { recibe: true });
B("Y1", "es", "USD", 36.9, [["Papá", [[6], [], [7], [8, 24], [9]], 100, "USD"], ["Nubia", [[], [16], [], [18], [14]], 55, "USD"]], [["cine", [8], 17]], [["sueldo", [2, 16], 980]]);
B("Y2", "en", "USD", 36.4, [["Dad", [[4], [5], [6], [], [7]], 130, "USD"], ["Gloria", [[], [], [19], [22], [13]], 65, "USD"]], [["pan", [3, 10], 6]], [["ventas", [5, 12], 870]]);
export function libroDe(L: Libro): any { const s = base(L), es = L.lang === "es"; s.remitPeople = L.personas.map((name, i) => ({ id: "rp" + i, name }));
  const linea = (id: string, f: string, kind: string, concept: string, amt: number, cur: string, cat: string, sub: string, to?: string) => { const m = f.slice(0, 7); (s.months[m] ??= { lines: [] }).lines.push({ id, seriesId: id, monthKey: m, kind, concept, amountMinor: amt * 100, currency: cur, active: true, note: "", categoryId: cat, subId: sub, recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: cur, icon: "", history: [{ id: id + "-c", date: f, amountMinor: amt * 100, currency: cur, note: "" }], bookedOn: f, ...(to ? { to } : {}) }); };
  L.R.forEach((r, i) => linea(`${L.id.toLowerCase()}-r${i}`, r.f, "expense-variable", es ? "Envío" : "Transfer", r.amt, r.cur, "v-remesas", "v.remesas.envios", r.a ? "rp" + L.personas.indexOf(r.a) : undefined));
  if (L.recibe) MS.forEach((m, i) => linea(`${L.id.toLowerCase()}-in${i}`, `${m}-07`, "income-variable", es ? "Remesa de mi hijo" : "Remittance from my son", 210 + i, "USD", "", "")); return s; }
/* ---- LA VERDAD, sin motor ---- */
export const ENL = (L: Libro, r: Envio) => (r.cur === L.cur ? r.amt * 100 : r.cur === "USD" ? Math.round(r.amt * 100 * L.tasa) : Math.round((r.amt * 100) / L.tasa));
export const entre = (L: Libro, a: string, b: string, quien?: string) => L.R.filter((r) => r.f >= a && r.f <= b && r.f <= HOY && (quien === undefined || r.a === quien));
export const total = (L: Libro, rs: Envio[]) => rs.reduce((t, r) => t + ENL(L, r), 0);
export type Per = { v: [k: string, a: string, b: string][]; es: string[]; en: string[]; dia?: boolean };
const M = (m: string): [string, string, string] => [m, m + "-01", m + "-31"];
export const PER: Record<string, Per> = {
  mes: { v: [M("2026-11")], es: ["este mes", "en lo que va del mes", "en noviembre"], en: ["this month", "so far this month", "in November"] }, mesp: { v: [M("2026-10")], es: ["el mes pasado", "en octubre"], en: ["last month", "in October"] },
  ago: { v: [M("2026-08")], es: ["en agosto"], en: ["in August"] }, hace2: { v: [M("2026-09")], es: ["hace dos meses", "en septiembre"], en: ["two months ago", "in September"] }, sem: { v: [["sem", "2026-11-16", "2026-11-22"]], es: ["esta semana"], en: ["this week"] }, semp: { v: [["semp", "2026-11-09", "2026-11-15"]], es: ["la semana pasada"], en: ["last week"] },
  anio: { v: [["2026", "2026-01-01", "2026-12-31"]], es: ["este año", "en lo que va del año"], en: ["this year", "so far this year"] }, ayer: { dia: true, v: [["ayer", "2026-11-18", "2026-11-18"]], es: ["ayer"], en: ["yesterday"] }, desde: { v: [["2026-08/2026-11", "2026-08-01", HOY]], es: ["desde agosto"], en: ["since August"] }, trip: { v: [["2026-07/2026-09", "2026-07-01", "2026-09-30"]], es: ["el trimestre pasado"], en: ["last quarter"] },
  ult2: { v: [["2026-10/2026-11", "2026-10-01", HOY], ["2026-09/2026-10", "2026-09-01", "2026-10-31"]], es: ["en los últimos dos meses"], en: ["in the last two months"] }, entre: { v: [["2026-08/2026-09", "2026-08-01", "2026-09-30"]], es: ["entre agosto y septiembre"], en: ["between August and September"] }, quin: { v: [["quin1", "2026-11-01", "2026-11-15"]], es: ["en la primera quincena de noviembre"], en: ["in the first half of November"] },
  nada: { v: [M("2026-11"), ["2026", "2026-01-01", "2026-12-31"]], es: [""], en: [""] },
};
