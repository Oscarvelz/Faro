import { isSpendLine, lineDay, monthLines, roleOf } from "./engine";
import { convertMinor } from "./money";
import type { Category, Currency, LedgerState } from "./types";

/**
 * EL PRESUPUESTO (1.3.522, diseño aprobado por Oscar el 2026-11-27) —
 * LA ÚNICA CUENTA del tope: el gasto del mes en curso en la categoría
 * contra el tope que el usuario fijó en ella (Category.capMinor en su
 * capCurrency). Alimenta las tres superficies — la tarjeta de Central,
 * el pliegue de Estudio y el Asesor — para que las tres digan la misma
 * cifra. El criterio del gasto es el de la casa (isSpendLine: las
 * clases de salida, nunca el rol de ahorro; las subcategorías suman a
 * su categoría; inactivo, en descanso o transferencia no cuenta).
 *
 * MONEDAS MEZCLADAS (añadido de Oscar): el gasto en la moneda del tope
 * cuenta directo; el gasto en la otra moneda se convierte con la tasa
 * anotada en el libro (settings.rateE4) y la cuenta lo DECLARA
 * (convertedFrom). Sin tasa válida, esa parte NO se convierte ni se
 * inventa: queda en uncounted, por moneda, para que cada superficie
 * la declare. Sin arrastre: solo cuenta el mes pedido.
 */
export type BudgetFigure = {
  cat: Category;
  capMinor: number;
  capCurrency: Currency;
  /** El día de reinicio de la estimación (1 = mes de calendario). */
  resetDay: number;
  /** Las semanas del ciclo por semanas (0 = el modo es mensual). */
  cycleWeeks: number;
  /** El arranque guardado del ciclo por semanas, si lo hay. */
  cycleStart?: string;
  /** El ciclo contado, [desde, hasta) en ISO: con día 1, el mes. */
  cycleFrom: string;
  cycleTo: string;
  /** El gasto del ciclo, ya en la moneda del tope. */
  spentMinor: number;
  leftMinor: number;
  overMinor: number;
  over: boolean;
  /** True si alguna línea se convirtió con la tasa del libro. */
  converted: boolean;
  /** La tasa usada (córdobas por dólar), cuando hubo conversión. */
  rateE4: number;
  /** Lo que no se pudo contar por falta de tasa, por moneda. */
  uncounted: { currency: Currency; minor: number; count: number }[];
};

/** EL DÍA DE REINICIO (Oscar, 2026-12-24): la estimación se reinicia
 * el día que su dueño elige (Category.capResetDay), no solo el 1.
 * El ciclo contado es el que CONTIENE el día ancla: del día de
 * reinicio de un mes al mismo día del mes siguiente, y en los meses
 * más cortos que el día elegido, el ciclo empieza el último día del
 * mes (el 31 cae al 28 o 29 en febrero, y el siguiente ciclo vuelve
 * al 31 en marzo: la regla se dice en el Manual). Sin día elegido, o
 * con el 1, el ciclo es el mes de calendario de siempre y la cuenta
 * no cambia en nada. */
export function capResetDayOf(cat: Category): number {
  const d = cat.capResetDay;
  return typeof d === "number" && Number.isFinite(d) && d >= 2 && d <= 31 ? Math.floor(d) : 1;
}

/** EL CICLO POR SEMANAS (Oscar, 2026-12-24: «asumimos que el
 * usuario quiere ciclos mensuales; debería ser más flexible, sin
 * complicar su puesta»): las semanas válidas de la categoría,
 * 1 a 4, con un arranque que sea una fecha de verdad. Sin semanas
 * válidas o sin arranque válido, 0: manda el modo mensual. */
export function capCycleWeeksOf(cat: Category): number {
  const w = cat.capCycleWeeks;
  const s = cat.capCycleStart;
  if (typeof w !== "number" || !Number.isFinite(w) || w < 1 || w > 4) return 0;
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return 0;
  const [y, m, d] = s.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return 0;
  return Math.floor(w);
}

function dayNum(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
}

function isoOfDay(n: number): string {
  return new Date(n * 86400000).toISOString().slice(0, 10);
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function cycleStartIso(y: number, m: number, day: number): string {
  const d = Math.min(day, daysInMonth(y, m));
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** El ciclo [desde, hasta) de esta categoría que contiene el día
 * ancla (`onDay`, ISO); sin ancla, el que contiene el día 1 del mes
 * `key`. Con día de reinicio 1: el mes de calendario de `key`. */
export function budgetCycle(cat: Category, key: string, onDay?: string): { from: string; to: string } {
  const weeks = capCycleWeeksOf(cat);
  if (weeks > 0) {
    // El ciclo por semanas que contiene el ancla: los bloques de
    // 7 × semanas días teselan el tiempo desde el arranque, en los
    // dos sentidos, así que el arranque solo fija la fase.
    const start = dayNum(cat.capCycleStart as string);
    const anchorIso = onDay && /^\d{4}-\d{2}-\d{2}$/.test(onDay) ? onDay : `${key}-01`;
    const period = 7 * weeks;
    const k = Math.floor((dayNum(anchorIso) - start) / period);
    const fromN = start + k * period;
    return { from: isoOfDay(fromN), to: isoOfDay(fromN + period) };
  }
  const day = capResetDayOf(cat);
  const [ky, km] = key.split("-").map(Number);
  if (day === 1) {
    const to = km === 12 ? `${ky + 1}-01-01` : `${ky}-${String(km + 1).padStart(2, "0")}-01`;
    return { from: `${key}-01`, to };
  }
  const anchor = onDay && onDay.slice(0, 7) === key ? onDay : `${key}-01`;
  const [ay, am, ad] = anchor.split("-").map(Number);
  const startThis = cycleStartIso(ay, am, day);
  let sy = ay, sm = am;
  if (anchor < startThis) { sm = am - 1; if (sm === 0) { sm = 12; sy = ay - 1; } }
  const from = cycleStartIso(sy, sm, day);
  let ey = sy, em = sm + 1; if (em === 13) { em = 1; ey = sy + 1; }
  const to = cycleStartIso(ey, em, day);
  return { from, to };
}

/** Las líneas del ciclo: vive en uno o dos meses del libro. */
function cycleLines(state: LedgerState, from: string, to: string): import("./types").Line[] {
  const out: import("./types").Line[] = [];
  let [y, m] = from.slice(0, 7).split("-").map(Number);
  const [ty, tm] = to.slice(0, 7).split("-").map(Number);
  for (;;) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    for (const l of monthLines(state, key)) { const d = lineDay(l); if (d >= from && d < to) out.push(l); }
    if (y === ty && m === tm) break;
    m += 1; if (m === 13) { m = 1; y += 1; }
  }
  return out;
}

export function budgetOf(state: LedgerState, cat: Category, key: string, onDay?: string): BudgetFigure | null {
  const cap = cat.capMinor;
  if (cap === undefined || !Number.isFinite(cap) || cap <= 0) return null;
  const capCurrency = (cat.capCurrency === "NIO" ? "NIO" : "USD") as Currency;
  const rateE4 = state.settings.rateE4;
  const rateOk = Number.isFinite(rateE4) && rateE4 > 0;
  const subIds = new Set(cat.subs.map((s) => s.id));
  const cycle = budgetCycle(cat, key, onDay);
  let spent = 0;
  let converted = false;
  const uncountedMap = new Map<Currency, { minor: number; count: number }>();
  for (const l of cycleLines(state, cycle.from, cycle.to)) {
    if (!l.active || l.rest || l.xfer) continue;
    if (!isSpendLine(state.structure, l)) continue;
    if (l.categoryId !== cat.id && !(l.subId && subIds.has(l.subId))) continue;
    if (roleOf(state.structure, l.categoryId) === "savings") continue;
    if (l.currency === capCurrency) { spent += l.amountMinor; continue; }
    if (rateOk) { spent += convertMinor(l.amountMinor, l.currency, capCurrency, rateE4); converted = true; continue; }
    const u = uncountedMap.get(l.currency) ?? { minor: 0, count: 0 };
    u.minor += l.amountMinor; u.count += 1;
    uncountedMap.set(l.currency, u);
  }
  const left = cap - spent;
  return {
    cat,
    capMinor: cap,
    capCurrency,
    resetDay: capResetDayOf(cat),
    cycleWeeks: capCycleWeeksOf(cat),
    cycleStart: capCycleWeeksOf(cat) > 0 ? cat.capCycleStart : undefined,
    cycleFrom: cycle.from,
    cycleTo: cycle.to,
    spentMinor: spent,
    leftMinor: Math.max(0, left),
    overMinor: Math.max(0, -left),
    over: left < 0,
    converted,
    rateE4,
    uncounted: [...uncountedMap.entries()].map(([currency, u]) => ({ currency, minor: u.minor, count: u.count })),
  };
}

/** Todas las categorías con tope, PEOR PRIMERO: las pasadas por su
 * monto, luego por la fracción del tope usada. Sin topes, la lista
 * nace vacía y ninguna superficie nace. */
export function budgetFigures(state: LedgerState, key: string, onDay?: string): BudgetFigure[] {
  const rows: BudgetFigure[] = [];
  for (const cat of state.structure.categories) {
    const f = budgetOf(state, cat, key, onDay);
    if (f) rows.push(f);
  }
  rows.sort((a, b) => (b.overMinor - a.overMinor) || ((b.spentMinor / b.capMinor) - (a.spentMinor / a.capMinor)));
  return rows;
}
