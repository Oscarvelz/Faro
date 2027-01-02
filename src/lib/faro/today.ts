/**
 * «Puedes gastar hoy» (E-1, etapa 4 de los tres modos): el disponible diario.
 *
 * La fórmula es la del diseño, sin atajos: (lo libre del mes − los compromisos
 * que quedan) ÷ los días que quedan. Cada entrada es la cifra de su motor
 * único, para que el número nunca sea una segunda verdad:
 *
 *  - Lo libre del mes es `summarize().opportunity` — la misma cifra que la
 *    barra de Central enseña como «Queda» (desk-left).
 *  - Los compromisos que quedan salen de LA ventana única de vencimientos
 *    (`duesWindow`) hasta el último día del mes, clases cuota y tarjeta:
 *    la cuota cuya serie ya vive como línea activa en el mes en curso NO se
 *    resta dos veces (su monto ya está dentro de lo libre; se clasifica por
 *    presencia de la serie en el mes en curso, no por el mes de la instancia
 *    que la ventana devuelve, porque su deduplicación puede traer la
 *    instancia vieja de una serie que también vive en este mes); la tarjeta
 *    entra por la cifra que la ventana da (su mínimo, o el saldo si el banco
 *    no mostró mínimo), vencida o por vencer; el préstamo con día de cobro
 *    no inventa cifra (su `amt` es null en la ventana y no entra en la
 *    resta — sus vencimientos los avisa la regla `due`, presente en los tres
 *    modos); lo prestado es dinero que ENTRA, no un compromiso.
 *  - Los días que quedan cuentan hoy (el último día del mes: 1).
 *
 * El resultado puede ser negativo y se lee negativo, con su explicación: un
 * día malo dice su cifra verdadera, nunca un cero falso.
 */
import { quedaFigure } from "./queda";
import { summarize } from "./engine";
import { todayIso } from "./loans";
import { formatMoney, roundHalfAway } from "./money";
import type { Lang, LedgerState } from "./types";

export type TodaySpend = {
  /** Lo libre del mes (el opportunity del motor; la cifra de desk-left). */
  freeMinor: number;
  /** Los compromisos que quedan hasta fin de mes (cuotas y tarjetas de la ventana única). */
  dueMinor: number;
  /** Cuántos compromisos forman esa resta. */
  dueCount: number;
  /** Días que quedan del mes, hoy incluido (≥ 1). */
  daysLeft: number;
  /** El número: (libre − compromisos) ÷ días, redondeado; puede ser negativo. */
  perDayMinor: number;
};

function roleOf(state: LedgerState, categoryId: string): string {
  return state.structure.categories.find((c) => c.id === categoryId)?.role ?? "";
}

export function todaySpend(state: LedgerState, today: string = todayIso()): TodaySpend {
  /* 1.3.859 · UNA SOLA VERDAD (fallo de Oscar, 2026-12-10): QUEDA
   * ya reserva los pagos que faltan y lo que los presupuestos
   * guardan, así que HOY es ese mismo QUEDA entre los días que
   * quedan. La cuenta vieja partía de la base, restaba los
   * compromisos por su lado y no miraba los presupuestos: dos
   * verdades el mismo día. freeMinor es QUEDA; dueMinor y su
   * conteo se declaran para la ayuda, ya dentro, nunca restados
   * otra vez. */
  const key = today.slice(0, 7);
  const q = quedaFigure(state, key, state.settings.lang, today);
  const lastDay = new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)), 0).getDate();
  const daysLeft = Math.max(1, lastDay - Number(today.slice(8, 10)) + 1);
  return { freeMinor: q.queda, dueMinor: q.duesRest + q.reserve + q.sumaCuotas, dueCount: q.dues.length + q.cuotas.length, daysLeft,
    perDayMinor: roundHalfAway(q.queda / daysLeft) };
}

export type TodayText = {
  fig: TodaySpend;
  /** Qué es el número, en llano. */
  what: string;
  /** La fórmula con las cifras reales del libro. */
  formula: string;
  /** Qué implica (dos formas: el día normal y el día en negativo). */
  note: string;
};

/** La explicación del número, compuesta en la lib (ES/EN) para que las cercas
 *  la caminen entera: las cifras que la forman, sin porcentajes, en dinero. */
export function todayText(state: LedgerState, today: string, lang: Lang): TodayText {
  const fig = todaySpend(state, today);
  const money = (m: number) => formatMoney(m, state.settings.display, lang);
  const es = lang === "es";
  const what = es
    ? "Es lo que hoy puedes gastar sin tocar lo que ya tiene compromiso: lo libre de tu mes, menos los compromisos que quedan, repartido entre los días que quedan."
    : "It is what you can spend today without touching money that is already committed: what is free in your month, minus the commitments still ahead, spread over the days left.";
  const formula = es
    ? `Tu QUEDA, entre los DÍAS que quedan.
‖${money(fig.freeMinor)}‖${fig.daysLeft} días‖= ${money(fig.perDayMinor)} al día`
    : `Your LEFT, over the DAYS left.
‖${money(fig.freeMinor)}‖${fig.daysLeft} days‖= ${money(fig.perDayMinor)} a day`;
  const note = fig.perDayMinor < 0
    ? (es
      ? "Lo anotado ya supera a lo libre: el número se lee tal cual, sin maquillar, para que decidas con la verdad."
      : "What is written already exceeds what is free: the number reads as it is, unvarnished, so you decide with the truth.")
    : (es
      ? "Si anotas un gasto, el número baja solo. Lo que hoy no gastes se reparte entre los días que quedan: mañana el número sube."
      : "If you note a spend, the number drops on its own. What you do not spend today spreads over the days left: tomorrow the number rises.");
  return { fig, what, formula, note };
}
