/**
 * EL ESTADO DEL PRÉSTAMO, en un solo sitio (2 de enero de 2027). Vivía dentro del Asesor
 * (ask2.ts) y Central no lo alcanzaba: la cuota del mes sin pagar se restaba en uno y se
 * callaba en la otra. Se deriva de las líneas de pago; un préstamo sin pagos no tiene
 * cuota conocida y no se le inventa.
 */
import { inView } from "./engine";
import { foldQ } from "./lexicon";
import { loansOf } from "./loans";
import { convertMinor } from "./money";
import type { Asentado } from "./moneda-asentada";
import type { Currency, LedgerState, Line, Loan } from "./types";

export type EstadoPrestamo = { cur: Currency; lender: string; recibido: number; pagado: number; npagos: number; cuota: number; quedan: number; faltan: number; pagadoAnio: number; /** Los meses que traen un pago suyo. */ meses: string[] };
export function estadoPrestamo(state: LedgerState, loan: Loan, today: string): EstadoPrestamo {
  const pagos: { f: string; v: number }[] = [];
  const meses: string[] = [];
  /* CORTE LECTURA (los pagos que no bajan el saldo, la especie
   * del libro 4): el pago dictado que no trae su loanId — la
   * línea llana con el concepto en «Cuota de X» o «Pago a X» —
   * no bajaba el saldo servido, porque la atadura era solo por
   * loanId. La línea sin atadura se ata por su forma entera:
   * el concepto ABRE con el nombre del pago (cuota, pago,
   * abono) y nombra al prestamista. El verbo suelto («pagué la
   * cena de Alvin») no abre así y no se ata. */
  const lenderF = foldQ(loan.lender);
  const esPagoSinAtadura = (l: Line): boolean => {
    if (l.loanId || !l.active || l.rest) return false;
    if (l.kind.startsWith("income")) return false;
    const cf = foldQ(l.concept);
    if (!/^(cuota|pago|abono|payment|installment)\b/.test(cf)) return false;
    return lenderF.length >= 3 && cf.includes(lenderF);
  };
  for (const [k, m] of Object.entries(state.months)) {
    for (const l of m.lines) {
      if ((l.loanId !== loan.id && !esPagoSinAtadura(l)) || !l.active || l.rest) continue;
      /* LEY 39: el préstamo se cuenta en SU moneda; antes se restaba
       * el pago convertido del monto sin convertir. */
      const v = inView(l, loan.currency, state.settings.rateE4);
      if (!v) continue;
      pagos.push({ f: l.bookedOn && l.bookedOn.startsWith(l.monthKey) ? l.bookedOn : `${k}-01`, v: Math.abs(v) });
      meses.push(k);
    }
  }
  pagos.sort((a, b) => (a.f < b.f ? -1 : 1));
  const pagado = pagos.reduce((a, p) => a + p.v, 0);
  const anio = today.slice(0, 4);
  const pagadoAnio = pagos.filter((p) => p.f.startsWith(anio)).reduce((a, p) => a + p.v, 0);
  const cuota = pagos.length ? pagos[pagos.length - 1].v : 0;
  const quedan = Math.max(0, loan.amountMinor - pagado);
  return { cur: loan.currency, lender: loan.lender, recibido: loan.amountMinor, pagado, npagos: pagos.length, cuota, quedan, faltan: cuota > 0 ? Math.ceil(quedan / cuota) : 0, pagadoAnio, meses };
}

export type CuotaDelMes = { loan: Loan; lender: string; cuota: number; asentado: Asentado; dia: number };
/** Las cuotas de préstamo de ese mes que no están pagadas (ley 12), en la moneda de la vista y en la suya (ley 39). */
export function cuotasSinPagar(state: LedgerState, key: string, today: string): CuotaDelMes[] {
  const { display, rateE4 } = state.settings;
  const out: CuotaDelMes[] = [];
  for (const loan of loansOf(state)) {
    const dia = loan.dueDay ?? 0;
    if (loan.archived || !dia || loan.takenOn.slice(0, 7) >= key) continue;
    const e = estadoPrestamo(state, loan, today);
    if (e.quedan <= 0 || e.cuota <= 0 || e.meses.includes(key)) continue;
    const suya = Math.min(e.cuota, e.quedan);
    out.push({ loan, lender: loan.lender, cuota: convertMinor(suya, loan.currency, display, rateE4), asentado: { [loan.currency]: suya }, dia });
  }
  return out;
}
