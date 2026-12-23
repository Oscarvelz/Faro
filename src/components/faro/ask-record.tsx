/* Tus preguntas (1.3.923): la página del registro de respuestas del
 * Asesor. Vive como vista de pantalla entera sobre la caja: abrirla no
 * toca la conversación y volver la deja tal como estaba.
 *
 * La promesa de la página, en su primera línea: «El Asesor recuerda
 * sus respuestas mientras vivan aquí. Si borras una, queda olvidada.»
 * El registro certifica lo que el Asesor DIJO, nunca lo que fue
 * verdad. Nada sale del teléfono salvo el documento que la persona
 * exporta por la hoja de compartir.
 *
 * Envoltorio: cada fila es su tarjeta; la fila muestra SOLO la
 * pregunta, su fecha y la marca de fijada — ningún botón junto a
 * ninguna pregunta. Fijar y Borrar viven en el gesto (deslizar a la
 * izquierda) y en las filas anchas del registro abierto; Preguntar de
 * nuevo vive en el gesto contrario y en la fila ancha del registro.
 * Borrar nunca es un botón rojo permanente: vive tras su gesto y su
 * confirmación, y la confirmación lleva su icono junto al título.
 */
import "./ask-record.css";
import { ArrowLeft, ChevronDown, ChevronUp, Download, GraduationCap, History, Pin, PinOff, RotateCcw, Search, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFaro } from "@/components/faro/provider";
import type { AskEntry, Currency } from "@/lib/faro/types";
import { formatMoney } from "@/lib/faro/money";
import { askRecordOf, cleanRecord, dateLabelOfDay, dayLabel, dayOf, removeEntry, searchRecord, seriesOf, setPinned } from "@/lib/faro/askrecord";

type Lang = "es" | "en";
const L = (lang: Lang, es: string, en: string): string => (lang === "en" ? en : es);

type Props = {
  focusId: string | null;
  onClose: () => void;
  onReask: (e: AskEntry) => void;
  /** La misma lectura corrida contra el libro de hoy, como entrada
   * transitoria: sostiene la segunda línea de la fijada. */
  reAskEntry: (e: AskEntry) => AskEntry | null;
};

export function AskRecordPage({ focusId, onClose, onReask, reAskEntry }: Props) {
  const { session, lang, commit, commitGuarded, setUi } = useFaro();
  const lg = lang as Lang;
  const entries = useMemo(() => (session ? askRecordOf(session.ledger) : []), [session]);
  const keepDays = session?.ledger.askRecordKeepDays ?? 0;
  const cleaned = session?.ledger.askRecordCleaned ?? null;
  const [query, setQuery] = useState("");
  const [manage, setManage] = useState(false);
  const [openId, setOpenId] = useState<string | null>(focusId);
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<AskEntry | null>(null);
  const [seriesOpen, setSeriesOpen] = useState(false);
  // Solo Hoy nace desplegado (Oscar, 2026-12-23): los demás días
  // esperan plegados en su fecha y se abren a un toque en su
  // encabezado, para que la página no sea una cola interminable.
  const [openDays, setOpenDays] = useState<ReadonlySet<string>>(() => new Set([dayOf(new Date())]));
  const toggleDay = (d: string) => setOpenDays((prev) => { const next = new Set(prev); if (next.has(d)) next.delete(d); else next.add(d); return next; });
  const [deadDoor] = useState(() => Boolean(focusId) && !entries.some((e) => e.id === focusId));
  const consumedRef = useRef<string | null>(null);

  const money = (minor: number, cur: Currency | null): string =>
    formatMoney(minor, cur ?? (session?.ledger.settings.display ?? "USD"), lg);

  // La limpieza automática corre al visitar la página, y su cuenta se
  // dice una vez: la línea se muestra y la nota se gasta en el libro.
  useEffect(() => {
    commitGuarded((s) => cleanRecord(s, new Date()), L(lg, "Tus preguntas", "Your questions"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (cleaned && consumedRef.current !== cleaned.at) {
      consumedRef.current = cleaned.at;
      commit((s) => ({ ...s, askRecordCleaned: undefined }), L(lg, "Tus preguntas", "Your questions"));
    }
  }, [cleaned, commit, lg]);

  const visible = useMemo(() => searchRecord(entries, query), [entries, query]);
  const pinned = visible.filter((e) => e.pinned);
  const rest = visible.filter((e) => !e.pinned);
  const days: { day: string; items: AskEntry[] }[] = [];
  for (const e of [...rest].sort((a, b) => (a.at < b.at ? 1 : -1))) {
    const g = days.find((d) => d.day === e.day);
    if (g) g.items.push(e); else days.push({ day: e.day, items: [e] });
  }
  const today = dayOf(new Date());
  // Ayer, con la misma cuenta de dayLabel (mediodía anclado, sin
  // atajos de 24 horas que un cambio de horario rompe).
  const ayerDate = new Date(`${today}T12:00:00`);
  ayerDate.setDate(ayerDate.getDate() - 1);
  const ayer = dayOf(ayerDate);
  // La ventana de la página (Oscar, 2026-12-23): aquí se
  // muestran hasta los últimos 15 días. Lo más viejo no se
  // borra por esta ventana — eso lo manda la conservación de
  // Gestionar —, solo no se presenta en esta lista; las
  // fijadas viven fuera de la ventana, como viven fuera de
  // la limpieza. Al buscar, la ventana cede: quien busca una
  // pregunta la encuentra aunque sea vieja, con su día abierto.
  const winDate = new Date(`${today}T12:00:00`);
  winDate.setDate(winDate.getDate() - 14);
  const winStart = dayOf(winDate);
  const searching = query.trim().length > 0;
  const shownDays = searching ? days : days.filter((g) => g.day >= winStart);

  const doDelete = (e: AskEntry) => {
    commitGuarded((s) => removeEntry(s, e.id), L(lg, "Tus preguntas", "Your questions"));
    setConfirmDel(null);
    if (openId === e.id) setOpenId(null);
  };
  const doPin = (e: AskEntry, pin: boolean) => {
    commitGuarded((s) => setPinned(s, e.id, pin), L(lg, "Tus preguntas", "Your questions"));
    setRevealedId(null);
  };
  const doKeep = (days: number) => {
    commit((s) => ({ ...s, askRecordKeepDays: days > 0 ? days : undefined }), L(lg, "Tus preguntas", "Your questions"));
  };
  const doExport = () => {
    const list = [...visible].sort((a, b) => (a.at < b.at ? 1 : -1));
    const rule = "------------------------";
    const timeOf = (at: string) => new Date(at).toLocaleTimeString(lg === "es" ? "es" : "en", { hour: "2-digit", minute: "2-digit" });
    const body = list.map((e) => {
      const head = `${dateLabelOfDay(e.day, lg)} · ${timeOf(e.at)}${e.pinned ? L(lg, " · Fijada", " · Pinned") : ""}`;
      const figs = e.figures.map((f) => `${f.label}: ${money(f.minor, e.currency)}`).join(" · ");
      return `${head}\n${e.q}\n${e.verdict}${figs ? `\n${figs}` : ""}${e.note ? `\n${e.note}` : ""}`;
    }).join(`\n\n${rule}\n\n`);
    const title = L(lg, "Tus preguntas", "Your questions");
    const text = `Faro · ${title}\n${L(lg, "Exportado el", "Exported on")} ${dateLabelOfDay(today, lg)}\n${rule}\n\n${body}`;
    if (typeof navigator !== "undefined" && "share" in navigator) {
      void (navigator as Navigator & { share: (d: { title: string; text: string }) => Promise<void> }).share({ title, text }).catch(() => undefined);
    } else {
      const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
      const a = document.createElement("a");
      a.href = url; a.download = "tus-preguntas.txt"; a.click();
      URL.revokeObjectURL(url);
    }
  };
  const goLearn = () => {
    onClose();
    setUi({ section: "settings" });
    window.setTimeout(() => window.dispatchEvent(new CustomEvent("faro-open", { detail: "asklearned" })), 60);
  };

  const renderRow = (e: AskEntry, inPinnedGroup = false) => (
    <RecordRow
      key={e.id}
      e={e}
      inPinnedGroup={inPinnedGroup}
      lang={lg}
      money={money}
      open={openId === e.id}
      revealed={revealedId === e.id}
      entries={entries}
      reAskEntry={reAskEntry}
      seriesOpen={seriesOpen && openId === e.id}
      onToggleSeries={() => setSeriesOpen((v) => !v)}
      onTap={() => { setRevealedId(null); setOpenId(openId === e.id ? null : e.id); setSeriesOpen(false); }}
      onReveal={() => setRevealedId(e.id)}
      onHide={() => setRevealedId(null)}
      onReask={() => { setRevealedId(null); onReask(e); }}
      onPin={() => doPin(e, !e.pinned)}
      onDelete={() => setConfirmDel(e)}
    />
  );

  // Los desplazamientos de esta página quedan aislados
  // (Oscar, 2026-12-23): sin la marca data-noswipe, el barrido
  // global de <main> capturaba el puntero al tocar
  // (setPointerCapture en su onPointerDownCapture) y la fila
  // nunca recibía el arrastre — la promesa de deslizar era
  // falsa — y al soltar caminaba el cubo y botaba al usuario
  // de la página. Con data-noswipe, swipeBlocked corta antes
  // de la captura y todo toque nacido aquí se queda aquí.
  return (
    <div className="askrec-page" role="dialog" aria-label={L(lg, "Tus preguntas", "Your questions")} data-anchor="ask-record-page" data-noswipe>
      <div className="askrec-top">
        <button type="button" className="askrec-backbtn" data-anchor="ask-record-back" aria-label={L(lg, "Volver al Asesor", "Back to the Advisor")} onClick={onClose}>
          <ArrowLeft size={17} />
        </button>
        <h2 className="askrec-title"><History size={19} aria-hidden /> {L(lg, "Tus preguntas", "Your questions")}</h2>
      </div>

      <div className="askrec-scroll">
      <div className="askrec-seal">
        <History size={17} aria-hidden />
        <p>{L(lg, "El Asesor recuerda sus respuestas mientras vivan aquí. Si borras una, queda olvidada.", "The Advisor remembers its answers while they live here. If you delete one, it is forgotten.")}</p>
      </div>
      {deadDoor ? <p className="askrec-note" data-anchor="ask-record-dead">{L(lg, "Esa respuesta ya no está en tus preguntas.", "That answer is no longer in your questions.")}</p> : null}
      {cleaned ? <p className="askrec-note" data-anchor="ask-record-cleaned">{L(lg, `Se limpiaron ${cleaned.n} respuestas viejas.`, `${cleaned.n} old answers were cleaned.` )}</p> : null}

      <div className="askrec-tools">
        {entries.length > 0 ? (
          <label className="askrec-search search-pill">
            <Search size={14} aria-hidden />
            <input value={query} onChange={(ev) => setQuery(ev.target.value)} placeholder={L(lg, "Buscar en tus preguntas", "Search your questions")} data-anchor="ask-record-search" />
            {query ? <button type="button" aria-label={L(lg, "Limpiar la búsqueda", "Clear the search")} onClick={() => setQuery("")}><X size={13} /></button> : null}
          </label>
        ) : null}
        <button type="button" className="ask-action" data-anchor="ask-record-manage" onClick={() => setManage((v) => !v)}>{L(lg, "Gestionar", "Manage")}</button>
        {entries.length > 0 ? (
          <button type="button" className="ask-action" data-anchor="ask-record-export" onClick={doExport} disabled={visible.length === 0}>
            <Download size={13} aria-hidden /> {L(lg, "Exportar", "Export")}
          </button>
        ) : null}
      </div>

      {manage ? (
        <div className="askrec-manage">
          <h3>{L(lg, "Guardar las respuestas", "Keep answers")}</h3>
          <div className="askrec-keep">
            {([[0, L(lg, "Para siempre", "Forever")], [7, L(lg, "7 días", "7 days")], [30, L(lg, "30 días", "30 days")], [90, L(lg, "90 días", "90 days")]] as [number, string][]).map(([d, label]) => (
              <button key={d} type="button" className={keepDays === d ? "ask-action is-door" : "ask-action"} data-anchor={`ask-record-keep-${d}`} onClick={() => doKeep(d)}>{label}</button>
            ))}
          </div>
          <p className="askrec-note">{L(lg, "Las fijadas nunca se limpian solas.", "Pinned answers are never cleaned on their own.")}</p>
          <p className="askrec-note">{L(lg, "Lo que el Asesor ha aprendido de ti vive en Ajustes, en Aprender.", "What the Advisor has learned about you lives in Settings, under Learning.")}</p>
          <div className="ask-actions">
            <button type="button" className="ask-action" data-anchor="ask-record-learn" onClick={goLearn}>
              <GraduationCap size={14} aria-hidden /> {L(lg, "Aprender", "Learning")}
            </button>
          </div>
        </div>
      ) : null}

      {entries.length === 0 ? (
        <div className="askrec-empty" data-anchor="ask-record-empty">
          <h3>{L(lg, "Cada registro guarda tu pregunta, la respuesta tal como se dio y su fecha.", "Each record keeps your question, the answer exactly as it was given, and its date.")}</h3>
          <p>{L(lg, "Todavía no hay ninguna: el registro nace con tu primera pregunta.", "There are none yet: the record is born with your first question.")}</p>
          <button type="button" className="btn" data-anchor="ask-record-empty-go" onClick={onClose}>{L(lg, "Preguntar algo al Asesor", "Ask the Advisor something")}</button>
        </div>
      ) : visible.length === 0 ? (
        <p className="askrec-note" data-anchor="ask-record-nomatch">{L(lg, "Ninguna pregunta guardada casa con esa búsqueda.", "No saved question matches that search.")}</p>
      ) : (
        <>
          {/* La línea que anuncia el gesto (Oscar, 2026-12-21;
              asiento y forma del 2026-12-23): las acciones viven
              escondidas tras la fila; sin esta línea corta y
              quieta, quien no conoce el deslizamiento nunca las
              encuentra. Vive encima de Fijadas, centrada como la
              nota del fondo y sin icono secundario. */}
          {shownDays.length > 0 ? (
            <p className="askrec-slide-hint">{L(lg, "Desliza una pregunta para fijarla o borrarla.", "Slide a question to pin or delete it.")}</p>
          ) : null}
          {pinned.length > 0 ? (
            <div className="askrec-group">
              <p className="askrec-day">{L(lg, "Fijadas", "Pinned")}</p>
              {pinned.map((e) => renderRow(e, true))}
            </div>
          ) : null}
          {shownDays.map((g) => {
            const open = searching || openDays.has(g.day);
            const isHA = g.day === today || g.day === ayer;
            // Todas las fechas visten igual (Oscar, 2026-12-23):
            // la píldora quieta con la fecha entera; Hoy y Ayer
            // conservan su palabra delante, y el año entra en
            // la píldora solo cuando el día es de otro año.
            const pillText = dateLabelOfDay(g.day, lg) + (g.day.slice(0, 4) !== today.slice(0, 4) ? L(lg, ` de ${g.day.slice(0, 4)}`, `, ${g.day.slice(0, 4)}`) : "");
            return (
              <div className="askrec-group" key={g.day}>
                <button type="button" className="askrec-day is-toggle" data-anchor={`ask-record-day-${g.day}`} aria-expanded={open} onClick={() => toggleDay(g.day)}>
                  <span className="askrec-day-txt">{isHA ? dayLabel(g.day, lg, today) : null}<span className="askrec-date">{pillText}</span></span>
                  {/* Las flechas del pliegue apuntan abajo al
                      desplegar y arriba al plegar (Oscar,
                      2026-12-23): nada de flechas hacia afuera. */}
                  {open ? <ChevronUp size={14} aria-hidden /> : <ChevronDown size={14} aria-hidden />}
                </button>
                {open ? g.items.map((e) => renderRow(e)) : null}
              </div>
            );
          })}
          {/* La nota del fondo (Oscar, 2026-12-23): la ventana
              se dice a sí misma, en una línea quieta, para que
              nadie crea que el historial entero vive aquí ni
              que lo viejo se borró. Se renueva sola porque la
              ventana rueda con el calendario. */}
          {!searching ? (
            <p className="askrec-note askrec-window-note">{L(lg, "Aquí se muestran tus últimos 15 días de historial.", "Your last 15 days of history show here.")}</p>
          ) : null}
        </>
      )}
      </div>

      {confirmDel ? (
        <div className="askrec-modal-back" onClick={() => setConfirmDel(null)}>
          <div className="modal askrec-modal" role="alertdialog" aria-label={L(lg, "Borrar esta respuesta", "Delete this answer")} onClick={(ev) => ev.stopPropagation()}>
            <p className="askrec-modal-title"><Trash2 size={16} aria-hidden /> <strong>{L(lg, "Borrar esta respuesta", "Delete this answer")}</strong></p>
            <p>{L(lg, "Si borras esto, el Asesor ya no recordará esta respuesta.", "If you delete this, the Advisor will no longer remember this answer.")}</p>
            <div className="askrec-modal-row">
              <button type="button" className="btn secondary" data-anchor="ask-record-del-no" onClick={() => setConfirmDel(null)}>{L(lg, "Cancelar", "Cancel")}</button>
              <button type="button" className="btn danger" data-anchor="ask-record-del-yes" onClick={() => doDelete(confirmDel)}>{L(lg, "Borrar", "Delete")}</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RecordRow(props: {
  e: AskEntry;
  inPinnedGroup?: boolean;
  lang: Lang;
  money: (minor: number, cur: Currency | null) => string;
  open: boolean;
  revealed: boolean;
  entries: AskEntry[];
  reAskEntry: (e: AskEntry) => AskEntry | null;
  seriesOpen: boolean;
  onToggleSeries: () => void;
  onTap: () => void;
  onReveal: () => void;
  onHide: () => void;
  onReask: () => void;
  onPin: () => void;
  onDelete: () => void;
}) {
  const { e, lang } = props;
  const drag = useRef<{ x: number; dx: number } | null>(null);
  const gesturedRef = useRef(0);
  const [dx, setDx] = useState(0);
  const shown = props.revealed ? -104 : dx;
  const series = props.open ? seriesOf(props.entries, e.key) : [];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const todayEntry = useMemo(() => (e.pinned ? props.reAskEntry(e) : null), [e.id, e.pinned, e.q]);
  // La cifra que se vigila es la de cierre de la respuesta (la última:
  // las piezas cierran con el resultado y los puntos de figura van
  // detrás); la de hoy se busca por el mismo rótulo y, si el rótulo
  // difiere entre la respuesta guardada y la maquinaria, por el cierre.
  const thenFig = e.figures.length > 0 ? e.figures[e.figures.length - 1] : null;
  const todayFig = todayEntry && todayEntry.figures.length > 0 && thenFig
    ? (todayEntry.figures.find((f) => f.label === thenFig.label) ?? todayEntry.figures[todayEntry.figures.length - 1])
    : null;

  return (
    <div className="askrec-row-wrap">
     <div className="askrec-row-shell">
      <div className="askrec-row-actions" aria-hidden={!props.revealed}>
        {/* Sin texto bajo el icono (Oscar, 2026-12-21): el glifo dice
            la acción y la palabra la repetía; el nombre queda en el
            aria-label para quien lo lee con la voz. */}
        <button type="button" className="askrec-act is-pin" data-anchor="ask-record-swipe-pin" aria-label={e.pinned ? L(lang, "Desfijar", "Unpin") : L(lang, "Fijar", "Pin")} onClick={props.onPin}>
          {e.pinned ? <PinOff size={20} /> : <Pin size={20} />}
        </button>
        <button type="button" className="askrec-act is-del" data-anchor="ask-record-swipe-del" aria-label={L(lang, "Borrar", "Delete")} onClick={props.onDelete}>
          <Trash2 size={20} />
        </button>
      </div>
      <div
        className={e.pinned ? "askrec-row is-pinned" : "askrec-row"}
        data-anchor="ask-record-row"
        style={{ transform: `translateX(${shown}px)` }}
        onPointerDown={(ev) => { drag.current = { x: ev.clientX, dx: 0 }; }}
        onPointerMove={(ev) => {
          if (!drag.current) return;
          const d = Math.max(-120, Math.min(120, ev.clientX - drag.current.x));
          drag.current.dx = d;
          if (!props.revealed) setDx(d);
        }}
        onPointerUp={() => {
          if (!drag.current) return;
          const d = drag.current.dx;
          drag.current = null;
          setDx(0);
          gesturedRef.current = Date.now();
          if (props.revealed) { if (d > 24 || Math.abs(d) < 8) props.onHide(); return; }
          if (d < -56) props.onReveal();
          else if (d > 56) props.onReask();
          else if (Math.abs(d) < 8) props.onTap();
        }}
        onClick={() => {
          // Un toque sin eventos de puntero (el click pelado) también
          // abre: el gesto real ya dejó su marca y no se repite.
          if (Date.now() - gesturedRef.current > 80) props.onTap();
        }}
      >
        <div className="askrec-row-main">
          <span className="askrec-q">{e.q}</span>
          <span className="askrec-meta">
            {/* La fecha vive en el encabezado del día (Oscar, 2026-12-21):
                la fila captura la hora en que se preguntó, que es lo que
                distingue a una pregunta de otra dentro del mismo día. En
                el grupo de Fijadas, que mezcla días, la fila lleva la
                fecha y la hora. */}
            {props.inPinnedGroup
              ? `${dateLabelOfDay(e.day, lang)} · ${new Date(e.at).toLocaleTimeString(lang === "es" ? "es" : "en", { hour: "2-digit", minute: "2-digit" })}`
              : new Date(e.at).toLocaleTimeString(lang === "es" ? "es" : "en", { hour: "2-digit", minute: "2-digit" })}
            {e.pinned && !props.inPinnedGroup ? <Pin size={11} aria-hidden /> : null}
          </span>
        </div>
        {e.pinned && thenFig ? (
          <div className="askrec-watch ask-pieces">
            <p className="ask-piece"><span>{L(lang, "Entonces", "Then")} · {thenFig.label}</span><strong>{props.money(thenFig.minor, e.currency)}</strong></p>
            {todayFig ? <p className="ask-piece"><span>{L(lang, "Hoy", "Today")}</span><strong>{props.money(todayFig.minor, todayEntry?.currency ?? e.currency)}</strong></p> : null}
          </div>
        ) : null}
      </div>
     </div>
      {props.open ? (
        <div className="ask-card askrec-open" data-anchor="ask-record-open-entry">
          <p className="ask-verdict">{e.verdict}</p>
          {e.figures.length > 0 ? (
            <div className="ask-pieces">
              {e.figures.map((f, i) => (
                <p key={i} className="ask-piece"><span>{f.label}</span><strong>{props.money(f.minor, e.currency)}</strong></p>
              ))}
            </div>
          ) : null}
          {e.note ? <p className="askrec-open-note">{e.note}</p> : null}
          {series.length > 1 ? (
            <>
              <div className="ask-actions">
                <button type="button" className="ask-action" data-anchor="ask-record-series" onClick={props.onToggleSeries}>
                  {L(lang, "Cómo se ha movido esta respuesta", "How this answer has moved")}
                </button>
              </div>
              {props.seriesOpen ? (
                <div className="askrec-series">
                  {series.map((s) => (
                    <p key={s.id} className="askrec-series-row"><span>{dateLabelOfDay(s.day, lang)}</span><strong>{s.figures.length > 0 ? props.money(s.figures[0].minor, s.currency) : s.verdict}</strong></p>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
          <div className="ask-actions">
            <button type="button" className="ask-action is-door" data-anchor="ask-record-reask" onClick={props.onReask}><RotateCcw size={14} aria-hidden /> {L(lang, "Preguntar de nuevo con los datos de hoy", "Ask again with today's data")}</button>
            <button type="button" className="ask-action" data-anchor="ask-record-pin" onClick={props.onPin}>{e.pinned ? <PinOff size={14} aria-hidden /> : <Pin size={14} aria-hidden />} {e.pinned ? L(lang, "Desfijar", "Unpin") : L(lang, "Fijar", "Pin")}</button>
            <button type="button" className="ask-action" data-anchor="ask-record-del" onClick={props.onDelete}><Trash2 size={14} aria-hidden /> {L(lang, "Borrar", "Delete")}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
