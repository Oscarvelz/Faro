/**
 * QUEDA FUSIONADO (cosecha del chat de Inspiración, fallo de Oscar del
 * 2026-12-02): la palabra Queda se queda, y su cuenta gana lo que la
 * fórmula comparada hacía mejor — mirar hacia adelante y reservar lo
 * comprometido. Hasta esta pieza, Queda era el `opportunity` del motor:
 * lo que entró en el mes menos lo que ya salió anotado, sin reservar
 * nada. La cuenta que se gana su lugar es:
 *
 *   Queda = (lo que entró − lo que ya salió)
 *         − los pagos programados que faltan de aquí a fin de mes
 *         − lo que queda sin gastar de los presupuestos, que es para
 *           sus categorías
 *
 * LEYES 9, 12 Y 43 (Oscar, 2026-12-24 y 2027-01-02, «que central no haga
 * errores»): lo movido al ahorro propio no sale de lo que queda, porque
 * sigue siendo tuyo; lo sacado de ese ahorro no es ingreso; la cuota de
 * préstamo del mes sin pagar se resta; y un pago ya anotado en el mes no
 * se resta otra vez como pago que falta. El Asesor lee ESTA cuenta.
 *
 * Con la regla contra el doble descuento: un pago programado que cae
 * dentro de una categoría con presupuesto se cuenta UNA vez — sale de
 * la reserva de esa categoría, no se resta dos veces.
 *
 * `opportunity` no se toca como identidad interna, pero su nombre en
 * público quedó fallado por Oscar el 2026-12-11: una sola Queda en
 * toda la app, y la resta (ingreso menos salida) se dice «la resta
 * del mes», a su lado y nunca bajo el nombre de Queda. Las olas 869,
 * 870, 872 y 880 fueron llevando esa ley casa por casa. Esta pieza es la cuenta de la cifra
 * mayor de Central y de su desglose; solo tiene sentido en el mes en
 * curso (en otro mes no «falta» nada: Queda es el opportunity de ese
 * mes, sin reservas).
 */
import { budgetFigures } from "./budgets";
import { duesWindow, type DueEntry } from "./dues";
import { esSacado, inView, monthLines, roleOf, summarize } from "./engine";
import { convertMinor } from "./money";
import { sumarAsentado, type Asentado } from "./moneda-asentada";
import { cuotasSinPagar, type CuotaDelMes } from "./prestamo-estado";
import { loanCategory } from "./loans";
import { envelopeFigure, envelopesOf } from "./sobre";

/** El resumen del motor: engine lo declara sin exportarlo, así que aquí
 * se nombra por lo que summarize devuelve, sin tocar el motor. */
type Summary = ReturnType<typeof summarize>;
import { todayIso } from "./loans";
import type { Lang, LedgerState } from "./types";

export type QuedaFigure = {
  /** Lo que va del mes: entró − salió, sin lo apartado a lo propio (ley 43). */
  base: number;
  entro: number;
  /** Lo que salió de verdad: sin lo apartado a lo propio. */
  salio: number;
  /** Lo movido al ahorro propio y lo sacado de él este mes: no cuentan, y se dicen. */
  apartado: number;
  sacado: number;
  propio: { apartado: Asentado; sacado: Asentado };
  /** Las cuotas de préstamo del mes sin pagar (ley 12). */
  cuotas: CuotaDelMes[];
  sumaCuotas: number;
  /** Pagos programados que faltan hasta fin de mes, con monto conocido. */
  duesRest: number;
  /** Lo que queda sin gastar de los presupuestos, ya sin la parte que los pagos de arriba ocupan. */
  reserve: number;
  /** La cifra que Central muestra como Queda. */
  queda: number;
  /** Los pagos que componen duesRest, en orden de vencimiento. */
  dues: DueEntry[];
  /** Los presupuestos que componen la reserva: nombre de categoría no, su id y lo que queda. */
  budgets: { catId: string; left: number }[];
  summary: Summary;
};

function endOfMonthIso(key: string): string {
  const [y, m] = key.split("-").map(Number);
  const last = new Date(y, m, 0).getDate();
  return `${key}-${String(last).padStart(2, "0")}`;
}

export function quedaFigure(state: LedgerState, key: string, lang: Lang, today: string = todayIso()): QuedaFigure {
  const summary = summarize(state, key, lang);
  const { display, rateE4 } = state.settings;
  const vivas = monthLines(state, key).filter((l) => l.active && !l.rest && !l.archived);
  let entro = 0, salio = 0, apartado = 0, sacado = 0;
  const propio = { apartado: {} as Asentado, sacado: {} as Asentado };
  for (const l of vivas) {
    if (l.xfer) continue; // una transferencia no entra ni sale
    const saca = esSacado(state.structure, l);
    if (l.kind.startsWith("income") && !saca) { entro += inView(l, display, rateE4); continue; } // también un interés archivado bajo ahorros
    if (!saca && roleOf(state.structure, l.categoryId) !== "savings") { salio += inView(l, display, rateE4); continue; }
    // Una salida a lo propio en negativo también es sacar: se dice en positivo.
    if (saca || l.amountMinor < 0) { sacado += Math.abs(inView(l, display, rateE4)); sumarAsentado(propio.sacado, l.currency, Math.abs(l.amountMinor)); }
    else { apartado += inView(l, display, rateE4); sumarAsentado(propio.apartado, l.currency, l.amountMinor); }
  }
  const base = entro - salio;
  const currentKey = today.slice(0, 7);
  const cuotas = key <= currentKey ? cuotasSinPagar(state, key, today) : [];
  const sumaCuotas = cuotas.reduce((acc, q) => acc + q.cuota, 0);
  const partes = { base, entro, salio, apartado, sacado, propio, cuotas, sumaCuotas, summary };
  if (key !== currentKey) {
    return { ...partes, duesRest: 0, reserve: 0, queda: base - sumaCuotas, dues: [], budgets: [] };
  }
  const end = endOfMonthIso(key);
  const daysLeft = Math.max(0, Math.round((Date.parse(`${end}T12:00:00`) - Date.parse(`${today}T12:00:00`)) / 86400000));
  // Pagos que faltan: salidas con monto conocido que el mes aún no trae
  // anotadas. La serie que ya vive en el mes está dentro de «salió»:
  // restarla aquí la contaba dos veces (ley 12). La cuota de este mes que
  // ya venció sin pagarse también falta. Los préstamos van por su cuota
  // (cuotasSinPagar); lo que entra (lent) no es un pago.
  const yaAnotadas = new Set(vivas.map((l) => l.seriesId || l.id));
  const dues = duesWindow(state, daysLeft, today).filter(
    (d) => d.amt !== null && d.on <= end && (d.kind === "card" ? d.on >= today
      : d.kind === "cuota" && d.on >= `${key}-01` && !d.line?.archived && !yaAnotadas.has(d.line?.seriesId || d.id)),
  );
  const duesRest = dues.reduce((acc, d) => acc + (d.amt ?? 0), 0);
  // Reserva de presupuestos: lo que queda sin gastar por categoría.
  // OJO DE MONEDA (cazado por la desconfianza, 2026-12-05): las cifras de
  // budgetFigures vienen en la moneda del tope de cada categoría, y la
  // base y los pagos de esta cuenta viven en la moneda de exhibición —
  // sumarlas crudas mezclaba monedas. Cada resto se convierte a la moneda
  // de exhibición con la tasa del libro, como hace la ventana de pagos.
  const figures = budgetFigures(state, key, today);
  const leftByCat = new Map<string, number>();
  for (const f of figures) {
    const left = convertMinor(f.capMinor - f.spentMinor, f.capCurrency, display, rateE4);
    if (left > 0) leftByCat.set(f.cat.id, left);
  }
  // EL SOBRE Y QUEDA (diseño de sobres §7, 1.3.948): si una categoría
  // con tope está atada a un sobre VIVO y hoy cae dentro de su rango,
  // la reserva de esa categoría es el MENOR entre el resto del tope y
  // el resto de la parte — la misma plata comprometida no se reserva
  // dos veces a dos alturas distintas. Fuera del rango, o con el
  // sobre cerrado o archivado, manda el tope como siempre. El sobre
  // es un plan, no dinero apartado: sin tope no nace reserva nueva.
  for (const env of envelopesOf(state)) {
    if (env.state !== "live") continue;
    if (today < env.from || today > env.to) continue;
    const fig = envelopeFigure(state, env);
    for (const pf of fig.parts) {
      if (!pf.part.tie || pf.spentMinor === null) continue;
      const catId = pf.part.tie.categoryId;
      if (!leftByCat.has(catId)) continue;
      const partLeft = convertMinor(Math.max(0, pf.part.amountMinor - pf.spentMinor), env.currency, display, rateE4);
      leftByCat.set(catId, Math.min(leftByCat.get(catId) ?? 0, partLeft));
    }
  }
  // Contra el doble descuento: lo que un pago programado ocupa de una
  // categoría con presupuesto sale de la reserva de esa categoría.
  for (const d of dues) {
    const catId = d.line?.categoryId;
    if (!catId || !leftByCat.has(catId)) continue;
    leftByCat.set(catId, Math.max(0, (leftByCat.get(catId) ?? 0) - (d.amt ?? 0)));
  }
  for (const q of cuotas) {
    const catId = loanCategory(state, q.loan.book).cat?.id;
    if (catId && leftByCat.has(catId)) leftByCat.set(catId, Math.max(0, (leftByCat.get(catId) ?? 0) - q.cuota));
  }
  const budgets = [...leftByCat.entries()].filter(([, left]) => left > 0).map(([catId, left]) => ({ catId, left }));
  const reserve = budgets.reduce((acc, b) => acc + b.left, 0);
  return { ...partes, duesRest, reserve, queda: base - duesRest - reserve - sumaCuotas, dues, budgets };
}
