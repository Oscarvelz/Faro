import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, BellOff, CalendarClock, Inbox, ListPlus, PenLine, Pin, PinOff, ScrollText, Trash2, Undo2, X } from "lucide-react";
import { Mark } from "./icons";
import { useFaro } from "./provider";
import { addCustomAviso, avisosPausedUntil, buildAvisos, customAvisos, customDueAt, pinAviso, pinnedIds, removeCustomAviso, restoreAviso, setAvisosPause, trashAviso, trashedIds, unpinAviso, type Aviso, type CustomMoment } from "@/lib/faro/avisos";
import { addDrafts } from "@/lib/faro/drafts";
import { duesWindow } from "@/lib/faro/dues";
import { todayIso } from "@/lib/faro/loans";
import { formatMoney, uid } from "@/lib/faro/money";
import type { Draft, Lang, LedgerState } from "@/lib/faro/types";
import { inAndroidApp, native } from "@/spa/native";
import "./panel.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

/**
 * EL PANEL LATERAL (cosecha del chat de Inspiración; propuesta aprobada
 * por Oscar el 2026-12-01 con sus recomendaciones 1 a 8): la puerta es
 * una manija pequeña en el borde izquierdo — en horizontal es la puerta
 * importante, porque el gesto del borde pelea con el «atrás» del
 * sistema — y el panel es de toda la app, no solo de Central. La manija
 * duerme casi invisible sin avisos y despierta con su número en el
 * tinte del acento, sin rojo de alarma (recomendación 5). El panel
 * nunca se abre solo y nunca parpadea (recomendación 8): solo cambia el
 * número. Adentro, los avisos van por vencimiento (recomendación 4) en
 * sus tarjetas hundidas, con la fila de salud del oído arriba cuando la
 * carcasa puede decirla (para distinguir el silencio sano del silencio
 * roto), la papelera con deshacer al fondo, y nada de Ajustes ni de
 * comandos: eso ya tiene sus puertas.
 */
/* EL WIDGET MAYOR DE LA VENTANA (idea de Oscar, 2026-12-06,
 * aclarada por él el mismo día): la ventana lateral no es una
 * lista con botones — ABAJO, sobre la zona del pie, lleva un widget
 * pensado como el de ahorros de Central pero para esta ventana:
 * dice lo próximo que vence con su monto, cuánto sale esta semana
 * y cuántos borradores esperan, con su puerta a la Bandeja. Nace
 * solo con contenido (la doctrina de las vitrinas); los tres
 * oficios de la bandeja del pie quedan debajo de él. */
/* La fecha en palabras de persona, una sola voz para el widget y
 * para las filas: hoy, mañana, o el día con su mes corto. La fecha
 * de máquina (2026-12-07) no aparece en ninguna superficie. */
function whenWord(iso: string, lang: string): string {
  const today = todayIso();
  if (iso === today) return L(lang, "hoy", "today");
  if (iso < today) return L(lang, "ya venció", "overdue");
  const t = new Date(`${today}T12:00:00`);
  t.setDate(t.getDate() + 1);
  const tm = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  if (iso === tm) return L(lang, "mañana", "tomorrow");
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-NI", { day: "numeric", month: "short" }).format(new Date(`${iso}T12:00:00`));
}

/* Los títulos guardados de los avisos traen la fecha en ISO; al
 * mostrarlos fuera de la ventana se reescriben en voz humana (fallo de
 * Oscar, 2026-12-06): en Central, superficie operativa, sin año; en el
 * área de descarte, que es registro, con su año. */
function humanTitle(title: string, lang: string, withYear: boolean): string {
  return title.replace(/\d{4}-\d{2}-\d{2}/g, (iso) =>
    new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-NI",
      withYear ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" },
    ).format(new Date(`${iso}T12:00:00`)));
}

function PanelHero({ ledger, lang, onDrafts }: { ledger: LedgerState; lang: Lang; onDrafts: () => void }) {
  const dues = duesWindow(ledger, 7);
  const drafts = (ledger.drafts ?? []).filter((d) => d.kind === "line");
  if (!dues.length && !drafts.length) return null;
  const next = dues[0];
  const disp = ledger.settings.display;
  const weekTotal = dues.reduce((s, d) => s + (d.amt ?? 0), 0);
  const when = (iso: string) => whenWord(iso, lang);
  return (
    <section className="panel-hero">
      {next ? (
        <>
          <span className="panel-hero-top">
            <span className="panel-hero-seal"><Mark bold /></span>
            <span className="panel-hero-lab">{L(lang, "Lo próximo", "Next up")}</span>
          </span>
          <div className="panel-hero-row">
            <strong className="panel-hero-name">{next.name}</strong>
            {next.amt !== null ? <strong className="panel-hero-amt num">{formatMoney(next.amt, disp, lang)}</strong> : null}
          </div>
          {/* INTEGRACIÓN DE CANON (2026-12-06): con el vencimiento
              ya pasado, la palabra de whenWord es «ya venció» y la
              línea no puede decir «Vence ya venció» — el vencido se
              nombra solo, sin el «Vence» delante. */}
          <p className="panel-hero-when">{next.on < todayIso() ? L(lang, "Ya venció", "Overdue") : `${L(lang, "Vence", "Due")} ${when(next.on)}`}</p>
          {dues.length > 1 ? (
            <p className="panel-hero-when">{L(lang, `Esta semana salen ${dues.length} pagos`, `${dues.length} payments this week`)}: <span className="num">{formatMoney(weekTotal, disp, lang)}</span></p>
          ) : null}
        </>
      ) : null}
      {drafts.length ? (
        <button type="button" className="panel-hero-door" onClick={onDrafts}>
          {L(lang, `${drafts.length} ${drafts.length === 1 ? "borrador espera" : "borradores esperan"} tu revisión`, `${drafts.length} ${drafts.length === 1 ? "draft is" : "drafts are"} waiting for your review`)}
        </button>
      ) : null}
    </section>
  );
}

export function FaroPanel() {
  const { session, lang, commit, setUi } = useFaro();
  // La hoja vive en dos tiempos (petición de Oscar, 2026-12-06):
  // `render` la mantiene montada mientras dura la salida y `closing`
  // le pone la clase que la anima hacia fuera; abrir y cerrar son
  // transiciones, no cortes.
  const [render, setRender] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef(0);
  const openPanel = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setClosing(false);
    setRender(true);
  }, []);
  const closePanel = useCallback(() => {
    setClosing(true);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => { setRender(false); setClosing(false); }, 290);
  }, []);
  const closePanelRef = useRef(closePanel);
  closePanelRef.current = closePanel;
  // La puerta del widget a la Bandeja: cierra la ventana y abre la
  // hoja de revisión en Central (la TrayCard escucha «faro-open»).
  const goDrafts = useCallback(() => {
    closePanelRef.current();
    setUi({ section: "desk" });
    window.setTimeout(() => window.dispatchEvent(new CustomEvent("faro-open", { detail: "tray" })), 60);
  }, [setUi]);
  const [form, setForm] = useState<null | "mine" | "draft" | "pause">(null);
  const [tick, setTick] = useState(0);
  // El descarte por deslizamiento pide su ventana de confirmación
  // antes de mover el aviso al área de descarte (fallo de Oscar,
  // 2026-12-06: deslizar a la derecha, tras ventana de confirmación).
  const [confirmAviso, setConfirmAviso] = useState<Aviso | null>(null);
  const doDiscard = () => {
    if (!confirmAviso) return;
    if (confirmAviso.kind === "mine") removeCustomAviso(confirmAviso.id.slice(5));
    else trashAviso(confirmAviso.id);
    setConfirmAviso(null);
    refresh();
  };
  const refresh = () => setTick((n) => n + 1);
  const avisos = useMemo(() => (session ? buildAvisos(session.ledger, lang) : []), [session, lang, render, tick]);
  const trashed = trashedIds();
  const visible = avisos.filter((a) => !trashed.includes(a.id));
  const pins = pinnedIds();
  const inTrash = avisos.filter((a) => trashed.includes(a.id));
  const bridge = native();
  const earOn = inAndroidApp() && bridge?.noticesState ? (() => { try { return bridge.noticesState() === "granted"; } catch { return false; } })() : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closePanelRef.current(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // El botón de atrás cierra la hoja antes de tocar la app (orden de
  // Oscar, 2026-12-06: «que el atrás cierre la ventana de avisos, no
  // la app»). La puerta es la de la casa: el proveedor, antes de
  // retroceder un lugar o preguntar la salida, lanza el evento
  // cancelable «faro-back»; quien lo cancela se queda con ese atrás.
  // Con la hoja abierta, el panel lo cancela y se cierra; con la hoja
  // cerrada, no toca nada y el atrás sigue su camino normal.
  const renderRef = useRef(false);
  renderRef.current = render;
  useEffect(() => {
    const onBack = (e: Event) => {
      if (!renderRef.current) return;
      e.preventDefault();
      closePanelRef.current();
    };
    window.addEventListener("faro-back", onBack);
    return () => window.removeEventListener("faro-back", onBack);
  }, []);

  /* EL ASIENTO DE LA PERILLA, ANCLADO (integración de Canon de la
   * entrega de la Ventana, 2026-12-06): la perilla se sienta
   * centrada sobre la línea divisoria del chrome superior — la
   * línea pasa por el centro de la burbuja. En el banco la línea
   * medía 109px y el CSS trae ese 91px de nacimiento, pero en el
   * aparato la altura del encabezado varía con el área segura:
   * el asiento se MIDE del divisor vivo (el borde inferior de
   * .top-chrome menos la mitad del punto, 18px).
   * OLA 667 (orden de Oscar, 2026-12-06, con capturas: la perilla
   * «no sabe cómo comportarse y termina moviéndose erráticamente»):
   * la medición corría una vez por segundo mientras el chrome se
   * desliza cuadro a cuadro con su propio lazo — la perilla quedaba
   * atrás y luego brincaba a la nueva posición, y cuando el chrome
   * se escondía entero la guardia bottom > 0 la dejaba varada a
   * mitad de pantalla. La cura: el asiento sigue al divisor vivo
   * paso a paso y se escribe solo cuando el número entero cambia;
   * la perilla sube con la divisora al bajar y baja con ella al
   * subir, sin saltos, y se va con ella cuando el chrome se
   * esconde. Sin chrome a la vista, manda el número del CSS.
   * La primera versión de esta cura medía en un lazo de cuadros
   * propio y el banco la cazó un cuadro atrás del deslizamiento
   * (46px en el pico): el asiento se engancha ahora al estilo mismo
   * del chrome con un observador — el chrome se mueve escribiendo
   * su transform, y la perilla se remide en el mismo instante, antes
   * de que el cuadro se pinte. El reloj de un segundo queda solo
   * como red: reengancha el observador si el chrome se remonta y
   * cubre lo que no pasa por su estilo. */
  const handleRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    let last = Number.NaN;
    let observed: Element | null = null;
    let mo: MutationObserver | null = null;
    const place = () => {
      const el = handleRef.current;
      const chrome = document.querySelector(".top-chrome");
      if (!el || !chrome) return;
      const top = Math.round(chrome.getBoundingClientRect().bottom - 18);
      if (top !== last) { last = top; el.style.top = `${top}px`; }
    };
    const watch = () => {
      const chrome = document.querySelector(".top-chrome");
      if (chrome !== observed) {
        mo?.disconnect();
        mo = null;
        observed = chrome;
        if (chrome && typeof MutationObserver !== "undefined") {
          mo = new MutationObserver(place);
          mo.observe(chrome, { attributes: true, attributeFilter: ["style"] });
        }
      }
      place();
    };
    watch();
    const t = setInterval(watch, 1000);
    window.addEventListener("resize", watch);
    return () => { clearInterval(t); window.removeEventListener("resize", watch); mo?.disconnect(); };
  }, []);

  /* LAS PUERTAS DEL GESTO (ola 667, propuesta de Oscar, 2026-12-06):
   * la perilla deja de ser la única puerta de la ventana. Un
   * deslizamiento que nace en el borde izquierdo de la pantalla y
   * corre a la derecha abre la ventana desde cualquier página — el
   * panel vive montado en la carcasa, no subordinado a Central — y
   * un jalón a la izquierda sobre la hoja la cierra siguiendo el
   * dedo. La ✕ y el atrás de la 662 se quedan.
   *
   * ENMIENDA DE LA FRANJA (ola 669, orden de Oscar, 2026-12-06):
   * la franja de nacimiento de 24px era inalcanzable en su
   * teléfono — esa franja es del sistema (el gesto de atrás de
   * Samsung) y de las asas de One Hand Operation+, que tuvo que
   * apagar; el desliz abría una vez y no se podía repetir. La
   * franja se ensancha a los primeros 84px: ahí dentro ni el
   * sistema ni las asas reclaman nada y el gesto es entero de la
   * app. A cambio el viaje sube a 64px con dominio horizontal
   * más estricto, y un dedo que nace sobre una fila con
   * desplazamiento lateral propio (la de bolsillos de Ahorros)
   * es de esa fila: la ventana no se abre. */
  useEffect(() => {
    let start: { x: number; y: number } | null = null;
    const inHScroller = (el: EventTarget | null): boolean => {
      let n = el instanceof Element ? el : null;
      while (n && n !== document.body) {
        const s = getComputedStyle(n);
        if ((s.overflowX === "auto" || s.overflowX === "scroll") && n.scrollWidth > n.clientWidth + 1) return true;
        n = n.parentElement;
      }
      return false;
    };
    const onStart = (e: TouchEvent) => {
      if (renderRef.current || e.touches.length !== 1) { start = null; return; }
      const t = e.touches[0];
      start = t.clientX <= 84 && !inHScroller(e.target) ? { x: t.clientX, y: t.clientY } : null;
    };
    const onMove = (e: TouchEvent) => {
      if (!start) return;
      const t = e.touches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (dx >= 64 && dx > Math.abs(dy) * 1.8) { start = null; openPanel(); }
      else if (Math.abs(dy) > 28 || dx < -8) start = null;
    };
    const onEnd = () => { start = null; };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [openPanel ]);

  /* El jalón de cierre corre sobre LA HOJA ENTERA (.panel-sheet):
   * su fondo, su borde y su sombra viajan con el contenido, como una
   * ventana. Hasta la 681 corría sobre la envoltura interior y Oscar
   * lo falló desde su teléfono (2026-12-07): «se desliza el contenido,
   * no la ventana completa, como debería». Para que el transform del
   * dedo mande tras la entrada, la animación de entrada llena solo
   * hacia atrás (backwards, en panel.css): al terminar no retiene
   * ningún transform y el estilo en línea es el que vale. Si el jalón
   * pasa de 72px, el cierre de la casa toma la salida: su animación
   * nace del punto exacto donde el dedo soltó (su «from» implícito es
   * el transform vigente) y desmonta a su tiempo; si no llega, la hoja
   * regresa a su sitio. La ventana de confirmación del descarte queda
   * fuera del gesto: su toque es el suyo. */
  const sheetRef = useRef<HTMLElement | null>(null);
  const sheetDrag = useRef<{ x: number; y: number; dx: number; live: boolean } | null>(null);
  const onSheetTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) { sheetDrag.current = null; return; }
    if ((e.target as HTMLElement).closest(".panel-confirm-scrim")) { sheetDrag.current = null; return; }
    const t = e.touches[0];
    sheetDrag.current = { x: t.clientX, y: t.clientY, dx: 0, live: false };
  };
  const onSheetTouchMove = (e: React.TouchEvent) => {
    const d = sheetDrag.current;
    const el = sheetRef.current;
    if (!d || !el) return;
    const t = e.touches[0];
    const dx = t.clientX - d.x;
    const dy = t.clientY - d.y;
    if (!d.live) {
      if (dx < -10 && Math.abs(dx) > Math.abs(dy)) { d.live = true; el.style.transition = "none"; }
      else if (Math.abs(dy) > 10 || dx > 10) { sheetDrag.current = null; return; }
      else return;
    }
    d.dx = Math.max(-el.offsetWidth, Math.min(0, dx));
    el.style.transform = `translateX(${d.dx}px)`;
  };
  const onSheetTouchEnd = () => {
    const d = sheetDrag.current;
    const el = sheetRef.current;
    sheetDrag.current = null;
    if (!d || !el || !d.live) return;
    if (d.dx <= -72) {
      // La salida es de la casa: su animación nace donde el dedo soltó
      // y el transform en línea queda bajo ella hasta el desmonte.
      el.style.transition = "";
      closePanelRef.current();
    } else {
      el.style.transition = "transform .25s ease";
      el.style.transform = "";
      window.setTimeout(() => { if (sheetRef.current) sheetRef.current.style.transition = ""; }, 280);
    }
  };

  /* LA TARJETA DEL FIJAR (ola 667, orden de Oscar, 2026-12-06): al
   * fijar un aviso, una tarjeta centrada dice a dónde fue — queda
   * arriba de todo en Central — y se queda unos 3-4 segundos antes
   * de irse sola. Tarjeta de la casa, no cintillo: su icono en el
   * cuadro de tinte, junto al título, y cada dato una sola vez. */
  const [pinCard, setPinCard] = useState<null | "in" | "out">(null);
  const pinTimer = useRef(0);
  const showPinCard = useCallback(() => {
    window.clearTimeout(pinTimer.current);
    setPinCard("in");
    pinTimer.current = window.setTimeout(() => {
      setPinCard("out");
      pinTimer.current = window.setTimeout(() => setPinCard(null), 320);
    }, 3400);
  }, []);

  // El aviso mío a su momento: con el permiso dado, suena como
  // notificación mientras la app está abierta (la programada con la
  // app cerrada es trabajo de la carcasa, asentado en la entrega).
  useEffect(() => {
    const check = () => {
      if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
      let seen: string[] = [];
      try { seen = JSON.parse(localStorage.getItem("faro-avisos-notified") || "[]"); } catch { /* lista nueva */ }
      const now = Date.now();
      for (const c of customAvisos()) {
        const mark = `${c.id}@${c.day}`;
        if (customDueAt(c) <= now && !seen.includes(mark)) {
          try { new Notification("Faro", { body: c.text }); } catch { /* el aparato decide */ }
          seen = [...seen, mark];
        }
      }
      try { localStorage.setItem("faro-avisos-notified", JSON.stringify(seen.slice(-50))); } catch { /* ignore */ }
    };
    check();
    const t = setInterval(check, 30000);
    return () => clearInterval(t);
  }, []);

  if (!session) return null;
  return (
    <>
      <button
        type="button"
        ref={handleRef}
        className={`panel-handle${visible.length ? " has-count" : ""}`}
        data-anchor="panel-handle"
        aria-label={L(lang, `Abrir el panel de avisos (${visible.length})`, `Open the notices panel (${visible.length})`)}
        onClick={openPanel}
      >
        <Bell aria-hidden className="size-4" />
        {visible.length ? <span className="panel-count num">{visible.length}</span> : null}
      </button>
      {render ? (
        <div className={`panel-veil${closing ? " is-closing" : ""}`} role="presentation" onClick={closePanel}>
          <aside className="panel-sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-label={L(lang, "Panel de avisos", "Notices panel")} onClick={(e) => e.stopPropagation()}
            onTouchStart={onSheetTouchStart} onTouchMove={onSheetTouchMove} onTouchEnd={onSheetTouchEnd} onTouchCancel={onSheetTouchEnd}>
           <div className="panel-sheet-in">
            <div className="panel-head">
              <h2 className="serif">{L(lang, "Avisos", "Notices")}</h2>
              {visible.length ? <span className="panel-count-chip num">{visible.length}</span> : null}
              <button type="button" className="panel-x" aria-label={L(lang, "Cerrar", "Close")} onClick={closePanel}><X aria-hidden /></button>
            </div>
           <div className="panel-scroll">
            {earOn !== null ? (
              <p className="panel-ear">
                <span className="panel-ear-dot" data-on={earOn} aria-hidden />
                <span>{earOn
                  ? L(lang, "El oído de notificaciones está escuchando: los borradores caen en la bandeja.", "The notification ear is listening: drafts land in the tray.")
                  : L(lang, "El oído de notificaciones está apagado: el silencio aquí es el esperado.", "The notification ear is off: the silence here is the expected one.")}</span>
              </p>
            ) : null}
            <div className="panel-list">
              {visible.length === 0 ? (
                <p className="panel-empty">{avisosPausedUntil() && (avisosPausedUntil() as string) >= todayIso()
                  ? L(lang, `Los avisos están en pausa hasta el ${avisosPausedUntil()}.`, `Notices are paused until ${avisosPausedUntil()}.`)
                  : L(lang, "Nada pendiente. Cuando algo necesite tus ojos, caerá aquí.", "Nothing pending. When something needs your eyes, it will land here.")}</p>
              ) : (
                <>
                  <p className="panel-swipe-hint">{L(lang, "Desliza un aviso a la derecha para descartarlo.", "Swipe a notice right to dismiss it.")}</p>
                  {visible.map((a) => (
                    <AvisoRow key={a.id} a={a} lang={lang} pinned={pins.includes(a.id)} onChange={refresh} onSwipe={() => setConfirmAviso(a)} onPinned={showPinCard} />
                  ))}
                </>
              )}
            </div>
            {inTrash.length ? (
              <div className="panel-trash">
                <h3>{L(lang, "Área de descarte", "Discard area")}</h3>
                <p className="panel-trash-note">{L(lang, "Se vacía sola a los 7 días.", "It empties itself after 7 days.")}</p>
                {inTrash.map((a) => (
                  <div key={a.id} className="panel-trash-row">
                    <span className="panel-row-name">{humanTitle(a.title, lang, true)}</span>
                    <button type="button" className="panel-act is-quiet" onClick={() => { restoreAviso(a.id); refresh(); }}>
                      <Undo2 aria-hidden /> {L(lang, "Volver", "Restore")}
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
           </div>
            <div className="panel-footzone">
              <PanelHero ledger={session.ledger} lang={lang} onDrafts={goDrafts} />
              <PanelFoot lang={lang} form={form} setForm={setForm} pausedUntil={avisosPausedUntil()} onChange={refresh} currency={session.ledger.settings.display}
                onDraft={(d) => commit((s) => addDrafts(s, [d]), L(lang, "Borrador desde el panel", "Draft from the panel"))} />
            </div>
            {confirmAviso ? (
              <div className="panel-confirm-scrim" role="presentation" onClick={() => setConfirmAviso(null)}>
                <div className="panel-confirm" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                  {/* El icono de descarte junto a la pregunta
                      (Oscar, 2026-12-06: «su icono de descarte
                      junto a la pregunta. Por eso es que se ve
                      vacío»): la ventana lleva su cara, el mismo
                      cuadro de tinte de las filas de aviso. */}
                  <div className="panel-confirm-head">
                    <span className="panel-row-ic"><Trash2 aria-hidden /></span>
                    <p>{confirmAviso.kind === "mine"
                      ? L(lang, "¿Borrar tu aviso?", "Delete your notice?")
                      : L(lang, "¿Descartar este aviso?", "Dismiss this notice?")}</p>
                  </div>
                  {/* La ayuda necesaria (Oscar, 2026-12-06): la ventana
                      dice DÓNDE queda lo descartado, para que nadie
                      pierda algo y no lo encuentre en toda la app.
                      No repite la pregunta: trae el dato nuevo, el
                      lugar y su nombre exacto. */}
                  <p className="panel-confirm-where">{confirmAviso.kind === "mine"
                    ? L(lang, "Es tuyo y se borra del todo: no va al área de descarte.", "It is yours and it is deleted for good: it does not go to the discard area.")
                    : L(lang, "Lo encuentras en el área de descarte, al final de esta ventana.", "You will find it in the discard area, at the end of this window.")}</p>
                  <div className="panel-confirm-row">
                    <button type="button" className="panel-act is-quiet" onClick={() => setConfirmAviso(null)}>{L(lang, "Cancelar", "Cancel")}</button>
                    <button type="button" className="panel-act" onClick={doDiscard}>{confirmAviso.kind === "mine" ? L(lang, "Borrar", "Delete") : L(lang, "Descartar", "Dismiss")}</button>
                  </div>
                </div>
              </div>
            ) : null}
           </div>
          </aside>
        </div>
      ) : null}
      {pinCard ? (
        <div className={`panel-pin-card${pinCard === "out" ? " is-out" : ""}`} role="status">
          <span className="panel-pin-card-ic"><Pin aria-hidden /></span>
          <span className="panel-pin-card-main">
            <b>{L(lang, "Aviso fijado", "Notice pinned")}</b>
            <span>{L(lang, "Queda arriba de todo en Central.", "It sits at the very top of Desk now.")}</span>
          </span>
        </div>
      ) : null}
    </>
  );
}

function AvisoRow({ a, lang, pinned, onChange, onSwipe, onPinned }: { a: Aviso; lang: string; pinned: boolean; onChange: () => void; onSwipe: () => void; onPinned: () => void }) {
  const [full, setFull] = useState(false);
  // EL DESCARTE ES UN GESTO (fallo de Oscar, 2026-12-06): se desliza
  // la fila a la derecha y la ventana de confirmación pregunta antes
  // de moverla al área de descarte. Sin botón de texto: fijar es
  // solo el icono del clip, el estándar que todos usan.
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const dragEnd = useRef(0);
  const dxNow = useRef(0);
  const [dx, setDx] = useState(0);
  const [snap, setSnap] = useState(false);
  const swipeHandlers = {
    onPointerDown: (e: React.PointerEvent) => { if (e.button !== 0) return; drag.current = { x: e.clientX, moved: false }; dxNow.current = 0; setSnap(false); },
    onPointerMove: (e: React.PointerEvent) => {
      if (!drag.current) return;
      const d = e.clientX - drag.current.x;
      if (d > 6) drag.current.moved = true;
      dxNow.current = Math.max(0, Math.min(d, 150));
      setDx(dxNow.current);
    },
    onPointerUp: () => {
      if (!drag.current) return;
      const wasDrag = drag.current.moved;
      const wasDx = dxNow.current;
      drag.current = null;
      dxNow.current = 0;
      setSnap(true);
      if (wasDx > 88) onSwipe();
      if (wasDrag) dragEnd.current = Date.now();
      setDx(0);
      window.setTimeout(() => setSnap(false), 280);
    },
    onPointerCancel: () => { drag.current = null; setSnap(true); setDx(0); },
    onClickCapture: (e: React.MouseEvent) => { if (Date.now() - dragEnd.current < 350 && dragEnd.current > 0) { e.preventDefault(); e.stopPropagation(); dragEnd.current = 0; } },
  };
  // REDISEÑO (2026-12-05): el pago presenta como las filas de la casa —
  // el nombre y la cifra en la línea de arriba, la fecha callada
  // debajo. El título del aviso trae «Vence el …: Nombre» en una sola
  // frase; aquí se parte en su fecha y su nombre, sin tocar la cuenta.
  const dueParts = a.kind === "due" && /^[$C]/.test(a.body) ? a.title.split(/: (.+)/) : null;
  const iso = a.kind === "due" ? (a.title.match(/\d{4}-\d{2}-\d{2}/) || [null])[0] : null;
  const KindIcon = a.kind === "due" ? CalendarClock : a.kind === "drafts" ? Inbox : a.kind === "mine" ? PenLine : ScrollText;
  const pinBtn = a.pinnable ? (
    pinned ? (
      <button type="button" className="panel-act is-icon" aria-label={L(lang, "Desfijar", "Unpin")} onClick={() => { unpinAviso(a.id); onChange(); }}>
        <PinOff aria-hidden />
      </button>
    ) : (
      <button type="button" className="panel-act is-icon" aria-label={L(lang, "Fijar en Central", "Pin on Desk")} onClick={() => { if (pinAviso(a.id)) { onChange(); onPinned(); } else setFull(true); }}>
        <Pin aria-hidden />
      </button>
    )
  ) : null;
  return (
    <div className={`panel-row${dx > 0 ? " is-swiping" : ""}`} data-anchor={`aviso-${a.kind}`} {...swipeHandlers}
      style={dx > 0 || snap ? { transform: dx ? `translateX(${dx}px)` : undefined, transition: snap ? "transform .25s ease" : undefined } : undefined}>
      <span className="panel-row-ic"><KindIcon aria-hidden /></span>
      <span className="panel-row-main">
        {dueParts && dueParts.length > 1 ? (
          <>
            <span className="panel-row-top">
              <span className="panel-row-name">{dueParts[1]}</span>
              <b className="panel-row-amt num">{a.body}</b>
            </span>
            <span className="panel-row-bot">
              <span className="panel-row-when">{iso ? `${L(lang, "Vence", "Due")} ${whenWord(iso, lang)}` : dueParts[0]}</span>
              {pinBtn}
            </span>
          </>
        ) : (
          <>
            <span className="panel-row-top">
              <span className="panel-row-name">{a.title}</span>
            </span>
            <span className="panel-row-body">{a.body}</span>
            {pinBtn ? <span className="panel-row-bot"><span />{pinBtn}</span> : null}
          </>
        )}
        {full ? <span className="panel-row-note">{L(lang, "Ya hay tres avisos fijados en Central: desfija uno para fijar este.", "Three notices are already pinned on Desk: unpin one to pin this one.")}</span> : null}
      </span>
    </div>
  );
}

/**
 * LOS FIJADOS EN CENTRAL (la idea de Oscar del 2026-12-01: fijar un
 * aviso en Central como una nota en el escritorio): una fila delgada
 * por aviso fijado, arriba de Central. Solo la persona fija; la app
 * nunca fija sola. El aviso fijado se va solo cuando su asunto se
 * resuelve (deja de salir de buildAvisos) o con un toque en la ✕.
 */
export function PinnedNotices() {
  const { session, lang } = useFaro();
  const [, setTick] = useState(0);
  if (!session) return null;
  const avisos = buildAvisos(session.ledger, lang);
  const trashed = trashedIds();
  const pins = pinnedIds();
  const shown = avisos.filter((a) => pins.includes(a.id) && !trashed.includes(a.id));
  if (!shown.length) return null;
  return (
    <div className="pinned-stack" data-anchor="pinned-notices">
      {shown.map((a) => (
        <div key={a.id} className="pinned-row">
          <Pin aria-hidden className="size-4" />
          <span className="pinned-title">{humanTitle(a.title, lang, false)}</span>
          <span className="pinned-body">{a.body}</span>
          <button type="button" className="panel-x" aria-label={L(lang, "Desfijar", "Unpin")} onClick={() => { unpinAviso(a.id); setTick((n) => n + 1); }}>
            <X aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}

/**
 * LA BANDEJA DE OFICIOS AL PIE DEL PANEL (plan de envoltorio de Oscar,
 * 2026-12-05: el hueco muerto de la hoja muere por empleo, no por
 * encogimiento): tres oficios permanentes del propio panel que no
 * existen en otra puerta — el aviso mío con su momento y su
 * notificación, el borrador anotado sin salir del panel, y la pausa de
 * avisos con su estado visible. Nada de atajos a lo que ya está a un
 * toque: eso sería rellenar.
 */
function PanelFoot({ lang, form, setForm, pausedUntil, currency, onChange, onDraft }: {
  lang: string;
  form: null | "mine" | "draft" | "pause";
  setForm: (f: null | "mine" | "draft" | "pause") => void;
  pausedUntil: string | null;
  currency: "USD" | "NIO";
  onChange: () => void;
  onDraft: (d: Draft) => void;
}) {
  const paused = !!pausedUntil && pausedUntil >= todayIso();
  const done = () => { setForm(null); onChange(); };
  return (
    <div className="panel-foot">
      {form === "mine" ? <MineForm lang={lang} onDone={done} /> : null}
      {form === "draft" ? <DraftForm lang={lang} currency={currency} onDraft={onDraft} onDone={done} /> : null}
      {form === "pause" ? <PauseForm lang={lang} pausedUntil={pausedUntil} onDone={done} /> : null}
      <div className="panel-foot-row">
        <button type="button" className="panel-foot-btn" aria-pressed={form === "mine"} onClick={() => setForm(form === "mine" ? null : "mine")}>
          <PenLine aria-hidden /> {L(lang, "Aviso mío", "My notice")}
        </button>
        <button type="button" className="panel-foot-btn" aria-pressed={form === "draft"} onClick={() => setForm(form === "draft" ? null : "draft")}>
          <ListPlus aria-hidden /> {L(lang, "Borrador", "Draft")}
        </button>
        <button type="button" className="panel-foot-btn" aria-pressed={form === "pause"} onClick={() => setForm(form === "pause" ? null : "pause")}>
          <BellOff aria-hidden /> {paused ? L(lang, "En pausa", "Paused") : L(lang, "Pausar", "Pause")}
        </button>
      </div>
    </div>
  );
}

function MineForm({ lang, onDone }: { lang: string; onDone: () => void }) {
  const [text, setText] = useState("");
  const [day, setDay] = useState(todayIso());
  const [moment, setMoment] = useState<CustomMoment>("manana");
  const [time, setTime] = useState("09:00");
  const moments: { id: CustomMoment; label: string }[] = [
    { id: "manana", label: L(lang, "Mañana", "Morning") },
    { id: "mediodia", label: L(lang, "Mediodía", "Midday") },
    { id: "noche", label: L(lang, "Noche", "Evening") },
    { id: "hora", label: L(lang, "Una hora", "A time") },
  ];
  const save = () => {
    if (!text.trim()) return;
    addCustomAviso({ id: uid(), text: text.trim(), day, moment, time: moment === "hora" ? time : undefined, createdAt: new Date().toISOString() });
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission().catch(() => undefined);
    }
    onDone();
  };
  return (
    <div className="panel-form">
      <label className="panel-form-lab">{L(lang, "Tu aviso", "Your notice")}
        <input className="panel-input" value={text} onChange={(e) => setText(e.target.value)} placeholder={L(lang, "Llamar al banco el viernes", "Call the bank on Friday")} />
      </label>
      <label className="panel-form-lab">{L(lang, "El día", "The day")}
        <input className="panel-input" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
      </label>
      <div className="panel-chips" role="group" aria-label={L(lang, "El momento", "The moment")}>
        {moments.map((mo) => (
          <button key={mo.id} type="button" className="panel-chip" aria-pressed={moment === mo.id} onClick={() => setMoment(mo.id)}>{mo.label}</button>
        ))}
        {moment === "hora" ? <input className="panel-input panel-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label={L(lang, "La hora", "The time")} /> : null}
      </div>
      <button type="button" className="panel-save" disabled={!text.trim()} onClick={save}>{L(lang, "Guardar el aviso", "Save the notice")}</button>
    </div>
  );
}

function DraftForm({ lang, currency, onDraft, onDone }: { lang: string; currency: "USD" | "NIO"; onDraft: (d: Draft) => void; onDone: () => void }) {
  const [concept, setConcept] = useState("");
  const [amount, setAmount] = useState("");
  const [sign, setSign] = useState<"in" | "out">("out");
  const save = () => {
    if (!concept.trim()) return;
    const n = parseFloat(amount.replace(",", "."));
    onDraft({
      id: uid(), source: "panel", kind: "line", raw: concept.trim(),
      createdAt: new Date().toISOString(), day: todayIso(), sign,
      amountMinor: Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null,
      currency, concept: concept.trim(), note: "",
      book: sign === "in" ? "income-variable" : "expense-variable",
      unsure: [], missing: [],
    });
    onDone();
  };
  return (
    <div className="panel-form">
      <label className="panel-form-lab">{L(lang, "El movimiento", "The movement")}
        <input className="panel-input" value={concept} onChange={(e) => setConcept(e.target.value)} placeholder={L(lang, "Taxi al centro", "Taxi downtown")} />
      </label>
      <div className="panel-form-line">
        <label className="panel-form-lab">{L(lang, "El monto", "The amount")}
          <input className="panel-input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
        </label>
        <div className="panel-chips" role="group" aria-label={L(lang, "Sale o entra", "Out or in")}>
          <button type="button" className="panel-chip" aria-pressed={sign === "out"} onClick={() => setSign("out")}>{L(lang, "Sale", "Out")}</button>
          <button type="button" className="panel-chip" aria-pressed={sign === "in"} onClick={() => setSign("in")}>{L(lang, "Entra", "In")}</button>
        </div>
      </div>
      <button type="button" className="panel-save" disabled={!concept.trim()} onClick={save}>{L(lang, "Dejarlo en la bandeja", "Leave it in the tray")}</button>
      <p className="panel-form-note">{L(lang, "Queda como borrador: nada entra a tu libro sin que lo revises.", "It stays a draft: nothing enters your book without your review.")}</p>
    </div>
  );
}

function PauseForm({ lang, pausedUntil, onDone }: { lang: string; pausedUntil: string | null; onDone: () => void }) {
  const paused = !!pausedUntil && pausedUntil >= todayIso();
  const week = () => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  return (
    <div className="panel-form">
      {paused ? (
        <>
          <p className="panel-form-note">{L(lang, `Los avisos están en pausa hasta el ${pausedUntil}.`, `Notices are paused until ${pausedUntil}.`)}</p>
          <button type="button" className="panel-save" onClick={() => { setAvisosPause(null); onDone(); }}>{L(lang, "Reanudar los avisos", "Resume notices")}</button>
        </>
      ) : (
        <div className="panel-form-line">
          <button type="button" className="panel-save" onClick={() => { setAvisosPause(todayIso()); onDone(); }}>{L(lang, "Hoy no", "Not today")}</button>
          <button type="button" className="panel-save" onClick={() => { setAvisosPause(week()); onDone(); }}>{L(lang, "Esta semana no", "Not this week")}</button>
        </div>
      )}
    </div>
  );
}
