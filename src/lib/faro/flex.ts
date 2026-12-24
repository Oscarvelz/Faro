/**
 * EL NÚMERO FLEXIBLE (cosecha del chat de Inspiración, de la app de
 * finanzas pesada): cada categoría con presupuesto se clasifica, por
 * declaración de la persona y nunca por inferencia, en fija (sale igual
 * cada mes), no mensual (sale fuerte algunos meses) o flexible (se
 * puede apretar). De las flexibles sale LA cifra que manda: cuánto te
 * queda por gastar este mes en lo flexible, sumando lo que queda sin
 * gastar de cada presupuesto flexible. Las categorías con presupuesto
 * y sin clase no cuentan en ningún grupo: el pliegue de Estudio dice
 * cuántas son, para que la persona las clasifique si quiere.
 */
import { budgetFigures } from "./budgets";
import { convertMinor } from "./money";
import type { LedgerState } from "./types";

export type FlexGroup = { cap: number; spent: number; left: number; count: number };

export type FlexFigures = {
  fixed: FlexGroup;
  nonmonthly: FlexGroup;
  flexible: FlexGroup;
  unclassified: number;
  /** La cifra que manda: lo que queda sin gastar en lo flexible. */
  flexibleNumber: number;
};

const empty = (): FlexGroup => ({ cap: 0, spent: 0, left: 0, count: 0 });

export function flexFigures(state: LedgerState, key: string, onDay?: string): FlexFigures {
  const out: FlexFigures = { fixed: empty(), nonmonthly: empty(), flexible: empty(), unclassified: 0, flexibleNumber: 0 };
  // Las cifras de cada presupuesto vienen en la moneda de su tope; los
  // grupos se suman en la moneda de exhibición del libro (la conversión
  // es la de la casa, con la tasa del libro), para no mezclar monedas
  // entre categorías — cazado por la desconfianza, 2026-12-05.
  const { display, rateE4 } = state.settings;
  for (const f of budgetFigures(state, key, onDay)) {
    const cls = f.cat.flexClass;
    if (!cls) { out.unclassified += 1; continue; }
    const g = out[cls];
    const cap = convertMinor(f.capMinor, f.capCurrency, display, rateE4);
    const spent = convertMinor(f.spentMinor, f.capCurrency, display, rateE4);
    g.cap += cap;
    g.spent += spent;
    g.left += Math.max(0, cap - spent);
    g.count += 1;
  }
  out.flexibleNumber = out.flexible.left;
  return out;
}
