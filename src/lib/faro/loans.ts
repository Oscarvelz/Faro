/**
 * Loans (Nov 2026). One model and one interest rule for both sides of Cobros:
 * - Me deben (loans Oscar made, kept on the device as before) and
 * - Debo → Préstamos (loans Oscar received, kept in the ledger so backup, export and sync carry them).
 * Interest is simple, counted by the day on the amount lent: amount × rate × days / 365. Payments never reduce it.
 * There is no second money system: a payment toward a received loan is a normal expense line with `loanId`,
 * in the Fijos or Variables book the loan names. Paid = the sum of those lines. Delete the line, the payment is gone.
 */
import { convertMinor, normCurrency } from "./money";
import type { Category, Currency, LedgerState, Line, Loan } from "./types";

export const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * PREJUDICE PJ-15: the shape is not the day. ISO_DAY alone admits 2026-02-31,
 * and every seat that trusted the shape booked or surfaced a day that does not
 * exist (a lent "due Feb 31" stood in the dues window as a real due). A real
 * calendar day — month lengths and leap years — or nothing.
 */
export function isRealDay(iso: unknown): iso is string {
  if (typeof iso !== "string" || !ISO_DAY.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  if (m! < 1 || m! > 12 || d! < 1) return false;
  return d! <= new Date(y!, m!, 0).getDate();
}

export function todayIso(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function dayGap(from: string, to: string): number {
  const a = new Date(`${from.slice(0, 10)}T12:00:00`);
  const b = new Date(`${to.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000));
}

/** The shared rule: simple interest by the day on the amount lent (minor units, rounded half away). */
export function simpleInterest(amountMinor: number, aprBps: number, from: string, to: string): number {
  if (aprBps <= 0 || amountMinor <= 0 || !from) return 0;
  return Math.round((amountMinor * aprBps * dayGap(from, to)) / (10000 * 365));
}

/** What any loan (made or received) stands at: interest so far, paid, and pending = amount + interest − paid (never below 0). */
export function loanFigures(amountMinor: number, kind: "plain" | "interest", aprBps: number, from: string, paidMinor: number, today = todayIso()) {
  const interest = kind === "interest" ? simpleInterest(amountMinor, aprBps, from, today) : 0;
  return { interest, paid: paidMinor, left: Math.max(0, amountMinor + interest - paidMinor) };
}

/* ---------- received loans (ledger) ---------- */

export function normalizeLoan(l: Loan, fallback: Currency = "NIO"): Loan {
  return {
    id: String(l.id),
    lender: typeof l.lender === "string" ? l.lender : "",
    who: l.who === "entity" ? "entity" : "person",
    kind: l.kind === "interest" ? "interest" : "plain",
    amountMinor: typeof l.amountMinor === "number" ? l.amountMinor : 0,
    // 1.3.147: the shared normalizer — a garbled currency falls back to the caller's currency
    // (the ledger's display where known), never silently to córdobas.
    currency: normCurrency(l.currency, fallback),
    aprBps: typeof l.aprBps === "number" && l.aprBps > 0 ? l.aprBps : 0,
    takenOn: isRealDay(l.takenOn) ? l.takenOn : "",
    ...(typeof l.dueDay === "number" && l.dueDay >= 1 && l.dueDay <= 31 ? { dueDay: Math.round(l.dueDay) } : {}),
    book: l.book === "variable" ? "variable" : "fixed",
    note: typeof l.note === "string" ? l.note : "",
    ...(l.archived ? { archived: true, archivedOn: l.archivedOn ?? "", unpaidMinor: l.unpaidMinor ?? 0 } : {}),
  };
}

/** Every received loan, archived ones too. Old ledgers have none. */
export function loansOf(state: LedgerState | null | undefined): Loan[] {
  return Array.isArray(state?.loans) ? state!.loans!.filter((l) => l && typeof l.id === "string").map((l) => normalizeLoan(l, state!.settings.display)) : [];
}

/** Ola 12 (Guardián S2): la fusión de la forma de préstamo al guardar —
 * la doctrina de la tarjeta (fuseCardDraft) en su segunda casa. La forma
 * componía `{...vivo, ...gobernadosDelBorrador}` SIN testigo: guardar
 * solo un nombre desde una foto vieja borraba la tasa que otra pestaña
 * acababa de fijar. Ahora el borrador viaja con su testigo de toque
 * (touchedFields contra el nacido, baseRef de la forma) y esta fusión,
 * DENTRO del commit y sobre el registro vivo, devuelve a lo vivo cada
 * campo gobernado que la mano no tocó. `map` ata campo del registro ←
 * llave de la bolsa de la forma. Sin testigo (un llamante viejo), el
 * candidato manda entero, como antes. */
/** Ola 13 (G13-1): los campos DERIVADOS del préstamo y su campo fuente.
 * La tasa se DERIVA de la clase en la forma (`aprBps: kind === "interest"
 * ? la tasa tecleada : 0`): elegir «sin interés» compone la tasa a 0 en el
 * candidato. Si la fusión la tratara como un campo más, el gesto de cambiar
 * solo la clase dejaba la tasa VIVA en el registro (kind «plain» con
 * aprBps 1800) — y al volver a «interest», la forma nacía leyendo esa tasa
 * y la resucitaba. La misma enfermedad que la red de la tarjeta (F5, cura
 * 12), en su segunda casa: el derivado sigue el testigo de su fuente. */
export const LOAN_DERIVED_FROM: ReadonlyArray<readonly ["aprBps", "kind"]> = [["aprBps", "kind"]];

export function fuseLoanFields<T extends object>(live: T, candidate: T, touched: ReadonlySet<string> | undefined, map: ReadonlyArray<readonly [keyof T, string]>, derivedFrom: ReadonlyArray<readonly [keyof T, keyof T]> = []): T {
  if (!touched) return candidate;
  const next: Record<string, unknown> = { ...(candidate as Record<string, unknown>) };
  const liveRec = live as Record<string, unknown>;
  // Ola 13 (G13-1): un campo derivado cuyo campo FUENTE fue tocado (y el
  // derivado no) no se lee de lo vivo: el valor derivado del candidato manda.
  const bagOf = new Map(map.map(([field, bag]) => [field, bag] as const));
  const derivedStands = new Set<string>();
  for (const [derived, source] of derivedFrom) {
    const dBag = bagOf.get(derived);
    const sBag = bagOf.get(source);
    if (dBag && sBag && touched.has(sBag) && !touched.has(dBag)) derivedStands.add(derived as string);
  }
  for (const [field, bag] of map) {
    if (touched.has(bag)) continue;
    if (derivedStands.has(field as string)) continue;
    const v = liveRec[field as string];
    if (v === undefined) delete next[field as string];
    else next[field as string] = v;
  }
  return next as T;
}

/** Payment lines of one loan, oldest first. */
export function loanPays(state: LedgerState, id: string): Line[] {
  const out: Line[] = [];
  for (const bucket of Object.values(state.months)) for (const line of bucket.lines) if (line.loanId === id && line.active) out.push(line);
  /* CORTE LECTURA (los pagos que no bajan el saldo, la especie
   * del libro 4 del frente de los libros sellados): el pago
   * dictado que no trae su loanId — la línea llana cuyo
   * concepto abre con el nombre del pago (cuota, pago, abono)
   * y nombra al prestamista — no bajaba el saldo en ningún
   * lector, porque la atadura era solo por loanId. Se ata por
   * su forma entera; el verbo suelto («pagué la cena de
   * Alvin») no abre así y no se ata, y la línea atada a OTRO
   * préstamo tampoco. El plegado es el de la casa en su forma
   * mínima: minúsculas sin acentos. */
  const loan = loansOf(state).find((l) => l.id === id);
  const lenderF = loan ? foldMin(loan.lender) : "";
  if (loan && lenderF.length >= 3) {
    for (const bucket of Object.values(state.months)) for (const line of bucket.lines) {
      if (!line.active || line.loanId || line.rest) continue;
      if (!/^(expense|subscription)/.test(line.kind)) continue;
      const cf = foldMin(line.concept);
      if (!/^(cuota|pago|abono|payment|installment)\b/.test(cf)) continue;
      if (!cf.includes(lenderF)) continue;
      out.push(line);
    }
    out.sort((a, b) => (a.bookedOn || a.monthKey).localeCompare(b.bookedOn || b.monthKey));
  }
  return out;
}

function foldMin(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
}

/** Figures of a received loan in its own currency. */
export function loanState(state: LedgerState, loan: Loan, today = todayIso()) {
  // 1.3.147: only payments booked on or before `today` count — a payment dated next month used to
  // reduce today's debt here while the trend chart (debtSeries.leftAt, which bounds by date) said
  // otherwise. The bound is the same one leftAt uses: bookedOn, else the 1st of the line's month.
  // La puerta anti-fuga (descanso.ts): un pago que descansa no baja la figura — no cuenta.
  const paid = loanPays(state, loan.id)
    .filter((line) => !line.rest && (line.bookedOn || `${line.monthKey}-01`) <= today)
    .reduce((sum, line) => sum + convertMinor(line.amountMinor, line.currency, loan.currency, state.settings.rateE4), 0);
  return loanFigures(loan.amountMinor, loan.kind, loan.aprBps, loan.takenOn, paid, today);
}

/** Totals of the active received loans in the view currency (what Estudio, the Asesor and export read). */
export function loanTotals(state: LedgerState | null | undefined, today = todayIso()) {
  const zero = { count: 0, borrowed: 0, interest: 0, paid: 0, left: 0, archived: 0 };
  if (!state) return zero;
  const { display, rateE4 } = state.settings;
  const view = (minor: number, currency: Currency) => convertMinor(minor, currency, display, rateE4);
  return loansOf(state).reduce((acc, loan) => {
    if (loan.archived) return { ...acc, archived: acc.archived + 1 };
    const f = loanState(state, loan, today);
    return {
      ...acc,
      count: acc.count + 1,
      borrowed: acc.borrowed + view(loan.amountMinor, loan.currency),
      interest: acc.interest + view(f.interest, loan.currency),
      paid: acc.paid + view(f.paid, loan.currency),
      left: acc.left + view(f.left, loan.currency),
    };
  }, zero);
}

/* ---------- interest PAID (1.3.149) ----------
 * Interest paid exists only where a payment recorded its split (Line.interestMinor). A legacy payment
 * without a split counts as ZERO interest paid here — its money still lowers the balance exactly as
 * before (loanState sums the whole payment); no total invents a split the user never recorded. */

/** Interest paid on one loan, in the loan's currency; `year` restricts to payments booked that year.
 *  1.3.163 (audit P4): a payment booked AFTER `today` has not been paid yet and counts nothing —
 *  the same ≤today bound loanState already applies to the balance. */
export function loanInterestPaid(state: LedgerState, loan: Loan, year?: number, today = todayIso()): number {
  return loanPays(state, loan.id).reduce((sum, line) => {
    if (line.rest || line.interestMinor == null) return sum;
    const booked = line.bookedOn || `${line.monthKey}-01`;
    if (booked > today) return sum;
    if (year != null && booked.slice(0, 4) !== String(year)) return sum;
    return sum + convertMinor(line.interestMinor, line.currency, loan.currency, state.settings.rateE4);
  }, 0);
}

/** Interest paid across every received loan (archived ones too: the money was paid), in the view currency. */
export function interestPaidTotal(state: LedgerState | null | undefined, year?: number, today = todayIso()): number {
  if (!state) return 0;
  const { display, rateE4 } = state.settings;
  return loansOf(state).reduce((acc, loan) => acc + convertMinor(loanInterestPaid(state, loan, year, today), loan.currency, display, rateE4), 0);
}

/**
 * Accrued interest not yet covered by payments, for the payment form's prefill. When earlier payments
 * recorded splits, they are the truth: accrued − splits. When none did (a legacy loan), payments are
 * read interest-first — the usual reading — so the suggestion never asks for interest already covered.
 */
export function accruedUnpaidInterest(state: LedgerState, loan: Loan, today = todayIso()): number {
  const f = loanState(state, loan, today);
  if (f.interest <= 0) return 0;
  const split = loanInterestPaid(state, loan);
  const covered = split > 0 ? split : Math.min(f.paid, f.interest);
  return Math.max(0, f.interest - covered);
}

export function addLoan(state: LedgerState, loan: Loan): LedgerState {
  return { ...state, loans: [normalizeLoan(loan, state.settings.display), ...loansOf(state)] };
}

/** Where a payment lands: the debt category of that book, else its first visible category. */
export function loanCategory(state: LedgerState, book: "fixed" | "variable"): { cat: Category | undefined; subId: string } {
  const cats = state.structure.categories.filter((c) => c.group === book);
  const cat = cats.find((c) => c.role === "debt" && !c.hidden) ?? cats.find((c) => c.role === "debt") ?? cats.find((c) => !c.hidden) ?? cats[0];
  const sub = cat?.subs.find((s) => s.id.endsWith(".personal")) ?? cat?.subs.find((s) => !s.hidden);
  return { cat, subId: sub?.id ?? "" };
}

/**
 * A payment toward a received loan: a normal expense line in the month of its date, in the loan's book,
 * so it counts in Gastaré, the books, the debt signal and every total. `amountMinor` is in the loan's currency.
 */
export function payLoan(state: LedgerState, loanId: string, amountMinor: number, date: string, id: string, label: string, interestMinor?: number): LedgerState {
  const loan = loansOf(state).find((l) => l.id === loanId);
  if (!loan || amountMinor <= 0) return state;
  const day = isRealDay(date) ? date : todayIso();
  const { cat, subId } = loanCategory(state, loan.book);
  // 1.3.149: the split is recorded only when the caller supplies it (the payment form does, prefilled);
  // clamped into the payment, never above it. No split supplied = the line stays byte-identical to 1.3.148.
  const split = interestMinor != null && Number.isFinite(interestMinor) ? Math.min(Math.max(0, Math.round(interestMinor)), amountMinor) : null;
  const line: Line = {
    id, seriesId: id, monthKey: day.slice(0, 7), kind: loan.book === "variable" ? "expense-variable" : "expense-fixed",
    concept: `${label} · ${loan.lender}`, amountMinor, currency: loan.currency, active: true, note: "",
    categoryId: cat?.id ?? "", subId, recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "",
    cadence: "", nextDue: "", aprBps: loan.aprBps, balanceMinor: null, balanceCurrency: loan.currency, icon: "Landmark",
    history: [], bookedOn: day, loanId,
    ...(split != null ? { interestMinor: split } : {}),
  };
  const bucket = state.months[line.monthKey] ?? { lines: [] };
  return { ...state, months: { ...state.months, [line.monthKey]: { lines: [...bucket.lines, line] } } };
}

/** Archive keeps the loan and its payment lines; it records what was still pending. */
export function archiveLoan(state: LedgerState, loanId: string, today = todayIso()): LedgerState {
  // Ola 19 (G19-3): sin ese préstamo en el libro, el estado vuelve
  // intacto — el mapa sin chequeo componía un no-op enmarcable.
  if (!loansOf(state).some((l) => l.id === loanId)) return state;
  return {
    ...state,
    loans: loansOf(state).map((l) => (l.id === loanId ? { ...l, archived: true, archivedOn: today, unpaidMinor: loanState(state, l, today).left } : l)),
  };
}

export function restoreLoan(state: LedgerState, loanId: string): LedgerState {
  if (!loansOf(state).some((l) => l.id === loanId)) return state;
  return {
    ...state,
    loans: loansOf(state).map((l) => (l.id === loanId ? { ...l, archived: false, archivedOn: undefined, unpaidMinor: undefined } : l)),
  };
}
