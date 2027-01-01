import { dateFmt } from "@/lib/faro/datefmt";
import { useCallback, useEffect, useMemo, useRef, useState, useDeferredValue } from "react";
import { Bell, BellOff, BellRing, CalendarClock, ChevronDown, ChevronUp, Ear, Inbox, ListPlus, LogIn, LogOut, PenLine, PiggyBank, Pin, PinOff, ScrollText, ShieldCheck, Trash2, Undo2, X } from "lucide-react";
import { Mark } from "./icons";
import { useFaro } from "./provider";
import { GuardRows, guardCandidates, useSwipeDismiss } from "./drift-card";
import { Hint } from "./hint";
import { addCustomAviso, avisosPausedUntil, buildAvisos, customAvisos, customDueAt, pinAviso, pinnedIds, removeCustomAviso, restoreAviso, setAvisosPause, trashAviso, trashedIds, unpinAviso, type Aviso, type CustomMoment } from "@/lib/faro/avisos";
import { dueAlerts, dueAlertsHidden } from "@/lib/faro/autopay";
import { DueAlertsCard } from "./due-alerts";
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
  return dateFmt(lang === "en" ? "en-US" : "es-NI", { day: "numeric", month: "short" }).format(new Date(`${iso}T12:00:00`));
}

/* Los títulos guardados de los avisos traen la fecha en ISO; al
 * mostrarlos fuera de la ventana se reescriben en voz humana (fallo de
 * Oscar, 2026-12-06): en Central, superficie operativa, sin año; en el
 * área de descarte, que es registro, con su año. */
function humanTitle(title: string, lang: string, withYear: boolean): string {
  return title.replace(/\d{4}-\d{2}-\d{2}/g, (iso) =>
    dateFmt(lang === "en" ? "en-US" : "es-NI",
      withYear ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" },
    ).format(new Date(`${iso}T12:00:00`)));
}

function PanelHero({ ledger, lang, onDrafts }: { ledger: LedgerState; lang: Lang; onDrafts: () => void }) {
  const dues = duesWindow(ledger, 7);
  const drafts = (ledger.drafts ?? []).filter((d) => d.kind === "line");
  /* 2026-12-09 (fallo de Oscar): Lo próximo se pliega. Plegada
   * ahorra el espacio de abajo y sigue diciendo lo valioso en una
   * sola línea — qué es, cuánto es y cuándo — sin puntos
   * suspensivos: el nombre va entero y la línea se compone de
   * piezas cortas. Nace plegada y queda como la persona la deje. */
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem("faro-hero-open") === "1"; } catch { return false; }
  });
  if (!dues.length && !drafts.length) return null;
  const next = dues[0];
  const disp = ledger.settings.display;
  const weekTotal = dues.reduce((s, d) => s + (d.amt ?? 0), 0);
  const when = (iso: string) => whenWord(iso, lang);
  const overdue = next ? when(next.on) === L(lang, "ya venció", "overdue") : false;
  const whenLine = next ? (overdue ? L(lang, "Ya venció", "Overdue") : `${L(lang, "Vence", "Due")} ${when(next.on)}`) : "";
  const whenShort = next ? (overdue ? L(lang, "ya venció", "overdue") : `${L(lang, "vence", "due")} ${when(next.on)}`) : "";
  const toggle = () => {
    setOpen((v) => {
      try { localStorage.setItem("faro-hero-open", v ? "0" : "1"); } catch { /* ignore */ }
      return !v;
    });
  };
  return (
    <section className={`panel-hero${next && !open ? " is-folded" : ""}`}>
      {next ? (
        open ? (
          <>
            <button type="button" className="panel-hero-top panel-hero-topbtn" data-anchor="hero-fold" onClick={toggle} aria-label={L(lang, "Plegar lo próximo", "Fold next up")}>
              <span className="panel-hero-seal"><Mark bold /></span>
              <span className="panel-hero-lab">{L(lang, "Lo próximo", "Next up")}</span>
              <ChevronUp aria-hidden className="panel-hero-chev" />
            </button>
            <div className="panel-hero-row">
              <strong className="panel-hero-name">{next.name}</strong>
              {next.amt !== null ? <strong className="panel-hero-amt num">{formatMoney(next.amt, disp, lang)}</strong> : null}
            </div>
            <p className="panel-hero-when">{whenLine}</p>
            {dues.length > 1 ? (
              <p className="panel-hero-when">{L(lang, `Esta semana salen ${dues.length} pagos`, `${dues.length} payments this week`)}: <span className="num">{formatMoney(weekTotal, disp, lang)}</span></p>
            ) : null}
          </>
        ) : (
          <button type="button" className="panel-hero-fold" data-anchor="hero-fold" onClick={toggle} aria-label={L(lang, "Desplegar lo próximo", "Unfold next up")}>
            <span className="panel-hero-seal"><Mark bold /></span>
            <span className="panel-hero-fold-name">{next.name}</span>
            {next.amt !== null ? <span className="panel-hero-fold-amt num">{formatMoney(next.amt, disp, lang)}</span> : null}
            <span className="panel-hero-dot" aria-hidden>·</span>
            <span className="panel-hero-fold-when">{whenShort}</span>
            <ChevronDown aria-hidden className="panel-hero-chev" />
          </button>
        )
      ) : null}
      {drafts.length ? (
        <button type="button" className="panel-hero-door" onClick={onDrafts}>
          {L(lang, `${drafts.length} ${drafts.length === 1 ? "borrador espera" : "borradores esperan"} tu revisión`, `${drafts.length} ${drafts.length === 1 ? "draft is" : "drafts are"} waiting for your review`)}
        </button>
      ) : null}
    </section>
  );
}

/* LA GUARDIA TAMBIÉN VIGILA LA CASA (fallo de Oscar, 2026-12-09):
 * lo que no funciona como debería, o lo que una regla del propio
 * usuario dejó en silencio, se reporta en En guardia — como
 * episodio, nunca como aviso permanente ni pasivo: aparece
 * mientras la condición vive, trae su puerta en la misma bandeja
 * cuando la puerta existe (la pausa se quita ahí mismo, o el
 * usuario quedaría perdido después de pausar), su equis lo calla
 * por este mes y desaparece solo cuando la condición se arregla. */
type HouseFinding = {
  id: "oido" | "pausa" | "permiso";
  title: string;
  text: string;
  door?: { label: string; run: () => void };
};

function houseMuted(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem("faro-house-muted") || "{}") as Record<string, string>; } catch { return {}; }
}

function houseFindings(lang: Lang, refresh: () => void): HouseFinding[] {
  const out: HouseFinding[] = [];
  const month = todayIso().slice(0, 7);
  const muted = houseMuted();
  const live = (id: string) => muted[id] !== month;
  /* El oído (solo la carcasa de Android): si no oye, los
   * borradores de las notificaciones no caen en la bandeja y el
   * silencio parece normal. Su puerta SÍ existe en el puente:
   * requestNotices abre la pantalla del sistema que lo concede
   * (la misma puerta de Ajustes → Avisos, con sus mismas
   * palabras). Fallo de Oscar, 2026-12-09: la nota sin atajo era
   * media nota; la bandeja lleva la puerta en la misma bandeja.
   * En cáscaras sin ese método no se promete nada: la bandeja
   * dice dónde se enciende y no trae botón. */
  const bridge = native();
  if (inAndroidApp() && bridge?.noticesState && live("oido")) {
    let granted = true;
    try { granted = bridge.noticesState() === "granted"; } catch { granted = true; }
    if (!granted) {
      out.push({
        id: "oido",
        title: L(lang, "El oído de notificaciones", "The notification ear"),
        text: L(lang,
          "Está apagado: los borradores de tus notificaciones no caen en la bandeja.\nSe enciende en los ajustes del teléfono, en el acceso a notificaciones de Faro.",
          "It is off: drafts from your notifications do not land in the tray.\nIt is turned on in the phone settings, in Faro's notification access."),
        door: bridge?.requestNotices ? {
          label: L(lang, "Abrir los ajustes del sistema", "Open the system settings"),
          run: () => { try { bridge.requestNotices?.(); } catch { /* ignore */ } window.setTimeout(refresh, 900); },
        } : undefined,
      });
    }
  }
  /* La pausa: la regla del usuario que deja la ventana en
   * silencio. Su puerta vive en la misma bandeja: «Reanudar los
   * avisos» ahí mismo, o no habría cómo volver. */
  const paused = avisosPausedUntil();
  if (paused && paused >= todayIso() && live("pausa")) {
    const fecha = dateFmt(lang === "en" ? "en-US" : "es-NI", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${paused}T12:00:00`));
    out.push({
      id: "pausa",
      title: L(lang, "Avisos en pausa", "Notices paused"),
      text: L(lang,
        `Tus avisos están en pausa hasta el ${fecha}.\nMientras dure la pausa, esta ventana no anuncia nada nuevo.`,
        `Your notices are paused until ${fecha}.\nWhile the pause lasts, this window announces nothing new.`),
      door: { label: L(lang, "Reanudar los avisos", "Resume notices"), run: () => { setAvisosPause(null); refresh(); } },
    });
  }
  /* El permiso (la web): sin él, los avisos propios con hora no
   * suenan. Solo se reporta si la persona usa avisos con hora. */
  if (!inAndroidApp() && typeof Notification !== "undefined" && Notification.permission === "default" && customAvisos().length > 0 && live("permiso")) {
    out.push({
      id: "permiso",
      title: L(lang, "Avisos sin permiso", "Notices without permission"),
      text: L(lang,
        "El navegador no tiene permiso para avisarte: tus avisos con hora no van a sonar.\nEl permiso se pide una vez y queda dado.",
        "The browser has no permission to notify you: your timed notices will not sound.\nPermission is asked once and stays granted."),
      door: { label: L(lang, "Dar el permiso", "Grant permission"), run: () => { try { void Notification.requestPermission().then(() => refresh()); } catch { /* el navegador decide */ } } },
    });
  }
  return out;
}

/* Una bandeja de la casa: la placa ámbar de su hallazgo, sus
 * tramos, su puerta cuando la trae y su equis. También se
 * descarta deslizando, como toda bandeja de la guardia (fallo de
 * Oscar, 2026-12-09): el gesto hace lo que su equis. */
function HouseRow({ f, lang, onMute }: { f: HouseFinding; lang: Lang; onMute: (id: string) => void }) {
  const { handlers, style, swiping } = useSwipeDismiss(() => onMute(f.id));
  return (
    <div className={`drift-row${swiping ? " is-swiping" : ""}`} data-anchor="house-row" {...handlers} style={style}>
      <span className="drift-top"><span className="drift-bullet" aria-hidden>•</span><span className="drift-head"><span className="house-plate">{f.id === "oido" ? <Ear aria-hidden /> : f.id === "pausa" ? <BellOff aria-hidden /> : <BellRing aria-hidden />}</span><span className="drift-titles"><span className="drift-concept">{f.title}</span></span></span><button type="button" className="drift-x" data-anchor="house-dismiss" aria-label={L(lang, "No avisar de esto este mes", "Do not flag this again this month")} onClick={() => onMute(f.id)}>
        <X aria-hidden />
      </button></span>
      <span className="drift-detail">{f.text.split("\n").filter(Boolean).map((s, i) => (
        <span key={i} className="drift-seg">{s}</span>
      ))}</span>
      {f.door ? <button type="button" className="drift-act" data-anchor="house-door" onClick={f.door.run}>{f.door.label}</button> : null}
    </div>
  );
}

export function FaroPanel() {
  const { session, lang, names, commit, setUi, has } = useFaro();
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
  /* LA TARJETA QUE DICE «FIJADO» (1.3.667): fijar un aviso lo
   * anuncia con su tarjeta centrada, 3.4s y sale sola. Se perdió
   * en la fusión del Paquete J (la 740 tomó el panel de la copia
   * de diseño, cuya base era anterior) y vuelve en la 752 con el
   * resto de precisiones. */
  const [pinCard, setPinCard] = useState<"" | "in" | "out">("");
  const showPinCard = () => {
    setPinCard("in");
    window.setTimeout(() => setPinCard("out"), 3100);
    window.setTimeout(() => setPinCard(""), 3450);
  };
  const doDiscard = () => {
    if (!confirmAviso) return;
    if (confirmAviso.kind === "mine") removeCustomAviso(confirmAviso.id.slice(5));
    else trashAviso(confirmAviso.id);
    setConfirmAviso(null);
    refresh();
  };
  const refresh = () => setTick((n) => n + 1);
  /* RENDIMIENTO (1.3.851, cura c de la medición 709): el panel
   * se recalcula cuando el LIBRO cambia, no cuando la sesión
   * cambia de identidad — teclear en el Asesor ya no reconstruye
   * avisos, guardia ni hallazgos por tecla. */
  // La campana cuenta sobre todo el libro. Primero se dibuja lo que la persona acaba de hacer; el recuento llega enseguida después.
  const counted = useDeferredValue(session);
  const rev = counted?.ledger.revision ?? 0;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const avisos = useMemo(() => (counted ? buildAvisos(counted.ledger, lang) : []), [rev, lang, render, tick]);
  /* 2026-12-09 (fallo de Oscar): En guardia vive en esta ventana.
   * Sus tarjetas son de esta casa: aparecen cuando hay información
   * y la campana las cuenta, para que nadie tenga que ir hasta el
   * fondo de Central a buscarlas. */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const guard = useMemo(() => (counted ? guardCandidates(counted.ledger, lang, names) : { drift: [], vigilAll: [] }), [rev, lang, names, render, tick]);
  const guardCount = guard.drift.length + guard.vigilAll.length;
  /* 2026-12-28 (Oscar): la tarjeta «Pagos por atender» vive en
   * este panel, tal cual se mostraba en Central — una sola tarjeta,
   * con su nombre, porque los pagos sueltos pierden el hilo. Su
   * presencia manda en el estado vacío: con pagos cerca, el panel
   * no dice «Nada pendiente» aunque no haya avisos sueltos. La
   * cuenta sigue las mismas puertas de la tarjeta (su asiento de
   * modo, su interruptor y su quitada por ahora). */
  const cardShown = !!counted && has("central.due-alerts")
    && counted.ledger.settings.dueAlerts !== false
    && dueAlerts(counted.ledger, todayIso()).length > 0
    && !dueAlertsHidden(counted.ledger, todayIso());
  /* 2026-12-09 (fallo de Oscar): la guardia tiene su propia tarjeta
   * desplegable — para no terminar con una chorrera de información,
   * plegada deja ver por encima lo más valioso (el primer aviso del
   * orden, entero y sin cortar) y su tira anuncia los demás. Nace
   * plegada y queda como la persona la deje. */
  const [guardOpen, setGuardOpen] = useState(() => {
    try { return localStorage.getItem("faro-guard-open") === "1"; } catch { return false; }
  });
  const toggleGuard = () => {
    setGuardOpen((v) => {
      try { localStorage.setItem("faro-guard-open", v ? "0" : "1"); } catch { /* ignore */ }
      return !v;
    });
  };
  /* Los hallazgos de la casa van primero en la guardia: si la
   * casa falla, las lecturas del dinero pueden mentir por
   * silencio. Su cuenta entra en el total de la tarjeta y en el
   * número de la campana. */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const house = useMemo(() => houseFindings(lang, refresh), [lang, render, tick, rev]);
  const guardTotal = house.length + guardCount;
  const muteHouse = (id: string) => {
    try {
      const raw = houseMuted();
      raw[id] = todayIso().slice(0, 7);
      localStorage.setItem("faro-house-muted", JSON.stringify(raw));
    } catch { /* ignore */ }
    refresh();
  };
  /* Los hallazgos de la casa piden la misma confirmación que
   * las bandejas de la guardia (fallo de Oscar, 2026-12-10):
   * su ✕ y su deslizamiento abren la ventana, y el callar se
   * hace al confirmar. */
  const [confirmHouse, setConfirmHouse] = useState<HouseFinding | null>(null);
  const houseRow = (f: HouseFinding) => <HouseRow key={f.id} f={f} lang={lang} onMute={() => setConfirmHouse(f)} />;
  const trashed = useMemo(() => trashedIds(), [tick, render]);
  const visible = avisos.filter((a) => !trashed.includes(a.id));
  const totalCount = visible.length + guardTotal;
  const pins = useMemo(() => pinnedIds(), [tick, render]);
  const inTrash = avisos.filter((a) => trashed.includes(a.id));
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

  /* EL GESTO DE LA VENTANA (olas 1.3.667, 1.3.672, 1.3.682 y
   * 1.3.700): la perilla sigue la divisora del chrome cuadro a
   * cuadro; un desliz desde el lado izquierdo, sin pegarse al
   * borde, abre la ventana en cualquier página; y el jalón a la
   * izquierda la cierra con la hoja entera siguiendo al dedo.
   * ESTE CÓDIGO SE PERDIÓ EN LA INTEGRACIÓN DEL PAQUETE J
   * (1.3.740): la fusión a mano tomó el panel de la copia de
   * diseño, cuya base era anterior a esas olas, y las tres piezas
   * cayeron sin que nadie lo ordenara, mientras el Manual seguía
   * prometiendo el gesto (clase 6). Restaurado en la 1.3.749 tal
   * como vivía en la 1.3.739, leído de su bundle publicado y
   * reconstruido y probado en la copia de diseño. */
  const handleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let lastTop = NaN;
    let lastSlide = NaN;
    let home = NaN; // el borde inferior de la cabecera sin su desliz
    let settle = 0;
    let chrome: HTMLElement | null = null;
    let observer: MutationObserver | null = null;
    let sizes: ResizeObserver | null = null;
    const slideOf = (bar: HTMLElement) => Number(/^translate3d\([^,]+,\s*(-?[\d.]+)px/.exec(bar.style.transform)?.[1] ?? 0);
    /* La campana baja y sube con la cabecera. Medirla en cada cuadro del
     * desliz obligaba al navegador a recalcular la página dos veces por
     * cuadro (leer el borde recién movido, y otra vez por escribir top).
     * El borde se mide en quieto; durante el desliz basta sumarle lo que
     * la propia cabecera dice haber corrido, y la campana viaja como capa. */
    const put = () => {
      const el = handleRef.current;
      if (!el || !chrome || Number.isNaN(home)) return;
      const top = Math.round(home - 18);
      const slide = Math.round(home + slideOf(chrome) - 18) - top;
      if (top !== lastTop) { lastTop = top; el.style.top = `${top}px`; }
      if (slide !== lastSlide) { lastSlide = slide; el.style.translate = slide ? `0 ${slide}px` : ""; }
    };
    const place = () => {
      if (!chrome) return;
      home = chrome.getBoundingClientRect().bottom - slideOf(chrome);
      put();
    };
    const later = () => { window.clearTimeout(settle); settle = window.setTimeout(place, 160); };
    const watch = () => {
      const bar = document.querySelector<HTMLElement>(".top-chrome");
      if (bar !== chrome) {
        observer?.disconnect();
        observer = null;
        sizes?.disconnect();
        sizes = null;
        chrome = bar;
        if (bar && typeof MutationObserver !== "undefined") {
          observer = new MutationObserver(put);
          observer.observe(bar, { attributes: true, attributeFilter: ["style"] });
        }
        if (bar && typeof ResizeObserver !== "undefined") {
          sizes = new ResizeObserver(place);
          sizes.observe(bar);
        }
      }
      place();
    };
    watch();
    /* RENDIMIENTO (1.3.851, cura d): la vigilancia despierta por
     * eventos — resize, orientación, scroll de la cabecera y el
     * MutationObserver de su estilo — y el intervalo queda como
     * respaldo dormido de 15 s, no un pulso por segundo. */
    const iv = window.setInterval(watch, 15000);
    window.addEventListener("resize", watch);
    window.addEventListener("orientationchange", watch);
    document.addEventListener("scroll", later, { capture: true, passive: true });
    return () => { window.clearInterval(iv); window.clearTimeout(settle); window.removeEventListener("resize", watch); window.removeEventListener("orientationchange", watch); document.removeEventListener("scroll", later, { capture: true }); observer?.disconnect(); sizes?.disconnect(); };
  }, []);

  // El desliz que abre: franja de 84px a la izquierda (los
  // primeros 24 son del sistema y de las asas de una mano), solo
  // con la ventana cerrada, y nunca sobre una fila que se
  // desplaza de lado: su desliz sigue siendo suyo.
  useEffect(() => {
    let start: { x: number; y: number } | null = null;
    const inSideScroller = (target: EventTarget | null): boolean => {
      let el = target instanceof Element ? target : null;
      for (; el && el !== document.body; el = el.parentElement) {
        const cs = getComputedStyle(el);
        if ((cs.overflowX === "auto" || cs.overflowX === "scroll") && el.scrollWidth > el.clientWidth + 1) return true;
      }
      return false;
    };
    const onStart = (e: TouchEvent) => {
      if (renderRef.current || e.touches.length !== 1) { start = null; return; }
      const t = e.touches[0];
      start = t.clientX <= 84 && !inSideScroller(e.target) ? { x: t.clientX, y: t.clientY } : null;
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

  // El jalón que cierra: la hoja entera sigue al dedo hacia la
  // izquierda; pasado el umbral (−72) cierra, y si no llega,
  // vuelve sola. Los toques que nacen en la ventana de
  // confirmación no jalan la hoja.
  const sheetRef = useRef<HTMLElement>(null);
  const sheetDrag = useRef<{ x: number; y: number; dx: number; live: boolean } | null>(null);
  const onSheetTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1 || (e.target as Element).closest(".panel-confirm-scrim")) { sheetDrag.current = null; return; }
    const t = e.touches[0];
    sheetDrag.current = { x: t.clientX, y: t.clientY, dx: 0, live: false };
  };
  const onSheetTouchMove = (e: React.TouchEvent) => {
    const d = sheetDrag.current;
    const sheet = sheetRef.current;
    if (!d || !sheet) return;
    const t = e.touches[0];
    const dx = t.clientX - d.x;
    const dy = t.clientY - d.y;
    if (!d.live) {
      if (dx < -10 && Math.abs(dx) > Math.abs(dy)) { d.live = true; sheet.style.transition = "none"; }
      else if (Math.abs(dy) > 10 || dx > 10) { sheetDrag.current = null; return; }
      else return;
    }
    d.dx = Math.max(-sheet.offsetWidth, Math.min(0, dx));
    sheet.style.transform = `translateX(${d.dx}px)`;
  };
  const onSheetTouchEnd = () => {
    const d = sheetDrag.current;
    const sheet = sheetRef.current;
    sheetDrag.current = null;
    if (!d || !sheet || !d.live) return;
    if (d.dx <= -72) { sheet.style.transition = ""; closePanelRef.current(); }
    else {
      sheet.style.transition = "transform .25s ease";
      sheet.style.transform = "";
      window.setTimeout(() => { if (sheetRef.current) sheetRef.current.style.transition = ""; }, 280);
    }
  };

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
        className={`panel-handle${totalCount ? " has-count" : ""}`}
        data-anchor="panel-handle"
        aria-label={L(lang, `Abrir el panel de avisos (${totalCount})`, `Open the notices panel (${totalCount})`)}
        onClick={openPanel}
      >
        <Bell aria-hidden className="size-4" />
        {totalCount ? <span className="panel-count num">{totalCount}</span> : null}
      </button>
      {render ? (
        <div className={`panel-veil${closing ? " is-closing" : ""}`} role="presentation" onClick={closePanel}>
          <aside className="panel-sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-label={L(lang, "Panel de avisos", "Notices panel")} onClick={(e) => e.stopPropagation()} onTouchStart={onSheetTouchStart} onTouchMove={onSheetTouchMove} onTouchEnd={onSheetTouchEnd} onTouchCancel={onSheetTouchEnd}>
           <div className="panel-sheet-in">
            <div className="panel-head">
              <h2 className="serif">{L(lang, "Avisos", "Notices")}</h2>
              {totalCount ? <span className="panel-count-chip num">{totalCount}</span> : null}
              <button type="button" className="panel-x" aria-label={L(lang, "Cerrar", "Close")} onClick={closePanel}><X aria-hidden /></button>
            </div>
           <div className="panel-scroll">
            {/* La línea de deslizar queda AL INICIO del panel
                (Oscar, 2026-12-28: «La linea queda al inicio, no
                aqui», sobre la foto con la tarjeta ya puesta). */}
            {visible.length ? <p className="panel-swipe-hint">{L(lang, "Desliza un aviso a la derecha para descartarlo.", "Swipe a notice right to dismiss it.")}</p> : null}
            {/* La tarjeta de pagos sigue a la línea (2026-12-28,
                Oscar): entera, con su forma de siempre. */}
            <DueAlertsCard onDoor={closePanel} />
            {/* El oído de notificaciones ya no se anuncia aquí con
                una línea permanente y pasiva (fallo de Oscar,
                2026-12-09: la quitó por permanente y por pasiva).
                Su estado vive como hallazgo de En guardia: aparece
                cuando está apagado, con su equis de episodio, y
                desaparece solo cuando vuelve a oír. */}
            <div className="panel-list">
              {visible.length === 0 && guardTotal === 0 && !cardShown ? (
                <p className="panel-empty">{avisosPausedUntil() && (avisosPausedUntil() as string) >= todayIso()
                  ? L(lang, `Los avisos están en pausa hasta el ${avisosPausedUntil()}.`, `Notices are paused until ${avisosPausedUntil()}.`)
                  : L(lang, "Nada pendiente. Cuando algo necesite tus ojos, caerá aquí.", "Nothing pending. When something needs your eyes, it will land here.")}</p>
              ) : (
                <>
                  {visible.map((a) => (
                    <AvisoRow key={a.id} a={a} lang={lang} pinned={pins.includes(a.id)} onChange={refresh} onSwipe={() => setConfirmAviso(a)} onPinned={showPinCard} />
                  ))}
                </>
              )}
            </div>
            {guardTotal ? (
              <section className="panel-guard" data-anchor="panel-guard">
                <div className="panel-guard-head">
                  <ShieldCheck aria-hidden />
                  <h3>{L(lang, "En guardia", "On guard")}</h3>
                  <Hint topic="vigilancia" />
                  <button type="button" className="panel-guard-fold" data-anchor="guard-fold" aria-label={L(lang, guardOpen ? "Plegar la guardia" : "Desplegar la guardia", guardOpen ? "Fold the guard" : "Unfold the guard")} onClick={toggleGuard}>
                    {guardOpen ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />}
                  </button>
                </div>
                {guardOpen ? (
                  <>
                    {house.length ? <div className="drift-rows">{house.map(houseRow)}</div> : null}
                    <GuardRows drift={guard.drift} vigilAll={guard.vigilAll} expanded onDoor={closePanel} />
                  </>
                ) : house.length ? (
                  <div className="drift-rows">{houseRow(house[0])}</div>
                ) : (
                  <GuardRows drift={guard.drift} vigilAll={guard.vigilAll} expanded={false} onDoor={closePanel} />
                )}
                {guardTotal > 1 ? (
                  <button type="button" className="drift-more" data-anchor="guard-more" onClick={toggleGuard}>
                    {guardOpen ? <>{L(lang, "Ver menos", "See less")}<ChevronUp aria-hidden /></> : <>{L(lang, `${guardTotal - 1} avisos más`, `${guardTotal - 1} more notices`)}<ChevronDown aria-hidden /></>}
                  </button>
                ) : null}
              </section>
            ) : null}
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
            {confirmHouse ? (
              <div className="panel-confirm-scrim" role="presentation" onClick={() => setConfirmHouse(null)}>
                <div className="panel-confirm" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                  {/* La campana callada junto a la pregunta: el
                      hallazgo se calla, no se borra — la ventana
                      lo dice, como la de los avisos dice dónde
                      queda lo suyo. */}
                  <div className="panel-confirm-head">
                    <span className="panel-row-ic"><BellOff aria-hidden /></span>
                    <p>{L(lang, "¿Descartar este aviso?", "Dismiss this notice?")}</p>
                  </div>
                  <p className="panel-confirm-where">{L(lang, "Se calla por este mes y vuelve solo el mes que viene, mientras su condición viva.", "It stays quiet for this month and comes back on its own next month, while its condition lives.")}</p>
                  <div className="panel-confirm-row">
                    <button type="button" className="panel-act is-quiet" onClick={() => setConfirmHouse(null)}>{L(lang, "Cancelar", "Cancel")}</button>
                    <button type="button" className="panel-act" data-anchor="house-confirm-yes" onClick={() => { muteHouse(confirmHouse.id); setConfirmHouse(null); }}>{L(lang, "Descartar", "Dismiss")}</button>
                  </div>
                </div>
              </div>
            ) : null}
           </div>
          </aside>
          {pinCard ? (
            <div className={`panel-pin-card${pinCard === "out" ? " is-out" : ""}`} role="status">
              <span className="panel-pin-card-head">
                <span className="panel-pin-card-ic"><Pin aria-hidden /></span>
                <b>{L(lang, "Aviso fijado", "Notice pinned")}</b>
              </span>
              <span className="panel-pin-card-text">{L(lang, "Queda arriba de todo en Central.", "It sits at the very top of Desk now.")}</span>
            </div>
          ) : null}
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
      const wasDx = dxNow.current;
      drag.current = null;
      dxNow.current = 0;
      setSnap(true);
      /* LA GUARDA SOLO MUERDE TRAS EL DESLIZAMIENTO ENTERO
       * (fallo de Oscar, 2026-12-31): la misma cura que en
       * useSwipeDismiss — la guarda se armaba con una deriva
       * de 6 px y se comía el clic de cualquier toque real,
       * dejando muertos los botones dentro de la fila. Solo
       * el deslizamiento que cruza el umbral (88 px) arma la
       * guarda contra su clic de resto. */
      if (wasDx > 88) { onSwipe(); dragEnd.current = Date.now(); }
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
  const iso = a.kind === "due" ? (a.title.match(/\d{4}-\d{2}-\d{2}/) || [null])[0] : null;
  /* Todo pago vence con la misma anatomía (fallo de Oscar,
   * 2026-12-09): también el que no trae monto — antes caía a la
   * frase cruda «Vence el 2026-12-15: Banco», con el año y sin
   * que se viera qué vence. Ahora el nombre manda, la pastilla
   * dice cuándo en voz humana y la nota del monto va callada. */
  const dueParts = a.kind === "due" && iso ? a.title.split(/: (.+)/) : null;
  const dueAmt = dueParts && /^[$C]/.test(a.body) ? a.body : null;
  const KindIcon = a.kind === "due" ? CalendarClock : a.kind === "drafts" ? Inbox : a.kind === "mine" ? PenLine : ScrollText;
  /* EL MISMO IDIOMA DE TEXTO (fallo de Oscar, 2026-12-09, sobre
   * la tarjeta del mes que cerró): el cuerpo que trae latidos
   * (el dato los trae con «\n», como las bandejas de la guardia)
   * se presenta en el formato de la casa — cada tramo con su
   * viñeta, a todo el ancho bajo la cabecera, con la primera
   * viñeta debajo del icono — en lugar del párrafo corrido que
   * dejaba un hueco bajo el icono y hablaba otro idioma que la
   * tarjeta de abajo. */
  const segs = !dueParts && a.body.includes("\n") ? a.body.split("\n").filter(Boolean) : null;
  const pinBtn = a.pinnable ? (
    pinned ? (
      <button type="button" className="panel-pin" aria-label={L(lang, "Desfijar", "Unpin")} onClick={() => { unpinAviso(a.id); onChange(); }}>
        <PinOff aria-hidden />
      </button>
    ) : (
      <button type="button" className="panel-pin" aria-label={L(lang, "Fijar en Central", "Pin on Desk")} onClick={() => { if (pinAviso(a.id)) { onChange(); onPinned(); } else setFull(true); }}>
        <Pin aria-hidden />
      </button>
    )
  ) : null;
  /* LAS CIFRAS DEL MES, EN SU FORMATO LIMPIO (fallo de Oscar,
   * 2026-12-09, como el mockup que trajo): cuando el aviso trae
   * sus cifras como filas (entró, salió, apartado), cada una va
   * con su icono en su tinte, su nombre y su cifra a la derecha —
   * se lee de un vistazo, sin prosa. */
  if (a.facts) {
    return (
      <div className={`panel-row has-segs is-facts${dx > 0 ? " is-swiping" : ""}`} data-anchor={`aviso-${a.kind}`} {...swipeHandlers}
        style={dx > 0 || snap ? { transform: dx ? `translateX(${dx}px)` : undefined, transition: snap ? "transform .25s ease" : undefined } : undefined}>
        <span className="panel-row-head">
          <span className="panel-row-ic"><KindIcon aria-hidden /></span>
          <span className="panel-row-titles">
            <span className="panel-row-name">{a.title}</span>
            {a.sub ? <span className="panel-row-sub">{a.sub}</span> : null}
          </span>
          {pinBtn}
        </span>
        <span className="panel-facts">{a.facts.map((f) => {
          const FIcon = f.icon === "in" ? LogIn : f.icon === "out" ? LogOut : PiggyBank;
          return (
            <span key={f.label} className={`panel-fact is-${f.icon}`}>
              <span className="panel-fact-ic"><FIcon aria-hidden /></span>
              <span className="panel-fact-label">{f.label}</span>
              <b className="panel-fact-val num">{f.value}</b>
            </span>
          );
        })}</span>
      </div>
    );
  }
  if (segs) {
    return (
      <div className={`panel-row has-segs${dx > 0 ? " is-swiping" : ""}`} data-anchor={`aviso-${a.kind}`} {...swipeHandlers}
        style={dx > 0 || snap ? { transform: dx ? `translateX(${dx}px)` : undefined, transition: snap ? "transform .25s ease" : undefined } : undefined}>
        <span className="panel-row-head">
          <span className="panel-row-ic"><KindIcon aria-hidden /></span>
          <span className="panel-row-titles">
            <span className="panel-row-name">{a.title}</span>
            {a.sub ? <span className="panel-row-sub">{a.sub}</span> : null}
          </span>
          {pinBtn}
        </span>
        <span className="panel-row-segs">{segs.map((s, i) => (
          <span key={i} className="panel-seg"><span className="panel-seg-dot" aria-hidden>•</span><span>{s}</span></span>
        ))}</span>
        {full ? <span className="panel-row-note">{L(lang, "Ya hay tres avisos fijados en Central: desfija uno para fijar este.", "Three notices are already pinned on Desk: unpin one to pin this one.")}</span> : null}
      </div>
    );
  }
  return (
    <div className={`panel-row${dx > 0 ? " is-swiping" : ""}`} data-anchor={`aviso-${a.kind}`} {...swipeHandlers}
      style={dx > 0 || snap ? { transform: dx ? `translateX(${dx}px)` : undefined, transition: snap ? "transform .25s ease" : undefined } : undefined}>
      <span className="panel-row-ic"><KindIcon aria-hidden /></span>
      <span className="panel-row-main">
        {dueParts && dueParts.length > 1 ? (
          <>
            <span className="panel-row-top">
              <span className="panel-row-name">{dueParts[1]}</span>
              {dueAmt ? <b className="panel-row-amt num">{dueAmt}</b> : null}
            </span>
            <span className="panel-row-bot">
              <span className="panel-when-chip">{iso ? `${L(lang, "Vence", "Due")} ${whenWord(iso, lang)}` : dueParts[0]}</span>
              {dueAmt ? null : <span className="panel-row-body">{a.body}</span>}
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
          <PenLine aria-hidden /> {L(lang, "Mi aviso", "My notice")}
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
