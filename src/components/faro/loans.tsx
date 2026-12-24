/**
 * Loans UI (Nov 2026), shared by both sides of Cobros:
 * - LoanForm and LoanCard are the one form and the one card for a loan, used by Me deben (lend) and Debo → Préstamos (borrow).
 * - DeboSide holds the Debo sub-tabs (Cuotas | Préstamos); DueLoans is the Préstamos group; LoansStudy is its Estudio card.
 * The money rule lives in lib/faro/loans.ts.
 */
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Note } from "./finish";
import { ChevronDown, CreditCard, Landmark, Plus } from "lucide-react";
import { hueForId, initials } from "./people";
import { useFaro } from "./provider";
import { FieldTip } from "./ui";
import { Hint } from "./hint";
import { useLayer } from "@/lib/manual/back";
import { DayField } from "./line-form";
import { CobroSpan } from "./screens";
import { convertMinor, parseAmount, uid } from "@/lib/faro/money";
import { ISO_DAY, LOAN_DERIVED_FROM, accruedUnpaidInterest, addLoan, archiveLoan, fuseLoanFields, interestPaidTotal, loanInterestPaid, restoreLoan, loanPays, loanState, loanTotals, loansOf, payLoan, todayIso } from "@/lib/faro/loans";

/** Ola 12 (S2): campo gobernado del préstamo ← llave de la bolsa de la
 * forma — el mapa con el que la edición fusiona contra el registro vivo. */
const LOAN_FIELD_MAP: ReadonlyArray<readonly [keyof Loan, string]> = [
  ["lender", "name"], ["who", "who"], ["kind", "kind"], ["amountMinor", "amount"], ["currency", "currency"],
  ["aprBps", "apr"], ["takenOn", "date"], ["book", "book"], ["dueDay", "dueDay"],
];
import type { Currency, Group, Loan } from "@/lib/faro/types";
import { CardsGroup } from "./cards";
import { BookKit } from "./book-kit";
import { cardFigures, cardTotals, cardsOf } from "@/lib/faro/cards";
import { lineDebtTotal, totalDebt } from "@/lib/faro/debts";
import { formDirty, touchedFields } from "@/lib/faro/dirty";
import { clearFlow, parkFlow, peekFlow, settleFlowParks, tornParkedKey } from "@/lib/faro/flow-park";

/** El borrador del préstamo tal como la forma lo teclea (la bolsa que se aparca). */
type LoanPark = { kind: "plain" | "interest"; who: "person" | "entity"; name: string; amount: string; currency: Currency; date: string; apr: string; book: Group; dueDay: string };

export type LoanDraft = { name: string; who: "person" | "entity"; kind: "plain" | "interest"; amountMinor: number; currency: Currency; aprBps: number; date: string; book: Group; /** 1.3.149 (borrow only): day of the month a payment is due, 1–31; 0/absent = no due day. */ dueDay?: number; /** Ola 12 (S2): el testigo de toque de la forma — las llaves de su bolsa que la mano tocó contra el nacido (baseRef). Quien guarda una EDICIÓN fusiona con él (fuseLoanFields): lo no tocado se lee del registro vivo dentro del commit. */ touched?: ReadonlySet<string> };

const stampOf = (iso: string) => (iso.length >= 10 ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(2, 4)}` : "—");
const TINTS = ["#7aa2c4", "#8fb9a6", "#e7c27a", "#d7a08a", "#a9b4de"];

/** The loan form. mode "lend" = Me deben (as it always was); "borrow" = Préstamos (lender kind, currency, book). */
export function LoanForm({ mode, onCancel, onSave, initial, parkKey }: { mode: "lend" | "borrow"; onCancel: () => void; onSave: (draft: LoanDraft) => void; initial?: LoanDraft; parkKey?: string }) {
  const { t, session, confirm } = useFaro();
  const display = session?.ledger.settings.display ?? "USD";
  const borrow = mode === "borrow";
  // Ola 10 (C10-1): la forma vive DENTRO de la pantalla de Deudas, y una
  // adopción que cruza la frontera de la gestión (debt.scale) desmonta la
  // pantalla entera con el trabajo sin guardar dentro. El borrador se
  // aparca fuera del árbol a cada tecleo (flow-park.ts) y, si la adopción
  // lo rasgó, la casa lo restaura al volver: la forma nace del aparcado
  // cuando lo hay — el aparcado manda sobre `initial`, porque trae lo
  // tecleado DESPUÉS de abrir. Guardar o salir por las reglas propias de
  // la forma retira el aparcamiento: lo restaurado no resucita dos veces.
  const restored = parkKey ? peekFlow<LoanPark>(parkKey) : undefined;
  // 1.3.115: the same form edits a record from Libros (Me deben / Préstamos → lápiz → tap a name).
  const [kind, setKind] = useState<"plain" | "interest">(restored?.kind ?? initial?.kind ?? "plain");
  const [who, setWho] = useState<"person" | "entity">(restored?.who ?? initial?.who ?? "person");
  const [name, setName] = useState(restored?.name ?? initial?.name ?? "");
  const [amount, setAmount] = useState(restored?.amount ?? (initial ? (initial.amountMinor / 100).toFixed(2) : ""));
  const [currency, setCurrency] = useState<Currency>(restored?.currency ?? initial?.currency ?? display);
  const [date, setDate] = useState(restored?.date ?? initial?.date ?? (borrow ? todayIso() : ""));
  const [apr, setApr] = useState(restored?.apr ?? (initial && initial.aprBps ? String(initial.aprBps / 100) : ""));
  const [book, setBook] = useState<Group>(restored?.book ?? initial?.book ?? "fixed");
  const [dueDay, setDueDay] = useState(restored?.dueDay ?? (initial?.dueDay ? String(initial.dueDay) : ""));
  // Oleada de botones 4 (R7): la misma política única — Cancelar pregunta solo si el
  // préstamo cambió desde que la forma abrió (la forma se monta fresca en cada apertura).
  // Ola 10: la base del dirty es el registro (initial), no lo restaurado — un
  // borrador restaurado ES trabajo sin guardar, y Cancelar debe preguntar por él.
  const baseRef = useRef<Record<string, unknown> | null>(null);
  if (baseRef.current === null) baseRef.current = {
    kind: initial?.kind ?? "plain", who: initial?.who ?? "person", name: initial?.name ?? "",
    amount: initial ? (initial.amountMinor / 100).toFixed(2) : "", currency: initial?.currency ?? display,
    date: initial?.date ?? (borrow ? todayIso() : ""), apr: initial && initial.aprBps ? String(initial.aprBps / 100) : "",
    book: initial?.book ?? "fixed", dueDay: initial?.dueDay ? String(initial.dueDay) : "",
  };
  const loanDirty = formDirty(baseRef.current, { kind, who, name, amount, currency, date, apr, book, dueDay });
  useEffect(() => { if (parkKey) parkFlow(parkKey, { kind, who, name, amount, currency, date, apr, book, dueDay }); }, [parkKey, kind, who, name, amount, currency, date, apr, book, dueDay]);
  const leave = () => { if (parkKey) clearFlow(parkKey); onCancel(); };
  const cancel = () => { if (!loanDirty) { leave(); return; } confirm({ title: t("entry.leave"), body: name.trim() || t("entry.this"), yes: t("entry.leave.yes"), run: leave }); };
  function save() {
    const minor = parseAmount(amount);
    const clean = name.trim();
    if (!clean || minor === null || minor <= 0) return;
    const pct = Number(apr.trim().replace(",", "."));
    const dd = Number(dueDay);
    if (parkKey) clearFlow(parkKey);
    onSave({
      name: clean, who, kind, amountMinor: minor, currency: borrow || initial ? currency : display,
      aprBps: kind === "interest" && Number.isFinite(pct) && pct > 0 ? Math.round(pct * 100) : 0,
      date: ISO_DAY.test(date) ? date : todayIso(), book,
      dueDay: borrow && Number.isInteger(dd) && dd >= 1 && dd <= 31 ? dd : 0,
      // Ola 12 (S2): el testigo viaja con el borrador — calculado contra
      // el nacido (baseRef: el registro, no lo restaurado, como el dirty).
      touched: touchedFields(baseRef.current ?? {}, { kind, who, name, amount, currency, date, apr, book, dueDay }),
    });
  }
  return (
    <div className={`form-block cobro-form ${borrow ? "is-owe is-loan" : "is-lend"}`}>
      <div className="cobro-grid">
        <div className="label is-wide">
          <span className="lab-head">{t("cobro.kind")}<FieldTip topic={borrow ? "prestamo-interes" : "con-interes"} /></span>
          <div className="cobro-kind">
            <button type="button" aria-pressed={kind === "plain"} onClick={() => setKind("plain")}>{t("cobro.plain")}</button>
            <button type="button" aria-pressed={kind === "interest"} onClick={() => setKind("interest")}>{t("cobro.rate")}</button>
          </div>
        </div>
        {borrow ? (
          <div className="label is-wide">
            <span className="lab-head">{t("cobro.loan.lender")}<FieldTip topic="f-prestamo-quien" /></span>
            <div className="cobro-kind">
              <button type="button" aria-pressed={who === "person"} onClick={() => setWho("person")}>{t("cobro.loan.who.person")}</button>
              <button type="button" aria-pressed={who === "entity"} onClick={() => setWho("entity")}>{t("cobro.loan.who.entity")}</button>
            </div>
            <input className="field" aria-label={t("cobro.loan.lender")} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        ) : (
          <label className="label is-wide">
            <span className="lab-head">{t("cobro.person")}<FieldTip topic="f-cobro-persona" /></span>
            <input className="field" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        )}
        <label className="label">
          <span className="lab-head">{t("cobro.amount")}<FieldTip topic={borrow ? "f-prestamo-monto" : "f-cobro-monto"} /></span>
          <input className="field num" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <div className="label is-right">
          <span className="lab-head">{t(borrow ? "cobro.loan.on" : "cobro.due")}<FieldTip topic={borrow ? "f-prestamo-fecha" : "f-cobro-fecha"} /></span>
          <DayField value={date} onChange={setDate} />
        </div>
        {borrow ? (
          <div className="label is-wide">
            <span className="lab-head">{t("cobro.loan.currency")}<FieldTip topic="f-prestamo-moneda" /></span>
            <div className="cobro-kind">
              <button type="button" aria-pressed={currency === "NIO"} onClick={() => setCurrency("NIO")}>C$ NIO</button>
              <button type="button" aria-pressed={currency === "USD"} onClick={() => setCurrency("USD")}>$ USD</button>
            </div>
          </div>
        ) : null}
        {kind === "interest" ? (
          <label className="label is-wide">
            <span className="lab-head">{t("cobro.apr")}<FieldTip topic={borrow ? "f-prestamo-interes" : "f-cobro-interes"} /></span>
            <span className="cobro-pct"><input className="field num" inputMode="decimal" placeholder="0" value={apr} onChange={(e) => setApr(e.target.value)} /><i aria-hidden>%</i></span>
          </label>
        ) : null}
        {borrow ? (
          <label className="label is-right">
            <span className="lab-head">{t("cobro.loan.dueday")}<FieldTip topic="f-prestamo-vence" /></span>
            <input className="field num" inputMode="numeric" placeholder="1–31" value={dueDay} onChange={(e) => setDueDay(e.target.value.replace(/\D/g, "").slice(0, 2))} />
          </label>
        ) : null}
        {borrow ? (
          <div className="label is-wide">
            <span className="lab-head">{t("cobro.loan.book")}<FieldTip topic="f-prestamo-libro" /></span>
            <div className="cobro-kind">
              <button type="button" aria-pressed={book === "fixed"} onClick={() => setBook("fixed")}>{t("cobro.loan.book.fixed")}</button>
              <button type="button" aria-pressed={book === "variable"} onClick={() => setBook("variable")}>{t("cobro.loan.book.variable")}</button>
            </div>
          </div>
        ) : null}
      </div>
      <div className="cobro-actions">
        <button type="button" className="btn secondary" onClick={cancel}>{t("cancel")}</button>
        <button type="button" className="btn" onClick={save}>{t("save")}</button>
      </div>
    </div>
  );
}

/** One loan's card: who, pending, amount · date · rate, its payments, then Pay/Bono and Archive. Amounts arrive in the view currency.
 * 1.3.429 (Oscar, 2026-11-22): la cara D que él eligió para «Me deben»
 * («LA D! All the way!») — los tres hechos en tres celdas con nombre
 * dentro de la bandeja (lo puesto con su fecha · lo cobrado/pagado en
 * porcentaje con su barra · el último abono con su fecha), la pastilla
 * de la edad («hace 39 días») DENTRO de la esquina inferior derecha de
 * la bandeja, y LA CUENTA: el detalle como en su cuaderno — el saldo
 * inicial, cada abono restando con su fecha, hasta lo que queda hoy.
 * La tarjeta es una sola para prestar y para deber (la ley de la casa),
 * así que Préstamos viste la misma cara con sus nombres. */
export function LoanCard({ name, rate, leftView, leftLabel, amountView, amountLabel, startIso, aprBps, pays, storyKind, payWord, emptyPays, interestView, payLabel, paying, onPaying, onPay, onPaySplit, prefillInterest, archiveBody, onArchive, hint, extra, onWho, storyId }: {
  onWho?: () => void;
  /** 1.3.530: la llave del pliegue de la historia (el id del préstamo) —
   *  cada tarjeta recuerda si su historia quedó abierta o plegada. */
  storyId?: string;
  name: string; rate: boolean; leftView: number; leftLabel: string; amountView: number; amountLabel: string; startIso: string; aprBps: number;
  pays: { date: string; view: number }[]; storyKind: "lend" | "borrow"; payWord: string; emptyPays: string; interestView?: number; payLabel: string; paying: boolean; onPaying: (on: boolean) => void;
  /** PREJUDICE PJ-12: both hands are optional — a side whose mode does not reach the
   *  verb's registry row passes no handler and the card renders without that hand. */
  onPay?: (displayMinor: number, date: string) => void; archiveBody: string; onArchive?: () => void; hint: string; extra?: ReactNode;
  /** 1.3.149: when present (a received loan with interest), the pay form splits the payment into
   *  interest + principal; prefillInterest suggests the interest part for a typed amount. */
  onPaySplit?: (displayMinor: number, date: string, interestDisplayMinor: number) => void;
  prefillInterest?: (displayMinor: number) => number;
}) {
  const { t, fmt, lang, confirm } = useFaro();
  const L = (es: string, en: string) => (lang === "en" ? en : es);
  const [amt, setAmt] = useState("");
  const [on, setOn] = useState("");
  const [intAmt, setIntAmt] = useState("");
  const [tallyOpen, setTallyOpen] = useState(false);
  // 1.3.530 (Oscar): la historia se pliega — arriba del desplegado queda
  // el último pago con su fecha y su porcentaje; la cola entera vive
  // detrás del pliegue y queda como la persona la deje (por tarjeta).
  const storyKey = storyId ? `faro-story-${storyId}` : null;
  const [storyOpen, setStoryOpen] = useState<boolean>(() => { try { return storyKey ? localStorage.getItem(storyKey) === "1" : false; } catch { return false; } });
  const toggleStory = () => setStoryOpen((v) => { const next = !v; try { if (storyKey) localStorage.setItem(storyKey, next ? "1" : "0"); } catch { /* ignore */ } return next; });
  const intAuto = useRef(true);
  // Oleada de botones 4 (R7): el abono sigue la misma política — la línea base es la
  // forma recién abierta (vacía, con la fecha de hoy) y Cancelar pregunta solo si cambió.
  const payBaseRef = useRef<Record<string, unknown> | null>(null);
  useEffect(() => { if (paying) { const today = todayIso(); setAmt(""); setOn(today); setIntAmt(""); intAuto.current = true; payBaseRef.current = { amt: "", intAmt: "", on: today }; } }, [paying]);
  const payDirty = payBaseRef.current !== null && formDirty(payBaseRef.current, { amt, intAmt, on });
  const amtMinor = parseAmount(amt);
  const intMinor = onPaySplit ? Math.min(Math.max(0, parseAmount(intAmt) ?? 0), amtMinor ?? 0) : 0;
  const tint = TINTS[name.charCodeAt(0) % 5];
  // La cuenta de hoy: solo cuentan los abonos que hoy cuentan (la misma
  // cota de lentState/loanState — uno fechado el mes que viene no baja
  // la cifra de hoy, y uno que descansa tampoco).
  const today = todayIso();
  const counted = pays.filter((p) => p.date <= today).slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const paidView = counted.reduce((s, p) => s + p.view, 0);
  const totalView = amountView + (interestView ?? 0);
  // La historia en línea (la C): cada abono lleva cuánto va cobrado
  // HASTA ÉL, calculado sobre las cifras tal como se enseñan (ya
  // redondeadas a centavos), nunca sobre los flotantes de la
  // conversión — la cifra es la que el usuario comprueba a mano:
  // 81.91 de 218.43 es 37.4994%, y se enseña 37%.
  let runPaid = 0;
  const storyRows = counted.map((p) => {
    runPaid += p.view;
    const pct = totalView > 0 ? Math.min(100, Math.max(0, Math.round((Math.round(runPaid) / Math.max(1, Math.round(totalView))) * 100))) : 0;
    return { date: p.date, view: p.view, pct };
  });
  const lastRow = storyRows.length ? storyRows[storyRows.length - 1] : null;
  const lastPay = counted.length ? counted[counted.length - 1] : null;
  const ageDays = lastPay ? Math.round((Date.parse(`${today}T12:00:00`) - Date.parse(`${lastPay.date}T12:00:00`)) / 86400000) : null;
  const ageNode = ageDays === null ? emptyPays : ageDays <= 0 ? L("hoy", "today")
    : lang === "en" ? <><strong>{ageDays} {ageDays === 1 ? "day" : "days"}</strong> ago</>
    : <>hace <strong>{ageDays} {ageDays === 1 ? "día" : "días"}</strong></>;
  let runBal = amountView;
  const tallyRows = counted.map((p) => { runBal -= p.view; return { date: p.date, view: p.view, after: runBal }; });
  return (
    <article className={`cobro-card${rate ? " is-rate" : ""}`}>
      <div className="cobro-row">
        {onWho ? (
          <button type="button" className="cobro-who is-link" onClick={onWho} aria-label={`${name} · ${lang === "en" ? "history" : "historial"}`}>
            <b style={{ background: tint }}>{name.slice(0, 1).toUpperCase()}</b>
            <strong>{name}</strong>
            <ChevronDown className="who-chev" aria-hidden />
          </button>
        ) : (
          <div className="cobro-who">
            <b style={{ background: tint }}>{name.slice(0, 1).toUpperCase()}</b>
            <strong>{name}</strong>
          </div>
        )}
        <span className="cobro-left"><small>{leftLabel}</small><strong className="num">{fmt(leftView)}</strong></span>
      </div>
      {/* 1.3.404 (Oscar): los hechos de la tarjeta viven en su bandeja — una
          superficie hundida con los tokens del tema y sus filas separadas;
          ya no son tres líneas sueltas flotando sobre el gris.
          1.3.429: dentro de la bandeja, la cara C — «La historia en
          línea» (la que Oscar eligió; su «LA D» fue un desliz que él
          mismo corrigió: «Sorry. Era el C»): el préstamo se lee como
          una historia sobre su línea — prestado, cada abono con su
          fecha y cuánto va cobrado, y hoy con su punto abierto. */}
      <div className="loan-facts">
        {/* 1.3.530 (Oscar): plegada, la bandeja enseña solo el último pago
            — su monto, cuánto va cobrado o pagado y su fecha — y la cola
            entera (lo prestado, cada pago y hoy) vive en el desplegado.
            1.3.545 (Oscar, con sus fotos): plegada, la cascada presenta
            DOS peldaños — lo prestado y el último abono — y se difumina
            al bajar, antes de llegar al botón; el botón baja al pie de
            la bandeja, a la izquierda de la misma línea de la edad; y
            el desplegado baja despacio, con su animación larga. */}
        {counted.length && !storyOpen && lastRow ? (
          <ol className="loan-story is-folded">
            <li className="loan-ev">
              <span className="loan-ev-main"><small>{amountLabel}</small><strong className="num">{fmt(amountView)}</strong></span>
              <span className="loan-ev-date">{stampOf(startIso)}</span>
            </li>
            <li className="loan-ev">
              <span className="loan-ev-main"><small>{payWord}</small><strong className="num">{fmt(lastRow.view)} <span className="loan-ev-pct">· {storyKind === "lend" ? L(`cobrado el ${lastRow.pct}%`, `${lastRow.pct}% collected`) : L(`pagado el ${lastRow.pct}%`, `${lastRow.pct}% paid`)}</span></strong></span>
              <span className="loan-ev-date">{stampOf(lastRow.date)}</span>
            </li>
          </ol>
        ) : counted.length ? (
          <div className="loan-story-anim">
            <ol className="loan-story">
              <li className="loan-ev">
                <span className="loan-ev-main"><small>{amountLabel}</small><strong className="num">{fmt(amountView)}</strong></span>
                <span className="loan-ev-date">{stampOf(startIso)}</span>
              </li>
              {storyRows.map((r, i) => (
                <li className="loan-ev" key={`${r.date}|${i}`}>
                  <span className="loan-ev-main"><small>{payWord}</small><strong className="num">{fmt(r.view)} <span className="loan-ev-pct">· {storyKind === "lend" ? L(`cobrado el ${r.pct}%`, `${r.pct}% collected`) : L(`pagado el ${r.pct}%`, `${r.pct}% paid`)}</span></strong></span>
                  <span className="loan-ev-date">{stampOf(r.date)}</span>
                </li>
              ))}
              <li className="loan-ev is-now">
                <span className="loan-ev-main"><small>{L("Hoy", "Today")}</small></span>
                <span className="loan-ev-date">{lang === "en" ? `${fmt(leftView)} left` : `quedan ${fmt(leftView)}`}</span>
              </li>
            </ol>
          </div>
        ) : (
          <ol className="loan-story">
            <li className="loan-ev">
              <span className="loan-ev-main"><small>{amountLabel}</small><strong className="num">{fmt(amountView)}</strong></span>
              <span className="loan-ev-date">{stampOf(startIso)}</span>
            </li>
            <li className="loan-ev is-now">
              <span className="loan-ev-main"><small>{L("Hoy", "Today")}</small></span>
              <span className="loan-ev-date">{lang === "en" ? `${fmt(leftView)} left` : `quedan ${fmt(leftView)}`}</span>
            </li>
          </ol>
        )}
        {extra}
        <div className="loan-tray-foot">
          {counted.length ? (
            <button type="button" className="loan-story-fold" data-anchor="loan-story-fold" aria-expanded={storyOpen} onClick={toggleStory}>
              <span>{storyOpen ? L("Plegar la historia", "Fold the story") : L("Ver la historia", "See the story")}</span>
              <ChevronDown className={storyOpen ? "size-4 fold-chev is-open" : "size-4 fold-chev"} aria-hidden />
            </button>
          ) : null}
          <span className="loan-foot-note">
            {rate && aprBps > 0 ? <>{(aprBps / 100).toLocaleString(lang === "en" ? "en-US" : "es-NI", { maximumFractionDigits: 2 })}%</> : null}
          </span>
          <span className="loan-age">{ageNode}</span>
        </div>
      </div>
      {/* La cuenta vive FUERA de la bandeja (Oscar, 2026-11-22: la D que
          eligió trae la bandeja limpia — celdas y pastilla, nada más);
          su botón abre el detalle debajo de la bandeja, al abrir el
          préstamo, como en su cuaderno. */}
      {counted.length ? (
        <div className="loan-cuenta">
          <button type="button" className="loan-cuenta-btn" aria-expanded={tallyOpen} onClick={() => setTallyOpen((v) => !v)}>
            <span>{L("La cuenta", "The tally")}</span>
            <ChevronDown className={tallyOpen ? "size-4 fold-chev is-open" : "size-4 fold-chev"} aria-hidden />
          </button>
          {tallyOpen ? (
            <ol className="loan-tally">
              <li><span className="loan-tally-day">{stampOf(startIso)}</span><span className="loan-tally-what">{amountLabel}</span><span /><strong className="num">{fmt(amountView)}</strong></li>
              {tallyRows.map((r, i) => (
                <li key={`${r.date}|${i}`}><span className="loan-tally-day">{stampOf(r.date)}</span><span className="loan-tally-what">{payWord}</span><span className="loan-tally-less num">−{fmt(r.view)}</span><strong className="num">{fmt(r.after)}</strong></li>
              ))}
              {(interestView ?? 0) > 0 ? (
                <li><span className="loan-tally-day">{stampOf(today)}</span><span className="loan-tally-what">{t("cobro.loan.interest")}</span><span className="loan-tally-less num">+{fmt(interestView ?? 0)}</span><strong className="num">{fmt(amountView - paidView + (interestView ?? 0))}</strong></li>
              ) : null}
              <li className="is-now"><span className="loan-tally-day">{stampOf(today)}</span><span className="loan-tally-what">{L("Queda", "Left")}</span><span /><strong className="num">{fmt(leftView)}</strong></li>
            </ol>
          ) : null}
        </div>
      ) : null}
      {paying ? (
        <div className="form-block cobro-form is-bonus">
          <div className="cobro-grid">
            <label className="label">
              <span className="lab-head">{t("cobro.amount")}<FieldTip topic="f-bono-monto" /></span>
              <input className="field num" inputMode="decimal" placeholder="0.00" value={amt} onChange={(e) => {
                setAmt(e.target.value);
                if (onPaySplit && intAuto.current) {
                  const m = parseAmount(e.target.value);
                  setIntAmt(m && m > 0 ? (Math.min(prefillInterest?.(m) ?? 0, m) / 100).toFixed(2) : "");
                }
              }} />
            </label>
            <div className="label is-right">
              <span className="lab-head">{t("cobro.bonus.on")}<FieldTip topic="f-bono-fecha" /></span>
              <DayField value={on} onChange={setOn} />
            </div>
            {onPaySplit ? (
              <>
                <label className="label">
                  <span className="lab-head">{t("cobro.loan.interest")}<FieldTip topic="f-pago-interes" /></span>
                  <input className="field num" inputMode="decimal" placeholder="0.00" value={intAmt} onChange={(e) => { intAuto.current = false; setIntAmt(e.target.value); }} />
                </label>
                <label className="label is-right">
                  <span className="lab-head">{t("loan.pay.principal")}</span>
                  <input className="field num" readOnly tabIndex={-1} value={amtMinor && amtMinor > 0 ? ((amtMinor - intMinor) / 100).toFixed(2) : ""} placeholder="0.00" />
                </label>
              </>
            ) : null}
          </div>
          <div className="cobro-actions">
            <button type="button" className="btn secondary" onClick={() => { if (!payDirty) { onPaying(false); return; } confirm({ title: t("entry.leave"), body: name, yes: t("entry.leave.yes"), run: () => onPaying(false) }); }}>{t("cancel")}</button>
            <button type="button" className="btn" onClick={() => {
              const minor = parseAmount(amt);
              if (minor === null || minor <= 0) return;
              if (onPaySplit) onPaySplit(minor, ISO_DAY.test(on) ? on : todayIso(), Math.min(Math.max(0, parseAmount(intAmt) ?? 0), minor));
              else if (onPay) onPay(minor, ISO_DAY.test(on) ? on : todayIso());
              onPaying(false);
            }}>{t("save")}</button>
          </div>
        </div>
      ) : (
        <div className="cobro-acts is-loan">
          {onPay || onPaySplit ? <button type="button" className="btn" onClick={() => onPaying(true)}>{payLabel}</button> : null}
          {onArchive ? <button type="button" className="btn secondary" onClick={() => confirm({ title: t("cobro.archive"), body: `${name}. ${archiveBody} ${fmt(leftView)}`, yes: t("cobro.archive"), run: onArchive })}>{t("cobro.archive")}</button> : null}
          <Hint topic={hint} className="is-acts" corner />
        </div>
      )}
    </article>
  );
}

const TAB_KEY = "faro-debo-tab";
/** The Debo sub-tab on screen in Central's Cobros (read by "Ver todo" so Libros opens on the same one). */
export let deboTabNow: "dues" | "loans" = "dues";
function readTab(): "dues" | "loans" {
  // Always opens on Cuotas (Oscar, Nov 3); only an "Ir allí" to Préstamos leaves a one-shot flag.
  try { const v = localStorage.getItem(TAB_KEY); localStorage.removeItem(TAB_KEY); return v === "loans" ? "loans" : "dues"; } catch { return "dues"; }
}

/** Debo: a light underline tab pair (Cuotas | Préstamos) under the big pills; only the chosen group shows. The choice is remembered. */
export function DeboSide({ dues }: { dues: ReactNode }) {
  const { t } = useFaro();
  const [tab, setTab] = useState<"dues" | "loans">(readTab);
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (id === "cobros-loans" || id === "cobros-loans-file") pick("loans");
      else if (id === "cobros-out" || id === "cobros-out-file") pick("dues");
      // Debo is already mounted, so the one-shot flag Cobros leaves for a fresh mount is not needed: drop it after
      // Cobros' own listener (which runs after this one) so the next plain open is on Cuotas again.
      window.setTimeout(() => { try { localStorage.removeItem(TAB_KEY); } catch { /* ignore */ } }, 0);
    };
    window.addEventListener("faro-open", onOpen);
    return () => window.removeEventListener("faro-open", onOpen);
  }, []);
  function pick(next: "dues" | "loans") {
    setTab(next);
  }
  deboTabNow = tab;
  return (
    <>
      <div className="debo-tabs" role="tablist" data-anchor="cobros-debo-tabs">
        <span className="debo-tab" data-on={tab === "dues" || undefined}>
          <button type="button" role="tab" aria-selected={tab === "dues"} aria-pressed={tab === "dues"} onClick={() => pick("dues")}>{t("cobro.tab.dues")}</button>
          <Hint topic="debo" />
        </span>
        <span className="debo-tab" data-on={tab === "loans" || undefined}>
          <button type="button" role="tab" aria-selected={tab === "loans"} aria-pressed={tab === "loans"} onClick={() => pick("loans")}>{t("cobro.tab.loans")}</button>
          <Hint topic="prestamos" />
        </span>
      </div>
      {tab === "loans" ? <DueLoans key="loans" /> : dues}
    </>
  );
}

/** The line under a Debo total: short facts that add to the number (count, next date, interest, paid), never a restatement.
 *  Parts are plain text or amounts (amounts get .num, amber in Tron). Empty → one hint. */
export function DeboSum({ parts, empty, help }: { parts: Array<Array<string | { num: string }>> | null; empty: string; help?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const sig = JSON.stringify(parts);
  // Never wraps, never clips: when the line is wider than its row (narrow phones, large text), the count goes first, then the middle fact.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const bits = [...el.querySelectorAll<HTMLElement>(".debo-sum-bit")];
      bits.forEach((b) => { b.hidden = false; });
      const order = bits.length > 2 ? [bits[0], bits[1]] : bits.length > 1 ? [bits[0]] : [];
      for (const b of order) { if (el.scrollWidth <= el.clientWidth + 1) break; b.hidden = true; }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sig]);
  const tip = help ? <Hint topic={help} /> : null;
  if (!parts) return <p className="debo-sum is-empty">{empty}{tip}</p>;
  return (
    <p className="debo-sum" ref={ref}>
      {parts.map((group, i) => (
        <span key={i} className="debo-sum-bit">
          {group.map((part, j) => <Fragment key={j}>{j ? " " : null}{typeof part === "string" ? part : <b className="num">{part.num}</b>}</Fragment>)}
        </span>
      ))}
      {tip}
    </p>
  );
}

/** Debo → Préstamos: loans received, kept in the ledger. Payments become normal lines in the loan's book. */
export function DueLoans({ libros = false, onWho, facts, between }: { libros?: boolean; onWho?: (name: string) => void; facts?: (id: string, interestView: number) => ReactNode; between?: ReactNode } = {}) {
  const { t, fmt, session, commit, commitGuarded, lang, has } = useFaro();
  // Etapa 3.3 (S-1/S-3): la familia de interés de los préstamos es Completo
  // (loans.interest / loans.interest-paid / loans.pay-split) — en Ritmo la
  // tarjeta lee el préstamo sin tasa, sin interés devengado ni pagado y sin
  // abono partido; el saldo y el día de pago, que son hechos, se quedan.
  const canInterest = has("loans.interest");
  const [adding, setAdding] = useState(false);
  const [payFor, setPayFor] = useState<string | null>(null);
  const [fileOpen, setFileOpen] = useState(false);
  const [editFor, setEditFor] = useState<string | null>(null);
  useLayer(adding || !!payFor, () => { setAdding(false); setPayFor(null); });
  useLayer(!!editFor, () => setEditFor(null));
  useEffect(() => {
    const onOpen = (e: Event) => { if ((e as CustomEvent<string>).detail === "cobros-loans-file") setFileOpen(true); };
    const onClose = () => { setAdding(false); setPayFor(null); };
    window.addEventListener("faro-open", onOpen);
    window.addEventListener("faro-loans-close", onClose);
    return () => { window.removeEventListener("faro-open", onOpen); window.removeEventListener("faro-loans-close", onClose); };
  }, []);
  const ledger = session?.ledger;
  const display = ledger?.settings.display ?? "USD";
  const rate = ledger?.settings.rateE4 ?? 0;
  const view = (minor: number, currency: Currency) => convertMinor(minor, currency, display, rate);
  const all = loansOf(ledger);
  const active = all.filter((l) => !l.archived);
  const filed = all.filter((l) => l.archived);
  const sums = loanTotals(ledger);
  // Ola 10 (C10-1): si una adopción rasgó un flujo de este lado mientras
  // la pantalla de Deudas era la cara de solo lectura, el flujo se
  // restaura con su borrador aparcado al volver la casa (principio 8).
  // La marca se consume al montar (settleFlowParks); un aparcamiento sin
  // rasgar es un resto de navegación y se descarta — navegar no resucita.
  const borrowParkKeys = ["loan-new:borrow", ...active.map((l) => `loan-edit:borrow:${l.id}`)];
  const tornBorrow = tornParkedKey(borrowParkKeys);
  if (tornBorrow === "loan-new:borrow" && !adding) setAdding(true);
  if (tornBorrow?.startsWith("loan-edit:borrow:") && !editFor) setEditFor(tornBorrow.slice("loan-edit:borrow:".length));
  useEffect(() => { settleFlowParks(borrowParkKeys); }, []);
  // 1.3.107: the top figure is everything owed here, loans + credit cards; the line under it splits it.
  // 1.3.147: the figure is the ONE total debt (debts.ts) — balances on debt-category lines count too,
  // and the split under it names them when there are any.
  const cardSum = cardTotals(ledger);
  const owedTotal = totalDebt(ledger);
  const lineDebt = lineDebtTotal(ledger);
  const lineDebtPart: Array<string | { num: string }> = [lang === "en" ? "Credit" : "Créditos", { num: fmt(lineDebt) }];
  function save(d: LoanDraft) {
    const loan: Loan = { id: uid(), lender: d.name, who: d.who, kind: d.kind, amountMinor: d.amountMinor, currency: d.currency, aprBps: d.aprBps, takenOn: d.date, book: d.book, note: "", ...(d.dueDay ? { dueDay: d.dueDay } : {}) };
    commit((s) => addLoan(s, loan), d.name);
    setAdding(false);
  }
  return (
    <div className="cobro-swap" data-anchor={libros ? "debt-loans-list" : "cobros-loans"}>
      <div className="cobro-top">
        <div>
          <strong className="num" data-anchor="loans-total">{fmt(owedTotal)}</strong>
        </div>
        {libros ? (
          <span className="cobro-kit">
            <BookKit title={t("cobro.tab.loans")} test="loan-kit" word={["préstamo", "préstamos", "loan", "loans"]} verb={["Archivar", "Archive"]}
              body={lang === "en" ? "They move to the Archive with their payments and what was left. Restore brings them back." : "Pasan al Archivo con sus pagos y lo que faltaba. Restaurar los devuelve."}
              rows={active.map((l) => ({ id: l.id, label: l.lender }))}
              onEdit={(id) => { setAdding(false); setEditFor(id); }}
              onDrop={(ids) => commitGuarded((s0) => ids.reduce((acc, id) => archiveLoan(acc, id), s0), ids.length === 1 ? (active.find((l) => l.id === ids[0])?.lender ?? "") : `${ids.length}`)}
              onRename={(id, name) => commitGuarded((s0) => (loansOf(s0).some((l) => l.id === id) ? { ...s0, loans: loansOf(s0).map((l) => (l.id === id ? { ...l, lender: name } : l)) } : s0), name)} />
          </span>
        ) : null}
        <button type="button" className="cobro-plus" aria-pressed={adding} aria-label={t("cobro.loan.add")} onClick={() => { setEditFor(null); setAdding((on) => !on); }}><Plus /></button>
      </div>
      <DeboSum empty={t("debo.sum.loans.empty")} parts={sums.count && cardSum.known ? [
        [`${sums.count} ${t(sums.count === 1 ? "debo.sum.loan1" : "debo.sum.loanN")}`],
        [t("cobro.tab.loans"), { num: fmt(sums.left) }],
        [lang === "en" ? "Cards" : "Tarjetas", { num: fmt(cardSum.balance) }],
        ...(lineDebt > 0 ? [lineDebtPart] : []),
      ] : cardSum.known ? [
        [`${cardSum.known} ${lang === "en" ? (cardSum.known === 1 ? "card" : "cards") : (cardSum.known === 1 ? "tarjeta" : "tarjetas")}`],
        ...(cardSum.min > 0 ? [[lang === "en" ? "minimums" : "mínimos", { num: fmt(cardSum.min) }]] : []),
        ...(cardSum.util != null ? [[lang === "en" ? "use" : "uso", `${Math.round(cardSum.util * 100)}%`]] : []),
        ...(lineDebt > 0 ? [lineDebtPart] : []),
      ] : sums.count ? [
        [`${sums.count} ${t(sums.count === 1 ? "debo.sum.loan1" : "debo.sum.loanN")}`],
        ...(canInterest && sums.interest > 0 ? [[t("debo.sum.interest"), { num: fmt(sums.interest) }]] : []),
        [{ num: fmt(sums.paid) }, t("debo.sum.paid")],
        ...(lineDebt > 0 ? [lineDebtPart] : []),
      ] : lineDebt > 0 ? [lineDebtPart] : null} />
      {adding ? <LoanForm mode="borrow" parkKey="loan-new:borrow" onCancel={() => setAdding(false)} onSave={save} /> : null}
      {(() => {
        const loan = editFor ? active.find((l) => l.id === editFor) : null;
        if (!loan) return null;
        return <LoanForm key={loan.id} mode="borrow" parkKey={`loan-edit:borrow:${loan.id}`} initial={{ name: loan.lender, who: loan.who, kind: loan.kind, amountMinor: loan.amountMinor, currency: loan.currency, aprBps: loan.aprBps, date: loan.takenOn, book: loan.book, dueDay: loan.dueDay ?? 0 }}
          onCancel={() => setEditFor(null)}
          onSave={(d) => { commit((s0) => ({ ...s0, loans: loansOf(s0).map((l) => { if (l.id !== loan.id) return l; const composed: Loan = { ...l, lender: d.name, who: d.who, kind: d.kind, amountMinor: d.amountMinor, currency: d.currency, aprBps: d.aprBps, takenOn: d.date, book: d.book, ...(d.dueDay ? { dueDay: d.dueDay } : {}) }; if (!d.dueDay) delete composed.dueDay; /* Ola 12 (S2): lo gobernado no tocado se lee de ESTA fila viva — la tasa que otra pestaña fijó ya no muere al guardar un nombre. */ return fuseLoanFields(l, composed, d.touched, LOAN_FIELD_MAP, LOAN_DERIVED_FROM); }) }), d.name); setEditFor(null); }} />;
      })()}
      {/* 1.3.113 (Oscar): Tarjetas first, then the loans and their Archivo; Libros puts Plan de pago + Deudas below them. */}
      <CardsGroup libros={libros} />
      {libros ? null : <CobroSpan out help="prestamos-tiempo" title={t("cobro.loan.span")} total={sums.borrowed}
        events={all.map((l) => ({ date: l.takenOn, value: view(l.amountMinor, l.currency) }))}
        facts={[[t("cobro.loan.got"), sums.borrowed], [t("cobro.loan.paid"), sums.paid], [t("cobro.loan.left"), sums.left]]} />}
      {ledger && active.length ? active.map((loan) => {
        const f = loanState(ledger, loan);
        return (
          <LoanCard key={loan.id} name={loan.lender} rate={canInterest && loan.kind === "interest"} leftView={view(f.left, loan.currency)} leftLabel={lang === "en" ? "You owe" : "Debes"}
            amountView={view(loan.amountMinor, loan.currency)} amountLabel={t("cobro.loan.got")} startIso={loan.takenOn} aprBps={canInterest ? loan.aprBps : 0}
            pays={loanPays(ledger, loan.id).map((line) => ({ date: line.bookedOn || `${line.monthKey}-01`, view: view(line.amountMinor, line.currency) }))}
            storyKind="borrow" storyId={loan.id} payWord={lang === "en" ? "Payment" : "Pago"} emptyPays={lang === "en" ? "no payments" : "sin pagos"} interestView={view(f.interest, loan.currency)}
            extra={<><p className="cobro-meta loan-book">{t(loan.who === "entity" ? "cobro.loan.who.entity" : "cobro.loan.who.person")} · {t(loan.book === "variable" ? "cobro.loan.book.variable" : "cobro.loan.book.fixed")}{canInterest && f.interest > 0 ? <> · {t("cobro.loan.interest")} <b className="num">{fmt(view(f.interest, loan.currency))}</b></> : null}{loan.dueDay ? <> · {t("cobro.loan.dueday")} <b className="num">{loan.dueDay}</b></> : null}{(() => { if (!has("loans.interest-paid")) return null; const ip = loanInterestPaid(ledger, loan); if (ip <= 0) return null; const yr = new Date().getFullYear(); const ipy = loanInterestPaid(ledger, loan, yr); return <> · {t("cobro.loan.intpaid")} <b className="num">{fmt(view(ip, loan.currency))}</b>{ipy > 0 && ipy < ip ? <> · {t("cobro.loan.intpaid.year")} <b className="num">{fmt(view(ipy, loan.currency))}</b></> : null}</>; })()}</p>{facts ? facts(loan.id, view(f.interest, loan.currency)) : null}</>}
            onWho={onWho ? () => onWho(loan.lender) : undefined}
            payLabel={t("cobro.loan.pay")} paying={payFor === loan.id} onPaying={(on) => setPayFor(on ? loan.id : null)}
            onPay={(minor, date) => commitGuarded((s) => payLoan(s, loan.id, convertMinor(minor, display, loan.currency, rate), date, uid(), t("cobro.loan.pay.line")), loan.lender)}
            onPaySplit={canInterest && loan.kind === "interest" ? (minor, date, intDisplay) => commitGuarded((s) => payLoan(s, loan.id, convertMinor(minor, display, loan.currency, rate), date, uid(), t("cobro.loan.pay.line"), convertMinor(intDisplay, display, loan.currency, rate)), loan.lender) : undefined}
            prefillInterest={canInterest && loan.kind === "interest" ? (minor) => Math.min(minor, view(accruedUnpaidInterest(ledger, loan), loan.currency)) : undefined}
            archiveBody={t("cobro.loan.archive.body")} onArchive={() => commitGuarded((s) => archiveLoan(s, loan.id), loan.lender)} hint="prestamo-abono" />
        );
      }) : cardSum.count ? null : <Note>{t("cobro.loan.empty")}</Note>}
      {between}
      {/* 1.3.162 (Oscar): the Archive lives in Libros; Central's panel does not show it.
          1.3.333 (Oscar): el Archivo baja debajo de la gráfica — cierra la vista. */}
      {libros ? (
      <div className={`cobro-file${fileOpen ? " is-open" : ""}`}>
        <div role="button" tabIndex={0} data-anchor="cobros-loans-file" className="cobro-file-head" aria-expanded={fileOpen} onClick={() => setFileOpen((on) => !on)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFileOpen((on) => !on); } }}>
          <span className="lab-head">{t("cobro.file")}<Hint topic="prestamo-archivo" /></span>
          <b>{filed.length}</b>
          <ChevronDown className={fileOpen ? "fold-chev is-open" : "fold-chev"} />
        </div>
        {fileOpen ? (ledger && filed.length ? filed.map((loan) => (
          <article key={loan.id} className="cobro-card is-file">
            <div className="cobro-who">
              <b>{loan.lender.slice(0, 1).toUpperCase()}</b>
              <strong>{loan.lender}</strong>
            </div>
            <p className="cobro-meta">
              {t("cobro.loan.unpaid")} {fmt(view(loan.unpaidMinor ?? 0, loan.currency))}
              {" · "}
              {t("cobro.loan.got")} {fmt(view(loan.amountMinor, loan.currency))}
              {loan.archivedOn ? ` · ${stampOf(loan.archivedOn)}` : ""}
            </p>
            {loanPays(ledger, loan.id).length ? <p className="cobro-meta">{loanPays(ledger, loan.id).map((line) => `${stampOf(line.bookedOn || "")} ${fmt(view(line.amountMinor, line.currency))}`).join(" · ")}</p> : null}
            <div className="cobro-acts">
              <button type="button" className="btn secondary" onClick={() => commitGuarded((s) => restoreLoan(s, loan.id), loan.lender)}>{t("backup.restore")}</button>
            </div>
          </article>
        )) : <Note>{t("cobro.loan.file.empty")}</Note>) : null}
      </div>
      ) : null}
    </div>
  );
}

/** Estudio card: loans received, pending with today's interest. */
export function LoansStudy() {
  const { t, fmt, session, lang } = useFaro();
  const ledger = session?.ledger;
  const sums = loanTotals(ledger);
  const display = ledger?.settings.display ?? "USD";
  const rate = ledger?.settings.rateE4 ?? 0;
  const cardSum = cardTotals(ledger);
  // 1.3.107: cards are loans too: they join the rows and the pending total.
  const rows = ledger ? [
    ...loansOf(ledger).filter((l) => !l.archived).map((l) => ({ id: l.id, name: l.lender, left: convertMinor(loanState(ledger, l).left, l.currency, display, rate), card: false })),
    ...cardsOf(ledger).map((c) => ({ id: c.id, name: c.name, left: convertMinor(cardFigures(ledger, c).balance, c.currency, display, rate), card: true })).filter((r) => r.left > 0),
  ].sort((a, b) => b.left - a.left).slice(0, 6) : [];
  const peak = Math.max(...rows.map((r) => r.left), 1);
  const whole = Math.max(sums.paid + sums.left, 1);
  return (
    <section className="card">
      <div className="stat-head band-head">
        <span className="pano-mark"><Landmark aria-hidden /></span>
        <h2 className="serif text-2xl lab-head">{t("study.loans.title")}<Hint topic="estudio-prestamos" fitParent /></h2>
      </div>
      <p className="num serif text-3xl">{fmt(totalDebt(ledger))}</p>
      <p className="text-sm text-muted">{t("study.loans.still")}{cardSum.known ? ` ${lang === "en" ? `Cards ${fmt(cardSum.balance)}${cardSum.util != null ? `, ${Math.round(cardSum.util * 100)}% of the limit` : ""}.` : `Tarjetas ${fmt(cardSum.balance)}${cardSum.util != null ? `, ${Math.round(cardSum.util * 100)}% del límite` : ""}.`}` : ""}</p>
      <div className="bar-track owed-track" aria-hidden><div className="bar-fill" style={{ width: `${(sums.paid / whole) * 100}%` }} /></div>
      <div className="span-facts">
        <div><em>{t("cobro.loan.got")}</em><strong className="num">{fmt(sums.borrowed)}</strong></div>
        <div><em>{t("cobro.loan.paid")}</em><strong className="num">{fmt(sums.paid)}</strong></div>
        <div><em>{t("cobro.loan.interest")}</em><strong className="num">{fmt(sums.interest)}</strong></div>
        {interestPaidTotal(ledger) > 0 ? <div><em>{t("cobro.loan.intpaid")}</em><strong className="num">{fmt(interestPaidTotal(ledger))}</strong></div> : null}
      </div>
      {rows.map((r) => (
        <div key={r.id} className="share has-pic" style={{ ["--acc" as string]: r.card ? "#8b6fd8" : hueForId(r.id) }}>
          <span className="share-name"><span className="share-pic" aria-hidden>{r.card ? <CreditCard /> : initials(r.name)}</span>{r.name}</span>
          <span className="num">{fmt(r.left)}</span>
          <div className="bar-track"><div className="bar-fill tone-4" style={{ width: `${Math.max(r.left > 0 ? 6 : 0, (r.left / peak) * 100)}%` }} /></div>
        </div>
      ))}
    </section>
  );
}
