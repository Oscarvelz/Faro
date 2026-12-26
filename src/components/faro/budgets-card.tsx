import { useEffect, useRef, useState } from "react";
import { ArrowUpDown, CalendarDays, Check, ChevronDown, ChevronRight, ChevronUp, CircleDashed, Hourglass, Lightbulb, Pencil, Pin, Plus, Repeat, Repeat2, Split, Wallet, Waves, X, Zap } from "lucide-react";
import { useFaro } from "./provider";
import { Hint } from "./hint";
import { budgetFigures, capCycleWeeksOf, capResetDayOf, type BudgetFigure } from "@/lib/faro/budgets";
import { flexFigures } from "@/lib/faro/flex";
import type { Lang, LedgerState } from "@/lib/faro/types";
import { categoryColor } from "@/lib/faro/colors";
import { namedIconFor } from "@/lib/faro/faces";
import { ListPick, PiecePlate } from "./fit-pick";
import { SobDateField, SobreCreateSheet, envelopeColor, shortName } from "./sobres";
import { roleOf } from "@/lib/faro/engine";
import { formatMoney, parseAmount } from "@/lib/faro/money";
import { todayIso } from "@/lib/faro/loans";
import { findTopic } from "@/lib/manual/topics";
import { envelopeFigure, envelopesOf, liveEnvelopesOf, type EnvelopeFigure } from "@/lib/faro/sobre";
import "./budgets.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

/* EL ORDEN DE LAS FILAS (Oscar, 2026-12-23): dos pisos. La base es
 * el orden manual de la persona si lo puso (el icono de orden de la
 * cabecera de cada grupo), y si no, el orden de entrada. Sobre la
 * base manda la regla de los pasados: el que se pasa de su tope
 * gana las primeras filas de su grupo, peor primero; y al dejar de
 * estar pasado (si el tope sube) vuelve solo a su lugar de la base.
 * Nada de esto se guarda: se calcula de las cifras en cada pintada. */
const FULL_MONTHS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const FULL_MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Una fecha con el mes nombrado completo (Oscar, 2026-12-24:
 * «enero», no «ene»): «5 de enero de 2027» / "January 5, 2027". */
function fullDay(iso: string, lang: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return lang === "en" ? `${FULL_MONTHS_EN[(m ?? 1) - 1]} ${d}, ${y}` : `${d} de ${FULL_MONTHS_ES[(m ?? 1) - 1]} de ${y}`;
}

/** El día de reinicio que el formulario acepta: 2 a 31 se guarda;
 * el 1 o cualquier cosa fuera de rango vuelve la cuenta al mes de
 * calendario, y el campo se guarda ausente (budgets.ts manda). */
function parseResetDay(v: string): number | undefined {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) && n >= 2 && n <= 31 ? n : undefined;
}

/** LAS MARCAS DEL CALENDARIO DE ARRANQUE (Oscar, 2026-12-24):
 * los días en que OTRA estimación se reinicia, para que el
 * calendario de elegir el arranque avise de las coincidencias.
 * Cubre catorce meses a cada lado del mes del arranque: fuera de
 * esa ventana el calendario simplemente no marca. */
function resetMarks(state: LedgerState, names: { cat: (id: string) => string }, excludeId: string | undefined, aroundIso: string): Map<string, string[]> {
  const marks = new Map<string, string[]>();
  const add = (iso: string, name: string) => { const a = marks.get(iso) ?? []; if (!a.includes(name)) a.push(name); marks.set(iso, a); };
  const dim = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const [ay, am] = (aroundIso || "").slice(0, 7).split("-").map(Number);
  if (!ay || !am) return marks;
  for (const cat of state.structure.categories) {
    if (cat.id === excludeId) continue;
    if (cat.capMinor === undefined || !Number.isFinite(cat.capMinor) || cat.capMinor <= 0) continue;
    const name = names.cat(cat.id);
    if (!name) continue;
    const weeks = capCycleWeeksOf(cat);
    if (weeks > 0 && cat.capCycleStart) {
      const sParts = cat.capCycleStart.split("-").map(Number);
      const startDay = Date.UTC(sParts[0], sParts[1] - 1, sParts[2]) / 86400000;
      const period = 7 * weeks;
      const winFrom = Date.UTC(ay, am - 1 - 14, 1) / 86400000;
      const winTo = Date.UTC(ay, am - 1 + 14, 1) / 86400000;
      const k0 = Math.ceil((winFrom - startDay) / period);
      for (let t = startDay + k0 * period; t < winTo; t += period) add(new Date(t * 86400000).toISOString().slice(0, 10), name);
    } else {
      const d = capResetDayOf(cat);
      for (let i = -14; i <= 14; i++) {
        const dt = new Date(Date.UTC(ay, am - 1 + i, 1));
        const y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1;
        add(`${y}-${String(m).padStart(2, "0")}-${String(Math.min(d, dim(y, m))).padStart(2, "0")}`, name);
      }
    }
  }
  return marks;
}

/** EL REINICIO DE LA ESTIMACIÓN, EN SUS DOS MODOS (Oscar,
 * 2026-12-24): cada mes en su día, o por semanas desde un
 * arranque. El bloque es el mismo en el formulario de crear y en
 * el editor de la fila: un conmutador de modo y la línea de su
 * modo, sin más puesta que esa. */
type CycleMode = "mes" | "sem";
function CycleFields({ lang, mode, setMode, day, setDay, weeks, setWeeks, start, setStart, anchorPfx, marks }: {
  lang: Lang; mode: CycleMode; setMode: (m: CycleMode) => void;
  day: string; setDay: (v: string) => void;
  weeks: number; setWeeks: (n: number) => void;
  start: string; setStart: (iso: string) => void;
  anchorPfx: string; marks?: Map<string, string[]>;
}) {
  return (
    <>
      <span className="bud-add-curs bud-cycle-modes" role="group" aria-label={L(lang, "Cómo se reinicia", "How it resets")}>
        <button type="button" className={mode === "mes" ? "is-on" : ""} onClick={() => setMode("mes")}>{L(lang, "Cada mes", "Monthly")}</button>
        <button type="button" className={mode === "sem" ? "is-on" : ""} onClick={() => setMode("sem")}>{L(lang, "Por semana", "Weekly")}</button>
      </span>
      {mode === "mes" ? (
        <span className="bud-day-line">
          <span className="bud-day-lab">{L(lang, "Se reinicia el día", "Resets on day")}</span>
          <input className="field num bud-day-input" data-anchor={`${anchorPfx}-day`} inputMode="numeric" maxLength={2} value={day} onChange={(e) => setDay(e.target.value.replace(/[^0-9]/g, ""))} />
          <span className="bud-day-note">{L(lang, "El 1 es el mes de siempre; pon otro día si tu ciclo corre desde ahí.", "1 is the usual month; set another day if your cycle runs from there.")}</span>
        </span>
      ) : (
        <>
          <span className="bud-day-line">
            <span className="bud-day-lab">{L(lang, "Cada", "Every")}</span>
            <span className="bud-add-curs bud-curs-4" role="group" aria-label={L(lang, "Semanas del ciclo", "Weeks in the cycle")}>
              {[1, 2, 3, 4].map((n) => (
                <button key={n} type="button" className={weeks === n ? "is-on" : ""} onClick={() => setWeeks(n)}>{n}</button>
              ))}
            </span>
            <span className="bud-day-lab">{L(lang, "semanas", "weeks")}</span>
          </span>
          <span className="bud-day-line">
            <span className="bud-day-lab">{L(lang, "Un ciclo empieza el", "A cycle starts on")}</span>
            <SobDateField value={start} onChange={setStart} anchor={`${anchorPfx}-start`} marks={marks} />
          </span>
          <span className="bud-day-line"><span className="bud-day-note">{L(lang, "El ciclo corre en bloques desde ese día.", "The cycle runs in blocks from that day.")}</span></span>
        </>
      )}
    </>
  );
}

function byManualOrder<T>(items: T[], order: string[] | undefined, idOf: (x: T) => string): T[] {
  if (!order?.length) return items;
  const pos = new Map(order.map((id, i) => [id, i]));
  return [...items].sort((a, b) => (pos.get(idOf(a)) ?? Number.MAX_SAFE_INTEGER) - (pos.get(idOf(b)) ?? Number.MAX_SAFE_INTEGER));
}
function oversFirst<T>(items: T[], overOf: (x: T) => number): T[] {
  const overs = items.filter((x) => overOf(x) > 0).sort((a, b) => overOf(b) - overOf(a));
  if (!overs.length) return items;
  return [...overs, ...items.filter((x) => overOf(x) <= 0)];
}
export function orderBudgetFigures(rows: BudgetFigure[], order?: string[]): BudgetFigure[] {
  return oversFirst(byManualOrder(rows, order, (f) => f.cat.id), (f) => f.overMinor);
}

/**
 * EL PRESUPUESTO (1.3.522, diseño aprobado por Oscar) — la tarjeta de
 * Central y el pliegue de Estudio leen LA MISMA cuenta (budgets.ts) y
 * pintan LOS MISMOS renglones (BudgetRows): una categoría con tope por
 * renglón, su barra en su color, y las tres cifras — lo llevado, el
 * tope y lo que queda — cada una con su «?» al tema del Manual, como
 * mandó Oscar. La tercera cifra se llama siempre «quedan»: cuando el
 * gasto pasa del tope, la cifra va en negativo y lo dice su signo,
 * sin cambiar de nombre ni color de alarma (Oscar, 2026-12-20: la
 * consistencia del nombre manda sobre el «pasado por» anterior). La
 * tarjeta NACE solo si hay al menos un tope fijado: sin topes no hay
 * tarjeta ni pliegue.
 */
export function BudgetRows({ rows, lang, names, total, card, plates, partsOf }: { rows: BudgetFigure[]; lang: Lang; names: { cat: (id: string) => string }; total?: number; card?: boolean; plates?: boolean; partsOf?: Map<string, EnvelopeFigure> }) {
  /* Con UN solo presupuesto en el libro, la cifra se dice «Quedan»,
   * sin el «te» (Oscar, 2026-12-20): el «te» es para el total de
   * varios. La misma palabra manda en la fila y en la cabeza. */
  const leftWord = (total ?? rows.length) === 1 ? L(lang, "Quedan", "Left") : L(lang, "Te quedan", "You have left");
  const { commit, confirm, has, session } = useFaro();
  /* El editor de la fila vive bajo los asientos de presupuestos:
   * su puerta los consulta aquí, y cada verbo del editor los
   * vuelve a consultar antes de escribir — sin asiento de
   * presupuestos no hay edición, aunque la fila se vea. */
  const seatOk = () => has("central.budgets") || has("study.budgets");
  const canEdit = seatOk();
  /* LAS PUERTAS DE LA FILA (1.3.962, orden de Oscar): el tope se
   * edita y se quita AQUÍ, con un toque, sin viajar a Estructura —
   * el mismo dato que el editor de la tarjeta de categoría
   * (capMinor / capCurrency sobre la categoría), con un solo
   * commit. Un tope no tiene archivo: quitarlo es su salida, y se
   * dice con su confirmación. */
  const [editId, setEditId] = useState<string | null>(null);
  /* Las partes desplegadas por tarjeta (solo la chip las trae): la
   * tarjeta cerrada dice lo mínimo de sí misma y su pliegue enseña
   * el reparto (Oscar, 2026-12-20). */
  const [openParts, setOpenParts] = useState<ReadonlySet<string>>(new Set());
  const toggleParts = (id: string) => setOpenParts((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const [amt, setAmt] = useState("");
  const [cur, setCur] = useState("");
  /* EL REINICIO (Oscar, 2026-12-24): el editor trae el modo de la
   * estimación y lo guarda con el tope; el modo que no se elige se
   * guarda ausente, y el 1 o un día fuera de rango vuelve la
   * cuenta al mes de calendario. */
  const [day, setDay] = useState("1");
  const [mode, setMode] = useState<CycleMode>("mes");
  const [weeks, setWeeks] = useState(2);
  const [start, setStart] = useState("");
  const openEdit = (f: BudgetFigure) => {
    setEditId(f.cat.id);
    setAmt(String(f.capMinor / 100));
    setCur(f.capCurrency);
    setDay(String(f.resetDay));
    setMode(f.cycleWeeks > 0 ? "sem" : "mes");
    setWeeks(f.cycleWeeks > 0 ? f.cycleWeeks : 2);
    setStart(f.cycleStart ?? todayIso());
  };
  const saveEdit = (f: BudgetFigure) => {
    if (!seatOk()) return;
    const minor = parseAmount(amt);
    if (minor === null || minor <= 0) return;
    const currency = cur === "NIO" || cur === "USD" ? cur : f.capCurrency;
    const cycle = mode === "sem"
      ? { capCycleWeeks: weeks, capCycleStart: start || todayIso(), capResetDay: undefined }
      : { capResetDay: parseResetDay(day), capCycleWeeks: undefined, capCycleStart: undefined };
    commit(
      (s) => ({ ...s, structure: { ...s.structure, categories: s.structure.categories.map((c) => (c.id === f.cat.id ? { ...c, capMinor: minor, capCurrency: currency, capCycleWeeks: cycle.capCycleWeeks, capCycleStart: cycle.capCycleStart, capResetDay: cycle.capResetDay } : c)) } }),
      L(lang, `Presupuesto en ${names.cat(f.cat.id)}`, `Budget on ${names.cat(f.cat.id)}`));
    setEditId(null);
  };
  const removeCap = (f: BudgetFigure) => {
    if (!seatOk()) return;
    confirm({
      title: L(lang, `Remover el presupuesto de «${names.cat(f.cat.id)}»`, `Remove the budget on "${names.cat(f.cat.id)}"`),
      body: L(lang, "Se remueve solo el tope: la categoría queda sin presupuesto y su gasto sigue en tus libros.", "Only the cap is removed: the category is left with no budget and its spending stays in your books."),
      yes: L(lang, "Remover", "Remove"),
      run: () => commit(
        (s) => ({ ...s, structure: { ...s.structure, categories: s.structure.categories.map((c) => (c.id === f.cat.id ? { ...c, capMinor: undefined, capCurrency: undefined, capResetDay: undefined, capCycleWeeks: undefined, capCycleStart: undefined } : c)) } }),
        L(lang, `Presupuesto removido de ${names.cat(f.cat.id)}`, `Budget removed from ${names.cat(f.cat.id)}`)),
    });
  };
  return (
    <div className="bud-rows">
      {rows.map((f) => {
        const color = categoryColor(f.cat.id, f.cat.color);
        return (
          <div key={f.cat.id} className={`bud-row${card ? " is-card" : ""}`} data-anchor="budgets-row" style={{ ["--rowc" as string]: color }}>
            <div className="bud-top">
              {card || plates ? <PiecePlate small color={color} icon={namedIconFor(f.cat)} /> : <span className="bud-dot" style={{ background: color }} aria-hidden />}
              {/* UNA sola ayuda por fila. En la tarjeta de la chip la
                  ayuda de la fila es SU tema («presupuesto-fila», el
                  área de la categoría), no el texto de la cabecera
                  repetido: repetirlo va contra la ley de envoltorio
                  (Oscar, 2026-12-20, sobre su captura: los dos «?»
                  decían literalmente lo mismo). */}
              <span className="bud-name">{names.cat(f.cat.id)}</span><Hint topic={card ? "presupuesto-fila" : "presupuestos"} />
              {canEdit ? (
                <button type="button" className="bud-row-edit" data-anchor="budgets-row-edit" aria-label={L(lang, `Editar el presupuesto de ${names.cat(f.cat.id)}`, `Edit the budget on ${names.cat(f.cat.id)}`)} onClick={() => (editId === f.cat.id ? setEditId(null) : openEdit(f))}>
                  <Pencil aria-hidden />
                </button>
              ) : null}
            </div>
            {/* La barra en dos tonos, una sola pieza (budgets.css):
                el relleno abarca todo el gasto y su degradado corta
                en --capstop, el punto exacto del tope dentro del
                gasto: pleno hasta ahí, tinte denso en lo pasado. */}
            {(() => {
              const tot = Math.max(f.capMinor, f.spentMinor);
              const wPct = tot > 0 ? (f.spentMinor / tot) * 100 : 0;
              const capStop = f.overMinor > 0 && f.spentMinor > 0 ? (f.capMinor / f.spentMinor) * 100 : undefined;
              return (
                <div className="bud-track" aria-hidden>
                  <b style={{ width: `${Math.max(2, wPct)}%`, ...(capStop !== undefined ? ({ "--capstop": `${capStop}%` } as React.CSSProperties) : {}) }} />
                </div>
              );
            })()}
            {card ? (
              <div className="bud-band">
                <div className="bud-cell"><b className="num">{formatMoney(f.spentMinor, f.capCurrency, lang)}</b><span>{L(lang, "llevas", "spent")}</span></div>
                <div className="bud-cell"><b className="num">{formatMoney(f.capMinor, f.capCurrency, lang)}</b><span>{L(lang, "tope", "cap")}</span></div>
                <div className="bud-cell"><b className="num">{formatMoney(f.overMinor > 0 ? -f.overMinor : f.leftMinor, f.capCurrency, lang)}</b><span>{leftWord.toLowerCase()}</span></div>
              </div>
            ) : (
              <p className="bud-figs">
                <span className="bud-fig">{L(lang, "llevas", "you've spent")} <b className="num">{formatMoney(f.spentMinor, f.capCurrency, lang)}</b></span>
                <span className="bud-fig">{L(lang, "de", "of")} <b className="num">{formatMoney(f.capMinor, f.capCurrency, lang)}</b></span>
                <span className="bud-fig">{leftWord} <b className="num">{formatMoney(f.overMinor > 0 ? -f.overMinor : f.leftMinor, f.capCurrency, lang)}</b></span>
              </p>
            )}
            {/* EL REPARTO DENTRO DE LA TARJETA (Oscar, 2026-12-20): si
                la categoría vive partida en partes (su sobre bajo
                ella), la tarjeta cerrada dice lo mínimo y su pliegue
                enseña cada parte con sus números, y el único segundo
                nivel dentro de su parte — mismo color de la categoría,
                otra sangría: se lee distinto y se sabe de quién es.
                Solo la chip lo trae; Estudio guarda su propio pliegue. */}
            {card && partsOf?.get(f.cat.id) ? (() => {
              const pf = partsOf.get(f.cat.id)!;
              const openP = openParts.has(f.cat.id);
              return (
                <div className="bud-parts">
                  <button type="button" className="bud-parts-door" aria-expanded={openP} onClick={() => toggleParts(f.cat.id)}>
                    <Split aria-hidden />
                    <span className="bud-parts-name">{pf.env.name}</span>
                    <span className="bud-parts-n">{pf.parts.length} {L(lang, pf.parts.length === 1 ? "tipo" : "tipos", pf.parts.length === 1 ? "type" : "types")}</span>
                    <ChevronDown aria-hidden className={openP ? "fold-chev is-open" : "fold-chev"} />
                  </button>
                  {openP ? (
                    <div className="bud-parts-list">
                      {pf.parts.map((p) => {
                        return (
                          <div key={p.part.id} className="bud-part">
                            <div className="bud-part-top">
                              <span className="bud-part-name">{p.part.name}</span>
                              {p.spentMinor != null
                                ? <span className="bud-part-left num">{L(lang, "quedan", "left")} <b>{formatMoney(p.overMinor > 0 ? -p.overMinor : p.leftMinor, pf.env.currency, lang)}</b></span>
                                : <span className="bud-part-left num">{L(lang, "su monto", "its amount")} <b>{formatMoney(p.part.amountMinor, pf.env.currency, lang)}</b></span>}
                            </div>
                            {p.spentMinor != null ? (
                              <>
                                {(() => {
                                  const wPct = p.part.amountMinor > 0 || (p.spentMinor ?? 0) > 0 ? ((p.spentMinor ?? 0) / Math.max(p.part.amountMinor, p.spentMinor ?? 0)) * 100 : 0;
                                  const capStop = p.overMinor > 0 && (p.spentMinor ?? 0) > 0 ? (p.part.amountMinor / (p.spentMinor ?? 1)) * 100 : undefined;
                                  return (
                                    <div className="bud-part-track" aria-hidden>
                                      <b style={{ width: `${Math.max(2, wPct)}%`, ...(capStop !== undefined ? ({ "--capstop": `${capStop}%` } as React.CSSProperties) : {}) }} />
                                    </div>
                                  );
                                })()}
                                <p className="bud-part-sub">{L(lang, "llevas", "spent")} {formatMoney(p.spentMinor, pf.env.currency, lang)} · {L(lang, "de", "of")} {formatMoney(p.part.amountMinor, pf.env.currency, lang)}</p>
                              </>
                            ) : (
                              <p className="bud-part-sub">{L(lang, "A mano: guarda su monto, sin conteo.", "By hand: it keeps its amount, no count.")}</p>
                            )}
                            {p.subs.map((s) => (
                              <div key={s.sub.id} className="bud-sub">
                                <span className="bud-sub-name">{s.sub.name}</span>
                                {s.spentMinor != null
                                  ? <span className="bud-sub-left num">{L(lang, "quedan", "left")} <b>{formatMoney(s.overMinor > 0 ? -s.overMinor : s.leftMinor, pf.env.currency, lang)}</b></span>
                                  : <span className="bud-sub-left num">{L(lang, "su monto", "its amount")} <b>{formatMoney(s.sub.amountMinor, pf.env.currency, lang)}</b></span>}
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })() : null}
            {f.cycleWeeks > 0 ? <p className="bud-note">{L(lang, `Tu ciclo se reinicia cada ${f.cycleWeeks === 1 ? "semana" : `${f.cycleWeeks} semanas`}: el próximo reinicio es el ${fullDay(f.cycleTo, lang)}.`, `Your cycle resets every ${f.cycleWeeks === 1 ? "week" : `${f.cycleWeeks} weeks`}: the next reset is on ${fullDay(f.cycleTo, lang)}.`) } <Hint topic="presupuestos" /></p> : f.resetDay > 1 ? <p className="bud-note">{L(lang, `Tu ciclo se reinicia el día ${f.resetDay} de cada mes.`, `Your cycle resets on day ${f.resetDay} of each month.`)} <Hint topic="presupuestos" /></p> : null}
            {f.converted ? <p className="bud-note">{L(lang, `Convertido con la tasa anotada en tu libro: ${(f.rateE4 / 10000).toFixed(4).replace(/\.?0+$/, "")} córdobas por dólar.`, `Converted at the rate recorded in your book: ${(f.rateE4 / 10000).toFixed(4).replace(/\.?0+$/, "")} córdobas per dollar.`)}</p> : null}
            {f.uncounted.map((u) => (
              <p key={u.currency} className="bud-note">{L(lang, `Sin contar: ${formatMoney(u.minor, u.currency, lang)} en ${u.currency === "NIO" ? "córdobas" : "dólares"} — tu libro no trae una tasa anotada para convertirlos.`, `Not counted: ${formatMoney(u.minor, u.currency, lang)} in ${u.currency === "NIO" ? "córdobas" : "dollars"} — your book holds no recorded rate to convert them.`)}</p>
            ))}
            {editId === f.cat.id ? (
              <div className="bud-row-editor">
                <span className="bud-add-line">
                  <input className="field num" data-anchor="budgets-row-amt" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder="0.00" />
                  <span className="bud-add-curs" role="group" aria-label={L(lang, "Moneda", "Currency")}>
                    <button type="button" className={(cur || f.capCurrency) === "USD" ? "is-on" : ""} onClick={() => setCur("USD")}>$</button>
                    <button type="button" className={(cur || f.capCurrency) === "NIO" ? "is-on" : ""} onClick={() => setCur("NIO")}>C$</button>
                  </span>
                </span>
                <CycleFields lang={lang} mode={mode} setMode={setMode} day={day} setDay={setDay} weeks={weeks} setWeeks={setWeeks} start={start} setStart={setStart} anchorPfx="budgets-row" marks={session ? resetMarks(session.ledger, names, f.cat.id, start || todayIso()) : undefined} />
                <span className="bud-add-actions">
                  <button type="button" className="bud-quiet-btn" data-anchor="budgets-row-remove" onClick={() => removeCap(f)}>{L(lang, "Remover", "Remove")}</button>
                  <button type="button" className="bud-quiet-btn" onClick={() => setEditId(null)}>{L(lang, "Cancelar", "Cancel")}</button>
                  <button type="button" className="bud-chip-cta" data-anchor="budgets-row-save" onClick={() => saveEdit(f)}>{L(lang, "Guardar", "Save")}</button>
                </span>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/** La puerta de regreso (1.3.522): si la tarjeta se quitó de Central,
 * el pliegue de Estudio ofrece volver a mostrarla — quitar nunca es
 * un callejón sin salida. Sin tarjeta quitada, la pastilla no nace. */
export function BudgetsShowCentralPill() {
  const { session, lang, commit } = useFaro();
  if (!session || !session.ledger.settings.budgetsCardHidden) return null;
  return (
    <button
      type="button"
      className="bud-quiet-btn"
      data-anchor="budgets-show-central"
      onClick={() => commit(
        (s) => ({ ...s, settings: { ...s.settings, budgetsCardHidden: false } }),
        L(lang, "Tarjeta de Presupuestos de vuelta en Central", "Budgets card back on Central"))}
    >
      {L(lang, "Mostrar en Central", "Show on Central")}
    </button>
  );
}

export function BudgetsCard() {
  const { session, lang, names, has, goTopic, confirm, commit } = useFaro();
  // 1.3.522 (Oscar, 2026-11-27): la tarjeta es DESPLEGABLE, como la de
  // pagos que se acercan — su estado se recuerda en el equipo — y se
  // puede QUITAR de Central: las tres pastillas (el «?», el despliegue
  // y la ✕) viven juntas en la cabecera. Quitarla no toca ningún tope:
  // el pliegue de Estudio queda, y desde él la tarjeta vuelve.
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem("faro-budgets-open") !== "0"; } catch { return true; }
  });
  if (!session || !has("central.budgets")) return null;
  if (session.ledger.settings.budgetsCardHidden) return null;
  const key = todayIso().slice(0, 7);
  const rows = budgetFigures(session.ledger, key);
  const hide = () => {
    confirm({
      title: L(lang, "Remover la tarjeta de Central", "Remove the card from Central"),
      body: L(lang,
        "Los topes no se tocan y el pliegue de Presupuestos en Estudio queda: desde él puedes volver a mostrar la tarjeta cuando quieras.",
        "Your caps are untouched and the Budgets fold in Study stays: from there you can show the card again whenever you want."),
      yes: L(lang, "Remover la tarjeta", "Remove the card"),
      run: () => commit(
        (s) => ({ ...s, settings: { ...s.settings, budgetsCardHidden: true } }),
        L(lang, "Tarjeta de Presupuestos removida de Central", "Budgets card removed from Central")),
    });
  };
  // La puerta permanente (fallo de Oscar, 2026-12-02): Presupuestos es
  // muy útil para estar escondido — la tarjeta nace aunque no haya
  // ningún presupuesto fijado, con su estado vacío que invita al
  // primero y su puerta a Estructura. Antes de esta pieza, sin topes
  // no había tarjeta, ni pliegue, ni puerta en ninguna parte.
  if (!rows.length) {
    const topic0 = findTopic("presupuestos");
    return (
      <section className="card bud-card" data-anchor="budgets-card">
        <div className="bud-head">
          <Wallet aria-hidden />
          <h2 className="serif">{L(lang, "Presupuestos", "Budgets")}</h2>
          <span className="bud-head-actions">
            <Hint topic="presupuestos" />
            <button type="button" className="bud-pill" data-anchor="budgets-hide" aria-label={L(lang, "Quitar de Central", "Remove from Central")} onClick={hide}>
              <X aria-hidden />
            </button>
          </span>
        </div>
        <p className="bud-empty">
          {L(lang,
            "Todavía no tienes presupuestos: pon un tope a una categoría y Faro te dice cuánto te queda.",
            "You have no budgets yet: put a cap on a category and Faro tells you how much is left.")}
        </p>
        {topic0?.go ? (
          <button type="button" className="bud-more" data-anchor="budgets-first" onClick={() => goTopic(topic0.id, topic0.go!, "presupuestos")}>
            {L(lang, "Poner mi primer presupuesto", "Set my first budget")}
          </button>
        ) : null}
      </section>
    );
  }
  const shown = rows.slice(0, 3);
  const more = rows.length - shown.length;
  const topic = findTopic("presupuestos");
  const toggle = () => {
    setOpen((v) => {
      try { localStorage.setItem("faro-budgets-open", v ? "0" : "1"); } catch { /* ignore */ }
      return !v;
    });
  };
  return (
    <section className="card bud-card" data-anchor="budgets-card">
      <div className="bud-head">
        <Wallet aria-hidden />
        <h2 className="serif">{L(lang, "Presupuestos", "Budgets")}</h2>
        {/* El número de presupuestos abiertos, en la cabeza
            (Oscar, 1.3.962): con varios topes, la cuenta se ve sin
            abrir nada. */}
        <span className="bud-count num">{rows.length} {L(lang, rows.length === 1 ? "abierto" : "abiertos", rows.length === 1 ? "open" : "open")}</span>
        <span className="bud-head-actions">
          <Hint topic="presupuestos" />
          <button type="button" className="bud-pill" data-anchor="budgets-fold" aria-label={L(lang, open ? "Plegar" : "Desplegar", open ? "Fold" : "Unfold")} onClick={toggle}>
            {open ? <ChevronDown aria-hidden /> : <ChevronRight aria-hidden />}
          </button>
          <button type="button" className="bud-pill" data-anchor="budgets-hide" aria-label={L(lang, "Quitar de Central", "Remove from Central")} onClick={hide}>
            <X aria-hidden />
          </button>
        </span>
      </div>
      {open ? (
        <>
          <BudgetRows rows={shown} lang={lang} names={names} total={rows.length} />
          {more > 0 && topic?.go ? (
            <button type="button" className="bud-more" data-anchor="budgets-more" onClick={() => goTopic(topic.id, topic.go!, "presupuestos")}>
              {L(lang, `Ver ${more === 1 ? "uno más" : `${more} más`} en Estudio`, `See ${more} more in Study`)}
            </button>
          ) : null}
        </>
      ) : null}
    </section>
  );
}

/**
 * EL NÚMERO FLEXIBLE (cosecha): el pliegue de Estudio que lee flex.ts.
 * La cifra grande es lo que queda por gastar en lo flexible; debajo, los
 * tres grupos con su tope y su llevado, y el aviso de las categorías con
 * presupuesto que la persona todavía no clasifica — sin clasificar no
 * cuentan, y el pliegue lo dice en vez de adivinarlas.
 */
export function FlexCard() {
  const { session, lang, key } = useFaro();
  if (!session) return null;
  const f = flexFigures(session.ledger, key, todayIso());
  const cur = session.ledger.settings.display;
  const fmt = (n: number) => formatMoney(n, cur, lang);
  // Cada grupo con su icono propio y prístino, en su pastilla tintada
  // (Oscar, 2026-12-19): lo fijo se repite, lo no mensual cae de golpe,
  // lo flexible se dobla, lo sin clasificar aún no tiene forma.
  const group = (label: string, g: { cap: number; spent: number; count: number }, Icon: typeof Repeat, color: string) => {
    const left = g.cap - g.spent;
    const pct = g.cap > 0 ? Math.min(100, Math.max(0, (g.spent / g.cap) * 100)) : 0;
    return (
      <div className="bud-row">
        <span className="bud-row-ico" style={{ "--c": color } as React.CSSProperties} aria-hidden><Icon /></span>
        <div>
          {/* Orden claro con el espacio usado (Oscar, 2026-12-19): el dato
              que manda a la derecha — lo que queda —, la cuenta bajo el
              nombre y la barra de la casa en el color de la fila. */}
          <div className="bud-top">
            <span className="bud-name">{label} · {g.count}</span>
            <span className="bud-left">{left >= 0 ? L(lang, "Te quedan", "Left") : L(lang, "pasado", "over")} <b className="num">{fmt(Math.abs(left))}</b></span>
          </div>
          <div className="bud-track"><b style={{ width: `${pct}%`, background: color }} /></div>
          <p className="bud-figs">
            <span className="bud-fig">{L(lang, "llevado", "spent")} <b className="num">{fmt(g.spent)}</b></span>
            <span className="bud-fig">{L(lang, "de", "of")} <b className="num">{fmt(g.cap)}</b></span>
          </p>
        </div>
      </div>
    );
  };
  return (
    <section className="card bud-card is-study is-flex" data-anchor="flex-card">
      <div className="bud-head band-head">
        <span className="pano-mark"><Waves aria-hidden /></span>
        {/* El título corto (Oscar, 2026-12-19, con su captura): con
            «Tu número flexible» entero, los iconos de la cabeza se
            encaramaban sobre la ayuda «?»; sin el «Tu» la cabeza
            respira en una línea. */}
        <h2 className="serif">{L(lang, "Número flexible", "Flexible number")}</h2>
        <Hint topic="presupuestos" />
      </div>
      {/* El monto sobre su haz (Oscar, 2026-12-19: de tres formas
          fotografiadas eligió esta), ANTES del texto, como antes, y un
          poco más chico que su primera medida. */}
      <div className="bud-flex-fig"><b className="num serif">{fmt(f.flexibleNumber)}</b></div>
      {/* Ley de envoltorio (Oscar, 2026-12-19, con sus capturas): la tarjeta
          no lleva su explicación encima — vive en el tema «presupuestos» de
          su propia ayuda — y lo sin clasificar es una fila más de la
          familia, no un párrafo al pie. El contexto que la tarjeta sí
          carga es un solo párrafo corto y llano (palabra de Oscar al ver
          la cura), con su icono introductorio pequeño y secundario; su
          primera frase se repensó para claridad, con su mismo largo. */}
      <div className="bud-context">
        <span className="bud-context-ico" aria-hidden><Lightbulb /></span>
        <p>{L(lang, "Es lo que te queda de lo flexible, lo que sí puedes apretar. Lo fijo sale igual cada mes; lo no mensual sale fuerte algunos meses.", "This is what you have left of the flexible money, the part you can tighten. Fixed costs leave the same every month; non-monthly ones hit hard some months.")}</p>
      </div>
      <div className="bud-rows">
        {group(L(lang, "Fijo", "Fixed"), f.fixed, Repeat, "#7aa2c4")}
        {group(L(lang, "No mensual", "Non-monthly"), f.nonmonthly, Zap, "#e0956f")}
        {group(L(lang, "Flexible", "Flexible"), f.flexible, Waves, "#8fb9a6")}
        {f.unclassified ? (
          <div className="bud-row">
            <span className="bud-row-ico" style={{ "--c": "var(--muted)" } as React.CSSProperties} aria-hidden><CircleDashed /></span>
            <div>
              <div className="bud-top"><span className="bud-name">{L(lang, "Sin clasificar", "Unclassified")} · {f.unclassified}</span></div>
              <p className="bud-figs"><span className="bud-fig">{L(lang, "no cuentan en ningún grupo", "they count in no group")}</span></p>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* REDISEÑO (chat de Inspiración, 2026-12-05, fallo de Oscar): la
 * tarjeta suelta de Presupuestos en Central se retira y en su lugar
 * vive una CHIP profesional en la bóveda, directamente debajo de los
 * tres chips de Ahorros y encima de Tus cuentas, con su propio color
 * (el ámbar de los presupuestos). La chip se abre en su mismo lugar —
 * el cuerpo crece dentro de su bandeja — y al cerrarse vuelve a ser
 * la chip: nunca salta a otra pantalla ni pierde su sitio. El resumen
 * de la chip no suma monedas distintas: con un solo presupuesto
 * enseña su restante en su moneda; con varios, solo la cuenta.
 *
 * LA PUERTA EN SU SITIO (2026-12-07, fallo de Oscar): añadir un
 * presupuesto se hace AQUÍ, en la chip, con su formulario en línea —
 * antes la única puerta mandaba a la Estructura de Ajustes y poner
 * un tope costaba un viaje entero por los ajustes. El formulario
 * escribe el mismo dato que el editor de la tarjeta de categoría
 * (capMinor y capCurrency sobre la categoría) con un solo commit;
 * la Estructura queda para el resto de su trabajo. Las categorías
 * ofrecidas son las que pueden llevar cuenta de gasto: todas menos
 * el ahorro (la cuenta del presupuesto nunca cuenta el ahorro,
 * budgets.ts) y menos las que ya tienen tope (esas se ven en los
 * renglones y se cambian en su tarjeta). */
export function BudgetsChip() {
  const { session, lang, names, has, commit, goTopic } = useFaro();
  const [open, setOpen] = useState<boolean>(() => {
    try { return localStorage.getItem("faro-budgets-chip-open") === "1"; } catch { return false; }
  });
  const [adding, setAdding] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [creatingPlan, setCreatingPlan] = useState(false);
  /* Si la hoja del plan cerró porque guardó (lo marca su
   * onCreated): cancelar no debe resucitar la ventana. */
  const planSavedRef = useRef(false);
  const [pick, setPick] = useState("");
  const [amt, setAmt] = useState("");
  const [cur, setCur] = useState("");
  const [day, setDay] = useState("1");
  const [mode, setMode] = useState<CycleMode>("mes");
  const [weeks, setWeeks] = useState(2);
  const [start, setStart] = useState(() => todayIso());
  const [figPop, setFigPop] = useState(false);
  const [moreBudgets, setMoreBudgets] = useState(false);
  const [morePlans, setMorePlans] = useState(false);
  const [ordering, setOrdering] = useState<null | "bud" | "plan">(null);
  const chipWrapRef = useRef<HTMLDivElement>(null);
  /* La nota de la luciérnaga se cierra tocando fuera de ella
   * (Oscar, 2026-12-20): no solo desde la luciérnaga misma. La
   * nota y la cifra que la abre son los dos toques que no la
   * cierran; cualquier otro toque sí. */
  useEffect(() => {
    if (!figPop) return;
    const onDown = (e: PointerEvent) => {
      const el = e.target as Element;
      if (el.closest(".bud-sum-pop") || el.closest(".bud-chip-sum.is-fig")) return;
      setFigPop(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [figPop]);
  if (!session || !has("central.budgets")) return null;
  if (session.ledger.settings.budgetsCardHidden) return null;
  const rows = budgetFigures(session.ledger, todayIso().slice(0, 7), todayIso());
  /* EL REPARTO DEL ESPACIO EN LA CHIP (Oscar, 2026-12-23): los
   * presupuestos sencillos se enseñan sueltos hasta 3, y el resto
   * se pliega en un grupo que dice cuántos más van dentro; los
   * planes se enseñan sueltos hasta 2, con su propio pliegue. Y
   * la regla se mueve con el contenido: si ya hay 2 planes
   * sueltos, los presupuestos sueltos bajan a 2, para que la
   * tarjeta no crezca sin fin. */
  const livePlans = liveEnvelopesOf(session.ledger);
  const budLimit = livePlans.length >= 2 ? 2 : 3;
  /* El orden de enseñar: la base manual (o de entrada) con los
   * pasados flotando al principio de su grupo (orderBudgetFigures
   * y oversFirst, arriba). El pliegue corta sobre ese orden. */
  const baseRows = byManualOrder(rows, session.ledger.settings.budgetOrder, (f) => f.cat.id);
  const dispRows = oversFirst(baseRows, (f) => f.overMinor);
  const shown = dispRows.slice(0, budLimit);
  const more = dispRows.length - shown.length;
  const basePlans = byManualOrder(livePlans, session.ledger.settings.planOrder, (e) => e.id);
  const planFigOf = new Map(basePlans.map((e) => [e.id, envelopeFigure(session.ledger, e)]));
  const dispPlans = oversFirst(basePlans, (e) => planFigOf.get(e.id)?.overMinor ?? 0);
  const shownPlans = dispPlans.slice(0, 2);
  const foldedPlans = dispPlans.slice(2);
  const moveIn = (ids: string[], idx: number, dir: -1 | 1): string[] | null => {
    const j = idx + dir;
    if (j < 0 || j >= ids.length) return null;
    const next = [...ids];
    [next[idx], next[j]] = [next[j], next[idx]];
    return next;
  };
  const moveBud = (idx: number, dir: -1 | 1) => {
    const next = moveIn(baseRows.map((f) => f.cat.id), idx, dir);
    if (next) commit((s) => ({ ...s, settings: { ...s.settings, budgetOrder: next } }), L(lang, "Orden de las estimaciones", "Estimates order"));
  };
  const movePlan = (idx: number, dir: -1 | 1) => {
    const next = moveIn(basePlans.map((e) => e.id), idx, dir);
    if (next) commit((s) => ({ ...s, settings: { ...s.settings, planOrder: next } }), L(lang, "Orden de los planes", "Plans order"));
  };
  const orderBtn = (which: "bud" | "plan") => (
    <button type="button" className={`bud-ord-btn${ordering === which ? " is-on" : ""}`} data-anchor={`budgets-order-${which}`} aria-pressed={ordering === which} aria-label={which === "bud" ? L(lang, "Ordenar las estimaciones", "Order the estimates") : L(lang, "Ordenar los planes", "Order the plans")} onClick={() => setOrdering(ordering === which ? null : which)}>
      {ordering === which ? <Check /> : <ArrowUpDown />}
    </button>
  );
  const moveBtns = (idx: number, count: number, move: (i: number, d: -1 | 1) => void) => (
    <span className="bud-ord-moves">
      <button type="button" disabled={idx === 0} aria-label={L(lang, "Subir", "Move up")} onClick={() => move(idx, -1)}><ChevronUp /></button>
      <button type="button" disabled={idx === count - 1} aria-label={L(lang, "Bajar", "Move down")} onClick={() => move(idx, 1)}><ChevronDown /></button>
    </span>
  );
  /* EL TOQUE VA AL PLAN QUE SE TOCÓ (Oscar, 2026-12-25): antes
   * todo toque en un plan abría Estudio a secas y había que
   * deslizar hasta encontrar el plan entre los pliegues; ahora el
   * salto es el de la casa (goTopic, el mismo de «Ir allí»):
   * Estudio abre con el pliegue de Planes abierto y la tarjeta
   * de ESE plan centrada y marcada. El ancla por plan vive en
   * SobreCard («sobre-card-<id>»). */
  const goPlan = (env: (typeof livePlans)[number]) => goTopic("sobres", { screen: "stats", fold: "sobres", anchor: `sobre-card-${env.id}` }, "presupuestos");
  const planRow = (env: (typeof livePlans)[number]) => {
    const fig = envelopeFigure(session.ledger, env);
    const tot = Math.max(env.totalMinor, fig.spentMinor);
    const wPct = tot > 0 ? (fig.spentMinor / tot) * 100 : 0;
    const capStop = fig.overMinor > 0 && fig.spentMinor > 0 ? (env.totalMinor / fig.spentMinor) * 100 : undefined;
    const left = fig.overMinor > 0 ? -fig.overMinor : fig.leftMinor;
    return (
      <button key={env.id} type="button" className="bud-plan-card" data-anchor="budgets-plan-go" onClick={() => goPlan(env)} style={{ "--rowc": envelopeColor(env.id) } as React.CSSProperties}>
        <span className="bud-plan-top">
          <PiecePlate small color={envelopeColor(env.id)} icon="Split" />
          <span className="bud-plan-name">{shortName(env.name)}{env.categoryId ? <span className="bud-plan-cat"> · {names.cat(env.categoryId)}</span> : null}</span>
        </span>
        {/* LA FORMA DE LA TARJETA SENCILLA, CON SU LOOK (Oscar,
            2026-12-23): el plan también tiene tope y también va
            camino de terminarse, así que enseña lo mismo que la
            tarjeta de arriba — llevas, tope, te quedan, con su
            barra en su color — y su diferencia va al pie: el
            desglose, cuántos tipos lleva. */}
        <span className="bud-track bud-plan-track" aria-hidden>
          <b style={{ width: `${Math.max(2, wPct)}%`, ...(capStop !== undefined ? ({ "--capstop": `${capStop}%` } as React.CSSProperties) : {}) }} />
        </span>
        <span className="bud-band bud-plan-band">
          <span className="bud-cell"><b className="num">{formatMoney(fig.spentMinor, env.currency, lang)}</b><span>{L(lang, "llevas", "spent")}</span></span>
          <span className="bud-cell"><b className="num">{formatMoney(env.totalMinor, env.currency, lang)}</b><span>{L(lang, "tope", "cap")}</span></span>
          <span className="bud-cell"><b className="num">{formatMoney(left, env.currency, lang)}</b><span>{L(lang, "Te quedan", "Left")}</span></span>
        </span>
        {env.parts.length ? (
          <span className="bud-plan-parts">{env.parts.length} {env.parts.length === 1 ? L(lang, "tipo", "type") : L(lang, "tipos", "types")}</span>
        ) : null}
      </button>
    );
  };
  /* El reparto de cada categoría: su primer sobre vivo con partes,
   * contado por la misma cuenta de los sobres (sobre.ts). La chip
   * lo enseña dentro de la tarjeta de su categoría (Oscar,
   * 2026-12-20); si una categoría trae más de un sobre vivo, el
   * pliegue enseña el primero y Estudio los enseña todos. */
  const partsOf = new Map<string, EnvelopeFigure>();
  for (const e of envelopesOf(session.ledger)) {
    if (e.state === "live" && e.categoryId && e.parts.length && !partsOf.has(e.categoryId)) {
      partsOf.set(e.categoryId, envelopeFigure(session.ledger, e));
    }
  }
  const toggle = () => { setFigPop(false); if (chipPin) return; setOpen((v) => {
    try { localStorage.setItem("faro-budgets-chip-open", v ? "0" : "1"); } catch { /* sin memoria: se queda como está */ }
    return !v;
  }); };
  /* LA CHINCHETA DE LA FICHA (Oscar, 2026-12-24): su pin
   * chiquitito en la esquina, como el de «Tus cuentas». Fijada,
   * la ficha se queda abierta y el toque de la cabeza no la
   * cierra: la fijación manda sobre el toque. */
  const [chipPin, setChipPin] = useState<boolean>(() => {
    try { return localStorage.getItem("faro-budgets-chip-pin") === "1"; } catch { return false; }
  });
  const openShown = chipPin || open;
  const toggleChipPin = () => {
    setChipPin((on) => {
      const next = !on;
      try { localStorage.setItem("faro-budgets-chip-pin", next ? "1" : "0"); } catch { /* sin memoria: se queda como está */ }
      if (next) setOpen(true);
      return next;
    });
  };
  /* EL BOTONCITO DE MÁS (Oscar, 2026-12-23, con su detalle de
   * las 23:41): las dos puertas de crear salen del cuerpo de la
   * ficha y viven en la ventana emergente del «+», junto a la
   * flecha de despliegue. El «+» NO abre la ficha: abre solo su
   * ventana, con las dos puertas de una vez, y se queda en su
   * sitio, abra o no abra la ficha. El segundo toque elige cuál
   * presupuesto nace. Son 2 clics y él lo sabe: lo que compra es
   * sacar los botones del cuerpo y que crear no despliegue nada. */
  const toggleAdd = () => { setFigPop(false); setAddOpen((v) => !v); };
  const addable = session.ledger.structure.categories.filter((c) => roleOf(session.ledger.structure, c.id) !== "savings" && !(c.capMinor !== undefined && c.capMinor > 0));
  const picked = pick && addable.some((c) => c.id === pick) ? pick : (addable[0]?.id ?? "");
  const curEff = (cur === "NIO" || cur === "USD") ? cur : session.ledger.settings.display;
  const saveBudget = () => {
    const minor = parseAmount(amt);
    if (!picked || minor === null || minor <= 0) return;
    const cycle = mode === "sem"
      ? { capCycleWeeks: weeks, capCycleStart: start || todayIso(), capResetDay: undefined }
      : { capResetDay: parseResetDay(day), capCycleWeeks: undefined, capCycleStart: undefined };
    commit(
      (s) => ({ ...s, structure: { ...s.structure, categories: s.structure.categories.map((c) => (c.id === picked ? { ...c, capMinor: minor, capCurrency: curEff, capCycleWeeks: cycle.capCycleWeeks, capCycleStart: cycle.capCycleStart, capResetDay: cycle.capResetDay } : c)) } }),
      L(lang, `Presupuesto en ${names.cat(picked)}`, `Budget on ${names.cat(picked)}`));
    setAmt("");
    setPick("");
    setDay("1");
    setMode("mes");
    setWeeks(2);
    setStart(todayIso());
    setAdding(false);
    setAddOpen(false);
  };
  const addForm = (
    <div className="bud-add">
      <label className="label">
        <span className="lab-head">{L(lang, "Categoría", "Category")}</span>
        <ListPick
          test="budgets-add-cat"
          sheetTest="budgets-add-cat-sheet"
          title={L(lang, "Categoría", "Category")}
          value={picked}
          onChange={setPick}
          groups={[{ id: "fixed", label: L(lang, "Fijos", "Fixed") }, { id: "variable", label: L(lang, "Variables", "Variable") }]}
          options={addable.map((c) => ({ id: c.id, label: names.cat(c.id), group: c.group, mark: <PiecePlate small color={categoryColor(c.id, c.color)} icon={namedIconFor(c)} /> }))}
        />
      </label>
      <label className="label">
        <span className="lab-head">{L(lang, "Tope del mes", "Monthly cap")}</span>
        <span className="bud-add-line">
          <input className="field num" data-anchor="budgets-add-amt" inputMode="decimal" value={amt} placeholder="0.00" onChange={(e) => setAmt(e.target.value)} />
          <span className="bud-add-curs" role="group" aria-label={L(lang, "Moneda", "Currency")}>
            <button type="button" className={curEff === "USD" ? "is-on" : ""} onClick={() => setCur("USD")}>$</button>
            <button type="button" className={curEff === "NIO" ? "is-on" : ""} onClick={() => setCur("NIO")}>C$</button>
          </span>
        </span>
      </label>
      <div className="label">
        <span className="lab-head">{L(lang, "Reinicio", "Reset")}</span>
        <CycleFields lang={lang} mode={mode} setMode={setMode} day={day} setDay={setDay} weeks={weeks} setWeeks={setWeeks} start={start} setStart={setStart} anchorPfx="budgets-add" marks={session ? resetMarks(session.ledger, names, pick || undefined, start) : undefined} />
      </div>
      <div className="bud-add-actions">
        <button type="button" className="bud-quiet-btn" onClick={() => setAdding(false)}>{L(lang, "Cancelar", "Cancel")}</button>
        <button type="button" className="bud-chip-cta" data-anchor="budgets-add-save" onClick={saveBudget}>{L(lang, "Añadir", "Add")}</button>
      </div>
    </div>
  );
  /* LA VENTANA DEL «+», UNA SOLA CON DOS ASIENTOS (Oscar,
     2026-12-24): con la ficha abierta, la ventana va PRIMERO
     dentro del cuerpo — «la puerta va arriba y toda la
     información que no es requerida pasa abajo» — al ancho de
     las tarjetas de arriba. Con la ficha cerrada conserva su
     asiento de siempre bajo la ficha, porque el «+» no la abre
     (su ley del 2026-12-23 no se toca). La misma ventana, dos
     asientos según el estado de la ficha. */
  const addPop = addOpen || adding ? (
    <div className="bud-add-pop">
      {adding ? addForm : (
        <div className="bud-add-opts">
          {addable.length ? (
            <div className="bud-add-opt">
              <button type="button" className="bud-chip-cta bud-add-door" data-anchor="budgets-add" onClick={() => setAdding(true)}>
                <Plus aria-hidden />
                {rows.length ? L(lang, "Añadir una estimación", "Add an estimate") : L(lang, "Mi primera estimación", "My first estimate")}
              </button>
              <p className="bud-add-note">{L(lang, "Un tope mensual por categoría, sin desglose.", "A monthly cap per category, no breakdown.")}</p>
              <span className="bud-add-tag"><Repeat2 aria-hidden />{L(lang, "Siempre vigente", "Stays in force")}</span>
            </div>
          ) : null}
          <div className="bud-add-opt">
            <button type="button" className="bud-chip-cta bud-add-door" data-anchor="budgets-add-plan" onClick={() => { setAddOpen(false); setCreatingPlan(true); }}>
              <CalendarDays aria-hidden />
              {L(lang, "Añadir un plan", "Add a plan")}
            </button>
            <p className="bud-add-note">{L(lang, "Nombre, fechas y desglose en tipos y clases.", "Name, dates; broken into types and classes.")}</p>
            <span className="bud-add-tag"><Hourglass aria-hidden />{L(lang, "Con su propio plazo", "Its own time span")}</span>
          </div>
        </div>
      )}
    </div>
  ) : null;
  const summary = rows.length === 0
    ? L(lang, "Ninguno", "None")
    : `${rows.length} ${L(lang, "este mes", "this month")}`;
  return (
    <div className="bud-chip-wrap" ref={chipWrapRef}>
    <div className={`bud-chip${openShown ? " is-open" : ""}`} data-anchor="budgets-chip">
      {/* El párrafo que explicaba el presupuesto salió del cuerpo
          (Oscar, 1.3.962): vive tras el «?» de la cabeza, en su tema
          del Manual, y la chip vacía enseña solo su puerta. */}
      {/* La ayuda de la cabeza vive JUNTO al título, no en la esquina
          (Oscar, 2026-12-20): el «?» que vale es el de «Presupuestos»,
          con su puerta al Manual. Como la ayuda es un botón y no
          puede vivir dentro del botón que pliega, el pliegue es una
          capa entera bajo la cara y la cara no toma toques salvo en
          la ayuda: la cabeza entera sigue plegando. */}
      <div className="bud-chip-headrow">
        <button type="button" className="bud-chip-bar" aria-expanded={openShown} onClick={toggle} aria-label={L(lang, "Presupuestos", "Budgets")} />
        <div className="bud-chip-face">
          {/* La cabeza en el formato de la casa (Oscar, 2026-12-20):
              la placa enmarca al título y a su línea de estado
              juntos — se estira a la altura del par — y la suma
              vive como descriptor bajo el título, no apretada en
              la misma línea contra la flecha. */}
          <span className="bud-chip-ico"><Wallet aria-hidden /></span>
          <div className="bud-chip-text">
            <div className="bud-chip-titlerow">
              <span className="bud-chip-name">{L(lang, "Presupuestos", "Budgets")}</span>
              <Hint topic="presupuestos" />
            </div>
            {rows.length === 1 ? (
              <button type="button" className="bud-chip-sum num is-fig" aria-expanded={figPop} onClick={() => setFigPop((v) => !v)}>
                {formatMoney(rows[0].overMinor > 0 ? -rows[0].overMinor : rows[0].leftMinor, rows[0].capCurrency, lang)}<i className="bud-fly" aria-hidden />
              </button>
            ) : (
              <span className="bud-chip-sum num">{summary}</span>
            )}
          </div>
          <button type="button" className={addOpen ? "bud-chip-plus is-open" : "bud-chip-plus"} data-anchor="budgets-add-plus" aria-expanded={addOpen} aria-label={L(lang, "Crear: una estimación o un plan", "Create: an estimate or a plan")} onClick={toggleAdd}>
            <Plus aria-hidden />
          </button>
          {/* SIN FLECHA (Oscar, 2026-12-23): la cabecera no lleva
              flechita de despliegue — «Tus cuentas» se despliega
              sin ella, tocando la cabeza, y esta ficha igual. El
              sitio que la flecha ocupaba lo tiene el «+», y la
              cabeza se ve menos llena. */}
        </div>
      </div>
      {openShown ? (
        <div className="bud-chip-body">
          {addPop}
          {rows.length ? (
            <>
              {/* LA CABECERA DE ESTIMACIONES (Oscar, 2026-12-23):
                  bajo la cabecera de Presupuestos, su propia
                  cabecera con su ayuda, que dice qué son: un tipo
                  de presupuesto, como los planes, con nombre
                  propio para no confundirlos. */}
              <div className="bud-sec-head">
                <span>{L(lang, "Estimaciones", "Estimates")}</span>
                <Hint topic="presupuestos" />
                <i aria-hidden />
                {orderBtn("bud")}
              </div>
              {ordering === "bud" ? (
                <div className="bud-ord-list">
                  {baseRows.map((f, i) => (
                    <div key={f.cat.id} className="bud-ord-row">
                      <PiecePlate small color={categoryColor(f.cat.id, f.cat.color)} icon={namedIconFor(f.cat)} />
                      <span className="bud-ord-name">{names.cat(f.cat.id)}</span>
                      {f.overMinor > 0 ? <span className="bud-ord-over">{L(lang, "pasado", "over")}</span> : null}
                      {moveBtns(i, baseRows.length, moveBud)}
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <BudgetRows rows={shown} lang={lang} names={names} total={rows.length} card partsOf={partsOf} />
                  {more > 0 ? (
                    <>
                      <button type="button" className="bud-chip-foldhead" data-anchor="budgets-more-budgets" aria-expanded={moreBudgets} onClick={() => setMoreBudgets((v) => !v)}>
                        <span>{L(lang, `${more} ${more === 1 ? "estimación" : "estimaciones"} más`, `${more} more ${more === 1 ? "estimate" : "estimates"}`)}</span>
                        <ChevronDown aria-hidden className={moreBudgets ? "fold-chev is-open" : "fold-chev"} />
                      </button>
                      {moreBudgets ? <BudgetRows rows={dispRows.slice(budLimit)} lang={lang} names={names} total={rows.length} card partsOf={partsOf} /> : null}
                    </>
                  ) : null}
                </>
              )}
            </>
          ) : null}
          {livePlans.length ? (
            <div className="bud-chip-plans">
              {/* EL DIVISOR DE PLANES (Oscar, 2026-12-23): su
                  propia cabecera con su línea, para que el grupo
                  no pase desapercibido bajo las estimaciones. */}
              <div className="bud-sec-head">
                <span>{L(lang, "Planes", "Plans")}</span>
                <Hint topic="sobres" />
                <i aria-hidden />
                {orderBtn("plan")}
              </div>
              {ordering === "plan" ? (
                <div className="bud-ord-list">
                  {basePlans.map((e, i) => (
                    <div key={e.id} className="bud-ord-row">
                      <PiecePlate small color={envelopeColor(e.id)} icon="Split" />
                      <span className="bud-ord-name">{shortName(e.name)}</span>
                      {(planFigOf.get(e.id)?.overMinor ?? 0) > 0 ? <span className="bud-ord-over">{L(lang, "pasado", "over")}</span> : null}
                      {moveBtns(i, basePlans.length, movePlan)}
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {shownPlans.map(planRow)}
                  {foldedPlans.length ? (
                    <>
                      <button type="button" className="bud-chip-foldhead" data-anchor="budgets-more-plans" aria-expanded={morePlans} onClick={() => setMorePlans((v) => !v)}>
                        <span>{L(lang, `${foldedPlans.length} ${foldedPlans.length === 1 ? "plan" : "planes"} más`, `${foldedPlans.length} more ${foldedPlans.length === 1 ? "plan" : "plans"}`)}</span>
                        <ChevronDown aria-hidden className={morePlans ? "fold-chev is-open" : "fold-chev"} />
                      </button>
                      {morePlans ? foldedPlans.map(planRow) : null}
                    </>
                  ) : null}
                </>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
    {/* La nota de la luciérnaga flota sobre la cabeza, hija del
        envoltorio (el lugar lo asentó Oscar, 2026-12-20: «el
        lugar no es el problema, es la tarjeta»): lo que cambia
        en esta vuelta es la tarjeta misma, no su sitio. */}
    <button type="button" className="fold-pin bud-chip-pin" data-anchor="budgets-pin" aria-label={L(lang, "Fijar abierta", "Pin open")} aria-pressed={chipPin} onClick={toggleChipPin}>
      <Pin aria-hidden />
    </button>
    {figPop && rows.length === 1 ? (
      <div className="bud-sum-pop" role="note">
        <span className="bud-sum-ico"><Lightbulb aria-hidden /></span>
        <span>
          {L(lang,
            `Lo que queda de ${names.cat(rows[0].cat.id)} este mes: llevas ${formatMoney(rows[0].spentMinor, rows[0].capCurrency, lang)} de tu tope de ${formatMoney(rows[0].capMinor, rows[0].capCurrency, lang)}.${rows[0].overMinor > 0 ? ` Vas pasado por ${formatMoney(rows[0].overMinor, rows[0].capCurrency, lang)}.` : ""}`,
            `What's left of ${names.cat(rows[0].cat.id)} this month: you've spent ${formatMoney(rows[0].spentMinor, rows[0].capCurrency, lang)} of your ${formatMoney(rows[0].capMinor, rows[0].capCurrency, lang)} cap.${rows[0].overMinor > 0 ? ` You're over by ${formatMoney(rows[0].overMinor, rows[0].capCurrency, lang)}.` : ""}`)}
        </span>
      </div>
    ) : null}
    {/* LA VENTANA DEL «+» EN SU ASIENTO DE FICHA CERRADA: con la
        ficha abierta vive dentro del cuerpo, primero (addPop,
        arriba); aquí solo aparece cuando la ficha está cerrada,
        bajo ella, como siempre desde el 2026-12-23. */}
    {!openShown ? addPop : null}
    {/* CANCELAR VUELVE A LAS PUERTAS (Oscar, 2026-12-24): «cuando
        le doy a cancelar no debería cerrarse la ventana para
        añadir: debería estar a donde quedó». La hoja avisa si
        cerró porque guardó (onCreated): guardar cae en la ficha;
        cancelar, la equis, el fondo o el botón de atrás devuelven
        la ventana de las puertas tal como quedó. */}
    {creatingPlan ? <SobreCreateSheet birthKind="created" onCreated={() => { planSavedRef.current = true; }} onClose={() => { setCreatingPlan(false); if (!planSavedRef.current) setAddOpen(true); planSavedRef.current = false; }} /> : null}
    </div>
  );
}
