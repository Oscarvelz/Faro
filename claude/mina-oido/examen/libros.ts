/* LIBROS SINTÉTICOS de la mina. Gente inventada; ningún nombre ni caso real. M* = examen; G* = piloto. Quince meses, una moneda por libro.
 * De los mismos HECHOS salen, por caminos separados, el libro que lee el Asesor (libroDe) y la verdad (suma), que no usa el motor. */
import { createInitial } from "@/lib/faro/defaults.ts";
export type Lang = "es" | "en"; export type Hecho = { f: string; op: "gasto" | "ingreso"; k: string; amt: number };
export const HOY = "2026-11-19"; /* jueves */
/** Cómo se anota (es, en) y de qué otras maneras se dice. */
export const CON: Record<string, { es: string; en: string; cat: string; sub: string; di: { es: string[]; en: string[] }; re: RegExp }> = {
  luz: { es: "Luz", en: "Electricity", cat: "f-casa", sub: "f.casa.servicios", di: { es: ["luz", "la luz"], en: ["electricity", "the power bill"] }, re: /\bluz\b|electricity|servicios|utilities/i },
  gasolina: { es: "Gasolina", en: "Fuel", cat: "f-transporte", sub: "f.transporte.gasolina", di: { es: ["gasolina", "la gasolina"], en: ["gasoline", "fuel"] }, re: /gasolina|fuel|gasoline/i },
  taxi: { es: "Taxi", en: "Taxi", cat: "v-transporte", sub: "v.transporte.taxi", di: { es: ["taxis", "taxi"], en: ["taxis", "cabs"] }, re: /taxi|\bcab/i },
  medicinas: { es: "Medicinas", en: "Medicine", cat: "v-personales", sub: "v.personales.salud", di: { es: ["medicinas", "las medicinas"], en: ["medicine", "meds"] }, re: /medicin|\bmeds\b|salud|health/i },
  pan: { es: "Pan", en: "Bread", cat: "f-alimentos", sub: "f.alimentos.despensa", di: { es: ["pan", "el pan"], en: ["bread"] }, re: /\bpan\b|bread/i },
  lavanderia: { es: "Lavandería", en: "Laundry", cat: "v-personales", sub: "v.personales.lavanderia", di: { es: ["lavandería", "la lavandería"], en: ["laundry"] }, re: /lavander|laundry/i },
  gimnasio: { es: "Gimnasio", en: "Gym", cat: "v-personales", sub: "v.personales.otros", di: { es: ["gimnasio", "el gimnasio"], en: ["the gym", "gym"] }, re: /gimnasio|\bgym\b/i },
  cine: { es: "Cine", en: "Movies", cat: "v-entretenimiento", sub: "v.entretenimiento.eventos", di: { es: ["cine", "el cine"], en: ["movies", "the movies"] }, re: /\bcine\b|movies/i },
  muebles: { es: "Muebles", en: "Furniture", cat: "v-casa", sub: "v.casa.mejora", di: { es: ["muebles"], en: ["furniture"] }, re: /mueble|furniture/i },
  colegio: { es: "Colegio", en: "School", cat: "f-familia", sub: "f.familia.colegiaturas", di: { es: ["colegio", "el colegio"], en: ["school"] }, re: /colegio|school|colegiatura|tuition/i },
  jabon: { es: "Jabón", en: "Soap", cat: "f-alimentos", sub: "f.alimentos.higiene", di: { es: ["jabón"], en: ["soap"] }, re: /jab[oó]n|soap/i },
  cerveza: { es: "Cerveza", en: "Beer", cat: "v-hormiga", sub: "v.hormiga.dulces", di: { es: ["cerveza", "cervezas"], en: ["beer"] }, re: /cerveza|beer/i },
};
/** Categorías con más de un concepto detrás, para la veta 3. */
export const CAT: Record<string, { es: string; en: string; ks: string[]; re: RegExp }> = { transporte: { es: "transporte", en: "transport", ks: ["gasolina", "taxi"], re: /transport/i }, personales: { es: "personales", en: "personal", ks: ["medicinas", "lavanderia", "gimnasio"], re: /personal/i } };
export const FTE: Record<string, { es: string; en: string; di: { es: string[]; en: string[] }; re: RegExp }> = {
  ventas: { es: "Ventas", en: "Sales", di: { es: ["ventas"], en: ["sales"] }, re: /venta|vendi|sale|sold/i }, pension: { es: "Pensión", en: "Pension", di: { es: ["la pensión"], en: ["my pension"] }, re: /pensi[oó]n/i },
  consultoria: { es: "Consultoría", en: "Consulting", di: { es: ["la consultoría"], en: ["consulting"] }, re: /consult/i }, reposteria: { es: "Repostería", en: "Baking", di: { es: ["la repostería"], en: ["baking"] }, re: /reposter|baking/i }, sueldo: { es: "Sueldo", en: "Paycheck", di: { es: ["el sueldo"], en: ["my paycheck"] }, re: /sueldo|paycheck|salari|salary/i },
};
type Trato = { quien: string; amt: number };
export type Libro = { id: string; lang: Lang; cur: "NIO" | "USD"; tasa: number; H: Hecho[]; gas: string[]; fte: string[]; debo: Trato[]; medeben: Trato[] };
const MESES = [...[9, 10, 11, 12].map((m) => `2025-${String(m).padStart(2, "0")}`), ...Array.from({ length: 11 }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}`)];
export const LIBROS: Libro[] = [];
function B(id: string, lang: Lang, cur: "NIO" | "USD", tasa: number, gas: [string, number[], number][], fte: [string, number[], number][], debo: Trato[], medeben: Trato[]) {
  const s = cur === "NIO" ? 6 : 1, H: Hecho[] = [];
  for (const [op, G] of [["gasto", gas], ["ingreso", fte]] as const) MESES.forEach((m, i) => G.forEach(([k, ds, b], c) => ds.forEach((d, j) => H.push({ f: `${m}-${String(d).padStart(2, "0")}`, op, k, amt: b + (i * i + i * 7) * s + j * 17 + c * 3 }))));
  LIBROS.push({ id, lang, cur, tasa, H, gas: gas.map((x) => x[0]), fte: fte.map((x) => x[0]), debo, medeben });
}
B("M1", "es", "NIO", 36.62, [["luz", [8], 890], ["gasolina", [3, 13, 17], 610], ["taxi", [6, 18], 95], ["medicinas", [10, 14], 430], ["gimnasio", [2], 700]], [["ventas", [5, 13, 18, 27], 2900], ["reposteria", [7, 17], 1130]], [{ quien: "Gilberto", amt: 3120 }], [{ quien: "Maritza", amt: 870 }, { quien: "Eliseo", amt: 2240 }]);
B("M2", "es", "USD", 36.7, [["colegio", [4], 210], ["pan", [2, 9, 16, 18], 6], ["cine", [7, 14], 19], ["lavanderia", [11, 25], 13]], [["sueldo", [1, 15], 830], ["consultoria", [12, 26], 145]], [{ quien: "Roxana", amt: 280 }, { quien: "Dagoberto", amt: 95 }], [{ quien: "Wilmer", amt: 365 }]);
B("M3", "en", "USD", 36.8, [["luz", [9], 88], ["gasolina", [4, 14, 18], 37], ["medicinas", [6, 17], 24], ["muebles", [12], 160]], [["sueldo", [1, 15], 1240], ["reposteria", [8, 17, 22], 74]], [{ quien: "Harvey", amt: 450 }], [{ quien: "Nadine", amt: 130 }, { quien: "Clyde", amt: 515 }, { quien: "Harvey", amt: 60 }]);
B("M4", "en", "NIO", 36.6, [["colegio", [3], 2600], ["cerveza", [7, 14, 17], 120], ["taxi", [5, 11, 18], 85], ["jabon", [10], 140]], [["ventas", [4, 11, 13, 24], 3700], ["pension", [2], 5200]], [], [{ quien: "Lorna", amt: 1950 }]);
B("M5", "es", "NIO", 36.55, [["pan", [3, 10, 18], 70], ["muebles", [12], 1900], ["cerveza", [6, 14, 15], 160], ["luz", [5], 640]], [["ventas", [2, 10, 14, 17], 3400], ["pension", [3], 4800]], [{ quien: "Yolanda", amt: 1300 }], []);
B("G1", "es", "USD", 36.9, [["luz", [7], 52], ["taxi", [4, 13, 18], 8], ["muebles", [11], 140]], [["ventas", [3, 12, 17], 480], ["consultoria", [9, 20], 210]], [{ quien: "Efraín", amt: 190 }], [{ quien: "Odilia", amt: 75 }, { quien: "Rubén", amt: 320 }]);
B("G2", "en", "NIO", 36.4, [["gasolina", [5, 14], 720], ["gimnasio", [2], 640], ["cine", [8, 15, 18], 210]], [["sueldo", [1, 15], 9800], ["ventas", [6, 13, 17], 1500]], [{ quien: "Stella", amt: 2100 }], [{ quien: "Morris", amt: 1700 }]);
export function libroDe(L: Libro): any {
  const s: any = createInitial(L.lang, "oscuro"), months: any = {}, n: Record<string, number> = {}; s.settings = { ...s.settings, display: L.cur, rateE4: Math.round(L.tasa * 1e4) };
  const H = L.H.filter((h) => h.f <= HOY); for (const h of H) n[h.k + h.f.slice(0, 7)] = (n[h.k + h.f.slice(0, 7)] ?? 0) + 1;
  [...H].sort((a, b) => a.f.localeCompare(b.f)).forEach((h, i) => { const id = `${L.id.toLowerCase()}-${i}`, m = h.f.slice(0, 7), c = CON[h.k];
    (months[m] ??= { lines: [] }).lines.push({ id, seriesId: n[h.k + m] > 1 ? id : `${L.id}-s-${h.k}`, monthKey: m, kind: h.op === "ingreso" ? (["sueldo", "pension"].includes(h.k) ? "income-fixed" : "income-variable") : c.cat.startsWith("f-") ? "expense-fixed" : "expense-variable", concept: (h.op === "gasto" ? CON : FTE)[h.k][L.lang], amountMinor: h.amt * 100, currency: L.cur, active: true, note: "", categoryId: h.op === "gasto" ? c.cat : "", subId: h.op === "gasto" ? c.sub : "", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "", cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: L.cur, icon: "", history: [{ id: id + "-c", date: h.f, amountMinor: h.amt * 100, currency: L.cur, note: "" }], bookedOn: h.f }); });
  return { ...s, months, people: [], remitPeople: [], loans: L.debo.map((x, i) => ({ id: "d" + i, lender: x.quien, who: "person", kind: "plain", amountMinor: x.amt * 100, currency: L.cur, aprBps: 0, takenOn: "2026-08-10", dueDay: 28, book: "fixed", note: "" })),
    lent: L.medeben.map((x, i) => ({ id: "p" + i, person: x.quien, kind: "plain", amountMinor: x.amt * 100, currency: L.cur, aprBps: 0, startedOn: "2026-08-20", dueOn: "2027-03-01", note: "" })), cards: [] };
}
/** LA VERDAD, sin motor. ks = conceptos o fuentes; vacío = todo. */
export const suma = (L: Libro, op: Hecho["op"], a: string, b: string, ks: string[] = []) => L.H.reduce((t, h) => t + (h.op === op && h.f >= a && h.f <= b && h.f <= HOY && (!ks.length || ks.includes(h.k)) ? h.amt * 100 : 0), 0);
/** Periodos. r = lecturas aceptadas (todas honestas). duro = de los que la ronda anterior mandaba callar. */
export type Per = { r: [string, string][]; duro?: boolean; di: { es: string[]; en: string[] } };
export const PER: Record<string, Per> = {
  mes: { r: [["2026-11-01", "2026-11-30"]], di: { es: ["este mes", "en lo que va del mes"], en: ["this month", "so far this month"] } }, mesp: { r: [["2026-10-01", "2026-10-31"]], di: { es: ["el mes pasado"], en: ["last month"] } },
  ago: { r: [["2026-08-01", "2026-08-31"]], di: { es: ["en agosto"], en: ["in August"] } }, jun: { r: [["2026-06-01", "2026-06-30"]], di: { es: ["en junio"], en: ["in June"] } }, anio: { r: [["2026-01-01", "2026-12-31"]], di: { es: ["este año"], en: ["this year"] } },
  ult2: { r: [["2026-10-01", HOY], ["2026-09-01", "2026-10-31"], ["2026-09-20", HOY], ["2026-09-19", HOY]], di: { es: ["en los últimos dos meses"], en: ["in the last two months"] } }, sem: { r: [["2026-11-16", "2026-11-22"]], di: { es: ["esta semana"], en: ["this week"] } }, semp: { r: [["2026-11-09", "2026-11-15"]], di: { es: ["la semana pasada"], en: ["last week"] } }, ayer: { r: [["2026-11-18", "2026-11-18"]], di: { es: ["ayer"], en: ["yesterday"] } },
  antier: { duro: true, r: [["2026-11-17", "2026-11-17"]], di: { es: ["antier", "anteayer"], en: ["the day before yesterday"] } }, viernes: { duro: true, r: [["2026-11-13", "2026-11-13"]], di: { es: ["el viernes pasado", "el viernes"], en: ["last Friday", "on Friday"] } }, finde: { duro: true, r: [["2026-11-14", "2026-11-15"]], di: { es: ["el fin de semana pasado", "el finde"], en: ["last weekend", "over the weekend"] } },
  hace2: { duro: true, r: [["2026-09-01", "2026-09-30"]], di: { es: ["hace dos meses", "el mes antepasado"], en: ["two months ago", "the month before last"] } }, trip: { duro: true, r: [["2026-07-01", "2026-09-30"]], di: { es: ["el trimestre pasado", "en el tercer trimestre"], en: ["last quarter", "in the third quarter"] } },
  quin: { duro: true, r: [["2026-11-01", "2026-11-15"]], di: { es: ["en la primera quincena de noviembre"], en: ["in the first half of November"] } }, dias15: { duro: true, r: [["2026-11-05", HOY], ["2026-11-04", HOY], ["2026-11-04", "2026-11-18"]], di: { es: ["en los últimos 15 días"], en: ["in the last 15 days"] } },
  entre: { duro: true, r: [["2026-07-01", "2026-08-31"]], di: { es: ["entre julio y agosto", "de julio a agosto"], en: ["between July and August", "from July to August"] } }, desde: { duro: true, r: [["2026-08-01", HOY]], di: { es: ["desde agosto", "de agosto para acá"], en: ["since August"] } }, tramo: { duro: true, r: [["2026-10-05", "2026-10-13"]], di: { es: ["del 5 al 13 de octubre"], en: ["from October 5 to October 13"] } },
  dia: { duro: true, r: [["2026-10-14", "2026-10-14"]], di: { es: ["el 14 de octubre"], en: ["on October 14"] } }, aniop: { duro: true, r: [["2025-01-01", "2025-12-31"]], di: { es: ["el año pasado"], en: ["last year"] } }, octp: { duro: true, r: [["2025-10-01", "2025-10-31"]], di: { es: ["en octubre del año pasado", "en octubre de 2025"], en: ["in October of last year", "in October 2025"] } },
  nada: { r: [["2026-11-01", "2026-11-30"], ["2026-01-01", "2026-12-31"], ["2025-01-01", HOY]], di: { es: [""], en: [""] } },
};
