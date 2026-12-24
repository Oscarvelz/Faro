import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, CircleDashed, Lightbulb, Pencil, Repeat, Split, Wallet, Waves, X, Zap } from "lucide-react";
import { useFaro } from "./provider";
import { Hint } from "./hint";
import { budgetFigures, type BudgetFigure } from "@/lib/faro/budgets";
import { flexFigures } from "@/lib/faro/flex";
import type { Lang } from "@/lib/faro/types";
import { categoryColor } from "@/lib/faro/colors";
import { namedIconFor } from "@/lib/faro/faces";
import { ListPick, PiecePlate } from "./fit-pick";
import { roleOf } from "@/lib/faro/engine";
import { formatMoney, parseAmount } from "@/lib/faro/money";
import { todayIso } from "@/lib/faro/loans";
import { findTopic } from "@/lib/manual/topics";
import { envelopeFigure, envelopesOf, type EnvelopeFigure } from "@/lib/faro/sobre";
import "./budgets.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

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
  const { commit, confirm, has } = useFaro();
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
  const openEdit = (f: BudgetFigure) => {
    setEditId(f.cat.id);
    setAmt(String(f.capMinor / 100));
    setCur(f.capCurrency);
  };
  const saveEdit = (f: BudgetFigure) => {
    if (!seatOk()) return;
    const minor = parseAmount(amt);
    if (minor === null || minor <= 0) return;
    const currency = cur === "NIO" || cur === "USD" ? cur : f.capCurrency;
    commit(
      (s) => ({ ...s, structure: { ...s.structure, categories: s.structure.categories.map((c) => (c.id === f.cat.id ? { ...c, capMinor: minor, capCurrency: currency } : c)) } }),
      L(lang, `Presupuesto en ${names.cat(f.cat.id)}`, `Budget on ${names.cat(f.cat.id)}`));
    setEditId(null);
  };
  const removeCap = (f: BudgetFigure) => {
    if (!seatOk()) return;
    confirm({
      title: L(lang, `Quitar el presupuesto de «${names.cat(f.cat.id)}»`, `Remove the budget on "${names.cat(f.cat.id)}"`),
      body: L(lang, "El presupuesto se quita: la categoría queda sin tope y su gasto deja de contar contra uno. Sus líneas no se borran.", "The budget is removed: the category is left with no cap and its spending stops counting against one. Its lines are not deleted."),
      yes: L(lang, "Remover", "Remove"),
      run: () => commit(
        (s) => ({ ...s, structure: { ...s.structure, categories: s.structure.categories.map((c) => (c.id === f.cat.id ? { ...c, capMinor: undefined, capCurrency: undefined } : c)) } }),
        L(lang, `Presupuesto quitado de ${names.cat(f.cat.id)}`, `Budget removed from ${names.cat(f.cat.id)}`)),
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
      title: L(lang, "Quitar la tarjeta de Central", "Remove the card from Central"),
      body: L(lang,
        "Los topes no se tocan y el pliegue de Presupuestos en Estudio queda: desde él puedes volver a mostrar la tarjeta cuando quieras.",
        "Your caps are untouched and the Budgets fold in Study stays: from there you can show the card again whenever you want."),
      yes: L(lang, "Quitar la tarjeta", "Remove the card"),
      run: () => commit(
        (s) => ({ ...s, settings: { ...s.settings, budgetsCardHidden: true } }),
        L(lang, "Tarjeta de Presupuestos quitada de Central", "Budgets card removed from Central")),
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
  const f = flexFigures(session.ledger, key);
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
  const { session, lang, names, has, commit } = useFaro();
  const [open, setOpen] = useState<boolean>(() => {
    try { return localStorage.getItem("faro-budgets-chip-open") === "1"; } catch { return false; }
  });
  const [adding, setAdding] = useState(false);
  const [pick, setPick] = useState("");
  const [amt, setAmt] = useState("");
  const [cur, setCur] = useState("");
  const [figPop, setFigPop] = useState(false);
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
  const rows = budgetFigures(session.ledger, todayIso().slice(0, 7));
  const shown = rows.slice(0, 3);
  const more = rows.length - shown.length;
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
  const toggle = () => { setFigPop(false); setOpen((v) => {
    try { localStorage.setItem("faro-budgets-chip-open", v ? "0" : "1"); } catch { /* sin memoria: se queda como está */ }
    return !v;
  }); };
  const addable = session.ledger.structure.categories.filter((c) => roleOf(session.ledger.structure, c.id) !== "savings" && !(c.capMinor !== undefined && c.capMinor > 0));
  const picked = pick && addable.some((c) => c.id === pick) ? pick : (addable[0]?.id ?? "");
  const curEff = (cur === "NIO" || cur === "USD") ? cur : session.ledger.settings.display;
  const saveBudget = () => {
    const minor = parseAmount(amt);
    if (!picked || minor === null || minor <= 0) return;
    commit(
      (s) => ({ ...s, structure: { ...s.structure, categories: s.structure.categories.map((c) => (c.id === picked ? { ...c, capMinor: minor, capCurrency: curEff } : c)) } }),
      L(lang, `Presupuesto en ${names.cat(picked)}`, `Budget on ${names.cat(picked)}`));
    setAmt("");
    setPick("");
    setAdding(false);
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
      <div className="bud-add-actions">
        <button type="button" className="bud-quiet-btn" onClick={() => setAdding(false)}>{L(lang, "Cancelar", "Cancel")}</button>
        <button type="button" className="bud-chip-cta" data-anchor="budgets-add-save" onClick={saveBudget}>{L(lang, "Añadir", "Add")}</button>
      </div>
    </div>
  );
  const summary = rows.length === 0
    ? L(lang, "Ninguno", "None")
    : `${rows.length} ${L(lang, "este mes", "this month")}`;
  return (
    <div className="bud-chip-wrap" ref={chipWrapRef}>
    <div className={`bud-chip${open ? " is-open" : ""}`} data-anchor="budgets-chip">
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
        <button type="button" className="bud-chip-bar" aria-expanded={open} onClick={toggle} aria-label={L(lang, "Presupuestos", "Budgets")} />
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
          <ChevronDown aria-hidden className={open ? "fold-chev is-open" : "fold-chev"} />
        </div>
      </div>
      {open ? (
        <div className="bud-chip-body">
          {rows.length ? (
            <>
              <BudgetRows rows={shown} lang={lang} names={names} total={rows.length} card partsOf={partsOf} />
              {more > 0 ? (
                <p className="bud-chip-more">{L(lang, `y ${more} más en Estudio`, `and ${more} more in Study`)}</p>
              ) : null}
            </>
          ) : null}
          {adding ? addForm : addable.length ? (
            <button type="button" className="bud-chip-cta bud-add-door" data-anchor="budgets-add" onClick={() => setAdding(true)}>
              {rows.length ? L(lang, "Añadir un presupuesto", "Add a budget") : L(lang, "Poner mi primer presupuesto", "Set my first budget")}
            </button>
          ) : null}
          {/* Los sobres ya no viven en esta chip (Oscar, 2026-12-20):
              son subordinados de las categorías y aquí tenían sección
              y puerta de crear propias, fuera de toda categoría. Su
              casa es el pliegue de Estudio, agrupados bajo su
              categoría; esta tarjeta queda solo de presupuestos. */}
        </div>
      ) : null}
    </div>
    {/* La nota de la luciérnaga flota sobre la cabeza, hija del
        envoltorio (el lugar lo asentó Oscar, 2026-12-20: «el
        lugar no es el problema, es la tarjeta»): lo que cambia
        en esta vuelta es la tarjeta misma, no su sitio. */}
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
    </div>
  );
}
