import { dateFmt } from "@/lib/faro/datefmt";
import { fontsSettled, forgetMeasure, isMeasuring, measureSoon, placePill, type Measure } from "./measure-lane";
import { useScreenEntrance } from "./entrance";
import { arriveAll, openLight } from "@/lib/faro/late-cards";
import { createPortal, flushSync } from "react-dom";
import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { SampleEdge, SamplePill } from "./sample-mode";
import { Blend, CalendarDays, ChevronLeft, ChevronRight, Coins, Columns2, Compass, Flag, Hourglass, Landmark, Maximize2, Minus, Moon, PictureInPicture2, Redo2, Rows2, Search, Settings, Shield, Sun, Undo2, X } from "lucide-react";
import "./float.css";
import "./tron.css";
import "./cyberpunk.css";
import "./cyberpunk-hud.css";
import { cpShellLive, mountCpCity } from "./cp-city";
import "./brillo.css";
import "./principal.css";
import "./pliegues.css";
import "./clusters.css";
import "./ion.css";
import "./cal.css";
import "./tablet.css";
import { UserButton } from "@/lib/auth/gates";
import { monthLines } from "@/lib/faro/engine";
import { monthName } from "@/lib/faro/i18n";
import { holidaysFor } from "@/lib/faro/holidays";
import { convertMinor, guestDef } from "@/lib/faro/money";
import { DAY_THEMES, NIGHT_THEMES, type LineKind, type SectionId, type ThemeId } from "@/lib/faro/types";
import { clampSplit, isSplitSection, pairedSection, SPLIT_MAX, SPLIT_MIN, stepSection } from "@/lib/faro/split";
import { guardPanelExit } from "@/lib/faro/panel-exit";
import { installModalityGate } from "@/lib/faro/modality";
import { Advisor, Books, Desk, Help, Settings as SettingsScreen, Shops, Study, SubsReadOnly } from "./screens";
import { FaroPanel } from "./panel";
import { HistorialScreen } from "./historial";
import { ArchivoScreen } from "./archivo";
import { BitacoraScreen } from "./bitacora";
import { FoliosChips } from "./folios-chips";
import { BookSide, useTabletOne, type SideBook } from "./book-side";
import { AreaAdvisor, SideCol } from "./area-advisor";
import type { AreaId } from "@/lib/faro/area-advice";
import { recipientName } from "@/lib/faro/remit-people";
import { DebtBook, DebtScale, DebtsReadOnly, debtHello, preferOweTab, type DebtSide } from "./debts";
import { markRing, ringFresh, ringLit, ringShow } from "@/lib/faro/ring";
import { lentOf, lentState } from "@/lib/faro/debts";
import { cardFigures, cardsOf } from "@/lib/faro/cards";
import { type VaultTab } from "@/lib/manual/places";
import { ExportPanel } from "./export-panel";
import { Mark, SectionIcon } from "./icons";
import { Instruments } from "./instruments";
import { SAVINGS_PURPLE, isTron as vtTron, tronize as vtTronize } from "@/lib/faro/colors";
const vtint = (c: string) => (vtTron() ? vtTronize(c) : c);
import { FaroPane, paneApi, useFaro, type Api } from "./provider";
import { useLayer } from "@/lib/manual/back";
import { loadManual, manualNow, prefetchManual, type ManualData } from "@/lib/manual/load";
import { searchSettings } from "@/lib/faro/settings-search";
import { searchPlaces } from "@/lib/faro/search";
import { looksVerbal, referenceFor, searchFunctions } from "@/lib/faro/searchfn";
import { Hint } from "./hint";
import { FocusHost } from "./focus-host";
import WidgetHost from "./widget-host";
import { PeopleInbox } from "./people";
import { BankDock, importToast, newsCard } from "./bank-dock";
import { FARO_VERSION } from "@/lib/faro/build-version";
import { announcementsFor, summaryFor } from "@/lib/faro/novedades";
import { ToTop } from "./to-top";
import { dockClock, dockRiders, rideDock } from "./dock-clock";
import { inAndroidApp } from "@/spa/native";
import { LockOffer } from "@/spa/lockoffer";
import { Presentacion, PresOffer, launchScene } from "./presentacion";
import { TOPIC_SCENES, moduleById, moduleInMode, pick, sceneInMode, scenePlace, searchScenes } from "@/lib/faro/guion";
import { selectAllOnFocus, useIdleClear } from "./search-behavior";

mountCpCity(); // 1.3.201: the Cyberpunk city layers (display:none outside that theme)
// Faro for Android only (1.3.111): pictures shared from other apps. Never loaded in the browser or the PWA.
const ShareInbox = lazy(() => import("./share-inbox"));
const DocInbox = lazy(() => import("./doc-inbox"));
const LinkInbox = lazy(() => import("./link-inbox"));

const ManualLayer = lazy(() => import("./manual"));

const BOOKS = ["income", "fixed", "variable", "shops", "subs"] as const;
/** Libros' top row (1.3.92): Cuotas moved into Debo, in the middle row. */
const TOP_BOOKS = ["income", "fixed", "variable", "shops"] as const;
const VAULT = ["save", "meta", "retiro", "emergencia"] as const;

/* Libros as one ring (1.3.94): a finger swipe on the content walks all ten books in order and wraps around. */
const RING = ["income", "fixed", "variable", "shops", "owed", "owe", "save", "meta", "retiro", "emergencia"] as const;
type RingStop = (typeof RING)[number];
type Swipe = { x: number; y: number; type: string; axis: "x" | "y" | null; el: HTMLElement | null };
function ringNext(section: SectionId, vault: VaultTab | null, dir: number, stops: readonly RingStop[] = RING): RingStop {
  const here = vault ?? (section === "subs" ? "owe" : section);
  const i = Math.max(0, stops.indexOf(here as RingStop));
  return stops[(i + dir + stops.length) % stops.length]!;
}
/* Etapa 3.1 (N-1): los anillos se derivan de la lista visible del modo — la
 * cerca única de los tres anillos es que ninguna parada viva fuera del modo.
 * El registro se consume solo vía el contexto (has), nunca importado aquí. */
function ringStopVisible<F extends string>(s: RingStop, has: (f: F) => boolean): boolean {
  const gate = (f: string) => has(f as F);
  switch (s) {
    case "shops": return gate("books.shops");
    case "owed": return gate("cobros.owed-side");
    case "owe": return gate("cobros.owe-side");
    case "save": return gate("vault.save");
    case "meta": return gate("vault.meta");
    case "retiro": return gate("vault.retiro");
    case "emergencia": return gate("vault.emergencia");
    default: return true;
  }
}
function vaultStopVisible<F extends string>(id: (typeof VAULT)[number] | "owed" | "owe", has: (f: F) => boolean): boolean {
  const gate = (f: string) => has(f as F);
  switch (id) {
    case "save": return gate("vault.save");
    case "meta": return gate("vault.meta");
    case "retiro": return gate("vault.retiro");
    case "emergencia": return gate("vault.emergencia");
    case "owed": return gate("cobros.owed-side");
    case "owe": return gate("cobros.owe-side");
    default: return true;
  }
}
function dockStopVisible<F extends string>(stop: DockStop, has: (f: F) => boolean): boolean {
  const gate = (f: string) => has(f as F);
  if (stop.kind === "money") return true;
  if (stop.kind === "vault") return vaultStopVisible(stop.id, has);
  if (stop.id === "shops") return gate("books.shops");
  if (stop.id === "subs") return gate("books.subs");
  if (stop.id === "stats" || stop.id === "advice") return gate("study.flow");
  return true;
}
/** The swiped content follows the finger with resistance (never more than ~150px), a little fainter the further it goes. */
function dragPane(pane: HTMLElement | null, dx: number | null) {
  if (!pane || !pane.isConnected) return;
  if (dx === null) {
    pane.style.transition = "transform .22s cubic-bezier(.22, 1, .36, 1), opacity .22s ease";
    pane.style.transform = "";
    pane.style.opacity = "";
    return;
  }
  pane.style.transition = "none";
  pane.style.transform = `translate3d(${(150 * Math.tanh(dx / 340)).toFixed(1)}px, 0, 0)`;
  pane.style.opacity = String(1 - Math.min(0.22, Math.abs(dx) / 1000));
}
/** 1.3.124: a swipe starts anywhere on the screen (cards, charts, lists, (?) buttons); the only places that keep the finger
 *  are the ones whose own sideways drag does something: fields, sliders/levers, the colour picker, the Cobros sheet, anything
 *  marked touch-action: none or [data-noswipe], a sideways scroller that really overflows, and sheets/bubbles portaled out of main. */
const NO_SWIPE = "input, textarea, select, [contenteditable]:not([contenteditable='false']), .cal-sheet, .search-pop, .cobros, .vault-lever-rail, .cp-sv, .cp-hue, [role='slider'], [data-noswipe]";
function swipeBlocked(main: HTMLElement, target: Element | null): boolean {
  if (!target || !main.contains(target)) return true;
  if (target.closest(NO_SWIPE)) return true;
  for (let el: Element | null = target; el && el !== main; el = el.parentElement) {
    const cs = getComputedStyle(el);
    if (cs.touchAction === "none") return true;
    if ((cs.overflowX === "auto" || cs.overflowX === "scroll") && el.scrollWidth > el.clientWidth + 1) return true;
  }
  return false;
}
/** What a finger drags: Libros' pane; in Central the panel under the finger (the lens list or the open pocket). */
function dragTarget(main: HTMLElement, target: HTMLElement, hub: string): HTMLElement | null {
  if (hub === "books") return main.querySelector<HTMLElement>(":scope > .swipe-pane");
  if (hub === "desk") return target.closest<HTMLElement>('[data-anchor="desk-list"], .save-ledger');
  return null;
}
/** After a ring step: the row that holds the new book lights its choice, and comes into view if it is off screen. */
function ringLand(main: HTMLElement, stop: RingStop) {
  if (stop === "owed" || stop === "owe") debtHello(stop);
  else if (VAULT.includes(stop as never)) window.dispatchEvent(new CustomEvent("faro-vault-tap", { detail: { id: stop, root: main } }));
  window.setTimeout(() => {
    const row = stop === "owed" || stop === "owe"
      ? main.querySelector<HTMLElement>(":scope > .debt-scale")
      : main.querySelector<HTMLElement>(VAULT.includes(stop as never) ? ":scope > .vault-bar" : ":scope > .seg");
    if (!row) return;
    if (stop !== "owed" && stop !== "owe" && !VAULT.includes(stop as never)) ringLit(row.querySelector('[aria-current="page"]'));
    ringShow(row);
  }, 60);
}
const STUDY = ["stats", "advice"] as const;
type DockStop =
  | { kind: "section"; id: SectionId }
  | { kind: "vault"; id: (typeof VAULT)[number] }
  | { kind: "money" };
const LEFT_DOCK: DockStop[] = [
  { kind: "section", id: "desk" },
  ...VAULT.map((id) => ({ kind: "vault" as const, id })),
  { kind: "money" },
  { kind: "section", id: "settings" },
];
const RIGHT_DOCK: DockStop[] = [...BOOKS, ...STUDY].map((id) => ({ kind: "section" as const, id }));
/** 1.3.119: both bands as one swipe loop on a tablet/desktop (left band, then right band, wrapping). */
const DOCK_RING: DockStop[] = [...LEFT_DOCK, ...RIGHT_DOCK];
const TABLET_RING_MQ = "(min-width: 1100px)";
function dockRingIndex(moneyOpen: boolean, vault: VaultTab | null, section: SectionId, ring: readonly DockStop[] = DOCK_RING): number {
  // Me deben / Debo are not dock buttons: they sit with Cuotas (right band), so the loop goes on from there.
  const i = ring.findIndex((stop) => moneyOpen ? stop.kind === "money"
    : vault === "owed" || vault === "owe" ? stop.kind === "section" && stop.id === "subs"
    : vault ? stop.kind === "vault" && stop.id === vault
    : stop.kind === "section" && stop.id === section);
  return Math.max(0, i);
}
const SYNC_KEY = {
  offline: "sync.offline",
  syncing: "sync.syncing",
  saved: "sync.saved",
  local: "sync.local",
  error: "sync.error",
  conflict: "sync.conflict",
} as const;

function hubOf(section: SectionId) {
  if (section === "settings") return "settings";
  // Folios (Oscar, 2026-11-13): Historial y Archivo son UN hub — el contenedor con
  // dos pastillas, sin conexión de datos entre ellas. Ningún otro hub las disfraza
  // (el Historial no es un cuarto de Libros; el Archivo no es Libros tampoco).
  if (section === "archivo" || section === "historial" || section === "bitacora") return "folios";
  if ((STUDY as readonly string[]).includes(section)) return "study";
  if ((BOOKS as readonly string[]).includes(section)) return "books";
  return "desk";
}

/* LAS DOS CARAS DEL ESTUDIO QUEDAN VIVAS (Oscar, 2026-12-19; la decisión
   la delegó en Muse: «toma tú la decisión por mí… y no volver a
   consultarte por lo mismo»). Cambiar entre Estudio y Asesor desmontaba
   el árbol entero en cada viaje — Estudio son unos 1.600 nodos con su
   escena — y el cambio se sentía pesado aun en su teléfono de gama alta
   (medido en el banco: una tarea larga de más de 300 ms por cambio, en
   las dos direcciones). Cada cara se monta la primera vez que se visita
   y después solo se oculta: el cambio pasa a ser mostrar y ocultar, y
   cada cara conserva su punto de lectura y su estado. */
function StudyFaces({ section }: { section: SectionId }) {
  const advice = section === "advice";
  const [seen, setSeen] = useState({ study: !advice, advice });
  const shownOnce = useRef({ study: !advice, advice });
  const studyRef = useRef<HTMLDivElement | null>(null);
  const adviceRef = useRef<HTMLDivElement | null>(null);
  // La cara que espera se guarda con content-visibility (.is-face-away, styles.css), no con display: none. Con display: none
  // el navegador tira los estilos de la cara entera: cada regreso los recalculaba para ~1.000 elementos y volvía a crear 159
  // animaciones de entrada solo para darlas por terminadas (~250 ms a 4x; ahora ~70). El apilado de Estudio pudo quedar con
  // trabajo pendiente mientras esperaba: se le avisa antes de pintar.
  useLayoutEffect(() => { window.dispatchEvent(new Event("faro-face-shown")); }, [advice]);
  useLayoutEffect(() => { openLight(advice ? adviceRef.current : studyRef.current); }, [advice, seen]);
  useEffect(() => {
    const key = advice ? "advice" : "study";
    if (!seen[key]) { setSeen((s) => ({ ...s, [key]: true })); return; }
    const el = advice ? adviceRef.current : studyRef.current;
    if (!el) return;
    if (!shownOnce.current[key]) { shownOnce.current[key] = true; return; }
    // Al volver a una cara ya visitada, su ceremonia de entrada no se
    // repite: las animaciones finitas saltan a su estado final y la cara
    // aparece asentada. Las infinitas (el respiro del total, la firma de
    // la casa) no se tocan. Sin esto, mostrar de nuevo repetía la
    // coreografía entera y el cambio pesaba casi como el montaje.
    const settle = () => {
      // Primero se pregunta por todas y después se cierran: preguntar entre cierre y cierre recolocaba la página entera
      // cada vez, unas 160 veces al abrir Estudio (0,9 s en un teléfono modesto).
      const running = el.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().iterations !== Infinity && a.playState !== "finished");
      for (const a of running) { try { a.finish(); } catch { /* ya terminó */ } }
    };
    const raf = requestAnimationFrame(settle);
    const late = window.setTimeout(settle, 140);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(late); };
  }, [advice, seen]);
  return (
    <>
      {seen.study ? <div ref={studyRef} className={advice ? "is-face-away" : undefined} inert={advice}><Study /></div> : null}
      {seen.advice ? <div ref={adviceRef} className={advice ? undefined : "is-face-away"} inert={!advice}><Advisor /></div> : null}
    </>
  );
}

/** La luz de la barra de Ahorros, bajo la ficha elegida. */
function* placeVault(bar: HTMLElement): Measure {
  const current = bar.querySelector<HTMLElement>('[aria-current="page"]');
  const glide = bar.querySelector<HTMLElement>(".vault-glide");
  if (!current || !glide) return;
  yield; // lee
  const box = { width: `${current.offsetWidth}px`, height: `${current.offsetHeight}px`, left: `${current.offsetLeft}px`, top: `${current.offsetTop}px` };
  yield; // escribe
  Object.assign(glide.style, box);
}

export function Shell() {
  const faro = useFaro();
  const { ready, session, ui, setUi, sync, t, lang, hits, undo, redo, canUndo, canRedo, goSection, goTopic, fmt, persistFailed, tabConflict, dismissTabConflict, has, names, key } = faro;
  useIdleClear(ui.query, () => setUi({ query: "" }));
  // N-3 (etapa 3.1) con el fallo 14 de Oscar: la búsqueda no conoce el modo —
  // los resultados de personas y tarjetas se ofrecen en todo modo; lo que el
  // modo regula es el aterrizaje (en Esencial, Folios; la cara lectora de
  // deudas de S-1 lo recibirá en la etapa 4).
  const coinTapAt = useRef(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchPopRef = useRef<HTMLFormElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const calRef = useRef<HTMLDivElement>(null);
  const segRef = useRef<HTMLDivElement>(null);
  const vaultRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  // Folios (2026-11-13): la última pastilla visitada — el riel aterriza en ella,
  // como el ciudadano del dock (DockNav guarda la suya).
  const lastPastilla = useRef<SectionId>("historial");
  if (ui.section === "historial" || ui.section === "archivo" || ui.section === "bitacora") lastPastilla.current = ui.section;
  useLayoutEffect(() => { openLight(mainRef.current); }, [ui.section]); // antes que la entrada: solo se anima lo que se ve
  useScreenEntrance(mainRef, `${ui.section}`);
  const [calOpen, setCalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // 1.3.142: while in Ajustes the top search also finds settings (Oscar: the bar hangs over Ajustes, so it must
  // work there too). The index is the manual's topics, which live in the lazy chunk — load it on demand here.
  // 1.3.148: the settings index answers from ANY section (a setting you need is usually looked for from where
  // you are, not from inside Ajustes), and the results list lives while you type — Enter is no longer the gate.
  const [manualData, setManualData] = useState<ManualData | null>(manualNow);
  const [manualGaveUp, setManualGaveUp] = useState(false);
  const inSettings = ui.section === "settings";
  // 1.3.244: the focus-ring modality gate (lib/faro/modality.ts) — installed once, for the whole shell.
  useEffect(() => { installModalityGate(); }, []);
  useEffect(() => {
    if (manualData || manualGaveUp || !searchOpen) return;
    let live = true;
    void loadManual().then((d) => { if (live) setManualData(d); }).catch(() => { if (live) setManualGaveUp(true); /* the books still answer */ });
    return () => { live = false; };
  }, [manualData, manualGaveUp, searchOpen]);
  const settingHits = useMemo(
    () => (manualData ? searchSettings(manualData.MANUAL_TOPICS, ui.query, lang, 6, faro.mode, manualData.topicMode) : []),
    [manualData, ui.query, lang, faro.mode],
  );
  // Las presentaciones también se encuentran desde la lupa: cada escena trae dos
  // aterrizajes — verla en la presentación o ir directo a la función, en tus libros.
  // La oferta se recompone por modo (etapa 5): una escena cuyo módulo o cuya
  // cara duerme en el modo de la persona no se ofrece — enseñarla prometería
  // una superficie que el modo no tiene.
  const sceneHits = useMemo(
    () => (ui.query.trim().length >= 2 ? searchScenes(ui.query) : []).filter((hit) => {
      const m = moduleById(hit.moduleId);
      const sc = m?.scenes.find((s) => s.id === hit.sceneId);
      return !!m && !!sc && moduleInMode(m, faro.mode) && sceneInMode(sc, faro.mode);
    }),
    [ui.query, faro.mode],
  );
  // §21 (1.3.382): LA BÚSQUEDA EN SU NATURALEZA. La referencia: si el
  // texto tiene forma de pregunta, la puerta vestida de brújula lo
  // lleva — verbatim — a la caja del Asesor; la búsqueda no calcula ni
  // muestra cifra alguna del Asesor (L-B1). El viaje guarda la
  // búsqueda (texto y sección) y el retorno atrás la restaura íntegra
  // (L-B5): los resultados se derivan del texto, así que vuelven
  // idénticos. Los lugares y las funciones son grupos propios de la
  // buscadora: destinos primero, y la clase Funciones desde el
  // registro real (searchfn), con su piso nombrado cuando lo hay.
  const [searchBack, setSearchBack] = useState<{ q: string; section: SectionId } | null>(null);
  const [lineFilter, setLineFilter] = useState<"all" | "month" | "in" | "out">("all");
  const reference = useMemo(() => (ui.query.trim().length >= 2 ? referenceFor(ui.query) : null), [ui.query]);
  const placeHits = useMemo(
    () => (session && ui.query.trim().length >= 2 ? searchPlaces(session.ledger, ui.query, lang, names) : []),
    [session, ui.query, lang, names],
  );
  const fnHits = useMemo(
    () => (ui.query.trim().length >= 2 ? searchFunctions(ui.query, lang, faro.mode) : []),
    [ui.query, lang, faro.mode],
  );
  const verbal = useMemo(() => looksVerbal(ui.query), [ui.query]);
  const shownHits = useMemo(() => hits.filter((h) =>
    lineFilter === "all" ? true
    : lineFilter === "month" ? h.monthKey === key
    : lineFilter === "in" ? h.section === "income" || h.vault === "owed"
    : h.section === "fixed" || h.section === "variable" || h.section === "shops" || h.section === "subs" || h.vault === "owe",
  ), [hits, lineFilter, key]);
  useEffect(() => {
    if (!searchBack || ui.section === "advice" || ui.section !== searchBack.section) return;
    const q = searchBack.q;
    setSearchBack(null);
    setUi({ query: q });
    setSearchOpen(true);
  }, [ui.section, searchBack, setUi]);
  const goReference = () => {
    if (!reference) return;
    const q = reference.question;
    setSearchBack({ q: ui.query, section: ui.section });
    setSearchOpen(false);
    guardPanelExit(() => { setRecall(false); setMoneyOpen(false); setVault(null); setUi({ section: "advice", query: "" }); });
    window.setTimeout(() => {
      const box = document.querySelector<HTMLElement>('[data-anchor="advisor-ask"]');
      box?.scrollIntoView({ block: "start" });
      window.dispatchEvent(new CustomEvent("faro-ask-seed", { detail: q }));
    }, 500);
  };
  const goDoor = (topicId: string | undefined) => {
    const tp = topicId ? manualData?.MANUAL_TOPICS.find((x) => x.id === topicId) : undefined;
    if (!tp?.go) return;
    setSearchOpen(false);
    goTopic(tp.id, tp.go);
    setUi({ query: "" });
  };
  const renderReference = () => reference ? (
    <button type="button" className="hit search-ref" data-anchor="search-ref" onClick={goReference}>
      <span className="search-ref-ico" aria-hidden><Compass className="size-4" /></span>
      <span className="search-ref-text">
        <strong>{lang === "en" ? "Ask the Advisor" : "Preguntar al Asesor"}</strong>
        <span className="block text-sm text-muted">{reference.question}</span>
      </span>
    </button>
  ) : null;
  const renderPlaceHits = () => placeHits.map((hit) => (
    <button key={hit.id} type="button" className="hit" data-anchor="search-place" onClick={() => goDoor(hit.kind === "cat" ? "estructura" : "tiendas")}>
      <strong>{hit.title}</strong>
      <span className="block text-sm text-muted">{hit.where}</span>
    </button>
  ));
  const renderFnHits = () => fnHits.map((hit) => {
    const inner = (
      <>
        <strong>{hit.name}</strong>
        <span className="block text-sm">{hit.does}</span>
        <span className="block text-sm text-muted">{hit.path}{hit.floor ? ` · ${lang === "en" ? "Lives in" : "Vive en"} ${hit.floor === "ritmo" ? (lang === "en" ? "Rhythm" : "Ritmo") : (lang === "en" ? "Complete" : "Completo")}` : ""}</span>
      </>
    );
    return hit.topic && manualData ? (
      <button key={`fn-${hit.id}`} type="button" className="hit" data-anchor="search-fn" onClick={() => goDoor(hit.topic)}>{inner}</button>
    ) : (
      <div key={`fn-${hit.id}`} className="hit" data-anchor="search-fn">{inner}</div>
    );
  });
  const renderLineFilters = () => hits.length ? (
    <div className="search-chips" role="group" aria-label={lang === "en" ? "Narrow the lines" : "Estrechar las líneas"}>
      {([
        ["all", lang === "en" ? "All" : "Todo"],
        ["month", lang === "en" ? "This month" : "Este mes"],
        ["in", lang === "en" ? "Income" : "Ingresos"],
        ["out", lang === "en" ? "Spending" : "Gastos"],
      ] as const).map(([id, label]) => (
        <button key={id} type="button" className={`search-chip${lineFilter === id ? " is-on" : ""}`} aria-pressed={lineFilter === id} onClick={() => setLineFilter(id)}>{label}</button>
      ))}
    </div>
  ) : null;
  const renderPlaceGroup = () => placeHits.length ? (
    <>
      <p className="hit-group">{lang === "en" ? "Places" : "Lugares"}</p>
      {renderPlaceHits()}
    </>
  ) : null;
  const renderFnGroup = () => fnHits.length ? (
    <>
      <p className="hit-group">{lang === "en" ? "Functions" : "Funciones"}</p>
      {renderFnHits()}
    </>
  ) : null;
  // El tema de una escena (para la caída a la explicación de goTopic): el
  // inverso del mapa de puentes, la misma derivación que SCENE_TOPIC.
  const topicOfScene = (sceneId: string): string =>
    Object.entries(TOPIC_SCENES).find(([, t]) => t.sceneId === sceneId)?.[0] ?? "";
  const renderSceneHits = () => sceneHits.map((hit) => {
    const mod = moduleById(hit.moduleId);
    if (!mod) return null;
    return (
      <div key={`pres-${hit.moduleId}-${hit.sceneId}`} className="hit pres-hit">
        <strong>{pick(hit.caption, lang)}</strong>
        <span className="block text-sm text-muted">{pick(hit.moduleTitle, lang)}</span>
        <span className="pres-hit-acts">
          <button type="button" className="pres-hit-see" onClick={() => {
            setSearchOpen(false);
            setUi({ query: "" });
            launchScene(hit.moduleId, hit.sceneId);
          }}>{lang === "en" ? "See it in the presentation" : "Ver en la presentación"}</button>
          <button type="button" className="pres-hit-go" onClick={() => {
            setSearchOpen(false);
            // El salto a la función valida contra el modo como todo salto
            // (etapa 5 cierra el resto declarado de la etapa 2): si el
            // destino duerme, goTopic cae a la explicación del tema de la
            // escena — o a la portada del Manual si la escena no tiene tema.
            goTopic(topicOfScene(hit.sceneId), { screen: scenePlace(mod, hit.sceneId) });
            setUi({ query: "" });
          }}>{lang === "en" ? "Go to the function" : "Ir a la función"}</button>
        </span>
      </div>
    );
  });
  const renderSettingHits = () => settingHits.map((hit) => (
    <button key={`aj-${hit.id}`} type="button" className="hit" onClick={() => {
      setSearchOpen(false);
      goTopic(hit.id, hit.go);
    }}>
      <strong>{hit.title}</strong>
      <span className="block text-sm text-muted">{hit.where}</span>
    </button>
  ));
  const renderBookHits = () => shownHits.map((hit) => (
    <button key={hit.id} type="button" className="hit" onClick={() => {
      const [y, m] = hit.monthKey.split("-").map(Number);
      setSearchOpen(false);
      const vaultOk = !hit.vault || (hit.vault === "owed" ? has("cobros.owed-side") : has("cobros.owe-side"));
      if (hit.vault && !vaultOk) setUi({ section: "historial", year: y ?? ui.year, month: m ?? ui.month, query: "" });
      else if (hit.vault) { if (hit.vault === "owe") preferOweTab("loans"); setUi({ section: "income", vault: hit.vault, query: "" }); }
      // Ola 1 (SALIDAS-2): el hit de COMPRA cae como su hermano del
      // calendario (línea ~1269): si Tiendas duerme en este modo, el salto
      // aterriza en el Historial, donde la compra sí se ve — nunca en una
      // sección que no es su cara.
      else setUi({ section: hit.section === "shops" && !has("books.shops") ? "historial" : hit.section, year: y ?? ui.year, month: m ?? ui.month, highlight: hit.lineId, query: "" });
    }}>
      <strong>{hit.title}</strong>
      <span className="block text-sm text-muted">{hit.subtitle}</span>
    </button>
  ));
  const [exportOpen, setExportOpen] = useState(false);
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth() + 1);
  const [calDay, setCalDay] = useState<number | null>(null);
  const calDrag = useRef({ x: 0, y: 0, moved: false });
  const calBody = useRef<HTMLDivElement>(null);
  const calSky = useRef<HTMLDivElement>(null);
  const swipe = useRef<Swipe | null>(null);
  const swiped = useRef(false);
  const [slideDir, setSlideDir] = useState(1);
  // The savings tab lives in the provider, so each tab is a real history step (back walks the tabs).
  const vault = ui.vault;
  const setVault = (next: VaultTab | null) => { if (next !== ui.vault) setUi({ vault: next }); };
  const [moneyOpen, setMoneyOpen] = useState(false);
  // Edge dock recall is DOM-only (data-recall on .app-frame): toggling it never re-renders the app, and the
  // CSS transition (transform only) reverses mid-flight on rapid taps.
  const frameRef = useRef<HTMLDivElement>(null);
  const recallRef = useRef(false);
  const recallTap = useRef(0);
  const setRecall = useCallback((next: boolean | ((open: boolean) => boolean)) => {
    const open = typeof next === "function" ? next(recallRef.current) : next;
    if (open === recallRef.current) return;
    recallRef.current = open;
    const f = frameRef.current;
    if (!f) return;
    if (open) f.dataset.recall = "1"; else delete f.dataset.recall;
    const btn = f.querySelector<HTMLButtonElement>(".dock-recall");
    if (btn) { btn.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); btn.setAttribute("aria-label", btn.dataset[open ? "hide" : "show"] || ""); }
    // 1.3.114: a slide that never got going (still pending a start time) is finished, so the drawer is always where data-recall says.
    window.clearTimeout(recallKick.current);
    recallKick.current = window.setTimeout(() => {
      for (const el of f.querySelectorAll<HTMLElement>(".rail, .side-dock, .dock-recall")) for (const a of el.getAnimations()) if (a.pending || a.currentTime === 0) a.finish();
    }, 260);
  }, []);
  const recallKick = useRef(0);
  const moneyPanel = useRef<HTMLElement>(null);
  const moneyDock = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const moneyBase = useRef<{ w: number; h: number } | null>(null);
  const [split, setSplit] = useState(() => {
    try { return localStorage.getItem("faro-split") === "1"; } catch { return false; }
  });
  const [splitRatio, setSplitRatio] = useState(() => {
    try {
      const n = Number(localStorage.getItem("faro-split-ratio"));
      return clampSplit(n > 0 ? n : 46);
    } catch { return 46; }
  });
  const [splitAxis, setSplitAxis] = useState<"row" | "col">(() => {
    try { return localStorage.getItem("faro-split-axis") === "col" ? "col" : "row"; } catch { return "row"; }
  });
  // 1.3.120: on a tablet/desktop (one pane, >= 1100 wide) the scale lives in the top bar on every screen (Central included).
  // In Libros it opens Me deben / Debo below as before; elsewhere it takes you to that side in Libros.
  const topScaleOn = useTopScaleOn(split);
  const hubNow = hubOf(ui.section);
  const topDebt: DebtSide | null = hubNow !== "books" ? null : vault === "owed" || vault === "owe" ? vault : !vault && ui.section === "subs" ? "owe" : null;
  const pickTopDebt = (side: DebtSide) => {
    if (hubNow === "books") {
      if (topDebt && topDebt !== side) setSlideDir(side === "owe" ? 1 : -1);
      if (side === "owe" && ui.section === "subs" && !vault) return;
      setVault(side);
      return;
    }
    setRecall(false);
    setMoneyOpen(false);
    setUi({ section: "income", vault: side });
  };
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 768px) and (min-height: 500px)").matches);
  const [lower, setLower] = useState<SectionId>(() => {
    try {
      const stored = localStorage.getItem("faro-split-section");
      if (isSplitSection(stored)) return stored;
    } catch { /* ignore */ }
    return "income";
  });
  const [floatOn, setFloatOn] = useState(() => {
    try { return localStorage.getItem("faro-float") === "1"; } catch { return false; }
  });
  const [floatMin, setFloatMin] = useState(() => {
    try { return localStorage.getItem("faro-float-min") === "1"; } catch { return false; }
  });
  const [floatSection, setFloatSection] = useState<SectionId>(() => {
    try {
      const stored = localStorage.getItem("faro-float-section");
      if (isSplitSection(stored)) return stored;
    } catch { /* ignore */ }
    return "advice";
  });
  useEffect(() => {
    try {
      localStorage.setItem("faro-float", floatOn ? "1" : "0");
      localStorage.setItem("faro-float-min", floatMin ? "1" : "0");
      localStorage.setItem("faro-float-section", floatSection);
    } catch { /* ignore */ }
  }, [floatOn, floatMin, floatSection]);
  // 1.3.372: el menú de Vista vive ahora en el botón flotante (ViewFloat,
  // abajo) — su estado abierto/cerrado se mudó con él.
  // 1.3.174: the tools aside is a layer too — Esc and phone back close it, like every other sheet.
  useLayer(moneyOpen, () => setMoneyOpen(false));
  const stackRef = useRef<HTMLDivElement>(null);
  const topPaneRef = useRef<HTMLDivElement>(null);
  const wideRef = useRef(wide);
  const axisRef = useRef(splitAxis);
  wideRef.current = wide;
  axisRef.current = splitAxis;
  const liveRatio = useRef(splitRatio);
  const draggingRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [toolHost, setToolHost] = useState<"top" | "lower">("top");
  useEffect(() => {
    if (!moneyOpen) {
      moneyBase.current = null;
      if (moneyPanel.current) {
        moneyPanel.current.style.height = "";
        moneyPanel.current.style.width = "";
      }
      return;
    }
    const id = requestAnimationFrame(() => {
      const panel = moneyPanel.current;
      if (!panel) return;
      const land = window.matchMedia("(orientation: landscape) and (max-height: 520px) and (max-width: 1099px)").matches;
      const box = panel.getBoundingClientRect();
      moneyBase.current = { w: box.width, h: box.height };
      try {
        const saved = JSON.parse(localStorage.getItem(land ? "faro-money-size-land" : "faro-money-size") || "null") as { w?: number; h?: number } | null;
        if (!saved?.w || !saved?.h) return;
        const maxW = window.innerWidth - box.left - 16;
        const maxH = window.innerHeight - (land ? 8 : 28);
        panel.style.width = `${Math.min(maxW, Math.max(land ? 280 : box.width, saved.w))}px`;
        panel.style.height = `${Math.min(maxH, Math.max(land ? 168 : box.height, saved.h))}px`;
      } catch { /* ignore */ }
    });
    return () => cancelAnimationFrame(id);
  }, [moneyOpen]);
  const resizeMoney = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const panel = moneyPanel.current;
    if (!panel) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const box = panel.getBoundingClientRect();
    if (!panel.style.width) moneyBase.current = { w: box.width, h: box.height };
    const floor = moneyBase.current || { w: box.width, h: box.height };
    const land = window.matchMedia("(orientation: landscape) and (max-height: 520px) and (max-width: 1099px)").matches;
    const maxH = window.innerHeight - (land ? 8 : 28);
    const maxW = window.innerWidth - box.left - 16;
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const nextH = Math.min(maxH, Math.max(land ? 168 : floor.h, box.height + (startY - ev.clientY)));
      const nextW = Math.min(maxW, Math.max(floor.w, box.width + (ev.clientX - startX)));
      panel.style.height = `${nextH}px`;
      panel.style.width = `${nextW}px`;
    };
    const up = () => {
      const done = panel.getBoundingClientRect();
      const grown = done.width > floor.w + 2 || done.height > floor.h + 2;
      const changed = Math.abs(done.width - floor.w) > 2 || Math.abs(done.height - floor.h) > 2;
      try {
        if (land) {
          if (changed) localStorage.setItem("faro-money-size-land", JSON.stringify({ w: Math.round(done.width), h: Math.round(done.height) }));
          else localStorage.removeItem("faro-money-size-land");
        } else if (grown) localStorage.setItem("faro-money-size", JSON.stringify({ w: Math.round(done.width), h: Math.round(done.height) }));
        else localStorage.removeItem("faro-money-size");
      } catch { /* ignore */ }
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
  };
  useEffect(() => {
    if (!moneyOpen) return;
    const close = (event: PointerEvent) => {
      const node = event.target as Node;
      if (moneyPanel.current?.contains(node) || moneyDock.current?.contains(node)) return;
      // 1.3.118: a sheet or dialog opened from inside the Cambio panel (Para quién, confirmations) is portaled to <body>; a tap there is not "outside".
      if ((node as Element)?.closest?.('.fit-scrim, [role="dialog"], [role="alertdialog"]')) return;
      if (swiped.current) return;
      setMoneyOpen(false);
    };
    document.addEventListener("pointerup", close);
    return () => document.removeEventListener("pointerup", close);
  }, [moneyOpen]);
  const claimLower = useCallback(() => setToolHost("lower"), []);
  const mapTop = useCallback((api: Api): Api => paneApi(api, {
    setUi: (patch) => {
      if (patch.instruments || patch.calcOpen) setToolHost("top");
      api.setUi(patch);
    },
  }), []);
  const hub = hubOf(ui.section);
  // 1.3.862 (Oscar): la ciudad se pausa fuera de Central — el árbol cae y nadie está ahí para oírlo.
  useEffect(() => {
    const html = document.documentElement;
    if (hub === "desk") html.removeAttribute("data-cp-away"); else html.setAttribute("data-cp-away", "");
    return () => html.removeAttribute("data-cp-away");
  }, [hub]);
  // El piso inerte en Estudio (Oscar, 2026-12-20): con la pestaña
  // de Estudio abierta — sus dos caras, Estudio y Asesor — el
  // piso de Tron no se anima; la rejilla queda quieta para que
  // la página corra fluida. tron-floor.css lee [data-study].
  useEffect(() => {
    const html = document.documentElement;
    if (hub === "study") html.setAttribute("data-study", ""); else html.removeAttribute("data-study");
    return () => html.removeAttribute("data-study");
  }, [hub]);

  useEffect(() => {
    try { localStorage.setItem("faro-split", split ? "1" : "0"); } catch { /* ignore */ }
  }, [split]);
  useEffect(() => {
    try { localStorage.setItem("faro-split-ratio", String(splitRatio)); } catch { /* ignore */ }
  }, [splitRatio]);
  useEffect(() => {
    try { localStorage.setItem("faro-split-axis", splitAxis); } catch { /* ignore */ }
  }, [splitAxis]);
  useEffect(() => {
    try { localStorage.setItem("faro-split-section", lower); } catch { /* ignore */ }
  }, [lower]);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (min-height: 500px)");
    const apply = () => setWide(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const dragSplit = (e: ReactPointerEvent<HTMLDivElement>) => {
    const stack = stackRef.current;
    const pane = topPaneRef.current;
    const el = e.currentTarget;
    if (!stack || !pane) return;
    e.preventDefault();
    draggingRef.current = true;
    setDragging(true);
    const cols = wideRef.current && axisRef.current === "col";
    let pos = cols ? e.clientX : e.clientY;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const box = stack.getBoundingClientRect();
      const span = cols ? box.width : box.height;
      const start = cols ? box.left : box.top;
      if (span <= 0) return;
      const pct = Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, ((pos - start) / span) * 100));
      liveRatio.current = pct;
      pane.style.flex = `0 0 ${pct}%`;
      el.setAttribute("aria-valuenow", String(Math.round(pct)));
    };
    el.setPointerCapture(e.pointerId);
    paint();
    const move = (ev: PointerEvent) => {
      if (ev.cancelable) ev.preventDefault();
      pos = cols ? ev.clientX : ev.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const end = () => {
      if (raf) cancelAnimationFrame(raf);
      paint();
      draggingRef.current = false;
      setDragging(false);
      setSplitRatio(clampSplit(liveRatio.current));
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  };

  // 1.3.282: a line form is open somewhere in the app. The provider seats
  // (Libros draft and line-edit) speak through ui.draft/ui.editing, but other
  // seats keep their open state locally (the Central desk-edit, the Ahorros
  // pocket form) — every seat, present and future, renders the same form
  // root (.form-block.is-fit), so the shell watches for the root itself.
  // The chrome glide below reads this as one boolean: while a form holds,
  // the dock is driven away by state, not by however far the page happens
  // to be scrolled — Oscar's rule (2026-11-14): the dock never sits on the
  // keyboard, at any form height.
  // 1.3.336 (Oscar, 2026-11-20): refined by its owner — the exception guards
  // the KEYBOARD, not the form: with a form open but no field focused, the
  // scroll law governs the dock again (down hides, up returns), because the
  // editor must not take away access to the bottom bar. The glide below
  // reads kbUp() for that half; formOpen still marks that a form holds.
  const [fitOpen, setFitOpen] = useState(false);
  useEffect(() => {
    const check = () => setFitOpen(!!document.querySelector(".form-block.is-fit"));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.body, { subtree: true, childList: true });
    return () => mo.disconnect();
  }, []);
  const formOpen = ui.draft != null || ui.editing != null || fitOpen;
  // 1.3.374: el Manual abierto es una capa sin escritorio debajo — el
  // deslizamiento lo lee como escritorio ausente (ver el paso del lazo).
  const manualOpen = ui.manual !== null;

  useEffect(() => {
    const frame = topPaneRef.current?.closest<HTMLElement>(".app-frame");
    if (!frame || !topPaneRef.current) return;
    const units: { scroller: HTMLElement | Window; header: HTMLElement | null; dock: HTMLElement | null; host: HTMLElement | null }[] = [];
    if (split) {
      frame.querySelectorAll<HTMLElement>(".split-pane").forEach((pane) => {
        const scroller = pane.querySelector<HTMLElement>(".workspace");
        if (!scroller) return;
        units.push({ scroller, header: pane.querySelector(".top-chrome"), dock: pane.querySelector(".dock"), host: pane });
      });
    } else {
      units.push({
        scroller: window,
        header: topPaneRef.current.querySelector(".top-chrome"),
        dock: topPaneRef.current.querySelector(".dock"),
        host: null,
      });
    }
    const cleanups = units.map(({ scroller, header, dock, host }) => {
      const read = () => (scroller === window ? window.scrollY : (scroller as HTMLElement).scrollTop);
      let last = read();
      let headerTarget = 0;
      let dockTarget = 0;
      let headerVisual = 0;
      let dockVisual = 0;
      let headerH = 0;
      let dockTravel = 0;
      let raf = 0;
      let lastTs = 0;
      // 1.3.891: últimos valores escritos por el paso (ver el paso): si no
      // cambian, el paso no escribe nada.
      let lastChromeH = "", lastDockH = "", lastHeaderT = "", lastDockT = "", lastDrop = "", lastTravel = "";
      let lastHeaderAway = false, lastDockAway = false;
      let clamped = 0;
      // 1.3.891 (fallo de Oscar, 2026-12-14: la app se frisa al entrar al
      // Asesor): las medidas se cachean y solo se olvidan cuando el elemento
      // cambia de tamaño de verdad (ResizeObserver) o gira la ventana. Antes
      // cada paso del lazo re-medía con offsetHeight y getComputedStyle en
      // cuanto el objetivo bajaba de 1, y durante un montaje grande eso es
      // un layout forzado por cuadro contra un árbol a medio construir: el
      // lazo y el montaje se peleaban el cuadro y la entrada se hacía hielo.
      const measureHeader = () => {
        if (!header) return 0;
        if (headerH > 0) return headerH;
        headerH = header.offsetHeight || 0;
        return headerH;
      };
      const measureDock = () => {
        if (!dock) return 0;
        if (dockTravel > 0) return dockTravel;
        const bottom = parseFloat(getComputedStyle(dock).bottom);
        const extra = Number.isFinite(bottom) ? Math.max(0, bottom) : 0;
        dockTravel = dock.offsetHeight + extra;
        return dockTravel;
      };
      // 1.3.891: la consulta de medios se crea una vez por unidad: crearla en
      // cada paso re-evaluaba la consulta contra el viewport en pleno montaje.
      const landMql = window.matchMedia("(orientation: landscape) and (max-height: 520px) and (max-width: 1099px)");
      const phoneLand = () => landMql.matches;
      // 1.3.891: el paso lee la posición que el propio onScroll ya sigue, en
      // vez de leer scrollY en cada cuadro (una lectura de geometría contra
      // un árbol a medio montar fuerza el layout entero).
      let yNow = read();
      // 1.3.336 (Oscar, 2026-11-20): ¿hay un teclado sobre la página? Un campo
      // de texto con el foco — la señal que vale también en el shell Android,
      // donde la ventana se encoge con el teclado y el viewport visual no se
      // mueve. Los interruptores (checkbox/radio) no abren teclado.
      const kbUp = () => {
        const a = document.activeElement as HTMLElement | null;
        if (!a) return false;
        if (a.tagName === "TEXTAREA" || a.isContentEditable) return true;
        if (a.tagName !== "INPUT") return false;
        const ty = (a as HTMLInputElement).type;
        return ty !== "checkbox" && ty !== "radio" && ty !== "button" && ty !== "submit";
      };
      const step = (ts = 0) => {
        const dt = lastTs ? Math.min(34, ts - lastTs) : 16;
        lastTs = ts;
        // Leído antes de escribir nada: tras mover la cabecera, preguntar por la barra obligaba a recalcular la página.
        const dockOn = !!dock && dock.offsetHeight > 0;
        const y = yNow;
        if (y <= 0 || searchOpen || calOpen || exportOpen) headerTarget = 0;
        if (y <= 0) dockTarget = 0;
        const H = measureHeader();
        const T = measureDock();
        if (header) headerTarget = Math.max(0, Math.min(H, headerTarget));
        if (dock) dockTarget = Math.max(0, Math.min(T, dockTarget));
        // 1.3.282: the dock's form exception, in the overlay family of the
        // header's above — while a form holds, its target is full travel at
        // every scroll height, so the keyboard never finds it parked home.
        // 1.3.336 (Oscar, 2026-11-20): la excepción protege al TECLADO, no al
        // formulario en sí — con el editor abierto y sin teclado arriba, la
        // ley del scroll vuelve a mandar (bajar lo esconde, subir lo trae),
        // porque «así como está este editor no me permite acceso a la barra
        // inferior». Con un campo enfocado, la excepción sigue entera.
        if (formOpen && kbUp() && dock && T > 0) dockTarget = T;
        // 1.3.374 (Oscar, 2026-11-21 20:28): con el Manual abierto no hay
        // escritorio debajo — la capa lo cubre entero — y los flotantes
        // deben bajar a su esquina natural, no quedarse como si el
        // escritorio existiera: el objetivo es el recorrido completo
        // mientras la capa vive, y la ley del scroll vuelve al cerrarla.
        if (manualOpen && dock && T > 0) dockTarget = T;
        // 1.3.891: si el cuadro ya va tarde dos veces seguidas (dt pegado al
        // tope de 34 ms: un montaje pesado está peleando el hilo), el paso
        // salta directo al objetivo en vez de deslizar. La barra termina
        // exactamente donde la ley la pone; solo se pierde el desliz de
        // 300 ms que el teléfono no podía pagar en ese momento. Con los
        // cuadros sanos el desliz corre como siempre.
        if (dt >= 34) clamped++; else clamped = 0;
        if (phoneLand() || clamped >= 2) {
          headerVisual = headerTarget;
          dockVisual = dockTarget;
        } else {
          const glide = 1 - Math.exp(-dt / 52);
          headerVisual += (headerTarget - headerVisual) * glide;
          dockVisual += (dockTarget - dockVisual) * glide;
          if (Math.abs(headerTarget - headerVisual) < 0.2) headerVisual = headerTarget;
          if (Math.abs(dockTarget - dockVisual) < 0.2) dockVisual = dockTarget;
        }
        // 1.3.891: el paso solo escribe cuando el valor cambia de verdad.
        // Antes escribía las variables de la raíz y los transform en CADA
        // paso, también en reposo: cada escritura en <html> invalida el
        // estilo del documento entero y el siguiente cuadro lo recalcula
        // todo. En reposo el paso ahora no toca el DOM.
        if (header) {
          const ch = `${H}px`;
          if (host && lastChromeH !== ch) { lastChromeH = ch; host.style.setProperty("--chrome-h", ch); }
          const ht = headerVisual > 0.2 ? `translate3d(0,${(-headerVisual).toFixed(2)}px,0)` : "";
          if (lastHeaderT !== ht) { lastHeaderT = ht; header.style.transform = ht; }
          const ha = H > 0 && headerVisual >= H - 0.5;
          if (lastHeaderAway !== ha) { lastHeaderAway = ha; header.classList.toggle("is-away", ha); }
        }
        if (dock) {
          const dh = `${T}px`;
          if (host && lastDockH !== dh) { lastDockH = dh; host.style.setProperty("--dock-h", dh); }
          const dt2 = dockVisual > 0.2 ? `translate3d(0,${dockVisual.toFixed(2)}px,0)` : "";
          if (lastDockT !== dt2) { lastDockT = dt2; dock.style.transform = dt2; }
          const da = T > 0 && dockVisual >= T - 0.5;
          if (lastDockAway !== da) { lastDockAway = da; dock.classList.toggle("is-away", da); }
          // 1.3.372: los flotantes (Subir y el botón de Vista) viajan con la
          // barra en UN solo reloj — este paso publica el descenso visual y
          // el recorrido total SOBRE LOS PROPIOS BOTONES, y ambos lo consumen
          // por la variable (la lección de Brizna: si cada uno mide por su
          // cuenta, aterrizan el uno sobre el otro). Los dos viven FUERA del
          // marco: publicada en el marco, la variable no les llega. Antes iba
          // en la raíz, pero una variable en <html> la hereda la página
          // entera: cada cuadro del desliz recalculaba el estilo de todos los
          // elementos (~135 ms por cuadro en Estudio a 4x; ver dock-clock.ts).
          const drop = `${dockVisual.toFixed(2)}px`;
          if (lastDrop !== drop) {
            lastDrop = drop;
            const trav = `${T > 0 && dockOn ? T : 0}px`;
            const newTrav = lastTravel !== trav;
            lastTravel = trav;
            dockClock.drop = drop;
            dockClock.travel = trav;
            dockRiders().forEach((el) => {
              el.style.setProperty("--dock-drop", drop);
              if (newTrav) el.style.setProperty("--dock-travel", trav);
            });
          }
        }
        if (Math.abs(headerTarget - headerVisual) > 0.2 || Math.abs(dockTarget - dockVisual) > 0.2) raf = requestAnimationFrame(step);
        else { raf = 0; lastTs = 0; clamped = 0; }
      };
      step();
      const onScroll = () => {
        if (draggingRef.current) {
          last = read();
          yNow = last;
          return;
        }
        const y = read();
        yNow = y;
        let dy = y - last;
        last = y;
        if (phoneLand()) {
          if (Math.abs(dy) > 48) dy = 0;
        } else dy *= 0.8;
        if (searchOpen || calOpen || exportOpen || y <= 0) headerTarget = 0;
        else headerTarget += dy;
        if (y <= 0) dockTarget = 0;
        else dockTarget += dy;
        if (formOpen && kbUp()) dockTarget = measureDock();
        if (manualOpen) dockTarget = measureDock();
        if (!raf) raf = requestAnimationFrame(step);
      };
      scroller.addEventListener("scroll", onScroll, { passive: true });
      // 1.3.336: el foco entra y sale sin scroll — el lazo se despierta con él
      // para que la excepción del teclado se aplique y se levante al momento.
      const onFocus = () => { if (!raf) raf = requestAnimationFrame(step); };
      document.addEventListener("focusin", onFocus);
      document.addEventListener("focusout", onFocus);
      const forget = () => { headerH = 0; dockTravel = 0; };
      window.visualViewport?.addEventListener("resize", forget);
      window.addEventListener("orientationchange", forget);
      // 1.3.891: con las medidas cacheadas, un cambio de tamaño real de la
      // cabecera o de la barra es lo que olvida la medida (fuentes que
      // cargan, cromo que cambia), no cada paso del lazo.
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(forget) : null;
      if (header) ro?.observe(header);
      if (dock) ro?.observe(dock);
      return () => {
        ro?.disconnect();
        scroller.removeEventListener("scroll", onScroll);
        document.removeEventListener("focusin", onFocus);
        document.removeEventListener("focusout", onFocus);
        window.visualViewport?.removeEventListener("resize", forget);
        window.removeEventListener("orientationchange", forget);
        if (raf) cancelAnimationFrame(raf);
        if (header) {
          header.style.transform = "";
          header.classList.remove("is-away");
        }
        if (dock) {
          dock.style.transform = "";
          dock.classList.remove("is-away");
        }
        dockClock.drop = null;
        dockClock.travel = null;
        dockRiders().forEach((el) => { el.style.removeProperty("--dock-drop"); el.style.removeProperty("--dock-travel"); });
        host?.style.removeProperty("--chrome-h");
        host?.style.removeProperty("--dock-h");
      };
    });
    // 1.3.282: the keyboard leg for fields outside the form state (search,
    // quick-add). When the visual viewport falls materially below the layout
    // height — a keyboard over the page, well past any browser-chrome
    // collapse — the frame carries data-kb and the stylesheet parks the
    // portrait dock outright (styles.css, beside the split-pane precedent).
    // In the installed shell the window itself resizes (adjustResize), the
    // two heights move together and this leg stays silent by design: there
    // the form exception above is what keeps the dock off the keyboard.
    const kbCheck = () => {
      const vv = window.visualViewport;
      if (vv && window.innerHeight - vv.height > 120) frame.dataset.kb = "1";
      else delete frame.dataset.kb;
    };
    kbCheck();
    window.visualViewport?.addEventListener("resize", kbCheck);
    return () => {
      window.visualViewport?.removeEventListener("resize", kbCheck);
      delete frame.dataset.kb;
      cleanups.forEach((fn) => fn());
    };
  }, [split, searchOpen, calOpen, exportOpen, formOpen, manualOpen, ready, !!session]);

  useEffect(() => {
    const onBack = (e: Event) => {
      if (e.defaultPrevented || !calOpen) return;
      setCalOpen(false);
      e.preventDefault();
    };
    window.addEventListener("faro-back", onBack);
    return () => window.removeEventListener("faro-back", onBack);
  }, [calOpen]);

  useEffect(() => {
    if (!calOpen) return;
    const close = (e: PointerEvent) => {
      if (!calRef.current?.contains(e.target as Node)) setCalOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [calOpen]);

  // Amber shooting stars behind the calendar: one at a time, every ~4–9s, Tron and night themes only.
  useEffect(() => {
    if (!calOpen) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const fire = () => {
      timer = window.setTimeout(fire, 4000 + Math.random() * 5000);
      const sky = calSky.current;
      const theme = document.documentElement.dataset.theme as ThemeId | undefined;
      if (!sky || document.hidden || !theme || !NIGHT_THEMES.includes(theme) || sky.firstChild) return;
      const star = document.createElement("i");
      star.className = "cal-star";
      const w = sky.clientWidth, h = sky.clientHeight;
      const angle = -(8 + Math.random() * 26) * (Math.random() < 0.5 ? 1 : -1);
      const fromLeft = Math.random() < 0.5;
      const len = 40 + Math.random() * 30;
      const dist = w * (0.55 + Math.random() * 0.35);
      star.style.cssText = `top:${(0.12 + Math.random() * 0.72) * h}px;left:${fromLeft ? -len : w}px;width:${len}px;--a:${fromLeft ? angle : 180 + angle}deg;--d:${dist}px`;
      star.addEventListener("animationend", () => star.remove());
      sky.appendChild(star);
      window.setTimeout(() => star.remove(), 1200);
    };
    timer = window.setTimeout(fire, 1500 + Math.random() * 2500);
    return () => window.clearTimeout(timer);
  }, [calOpen]);

  useEffect(() => {
    if (!ui.highlight) return;
    const timer = window.setTimeout(() => {
      arriveAll();
      document.querySelector(`[data-line-id="${CSS.escape(ui.highlight)}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [ui.highlight, ui.section, ui.year, ui.month]);

  useEffect(() => {
    const onBack = (e: Event) => {
      if (e.defaultPrevented || !searchOpen) return;
      setSearchOpen(false);
      e.preventDefault();
    };
    window.addEventListener("faro-back", onBack);
    return () => window.removeEventListener("faro-back", onBack);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const close = (e: PointerEvent) => {
      const target = e.target as Node;
      if (searchRef.current?.contains(target) || searchPopRef.current?.contains(target)) return;
      setSearchOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const place = () => {
      const desk = deskRef.current;
      const pop = searchPopRef.current;
      if (!desk || !pop) return;
      const bottom = desk.getBoundingClientRect().bottom;
      pop.style.top = `${Math.round(bottom + 8)}px`;
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [searchOpen]);

  // 1.3.201: the selection placers run in the LAYOUT phase, not after
  // paint. The pill's target used to be committed a frame behind the
  // buttons' own paint, so the selection's pieces never even started
  // together; committed before the same frame paints, pill, frame and
  // ink share one start as well as one clock. Same computation,
  // earlier phase — here and in the vault/glass placers below and in
  // SectionView's pair.
  useLayoutEffect(() => {
    const root = segRef.current;
    if (!root) return;
    const current = root.querySelector<HTMLElement>('[aria-current="page"]');
    const pill = root.querySelector<HTMLElement>(".seg-pill");
    if (!current || !pill) return;
    const again = () => {
      if (pill.isConnected && current.isConnected && current.getAttribute("aria-current") === "page") measureSoon(pill, () => placePill(pill, current, false));
    };
    measureSoon(pill, () => placePill(pill, current));
    // 1.3.836 (captura de Oscar: la ficha de Ingresos «apagada»
    // estando seleccionada, vista dos veces y nunca reproducible
    // a voluntad): el colocador no oía la bóveda. Llegar a Libros
    // con una bóveda o una deuda puesta lo dejaba sin ficha actual
    // y la pastilla a 0 px; tocar después la ficha de la sección
    // que ya era la guardada no cambiaba ninguna dependencia, así
    // que nadie volvía a colocarla y la selección se veía apagada
    // hasta tocar otra ficha. La bóveda entra en las dependencias
    // y la barra se vigila por tamaño: si la fila cambia de ancho
    // (giro, letra, modo), la pastilla se recoloca sola.
    const ro836 = new ResizeObserver(again);
    ro836.observe(root);
    // 1.3.206: the strip is only drawn once the books are ready (the loading frame renders first), so a Shell
    // mounted straight onto Libros or Estudio — every unlock, resume behind the lock, reload — used to leave
    // the pill at 0 px until a tap. Placing again when the screen appears (and once the fonts settle) fixes it.
    const offFonts = fontsSettled(again);
    return () => { ro836.disconnect(); offFonts(); };
  }, [ui.section, vault, hub, ready, !!session]);

  // Savings tabs: when the four tabs don't fit on one bar (narrow phone, large text, long English labels), they drop their small icons
  // (data-squeeze 1), then tighten their letters (2), so no tab ever spills past the bar. The (?) floats over the bar and takes no room.
  useLayoutEffect(() => {
    const bar = vaultRef.current;
    if (!bar) return;
    const fit = function* (): Measure {
      const btns = [...bar.querySelectorAll<HTMLElement>(":scope > button")];
      const lay = (level: number, flex: string) => {
        if (level) bar.setAttribute("data-squeeze", String(level)); else bar.removeAttribute("data-squeeze");
        btns.forEach((b) => { b.style.flex = flex; });
      };
      let level = 0;
      for (; level < 3; level++) {
        lay(level, "none");
        yield; // lee
        const cs = getComputedStyle(bar);
        const room = bar.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
        const need = btns.reduce((sum, b) => sum + b.getBoundingClientRect().width, 0) + (parseFloat(cs.columnGap) || 0) * (btns.length - 1);
        yield; // escribe
        if (need <= room + 0.5) break;
      }
      lay(Math.min(level, 2), "");
      yield* placeVault(bar);
    };
    const again = () => measureSoon(bar, fit);
    again();
    const ro = new ResizeObserver(again);
    ro.observe(bar);
    const offFonts = fontsSettled(again);
    return () => { ro.disconnect(); offFonts(); forgetMeasure(bar); };
  }, [hub, lang]);

  useLayoutEffect(() => {
    const bar = vaultRef.current;
    if (bar && !isMeasuring(bar)) measureSoon(bar, () => placeVault(bar)); // si la barra se está ajustando, ella coloca su luz
  }, [vault, hub, ready, !!session]);

  useLayoutEffect(() => {
    const place = (root: HTMLElement | null) => {
      const pill = root?.querySelector<HTMLElement>(".dock-glass");
      if (!root || !pill) return;
      measureSoon(pill, function* () {
        const current = root.querySelector<HTMLElement>('[aria-current="page"], [aria-pressed="true"]');
        if (!current) {
          pill.classList.remove("is-on", "is-gliding");
          return;
        }
        const glide = pill.classList.contains("is-on");
        if (!glide) pill.style.transition = "none";
        yield; // lee
        const width = `${current.offsetWidth}px`, height = `${current.offsetHeight}px`, transform = `translate3d(${current.offsetLeft}px, ${current.offsetTop}px, 0)`;
        yield; // escribe
        pill.style.width = width;
        pill.style.height = height;
        pill.style.transform = transform;
        pill.classList.add("is-on");
        pill.classList.remove("is-gliding");
        yield; // lee: así el brillo vuelve a empezar, y la primera colocación no se ve llegar
        void pill.offsetWidth;
        yield; // escribe
        if (glide) pill.classList.add("is-gliding"); else pill.style.transition = "";
      });
    };
    place(railRef.current);
    place(sideRef.current);
    const onResize = () => {
      railRef.current?.querySelector(".dock-glass")?.classList.remove("is-gliding", "is-on");
      sideRef.current?.querySelector(".dock-glass")?.classList.remove("is-gliding", "is-on");
      place(railRef.current);
      place(sideRef.current);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [ui.section, vault, moneyOpen, ready]);

  const cal = useMemo(() => buildCal(session, calYear, calMonth), [session, calYear, calMonth]);
  const calHol = useMemo(() => new Map(holidaysFor(lang === "en" ? "en" : "es", calYear, calMonth).map((h) => [h.day, h])), [lang, calYear, calMonth]);

  useEffect(() => {
    if (ready && session) window.dispatchEvent(new Event("faro:shell-ready"));
  }, [ready, !!session]);

  /* Novedades (1.3.346, Oscar): al abrir tras una actualización, la app
   * compara su versión con la última que ESTE teléfono ya vio
   * (faro-news-seen, estado del aparato, no del libro). Una instalación
   * nueva se marca vista en silencio — nada es «nuevo» para quien
   * llega. Si entre lo no visto hay una nota grande, se anuncia UNA
   * vez con la tarjeta; las menores viven en Ajustes sin interrumpir.
   * Funciona igual si la actualización llegó por la web, sin APK.
   * 1.3.533: sin grandes en el tramo, las menores se presentan una vez
   * resumidas en un punto (summaryFor), con el título por su tema
   * (1.3.612, Frente E: nunca el tramo de versiones). */
  const newsChecked = useRef(false);
  useEffect(() => {
    if (!ready || !session || newsChecked.current) return;
    newsChecked.current = true;
    let seen: string | null = null;
    try { seen = localStorage.getItem("faro-news-seen"); } catch { /* sin almacenamiento */ }
    if (seen == null) {
      try { localStorage.setItem("faro-news-seen", FARO_VERSION); localStorage.setItem("faro-news-born", FARO_VERSION); } catch { /* sin almacenamiento */ }
      /* 1.3.862 (Oscar): quien llega comienza en Ritmo, el intermedio,
       * y eso no pasa sin aviso: los tres modos se le ofrecen para
       * explorarlos y se le dice dónde cambiarlo. */
      if (!session.ledger.settings.mode) {
        faro.commit((s) => ({ ...s, settings: { ...s.settings, mode: "ritmo" as const } }), "Ritmo");
        newsCard({
          cards: [{
            kicker: lang === "en" ? "Welcome to Faro" : "Bienvenido a Faro",
            title: lang === "en" ? "You start in Rhythm" : "Comienzas en Ritmo",
            points: lang === "en"
              ? ["Faro has three modes: Essential, the simplest; Rhythm, the middle one, where you are now; and Complete, everything in sight. Nothing is deleted by changing: it is the same book, read with more or fewer pieces.", "Explore them whenever you like in Settings, under Mode."]
              : ["Faro tiene tres modos: Esencial, el más sencillo; Ritmo, el intermedio, donde estás ahora; y Completo, todo a la vista. Cambiar no borra nada: es el mismo libro, leído con más o menos piezas.", "Explóralos cuando quieras en Ajustes, en Modo."],
          }],
          ok: lang === "en" ? "Got it" : "Entendido",
          next: lang === "en" ? "Next" : "Siguiente",
          back: lang === "en" ? "Back" : "Atrás",
          of: lang === "en" ? "of" : "de",
          current: FARO_VERSION,
        });
      }
      return;
    }
    const entries = announcementsFor(seen, FARO_VERSION);
    if (entries.length) {
      // 1.3.385: el anuncio ofrece TODAS las grandes sin ver como
      // serie (antes solo la más nueva); cada tarjeta lleva su puerta
      // cuando su nota nombra un lugar. Terminar la serie — o tomar
      // una puerta — marca la versión como vista; cerrarla sin
      // terminar no marca nada.
      newsCard({
        cards: entries.map((entry) => ({
          kicker: lang === "en" ? `What's new · ${entry.version}` : `Novedades · ${entry.version}`,
          title: entry.title[lang],
          points: entry.points[lang],
          topic: entry.topic,
        })),
        ok: lang === "en" ? "Got it" : "Entendido",
        next: lang === "en" ? "Next" : "Siguiente",
        back: lang === "en" ? "Back" : "Atrás",
        of: lang === "en" ? "of" : "de",
        current: FARO_VERSION,
      });
    } else {
      // 1.3.533 (fallo de Oscar): un tramo sin grandes tampoco calla —
      // sus menores se presentan una vez, resumidas en un solo punto.
      // 1.3.612 (Escudriñio, Frente E): el título de esa tarjeta nombra
      // el TEMA de los cambios, nunca el tramo «De la X a la Y» — la
      // versión ya va en el encabezado de la tarjeta.
      const sum = summaryFor(seen, FARO_VERSION);
      if (sum) {
        newsCard({
          cards: [{
            kicker: lang === "en" ? `What's new · ${FARO_VERSION}` : `Novedades · ${FARO_VERSION}`,
            title: sum.title[lang],
            points: sum.points[lang],
          }],
          ok: lang === "en" ? "Got it" : "Entendido",
          next: lang === "en" ? "Next" : "Siguiente",
          back: lang === "en" ? "Back" : "Atrás",
          of: lang === "en" ? "of" : "de",
          current: FARO_VERSION,
        });
      }
    }
  }, [ready, !!session, lang]);
  // 1.3.205: the Cyberpunk city only behind the drawn screens (never the boot frame, gates or teardown).
  useEffect(() => (ready && session ? cpShellLive() : undefined), [ready, !!session]);

  // The manual's text: warm it when idle. A deep link (#manual or #manual=<topic>) opens it once, after unlock.
  const linked = useRef(false);
  useEffect(() => {
    if (!ready || !session) return;
    prefetchManual();
    if (linked.current) return;
    linked.current = true;
    const m = /^#manual(?:=([\w-]+))?$/.exec(location.hash);
    if (!m) return;
    history.replaceState(history.state, "", location.pathname + location.search);
    faro.openManual(m[1] ?? "");
  }, [ready, !!session]);

  // "Ir allí" to Cambio on a wide screen opens the side panel (the sheet is for phones).
  useEffect(() => {
    const onOpen = (e: Event) => { if ((e as CustomEvent).detail === "money-aside") setMoneyOpen(true); };
    window.addEventListener("faro-open", onOpen);
    return () => window.removeEventListener("faro-open", onOpen);
  }, []);

  if (!ready || !session) {
    return (
      <main className="splash">
        <div className="splash-beam" aria-hidden />
        <div className="brand-lockup">
          <Mark className="size-12" bold />
          <h1 className="text-5xl">Faro</h1>
          <p className="tagline">{t("boot")}</p>
        </div>
      </main>
    );
  }

  const today = new Date();
  const onThisMonth = ui.year === today.getFullYear() && ui.month === today.getMonth() + 1;
  const display = session.ledger.settings.display;
  // La moneda de la moneda: un toque alterna $ ⇄ C$ al instante, como
  // siempre; el DOBLE toque salta a la invitada (o abre su configuración
  // si aún no hay ninguna) — el segundo toque deshace el cambio del
  // primero, así la vista oficial nunca se mueve en el salto (mapa F7).
  const onCoin = () => {
    const now = Date.now();
    const dbl = now - coinTapAt.current < 320;
    coinTapAt.current = now;
    if (faro.guestOn) {
      if (dbl) { faro.toggleGuest(); return; }
      const g = faro.guest!;
      const per = g.per.toLocaleString(lang === "en" ? "en-US" : "es-NI", { maximumFractionDigits: 4 });
      const day = new Date(`${g.asOf}T12:00:00`).toLocaleDateString(lang === "en" ? "en-US" : "es-NI", { day: "numeric", month: "short" });
      importToast({ text: lang === "en" ? `1 $ = ${per} ${g.code} · rate of ${day}${g.source === "manual" ? " · your rate" : ""} · double-tap the coin to go back` : `1 $ = ${per} ${g.code} · tasa del ${day}${g.source === "manual" ? " · tu tasa" : ""} · doble toque en la moneda para volver` });
      return;
    }
    faro.commit((s) => ({ ...s, settings: { ...s.settings, display: s.settings.display === "NIO" ? "USD" : "NIO" } }), "Vista");
    if (dbl) {
      if (faro.guest) faro.toggleGuest();
      else faro.openGuestConfig();
    }
  };
  const week = dateFmt(lang === "en" ? "en-US" : "es-NI", { weekday: "narrow" }).format;
  // En español, las iniciales de la semana van de dos letras y con su
  // acento (orden de Oscar, 2026-12-26): Lu Ma Mi Ju Vi Sá Do, en el
  // orden de la fila, que nace en lunes como el ancla de abajo.
  const weekEs = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
  const weekStart = new Date(2024, 0, 1);

  const homeSide = moneyOpen || vault || ui.section === "desk" || ui.section === "settings" ? "left" : "right";
  const dockClass = !split ? (homeSide === "left" ? " is-hide-right" : " is-hide-left") : "";

  const openLower = () => setLower((cur) => (cur === ui.section ? pairedSection(ui.section) : cur));
  // 1.3.372 (fallo de Oscar, 2026-11-21 17:31): el hueco que dejan las
  // vistas en la barra superior lo ocupa el acceso directo a Preguntar al
  // Asesor — un toque lleva a la caja y le da el foco, listo para escribir.
  // 1.3.374 (su teléfono, 2026-11-21 20:22): el aterrizaje enmarca la CAJA
  // ENTERA — cabecera, campo, sugeridas y la fila «A la mano» — como en su
  // segunda foto, no el campo centrado que la dejaba partida. Por eso el
  // desplazamiento va a la caja con block:"start" y el foco llega con
  // preventScroll, para que el teclado no vuelva a partir el encuadre.
  const goAsk = () => {
    guardPanelExit(() => {
      setRecall(false); setMoneyOpen(false); setVault(null);
      // 2026-12-30 (orden de Oscar): el foco viejo llegaba por un reloj a
      // los 450 ms, fuera del toque, y en su teléfono el teclado nunca
      // subía: la vista cambiaba y había que tocar la caja otra vez. El
      // cambio de vista se asienta DENTRO del toque (flushSync) y el foco
      // se da en el mismo gesto, que es cuando el teléfono concede el
      // teclado. El encuadre de la caja entera (374) no cambia. Si el
      // foco no prendió (una guarda difirió el gesto), el reloj de antes
      // queda como segundo intento, igual que estaba.
      flushSync(() => setUi({ section: "advice" }));
      const box = document.querySelector<HTMLElement>('[data-anchor="advisor-ask"]');
      const el = document.querySelector<HTMLElement>('[data-anchor="ask-input"]');
      box?.scrollIntoView({ block: "start" });
      el?.focus({ preventScroll: true });
      if (el && document.activeElement !== el) {
        window.setTimeout(() => {
          box?.scrollIntoView({ block: "start" });
          el?.focus({ preventScroll: true });
        }, 450);
      }
    });
  };
  const toggleFloat = () => {
    if (!floatOn) {
      const taken = new Set<SectionId>([ui.section, ...(split ? [lower] : [])]);
      if (taken.has(floatSection)) {
        const pick = (["advice", "stats", "desk", "income", "variable"] as SectionId[]).find((id) => !taken.has(id));
        if (pick) setFloatSection(pick);
      }
      setFloatMin(false);
      setFloatOn(true);
      return;
    }
    setFloatMin((m) => !m);
  };
  return (
    <>
    <PeopleInbox />
    <BankDock />
    <Suspense fallback={null}><LinkInbox /></Suspense>
    <div ref={frameRef} className={`app-frame${split ? " is-split" : ""}${wide && split && splitAxis === "col" ? " is-cols" : ""}${dragging ? " is-dragging" : ""}${dockClass}`}>
      {/* El panel lateral es de toda la app (recomendación 7): su manija
          vive en el marco, no en una pantalla. */}
      <FaroPanel />
      <nav ref={railRef} className="rail" aria-label={t("nav.desk")}>
        <div className="dock-face">
        <i className="dock-glass" aria-hidden />
        <button type="button" className="nav-btn" aria-current={!moneyOpen && !vault && ui.section === "desk" ? "page" : undefined} onClick={() => guardPanelExit(() => { setRecall(false); setMoneyOpen(false); setVault(null); setUi({ section: "desk" }); })}>
          <SectionIcon id="desk" />
          <span>{t("nav.desk")}</span>
        </button>
        {VAULT.filter((id) => vaultStopVisible(id, has)).map((id) => (
          <button key={id} type="button" className="nav-btn" data-vault={id} aria-current={!moneyOpen && vault === id ? "page" : undefined} onClick={() => guardPanelExit(() => {
            setRecall(false);
            setMoneyOpen(false);
            if (hub !== "books") setUi({ section: "income" });
            if (vault && vault !== id) setSlideDir(VAULT.indexOf(id) > VAULT.indexOf(vault as (typeof VAULT)[number]) ? 1 : -1);
            setVault(id);
          })}>
            {id === "save" ? <Landmark className="size-4" /> : id === "meta" ? <Flag className="size-4" /> : id === "retiro" ? <Hourglass className="size-4" /> : <Shield className="size-4" />}
            <span>{id === "save" ? t("desk.savings") : id === "meta" ? t("vault.meta") : id === "retiro" ? t("vault.retiro") : t("vault.emerg")}</span>
          </button>
        ))}
        <button type="button" className="nav-btn" data-anchor="nav-folios" aria-current={!moneyOpen && !vault && hub === "folios" ? "page" : undefined} onClick={() => guardPanelExit(() => { setRecall(false); setMoneyOpen(false); setVault(null); setUi({ section: lastPastilla.current }); })}>
          <SectionIcon id="archivo" />
          <span>{t("nav.folios")}</span>
        </button>
        <button ref={moneyDock} type="button" className="nav-btn" aria-pressed={moneyOpen} onClick={() => { setRecall(false); setMoneyOpen((open) => !open); }}>
          <Coins className="size-4" />
          <span>{t("convert.title")}</span>
        </button>
        <button type="button" className="nav-btn" aria-current={!moneyOpen && !vault && ui.section === "settings" ? "page" : undefined} onClick={() => { setRecall(false); setMoneyOpen(false); setVault(null); setUi({ section: "settings" }); }}>
          <SectionIcon id="settings" />
          <span>{t("nav.settings")}</span>
        </button>
        </div>
      </nav>
      <div className={split ? "split-stack" : "stage"} ref={stackRef}>
        <div ref={topPaneRef} className={split ? "split-pane" : "stage-pane"} style={split ? { flex: `0 0 ${draggingRef.current ? liveRatio.current : splitRatio}%` } : undefined}>
        <header className="top-chrome">
          <span className="cp-kata" aria-hidden="true">サイバーパンク</span>
          <SampleEdge />
          {has("debt.scale") ? <div className="top-scale">{topScaleOn ? <DebtScale top value={topDebt} onPick={pickTopDebt} /> : null}</div> : null}
          <div className="top-row">
            <button type="button" className="brand-mini" data-anchor="top-brand" onClick={() => { setRecall(false); setMoneyOpen(false); setVault(null); setUi({ section: "desk" }); }}>
              <span className="brand-lamp" aria-hidden>
                <i className="brand-beam" />
                <i className="brand-glow" />
                <Mark className="size-7" bold />
              </span>
              <span className="brand-word">Faro</span>
              <SamplePill />
              <i data-anchor="top-sync" className={`sync-dot ${sync}`} title={t(SYNC_KEY[sync])} />
            </button>
            <div className="top-actions">
              <div className="hist-nav" data-anchor="top-undo">
                <button type="button" className="hist-btn" aria-label={t("undo")} disabled={!canUndo} onClick={undo}>
                  <Undo2 />
                </button>
                <button type="button" className="hist-btn" aria-label={t("redo")} disabled={!canRedo} onClick={redo}>
                  <Redo2 />
                </button>
              </div>
              <div className="account-slot"><UserButton /></div>
              <div className="desk-grid">
                {/* Fo-5/X-21 (etapa 3.3): el panel de informes nace en Ritmo
                    (export.panel); en Esencial la barra no lo lleva y la
                    salida universal es la copia del libro de Ajustes. */}
                {has("export.panel") ? <ExportPanel open={exportOpen} onOpenChange={setExportOpen} /> : null}
                <button type="button" data-anchor="top-gear" className="icon-btn phone-gear" aria-label={t("nav.settings")} aria-current={hub === "settings" ? "page" : undefined} onClick={() => setUi({ section: "settings" })}>
                  <Settings className="size-4" />
                </button>
              </div>
            </div>
          </div>
          <div className="icon-desk" ref={deskRef}>
            <div className="hub-line">
              <span className="hub-mark" aria-hidden />
              <span className="hub-name">{hub === "books" ? t("hub.books") : hub === "study" ? t("hub.study") : hub === "settings" ? t("nav.settings") : hub === "folios" ? t("nav.folios") : t("nav.desk")}<Hint topic={hub === "books" ? "libros" : hub === "study" ? (ui.section === "advice" ? "asesor" : "estudio") : hub === "settings" ? "ajustes" : hub === "folios" ? "folios" : "central"} className="hub-hint" avoid=".icon-desk .icon-desk-tools > *" /></span>
            </div>
            <div className="icon-desk-tools">
              <button
                type="button"
                className="icon-btn theme-toggle cal-launch"
                data-anchor="top-theme"
                aria-label={NIGHT_THEMES.includes(session.ledger.settings.theme) ? t("theme.day") : t("theme.night")}
                onClick={() => {
                  const current = session.ledger.settings.theme;
                  const night = NIGHT_THEMES.includes(current);
                  if (night) localStorage.setItem("faro-night-theme", current);
                  else localStorage.setItem("faro-day-theme", current);
                  const stored = localStorage.getItem(night ? "faro-day-theme" : "faro-night-theme");
                  const pool = night ? DAY_THEMES : NIGHT_THEMES;
                  const next = stored && pool.includes(stored as ThemeId) ? stored as ThemeId : night ? "claro" : "oscuro";
                  faro.commit((s) => ({ ...s, settings: { ...s.settings, theme: next } }), next);
                }}
              >
                {NIGHT_THEMES.includes(session.ledger.settings.theme) ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </button>
              {/* El acceso al Asesor vive en este hueco desde la 1.3.372
                  (era el del icono de Vista; las vistas bajaron al botón
                  flotante permanente). Su marca es la brújula desde la
                  1.3.374: la burbuja con interrogación no le convencía a
                  Oscar y nada en Faro debe leerse como «IA», porque no lo
                  es. La 1.3.374 lo mudó dentro de la rejilla (tema ·
                  calendario · Asesor · lupa · moneda) y la 1.3.375 lo
                  devuelve a este asiento por su revocación de la misma
                  noche (2026-11-21 20:51): «hay un espacio necesario
                  entre el calendario y la lupa» — la rejilla guarda ese
                  aire; todo lo demás de la 374 queda. */}
              <button
                type="button"
                className="icon-btn theme-toggle cal-launch"
                data-anchor="top-ask"
                aria-label={lang === "en" ? "Ask your Advisor" : "Pregúntale a tu Asesor"}
                onClick={goAsk}
              >
                <Compass className="size-4" />
              </button>
              <div className="cal-anchor search-anchor" ref={searchRef} data-anchor="top-search">
                <button type="button" className="icon-btn theme-toggle cal-launch" aria-label={t("search")} aria-expanded={searchOpen} onClick={() => { setSearchBack(null); setSearchOpen((v) => !v); }}>
                  <Search className="size-4" />
                </button>
              </div>
              <div className="desk-grid">
                <div className="cal-anchor" ref={calRef} data-anchor="top-cal">
                  {has("nav.calendar") ? (
                  <button
                    type="button"
                    className="icon-btn theme-toggle cal-launch"
                    aria-expanded={calOpen}
                    aria-haspopup="dialog"
                    aria-label={t("month.calendar")}
                    onClick={() => {
                      setExportOpen(false);
                      setCalYear(ui.year);
                      setCalMonth(ui.month);
                      setCalDay(null);
                      setCalOpen((open) => !open);
                    }}
                  >
                    <CalendarDays className="size-4" />
                    {onThisMonth ? null : <i className="cal-away" />}
                  </button>
                  ) : null}
                  {calOpen && has("nav.calendar") ? (
                    <div
                      className="cal-sheet"
                      role="dialog"
                      aria-label={t("month.calendar")}
                      onPointerDown={(e) => {
                        if (e.button !== 0) return;
                        calDrag.current = { x: e.clientX, y: e.clientY, moved: false };
                      }}
                      onPointerMove={(e) => {
                        const dx = e.clientX - calDrag.current.x;
                        const dy = e.clientY - calDrag.current.y;
                        if (!calDrag.current.moved) {
                          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
                          if (Math.abs(dy) > Math.abs(dx)) return;
                          calDrag.current.moved = true;
                          e.currentTarget.setPointerCapture(e.pointerId);
                        }
                        const body = calBody.current;
                        if (!body) return;
                        const cap = Math.max(-78, Math.min(78, dx));
                        body.style.transition = "none";
                        body.style.transform = `translate3d(${cap}px,0,0)`;
                      }}
                      onPointerUp={(e) => {
                        const dx = e.clientX - calDrag.current.x;
                        const dy = e.clientY - calDrag.current.y;
                        const body = calBody.current;
                        const slide = Math.abs(dx) >= 26 && Math.abs(dx) > Math.abs(dy);
                        if (!slide) {
                          if (body) {
                            body.style.transition = "transform 160ms cubic-bezier(.22,1,.36,1)";
                            body.style.transform = "translate3d(0,0,0)";
                          }
                          return;
                        }
                        calDrag.current.moved = true;
                        const next = new Date(calYear, calMonth - 1 + (dx < 0 ? 1 : -1), 1);
                        if (body) {
                          body.style.transition = "transform 160ms cubic-bezier(.22,1,.36,1)";
                          body.style.transform = `translate3d(${dx < 0 ? -48 : 48}px,0,0)`;
                        }
                        setCalYear(next.getFullYear());
                        setCalMonth(next.getMonth() + 1);
                        setCalDay(null);
                        requestAnimationFrame(() => {
                          if (!calBody.current) return;
                          calBody.current.style.transition = "none";
                          calBody.current.style.transform = `translate3d(${dx < 0 ? 36 : -36}px,0,0)`;
                          requestAnimationFrame(() => {
                            if (!calBody.current) return;
                            calBody.current.style.transition = "transform 180ms cubic-bezier(.22,1,.36,1)";
                            calBody.current.style.transform = "translate3d(0,0,0)";
                          });
                        });
                      }}
                    >
                      <div className="cal-sky" ref={calSky} aria-hidden="true" />
                      <div className="cal-slide" ref={calBody}>
                        <button type="button" className={`cal-month${calYear === today.getFullYear() && calMonth === today.getMonth() + 1 ? "" : " is-away"}`} onClick={() => { const n = new Date(); setCalYear(n.getFullYear()); setCalMonth(n.getMonth() + 1); setCalDay(null); }}>
                          {monthName(lang, calMonth)} {calYear}
                        </button>
                        <div className="cal-week">
                          {Array.from({ length: 7 }, (_, i) => <span key={i}>{lang === "es" ? weekEs[i] : week(new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i))}</span>)}
                        </div>
                        <div className="cal-days">
                          {Array.from({ length: cal.lead }, (_, i) => <span key={`e${i}`} />)}
                          {cal.cells.map((cell) => (
                            <button key={cell.day} type="button" className={[cell.day === calDay ? "is-pick" : cell.today ? "is-today" : "", calHol.get(cell.day) ? `is-hol is-${calHol.get(cell.day)!.kind}` : ""].join(" ").trim() || undefined} title={calHol.get(cell.day)?.name} onClick={() => setCalDay(cell.day)}>
                              <span>{cell.day}</span>
                              <span className="cal-dots">{cell.dots.map((tone) => <i key={tone} className={tone} />)}</span>
                            </button>
                          ))}
                        </div>
                        {/* 1.3.318 (palabra de Oscar): el calendario vive en
                            Esencial como calendario de PLAN — días, puntos,
                            nombres y vencimientos — y el pie de totales del
                            mes (entra / sale / queda) es lectura de Ritmo:
                            su asiento es nav.calendar-totals. */}
                        {has("nav.calendar-totals") ? (
                        <div className="cal-foot">
                          <span><em>{t("cal.in")}</em><strong className="num good">{fmt(cal.income)}</strong></span>
                          <span><em>{t("cal.out")}</em><strong className="num bad">{fmt(cal.expense)}</strong></span>
                          <span><em>{t("cal.net")}</em><strong className="num">{fmt(cal.income - cal.expense)}</strong></span>
                        </div>
                        ) : null}
                        {calDay && calHol.get(calDay) ? <p className={`cal-hol is-${calHol.get(calDay)!.kind}`}>{calHol.get(calDay)!.name}</p> : null}
                        {calDay ? (
                          <div className="cal-pick">
                            <div className="cal-names">
                              {(cal.days.get(calDay)?.items ?? []).length ? cal.days.get(calDay)!.items.map((item) => (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => {
                                    // N-3: un aterrizaje de bóveda que el modo no tiene cae a Folios
                                    // como movimiento del día; un libro dormido (Compras) igual.
                                    if (item.vault && vaultStopVisible(item.vault, has)) setUi({ section: "income", vault: item.vault, year: calYear, month: calMonth });
                                    else if (item.vault) setUi({ section: "historial", year: calYear, month: calMonth });
                                    else { const place = placeFor(item.kind); setUi({ section: place === "shops" && !has("books.shops") ? "historial" : place, year: calYear, month: calMonth, highlight: item.id }); }
                                    setCalOpen(false);
                                  }}
                                >
                                  {item.name}
                                </button>
                              )) : <p>{t("cal.empty")}</p>}
                            </div>
                            <button type="button" onClick={() => setCalDay(null)}>{t("cal.use")}</button>
                          </div>
                        ) : cal.undated > 0 ? (
                          <p className="cal-note">{cal.undated} {t("cal.undated")}</p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              <button
                type="button"
                className={`currency-bubble${faro.guestOn ? " is-guest" : ""}`}
                data-anchor="top-coin"
                aria-label={t("currency.toggle")}
                onClick={onCoin}
              >
                <svg viewBox="0 0 32 32" className="gold-coin" aria-hidden>
                  <defs>
                    <radialGradient id="faro-coin" cx="32%" cy="28%" r="72%">
                      <stop offset="0%" stopColor="#fff6d8" />
                      <stop offset="42%" stopColor="#e4c27a" />
                      <stop offset="100%" stopColor="#8a6118" />
                    </radialGradient>
                  </defs>
                  <circle cx="16" cy="16" r="15" fill="url(#faro-coin)" />
                  <circle cx="16" cy="16" r="13.2" fill="none" stroke="#6a4c12" strokeWidth="0.6" />
                  <circle cx="16" cy="16" r="14.2" fill="none" stroke="#a47b2e" strokeWidth="1.1" strokeDasharray="0.8 1.05" />
                  <text x="16" y="16.8" textAnchor="middle" dominantBaseline="middle">{faro.guestOn && faro.guest ? guestDef(faro.guest.code).sym : display === "NIO" ? "C$" : "$"}</text>
                </svg>
              </button>
              </div>
            </div>
            {searchOpen ? (
              <form
                className="search-pop"
                role="search"
                ref={searchPopRef}
                onSubmit={(e) => {
                  e.preventDefault();
                }}
              >
                <div className="search-pill">
                  <Search className="size-4" aria-hidden />
                  <input id="faro-search" type="search" enterKeyHint="search" value={ui.query} placeholder={t("search")} autoFocus onFocus={selectAllOnFocus} onChange={(e) => setUi({ query: e.target.value })} />
                </div>
                {ui.query.trim().length >= 2 ? (
                  <div className="hits" role="listbox">
                    {hits.length === 0 && settingHits.length === 0 && sceneHits.length === 0 && placeHits.length === 0 && fnHits.length === 0 && !reference && (manualData || manualGaveUp) ? <p className="p-3 text-sm">{t("search.empty")}</p> : null}
                    {renderReference()}
                    {/* 1.3.142 order inside Ajustes: settings first, books under their own header. From anywhere
                        else (1.3.148) the books lead as they always did and the settings follow under theirs. */}
                    {inSettings ? (
                      <>
                        {settingHits.length ? <p className="hit-group">{lang === "en" ? "In Settings" : "En Ajustes"}</p> : null}
                        {renderSettingHits()}
                        {settingHits.length && hits.length ? <p className="hit-group">{lang === "en" ? "In your books" : "En tus libros"}</p> : null}
                        {renderBookHits()}
                        {sceneHits.length ? <p className="hit-group">{lang === "en" ? "In the presentation" : "En la presentación"}</p> : null}
                        {renderSceneHits()}
                      </>
                    ) : (
                      <>
                        {/* §21 (1.3.382): los grupos de la buscadora — con
                            forma de verbo manda Funciones; con sustantivo,
                            Lugares. Las líneas declaran su orden en el
                            rótulo: coincidencia primero, luego lo reciente. */}
                        {verbal ? <>{renderFnGroup()}{renderPlaceGroup()}</> : <>{renderPlaceGroup()}{renderFnGroup()}</>}
                        {hits.length ? <p className="hit-group">{lang === "en" ? "Lines · best match, then newest" : "Líneas · coincidencia y fecha"}</p> : null}
                        {renderLineFilters()}
                        {renderBookHits()}
                        {settingHits.length ? <p className="hit-group">{lang === "en" ? "In Settings" : "En Ajustes"}</p> : null}
                        {renderSettingHits()}
                        {sceneHits.length ? <p className="hit-group">{lang === "en" ? "In the presentation" : "En la presentación"}</p> : null}
                        {renderSceneHits()}
                      </>
                    )}
                  </div>
                ) : null}
              </form>
            ) : null}
          </div>
        </header>
        <FaroPane map={mapTop}>
        <div className="workspace">
          <main
            ref={mainRef}
            className="main-pad"
            data-swipe="loop"
            onPointerDownCapture={(e) => {
              swiped.current = false; // a swipe that produced no click must not swallow the next real tap
if (swipeBlocked(e.currentTarget, e.target as Element)) return;
              swipe.current = { x: e.clientX, y: e.clientY, type: e.pointerType, axis: null, el: e.pointerType === "mouse" ? null : dragTarget(e.currentTarget, e.target as HTMLElement, hub) };
              // Touch/pen only: capturing a mouse press retargets its click to <main>, so desktop clicks never reach the row.
              if (e.pointerType !== "mouse") e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const st = swipe.current;
              if (!st || st.type === "mouse" || (hub !== "books" && hub !== "desk")) return;
              const dx = e.clientX - st.x, dy = e.clientY - st.y;
              if (st.axis !== "x") { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; st.axis = Math.abs(dx) > Math.abs(dy) * 1.3 ? "x" : "y"; }
              if (st.axis === "x") dragPane(st.el, dx);
            }}
            onPointerCancel={() => { if (swipe.current?.axis === "x") dragPane(swipe.current.el, null); swipe.current = null; }}
            onPointerUp={(e) => {
              const start = swipe.current;
              swipe.current = null;
              if (!start) return;
              const dx = e.clientX - start.x;
              const dy = e.clientY - start.y;
              if (!split && window.matchMedia(TABLET_RING_MQ).matches) {
                // 1.3.119 tablet/desktop (one pane, >= 1100 wide): a swipe walks every option of both bands as one loop
                // (left band top to bottom, then the right band, then back to the left). The band of the screen shown is the
                // docked one (homeSide), so crossing the end of one band opens the other and puts the first behind its tab.
                // (Estudio, Asesor and Ajustes never set an axis on move, so the release itself decides there.)
                const flat = start.type === "mouse" ? Math.abs(dx) >= 36 && Math.abs(dx) >= Math.abs(dy) : start.axis !== "y" && Math.abs(dx) >= 40 && Math.abs(dx) >= Math.abs(dy) * 1.3;
                if (!flat) { if (start.axis === "x") dragPane(start.el, null); return; }
                swiped.current = true;
                const dir = dx < 0 ? 1 : -1;
                const dockRing = DOCK_RING.filter((s) => dockStopVisible(s, has));
                const at = dockRingIndex(moneyOpen, vault, ui.section, dockRing);
                const next = dockRing[(at + dir + dockRing.length) % dockRing.length]!;
                const el = start.el;
                setSlideDir(dir);
                setRecall(false);
                if (next.kind === "money") setMoneyOpen(true);
                else if (next.kind === "vault") { setMoneyOpen(false); setUi({ ...(hub === "books" && ui.section !== "subs" ? {} : { section: "income" as SectionId }), vault: next.id }); }
                else { setMoneyOpen(false); setUi({ section: next.id, vault: null }); }
                window.setTimeout(() => dragPane(el, null), 0); // a panel that stays (same node kept) springs back
                return;
              }
              if (hub === "desk" && start.type !== "mouse") {
                // Touch on Central: one ring through Tengo · Gastaré · Pagos · Meta · Retiro · Emergencia (Desk does the step).
                if (start.axis !== "x" || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) { if (start.axis === "x") dragPane(start.el, null); return; }
                swiped.current = true;
                const dir = dx < 0 ? 1 : -1;
                markRing();
                setSlideDir(dir);
                const el = start.el;
                window.dispatchEvent(new CustomEvent("faro-lens", { detail: { dir, ring: true } }));
                window.setTimeout(() => dragPane(el, null), 0); // the panel that stays (same pocket kept) springs back
                return;
              }
              if (hub === "books" && start.type !== "mouse") {
                // Touch: one ring through all ten books. Clearly horizontal and past 40px, or the pane springs back.
                if (start.axis !== "x" || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) { if (start.axis === "x") dragPane(start.el, null); return; }
                swiped.current = true;
                const dir = dx < 0 ? 1 : -1;
                const next = ringNext(ui.section, vault, dir, RING.filter((s) => ringStopVisible(s, has)));
                markRing();
                setSlideDir(dir);
                setRecall(false);
                setMoneyOpen(false);
                if ((TOP_BOOKS as readonly string[]).includes(next)) setUi({ section: next as SectionId, vault: null });
                else setUi({ ...(hub === "books" && ui.section !== "subs" ? {} : { section: "income" as SectionId }), vault: next as VaultTab });
                ringLand(e.currentTarget, next);
                return;
              }
              if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy)) return;
              swiped.current = true;
              const dir = dx < 0 ? 1 : -1;
              setSlideDir(dir);
              const docksOn = !split && window.matchMedia("(min-width: 1100px), (orientation: landscape) and (max-height: 520px) and (max-width: 1099px)").matches;
              if (docksOn) {
                setRecall(false);
                const onLeft = moneyOpen || !!vault || ui.section === "desk" || ui.section === "settings";
                const dock = (onLeft ? LEFT_DOCK : RIGHT_DOCK).filter((s) => dockStopVisible(s, has));
                const index = dock.findIndex((stop) => {
                  if (moneyOpen) return stop.kind === "money";
                  if (vault) return stop.kind === "vault" && stop.id === vault;
                  return stop.kind === "section" && stop.id === ui.section;
                });
                const next = dock[(Math.max(0, index) + dir + dock.length) % dock.length];
                if (!next || next.kind === "money") {
                  setMoneyOpen(true);
                } else if (next.kind === "vault") {
                  setMoneyOpen(false);
                  if (hub !== "books") setUi({ section: "income" });
                  setVault(next.id);
                } else {
                  setMoneyOpen(false);
                  setVault(null);
                  setUi({ section: next.id });
                }
              } else if (hub === "desk") window.dispatchEvent(new CustomEvent("faro-lens", { detail: dir }));
              else if (hub === "books" && (vault === "owed" || vault === "owe")) setVault(vault === "owed" ? "owe" : "owed");
              else if (hub === "books" && vault) {
                const stops = VAULT.filter((id) => vaultStopVisible(id, has));
                const i = stops.indexOf(vault as (typeof VAULT)[number]);
                if (stops.length) setVault(stops[(Math.max(0, i) + dir + stops.length) % stops.length]!);
              } else goSection(dir);
            }}
            onClickCapture={(e) => {
              if (!swiped.current) return;
              swiped.current = false;
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            {persistFailed ? <p className="persist-banner" role="alert">{t("persist.fail")}</p> : null}
            {/* Ola 6 (C6-2): el aviso de la app (ui.notice) se pinta en el cromo,
                junto a los demás banners globales — antes solo nacía dentro de
                Desk y el paro de Deshacer en la frontera de modos no se
                anunciaba donde la persona estaba parada (Ajustes incluido). */}
            {ui.notice ? <p className="persist-banner" role="status">{ui.notice}</p> : null}
            {tabConflict ? <p className="persist-banner" role="alert">{t("pack.tabConflict")} <button type="button" onClick={dismissTabConflict}>{t("close")}</button></p> : null}
            {hub === "books" ? (
              <BooksHub vault={vault} onVault={setVault} segRef={segRef} vaultRef={vaultRef} slideDir={slideDir} onSlide={setSlideDir} anchors bar />
            ) : null}
            {hub === "study" ? (
              <div className="pane">
                <div className="seg is-follow is-pair" ref={segRef} role="tablist" aria-label={t("hub.study")}>
                  <i className="seg-pill" aria-hidden />
                  {STUDY.map((id) => (
                    <button key={id} type="button" role="tab" aria-selected={ui.section === id} aria-current={ui.section === id ? "page" : undefined} onClick={() => setUi({ section: id })}>
                      <span className="seg-ico" aria-hidden><SectionIcon id={id} className="size-3.5" /></span>
                      <span className="seg-label">{t(`nav.${id}`)}</span>
                    </button>
                  ))}
                </div>
                <StudyFaces section={ui.section} />
              </div>
            ) : null}
            {hub === "desk" ? <Desk /> : null}
            {hub === "settings" ? <SettingsScreen /> : null}
            {hub === "folios" ? (<><FoliosChips />{ui.section === "archivo" ? <ArchivoScreen /> : ui.section === "bitacora" ? <BitacoraScreen /> : <HistorialScreen />}</>) : null}
          </main>
          <aside ref={moneyPanel} className={`aside${moneyOpen ? " is-open" : ""}`}>
            {moneyOpen ? <button type="button" className="money-resize" aria-label={lang === "en" ? "Resize" : "Tamaño"} onPointerDown={resizeMoney} /> : null}
            {moneyOpen ? <button type="button" className="tool-close money-close" aria-label={t("close")} title={t("close")} onClick={() => setMoneyOpen(false)}><X /></button> : null}
            <Instruments pinned />
          </aside>
          {ui.instruments && !split ? <ToolSheet /> : null}
        </div>
        </FaroPane>
        <DockNav section={ui.section} onSection={(id) => guardPanelExit(() => setUi({ section: id }))} />
        {split && ui.instruments && toolHost === "top" ? <ToolSheet contained /> : null}
      </div>
      {split ? (
        <div
          className="split-grip"
          role="separator"
          aria-orientation={wide && splitAxis === "col" ? "vertical" : "horizontal"}
          aria-valuemin={SPLIT_MIN}
          aria-valuemax={SPLIT_MAX}
          aria-valuenow={splitRatio}
          aria-label={t("split")}
          tabIndex={0}
          onPointerDown={dragSplit}
          onKeyDown={(e) => {
            const cols = wide && splitAxis === "col";
            if (cols ? e.key === "ArrowLeft" : e.key === "ArrowUp") setSplitRatio((n) => clampSplit(n - 4));
            if (cols ? e.key === "ArrowRight" : e.key === "ArrowDown") setSplitRatio((n) => clampSplit(n + 4));
          }}
        >
          <i />
        </div>
      ) : null}
      {split ? <SplitLower section={lower} onSection={setLower} showTools={ui.instruments && toolHost === "lower"} onClaim={claimLower} /> : null}
      </div>
      <nav ref={sideRef} className="side-dock" aria-label={t("hub.books")}>
        <div className="dock-face">
        <i className="dock-glass" aria-hidden />
        {([...BOOKS, ...STUDY] as SectionId[]).map((id) => (
          <button key={id} type="button" className="nav-btn" aria-current={!moneyOpen && !vault && ui.section === id ? "page" : undefined} onClick={() => guardPanelExit(() => { setRecall(false); setMoneyOpen(false); setVault(null); setUi({ section: id }); })}>
            <SectionIcon id={id} />
            <span>{t(id === "subs" ? "tab.subs" : `nav.${id}`)}</span>
          </button>
        ))}
        </div>
      </nav>
      {!split ? (
        <button
          type="button"
          className={`dock-recall is-${homeSide === "left" ? "right" : "left"}${recallRef.current ? " is-open" : ""}`}
          data-show={lang === "en" ? "Show dock" : "Mostrar barra"}
          data-hide={lang === "en" ? "Hide dock" : "Ocultar barra"}
          aria-expanded={recallRef.current}
          aria-label={lang === "en" ? (recallRef.current ? "Hide dock" : "Show dock") : (recallRef.current ? "Ocultar barra" : "Mostrar barra")}
          onPointerDown={(e) => { if (e.pointerType !== "mouse") { e.preventDefault(); setRecall((open) => !open); recallTap.current = performance.now(); } }}
          onClick={() => { if (performance.now() - recallTap.current < 600) return; setRecall((open) => !open); }}
        >
          {homeSide === "left" ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
        </button>
      ) : null}
      {floatOn ? (
        <FloatWindow
          section={floatSection}
          onSection={setFloatSection}
          folded={floatMin}
          onFold={setFloatMin}
          onClose={() => { setFloatOn(false); setFloatMin(false); }}
          onFull={(id) => { setFloatOn(false); setFloatMin(false); setRecall(false); setMoneyOpen(false); setVault(null); setUi({ section: id }); }}
        />
      ) : null}
      <Help />
    </div>
    {ui.manual !== null ? <Suspense fallback={<div className="mn-layer is-loading" />}><ManualLayer /></Suspense> : null}
    <FocusHost />
    <ToTop lang={lang} />
    <ViewFloat
      split={split}
      splitAxis={splitAxis}
      wide={wide}
      floatOn={floatOn}
      floatMin={floatMin}
      overManual={manualOpen}
      onOne={() => { setSplit(false); if (manualOpen) setUi({ manual: null }); }}
      onCols={() => { const fresh = !split; setSplitAxis("col"); if (fresh) { setSplitRatio(50); openLower(); } setSplit(true); if (manualOpen) setUi({ manual: null }); }}
      onRows={() => { const fresh = !split; setSplitAxis("row"); if (fresh) openLower(); setSplit(true); if (manualOpen) setUi({ manual: null }); }}
      onToggleFloat={() => { toggleFloat(); if (manualOpen) setUi({ manual: null }); }}
      onCloseFloat={() => { setFloatOn(false); setFloatMin(false); }}
    />
    {inAndroidApp() ? <Suspense fallback={null}><ShareInbox /></Suspense> : null}
    {inAndroidApp() ? <Suspense fallback={null}><DocInbox /></Suspense> : null}
    {inAndroidApp() ? <WidgetHost /> : null}
    <LockOffer />
    <Presentacion />
    <PresOffer />
    </>
  );
}

/** 1.3.372 (fallo de Oscar, 2026-11-21 17:31): el botón de Vista — una
 * pantalla, dos pisos, ventana flotante — vive ahora flotante y
 * permanente abajo a la izquierda, en la familia de Subir: se sienta
 * sobre la barra inferior y se hunde a la esquina con ella cuando la
 * barra se oculta, en el mismo reloj (--dock-drop / --dock-travel, que
 * publica el deslizamiento del cromo). ~10 % más pequeño que antes, como
 * su pareja. El ancla sigue llamándose top-view: el mapa de saltos y las
 * escenas de la Presentación apuntan al control, viva donde viva. */
function ViewFloat({ split, splitAxis, wide, floatOn, floatMin, onOne, onCols, onRows, onToggleFloat, onCloseFloat, overManual }: {
  split: boolean;
  splitAxis: "row" | "col";
  wide: boolean;
  floatOn: boolean;
  floatMin: boolean;
  onOne: () => void;
  onCols: () => void;
  onRows: () => void;
  onToggleFloat: () => void;
  onCloseFloat: () => void;
  overManual: boolean;
}) {
  const { t } = useFaro();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { rideDock(ref.current); }, []);
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", off);
    return () => { document.removeEventListener("pointerdown", off); };
  }, [open ]);
  // Esc and phone back close the Vista menu only.
  useLayer(open, () => setOpen(false));
  const close = (fn: () => void) => () => { fn(); setOpen(false); };
  return (
    <div className={`view-fab-anchor${overManual ? " is-over-manual" : ""}`} ref={ref}>
      <button
        type="button"
        className={`view-fab${split || floatOn ? " is-on" : ""}`}
        data-anchor="top-view"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("view.title")}
        onClick={() => setOpen((o) => !o)}
      >
        {floatOn && !split ? <PictureInPicture2 size={16} /> : wide && split && splitAxis === "col" ? <Columns2 size={16} /> : <Rows2 size={16} />}
      </button>
      {open ? (
        <div className="view-menu is-fab" role="menu" aria-label={t("view.title")} data-anchor="view-menu">
          <p className="view-menu-kicker">{t("view.title")}</p>
          <div className="view-menu-row">
            <button type="button" role="menuitemradio" data-anchor="view-one" aria-checked={!split} onClick={close(onOne)}>
              <i className="view-glyph is-one" aria-hidden><b /></i>
              <span>{t("split.one")}</span>
            </button>
            {wide ? (
              <button type="button" role="menuitemradio" aria-checked={split && splitAxis === "col"} onClick={close(onCols)}>
                <i className="view-glyph is-col" aria-hidden><b /><b /></i>
                <span>{t("view.cols")}</span>
              </button>
            ) : null}
            <button type="button" role="menuitemradio" data-anchor="view-rows" aria-checked={split && (!wide || splitAxis === "row")} onClick={close(onRows)}>
              <i className="view-glyph is-row" aria-hidden><b /><b /></i>
              <span>{t("view.rows")}</span>
            </button>
          </div>
          <button type="button" className="view-float" role="menuitemcheckbox" aria-checked={floatOn} onClick={close(onToggleFloat)}>
            <PictureInPicture2 className="size-4" />
            <span>{floatOn ? (floatMin ? t("float.unfold") : t("float.fold")) : t("float")}</span>
            {floatOn ? <X className="size-3.5 view-float-x" aria-label={t("float.close")} onClick={(e) => { e.stopPropagation(); onCloseFloat(); setOpen(false); }} /> : null}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ToolSheet({ contained = false }: { contained?: boolean }) {
  const { t, setUi } = useFaro();
  return (
    <div className={`tool-sheet${contained ? " is-pane" : ""}`} role="dialog" aria-label={t("convert.title")}>
      <div className="tool-sheet-bar">
        <div className="brand-mini tool-brand" aria-label="Faro">
          <span className="brand-lamp" aria-hidden>
            <i className="brand-beam" />
            <i className="brand-glow" />
            <Mark className="size-9" bold />
          </span>
          <span className="brand-word">Faro</span>
        </div>
        <button type="button" className="tool-close" data-anchor="fx-close" aria-label={t("close")} title={t("close")} onClick={() => setUi({ instruments: false, calcOpen: false })}><X /></button>
      </div>
      <div className="tool-sheet-body">
        <Instruments contained={contained} />
      </div>
    </div>
  );
}

function DockNav({ section, onSection }: { section: SectionId; onSection: (id: SectionId) => void }) {
  const { t, has } = useFaro();
  const hub = hubOf(section);
  // 1.3.1072: la forma compacta de la ventana encogida también se enciende
  // por medida directa (la menor entre la altura interna y la visible),
  // no solo por la regla de medios: en el teléfono de Oscar la 1071 llegó
  // entera (versión y CSS verificados) y la regla no encendió en su
  // pantalla dividida, con la barra a tamaño entero sobre la ventana
  // corta. La clase is-compact lleva las mismas reglas que el bloque
  // @media de styles.css; la línea de medida vive en Ajustes, bajo la
  // versión, para nombrar la señal que su teléfono sí reporta.
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const read = () => {
      const vv = window.visualViewport;
      const h = Math.min(window.innerHeight || 9999, vv ? vv.height : 9999);
      setCompact(h <= 540);
    };
    read();
    window.addEventListener("resize", read);
    window.visualViewport?.addEventListener("resize", read);
    return () => {
      window.removeEventListener("resize", read);
      window.visualViewport?.removeEventListener("resize", read);
    };
  }, []);
  // N-1 (etapa 3.1): sin Estudio el muelle se recompone a tres ciudadanos y la
  // posición de la luz se deriva de la lista visible, no de un mapa fijo.
  const hubs = ["desk", "books", "folios", ...(has("study.flow") ? ["study"] : [])] as const;
  // El cuarto ciudadano es Folios (Oscar, 2026-11-13, sobre su foto del dock): el
  // contenedor de las dos pastillas — Historial y Archivo — entre Libros y Estudio.
  // Libros ya está a su capacidad y no guarda ninguna de las dos. El ciudadano
  // recuerda la última pastilla visitada en la sesión y aterriza en ella; sin
  // visita previa, aterriza en el Historial, el cuarto principal.
  const lastPastilla = useRef<SectionId>("historial");
  if (section === "historial" || section === "archivo" || section === "bitacora") lastPastilla.current = section;
  return (
    <nav className={`dock${hubs.length === 3 ? " is-3" : ""}${compact ? " is-compact" : ""}`} data-anchor="nav-dock" style={{ ["--dock" as string]: Math.max(0, hubs.indexOf(hub as (typeof hubs)[number])) }} aria-label={t("nav.desk")}>
      <i className="dock-glide" aria-hidden><i key={hub} className="dock-sheen" /></i>
      <button type="button" className="nav-btn" data-anchor="nav-desk" aria-current={hub === "desk" ? "page" : undefined} onClick={() => { if (hub !== "desk") onSection("desk"); }}>
        <SectionIcon id="desk" />
        <span>{t("nav.desk")}</span>
      </button>
      <button type="button" className="nav-btn" data-anchor="nav-books" aria-current={hub === "books" ? "page" : undefined} onClick={() => { if (hub !== "books") onSection("income"); }}>
        <SectionIcon id="books" />
        <span>{t("hub.books")}</span>
      </button>
      <button type="button" className="nav-btn" data-anchor="nav-folios" aria-current={hub === "folios" ? "page" : undefined} onClick={() => { if (hub !== "folios") onSection(lastPastilla.current); }}>
        <SectionIcon id="archivo" />
        <span>{t("nav.folios")}</span>
      </button>
      {has("study.flow") ? (
      <button type="button" className="nav-btn" data-anchor="nav-study" aria-current={hub === "study" ? "page" : undefined} onClick={() => { if (hub !== "study") onSection("stats"); }}>
        <SectionIcon id="stats" />
        <span>{t("hub.study")}</span>
      </button>
      ) : null}
    </nav>
  );
}

function SplitLower({ section, onSection, showTools, onClaim }: { section: SectionId; onSection: (id: SectionId) => void; showTools: boolean; onClaim: () => void }) {
  const map = useCallback((api: Api): Api => paneApi(api, {
    ui: { ...api.ui, section },
    goSection: (delta: number) => onSection(stepSection(section, delta)),
    setUi: (patch) => {
      const { section: next, ...rest } = patch;
      if (next && next !== "settings") onSection(next);
      else if (next === "settings") api.setUi({ section: "settings" });
      if (rest.instruments || rest.calcOpen) onClaim();
      if (Object.keys(rest).length) api.setUi(rest);
    },
  }), [section, onSection, onClaim]);
  return (
    <FaroPane map={map}>
      <div className="split-pane is-lower">
        <div className="workspace">
          <SectionView />
        </div>
        <DockNav section={section} onSection={onSection} />
        {showTools ? <ToolSheet contained /> : null}
      </div>
    </FaroPane>
  );
}

/* 1.3.96 — the savings row has its own quiet "deposit": the icon lifts 1.5px and settles, a thin line in the tab's colour fills the
   button's bottom edge, then one faint sheen crosses the pocket's first card and the next blocks fill with a faint light from the
   bottom (70 ms apart). Only on a tap or a ring landing, never on load or Back. Overlays and `translate` only: nothing below moves. */
const VAULT_TONE: Record<(typeof VAULT)[number], string> = { save: SAVINGS_PURPLE, meta: "#8fb9a6", retiro: "#72b4b2", emergencia: "#7aa2c4" };
function useVaultHello(vaultRef: React.RefObject<HTMLDivElement | null>) {
  const [tap, setTap] = useState<{ id: string; x: number; y: number; n: number } | null>(null);
  const timers = useRef<number[]>([]);
  const hello = useCallback((id: string, point?: { x: number; y: number }) => {
    const bar = vaultRef.current;
    const btn = bar?.querySelector<HTMLElement>(`button[data-vault="${id}"]`);
    if (!bar || !btn) return;
    const r = btn.getBoundingClientRect();
    setTap((t) => ({ id, x: point ? point.x - r.left : r.width / 2, y: point ? point.y - r.top : r.height / 2, n: (t?.n ?? 0) + 1 }));
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [window.setTimeout(() => setTap(null), 680)];
    // After the new pane has mounted and its slide has begun, so the light lands on what is really there.
    timers.current.push(window.setTimeout(() => {
      const pane = bar.parentElement?.querySelector<HTMLElement>(":scope > .swipe-pane");
      const tone = btn.style.getPropertyValue("--vtone");
      const els = [...(pane?.querySelectorAll<HTMLElement>(".vault-block") ?? [])]
        .filter((el) => el.getBoundingClientRect().height > 0)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).slice(0, 3);
      const fx = (i: number) => (i === 0 ? "is-vsheen" : "is-vrise");
      els.forEach((el, i) => {
        // The visible card can sit a level or two down (MES: .span-cut → .span-fold-bar): take the first rounded one.
        let card = el.firstElementChild as HTMLElement | null;
        for (let k = 0; k < 3 && card && parseFloat(getComputedStyle(card).borderTopLeftRadius) === 0; k++) card = card.firstElementChild as HTMLElement | null;
        el.classList.remove("is-vsheen", "is-vrise");
        void el.offsetWidth;
        el.style.setProperty("--vhello-tone", tone);
        el.style.setProperty("--vhello-r", card && parseFloat(getComputedStyle(card).borderTopLeftRadius) > 0 ? getComputedStyle(card).borderRadius : "18px");
        el.style.setProperty("--hello-d", `${i * 70}ms`);
        el.classList.add(fx(i));
        timers.current.push(window.setTimeout(() => el.classList.remove(fx(i)), 700 + i * 70));
      });
    }, 120));
  }, [vaultRef]);
  useEffect(() => {
    const on = (e: Event) => {
      const { id, root } = (e as CustomEvent<{ id: string; root?: Element }>).detail;
      if (root && vaultRef.current && !root.contains(vaultRef.current)) return;
      hello(id);
    };
    window.addEventListener("faro-vault-tap", on);
    return () => { window.removeEventListener("faro-vault-tap", on); timers.current.forEach((t) => window.clearTimeout(t)); };
  }, [hello, vaultRef]);
  return { tap, hello };
}

/** Libros: top row (four books), middle row (Me deben · Debo), bottom row (savings), then the chosen pane. Shared by the
 *  main view and the split/float panes. `vault` holds the lower rows' choice (savings tab or debt side). */
const TOP_SCALE_MQ = "(min-width: 1100px) and (min-height: 600px)";
function useTopScaleOn(split: boolean): boolean {
  const [on, setOn] = useState(() => typeof window !== "undefined" && window.matchMedia(TOP_SCALE_MQ).matches);
  useLayoutEffect(() => {
    const mq = window.matchMedia(TOP_SCALE_MQ);
    const pick = () => setOn(mq.matches);
    pick();
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, []);
  return on && !split;
}
function useTopScaleSlot(): HTMLElement | null {
  const find = () => (typeof window !== "undefined" && window.matchMedia(TOP_SCALE_MQ).matches ? document.querySelector<HTMLElement>(".app-frame:not(.is-split) .top-chrome > .top-scale") : null);
  const [slot, setSlot] = useState<HTMLElement | null>(find);
  useLayoutEffect(() => {
    const mq = window.matchMedia(TOP_SCALE_MQ);
    const pick = () => setSlot(find());
    pick();
    mq.addEventListener("change", pick);
    const f = document.querySelector(".app-frame");
    const mo = f ? new MutationObserver(pick) : null;
    if (f && mo) mo.observe(f, { attributes: true, attributeFilter: ["class"], childList: true, subtree: false });
    return () => { mq.removeEventListener("change", pick); mo?.disconnect(); };
  }, []);
  return slot && slot.isConnected ? slot : null;
}

function BooksHub({ vault, onVault, segRef, vaultRef, slideDir, onSlide, anchors = false, bar = false }: {
  vault: VaultTab | null; onVault: (next: VaultTab | null) => void; segRef: React.RefObject<HTMLDivElement | null>; vaultRef: React.RefObject<HTMLDivElement | null>;
  slideDir: number; onSlide: (dir: number) => void; anchors?: boolean; bar?: boolean;
}) {
  const { t, ui, setUi, has } = useFaro();
  // Etapa 3.1: la barra se recompone por modo y el estado guardado se filtra
  // AL LEER — una bóveda o un lado de deuda que el modo no tiene cae al libro,
  // sin reescribir el estado (L-4/Fo-4).
  const segBooks = TOP_BOOKS.filter((id) => id !== "shops" || has("books.shops"));
  const vaultTabs = VAULT.filter((id) => vaultStopVisible(id, has));
  const debtRaw: DebtSide | null = vault === "owed" || vault === "owe" ? vault : !vault && ui.section === "subs" ? "owe" : null;
  const debt: DebtSide | null = debtRaw && has("debt.scale") ? debtRaw : null;
  // Etapa 3.3 (S-1/S-3): sin balanza, el lado de deuda no cae al libro — cae a
  // la cara lectora. Es el aterrizaje de los saltos que goTopic valida contra
  // debt.facts y de lo restaurado en el Archivo (Fo-1): el estado de bóveda
  // guardado se lee, no se reescribe, y su cara en Esencial es la lectora.
  const debtRo: DebtSide | null = debtRaw && !has("debt.scale") ? debtRaw : null;
  // OLA 7 (G7-O2): la cara lectora de Cuotas (Etapa 3.1, L-2) es alcanzable
  // solo sin la balanza. Cuando la sección es «subs» por su propio nombre —
  // el botón «Cuotas» del riel de Esencial, un salto del Manual, un estado
  // guardado — el panel es SubsReadOnly, no el lector de deudas que la
  // sección derivaba. La bóveda explícita (owe/owed) sigue aterrizando en
  // DebtsReadOnly: su cara manda sobre la derivación.
  const subsFace = !vault && ui.section === "subs" && !has("debt.scale");
  const saveRaw = vault && vault !== "owed" && vault !== "owe" ? vault : null;
  const save = saveRaw && vaultStopVisible(saveRaw, has) ? saveRaw : null;
  const off = !!debt || !!debtRo || !!save;
  const { tap: vtap, hello: vaultHello } = useVaultHello(vaultRef);
  // 1.3.97: once the pane has been swapped by a tap or a ring step (not the hub's first pane), its content must be there in the very
  // first frame: `is-swap` turns off the arrival fades inside it (Tron's card "rez", note and cobro fades all started at opacity 0).
  const paneKey = debt ?? debtRo ?? save ?? ui.section;
  const lastPane = useRef(paneKey);
  const swapped = useRef(false);
  if (lastPane.current !== paneKey) { lastPane.current = paneKey; swapped.current = true; }
  // 1.3.114: on a tablet (one pane, >= 1100 wide) the scale lives centred in the top bar; below it stays above the books.
  // 1.3.120: the Shell draws it there itself (on every screen), so the main view's hub leaves it out; split/float panes keep theirs.
  const topScale = useTopScaleSlot();
  const tabletOne = useTabletOne();
  const sideBook: SideBook | null = !tabletOne || debt || debtRo ? null : save ? "save" : ui.section === "fixed" ? "fixed" : ui.section === "shops" ? "shops" : null;
  // 1.3.122: every book gets its own Asesor in the right column (under the comparison pane when there is one).
  // 3.2 (A-5): en Esencial no hay columna del área — el área efectiva es nula
  // y el libro gana el ancho entero (la clase has-side sigue a este valor).
  const sideAreaRaw: AreaId | null = !tabletOne || debt || debtRo ? null : save ? save : ui.section === "income" || ui.section === "fixed" || ui.section === "variable" || ui.section === "shops" ? ui.section : null;
  const sideArea: AreaId | null = sideAreaRaw && has("area.bars-6m") ? sideAreaRaw : null;
  const scale = (
    <DebtScale value={debt} onPick={(side) => {
      if (debt && debt !== side) onSlide(side === "owe" ? 1 : -1);
      if (side === "owe" && ui.section === "subs" && !vault) return;
      onVault(side);
    }} />
  );
  return (
    <>
      {/* Libros sin puerta del Historial (2026-11-13): el diario vive en Folios, con
          su pastilla propia — Libros ya está a su capacidad y vuelve a ser, entero,
          el de siempre. */}
      <div className="seg is-follow is-four" ref={segRef} role="tablist" aria-label={t("hub.books")} data-anchor={anchors ? "books-tabs" : undefined}>
        <i className="seg-pill" aria-hidden style={off ? { opacity: 0 } : undefined} />
        {segBooks.map((id) => (
          <button key={id} type="button" role="tab" aria-selected={!off && ui.section === id} aria-current={!off && ui.section === id ? "page" : undefined} onClick={() => { onVault(null); setUi({ section: id }); }}>
            <span className="seg-ico" aria-hidden><SectionIcon id={id} className="size-3.5" /></span>
            <span className="seg-label">{t(`nav.${id}`)}</span>
          </button>
        ))}
        {!has("debt.scale") ? (
          <button key="subs" type="button" role="tab" aria-selected={ui.section === "subs"} aria-current={ui.section === "subs" ? "page" : undefined} onClick={() => { onVault(null); setUi({ section: "subs" }); }}>
            <span className="seg-ico" aria-hidden><SectionIcon id="subs" className="size-3.5" /></span>
            <span className="seg-label">{t("tab.subs")}</span>
          </button>
        ) : null}
      </div>
      {has("debt.scale") ? (bar && topScale ? null : scale) : null}
      <div className="vault-bar" ref={vaultRef} data-anchor={anchors ? "vault-tabs" : undefined} style={{ ["--vault" as string]: save ? vaultTabs.indexOf(save) : 0, ["--vtint" as string]: save === "meta" ? vtint("#8fb9a6") : save === "retiro" ? vtint("#72b4b2") : save === "emergencia" ? vtint("#7aa2c4") : save === "save" ? vtint(SAVINGS_PURPLE) : "var(--fg)" }} role="tablist" aria-label={t("desk.savings")}>
        <i className={`vault-glide${save ? " is-on" : ""}${save === "save" ? " is-save" : ""}`} aria-hidden />
        {vaultTabs.map((id) => (
          <button key={id} type="button" role="tab" data-vault={id} data-rise={vtap?.id === id ? vtap.n % 2 : undefined} style={{ ["--vtone" as string]: vtint(VAULT_TONE[id]) }} aria-selected={save === id} aria-current={save === id ? "page" : undefined} onClick={(e) => {
            if (save && save !== id) onSlide(vaultTabs.indexOf(id) > vaultTabs.indexOf(save) ? 1 : -1);
            onVault(id);
            vaultHello(id, e.detail > 0 ? { x: e.clientX, y: e.clientY } : undefined);
          }}>
            <i className="vb-fx" aria-hidden>{vtap?.id === id ? <i key={vtap.n} className="vb-fill" /> : null}</i>
            {id === "save" ? <Landmark className="size-3.5" /> : id === "meta" ? <Flag className="size-3.5" /> : id === "retiro" ? <Hourglass className="size-3.5" /> : <Shield className="size-3.5" />}
            <span>{id === "save" ? t("desk.savings") : id === "meta" ? t("vault.meta") : id === "retiro" ? t("vault.retiro") : t("vault.emerg")}</span>
          </button>
        ))}
        {anchors ? <Hint topic="ahorros-tabs" className="is-tabs" corner overlay /> : null}
      </div>
      <div key={paneKey} className={`swipe-pane${save || debt || debtRo ? " is-vault" : ""}${swapped.current ? " is-swap" : ""}${ringFresh() ? " is-ring" : ""}${sideBook || sideArea ? " has-side" : ""}`} data-dir={slideDir < 0 ? "-1" : "1"}>
        {debt ? <DebtBook side={debt} /> : debtRo && !subsFace ? <DebtsReadOnly side={debtRo} /> : save ? <Desk focus={save} /> : ui.section === "subs" ? <SubsReadOnly /> : ui.section === "shops" && has("books.shops") ? <Shops /> : <Books mode={ui.section === "fixed" ? "fixed" : ui.section === "variable" ? "variable" : "income"} />}
        {sideArea ? <SideCol>{sideBook ? <BookSide book={sideBook} /> : null}<AreaAdvisor area={sideArea} /></SideCol> : sideBook ? <BookSide book={sideBook} /> : null}
      </div>
    </>
  );
}

function SectionView() {
  const { t, ui, setUi, goSection, has } = useFaro();
  // Filtro al leer: una sección de Estudio guardada no resucita su cara en un
  // modo sin Estudio — se lee como Central, sin reescribir el estado.
  const hub = hubOf(ui.section) === "study" && !has("study.flow") ? "desk" : hubOf(ui.section);
  const [vault, setVault] = useState<VaultTab | null>(null);
  const [slideDir, setSlideDir] = useState(1);
  const segRef = useRef<HTMLDivElement>(null);
  const vaultRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<Swipe | null>(null);
  const swiped = useRef(false);
  useLayoutEffect(() => {
    const root = segRef.current;
    if (!root) return;
    const current = root.querySelector<HTMLElement>('[aria-current="page"]');
    const pill = root.querySelector<HTMLElement>(".seg-pill");
    if (!current || !pill) return;
    pill.style.width = `${current.offsetWidth}px`;
    pill.style.height = `${current.offsetHeight}px`;
    pill.style.transform = `translate3d(${current.offsetLeft}px, ${current.offsetTop}px, 0)`;
  }, [ui.section, hub, vault]);
  useLayoutEffect(() => {
    const root = vaultRef.current;
    if (!root) return;
    const current = root.querySelector<HTMLElement>('[aria-current="page"]');
    const glide = root.querySelector<HTMLElement>(".vault-glide");
    if (!current || !glide) return;
    glide.style.width = `${current.offsetWidth}px`;
    glide.style.height = `${current.offsetHeight}px`;
    glide.style.left = `${current.offsetLeft}px`;
    glide.style.top = `${current.offsetTop}px`;
  }, [vault, hub]);
  return (
    <main
      className="main-pad"
      data-swipe="loop"
      onPointerDownCapture={(e) => {
        swiped.current = false; // a swipe that produced no click must not swallow the next real tap
if (swipeBlocked(e.currentTarget, e.target as Element)) return;
        swipe.current = { x: e.clientX, y: e.clientY, type: e.pointerType, axis: null, el: e.pointerType === "mouse" ? null : dragTarget(e.currentTarget, e.target as HTMLElement, hub) };
        // Touch/pen only: capturing a mouse press retargets its click to <main>, so desktop clicks never reach the row.
        if (e.pointerType !== "mouse") e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const st = swipe.current;
        if (!st || st.type === "mouse" || (hub !== "books" && hub !== "desk")) return;
        const dx = e.clientX - st.x, dy = e.clientY - st.y;
        if (st.axis !== "x") { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; st.axis = Math.abs(dx) > Math.abs(dy) * 1.3 ? "x" : "y"; }
        if (st.axis === "x") dragPane(st.el, dx);
      }}
      onPointerCancel={() => { if (swipe.current?.axis === "x") dragPane(swipe.current.el, null); swipe.current = null; }}
      onPointerUp={(e) => {
        const start = swipe.current;
        swipe.current = null;
        if (!start) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (hub === "desk" && start.type !== "mouse") {
          // Touch on Central: one ring through Tengo · Gastaré · Pagos · Meta · Retiro · Emergencia (Desk does the step).
          if (start.axis !== "x" || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) { if (start.axis === "x") dragPane(start.el, null); return; }
          swiped.current = true;
          const dir = dx < 0 ? 1 : -1;
          markRing();
          setSlideDir(dir);
          const el = start.el;
          window.dispatchEvent(new CustomEvent("faro-lens", { detail: { dir, ring: true } }));
          window.setTimeout(() => dragPane(el, null), 0); // the panel that stays (same pocket kept) springs back
          return;
        }
        if (hub === "books" && start.type !== "mouse") {
          if (start.axis !== "x" || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) { if (start.axis === "x") dragPane(start.el, null); return; }
          swiped.current = true;
          const dir = dx < 0 ? 1 : -1;
          const next = ringNext(ui.section, vault, dir, RING.filter((s) => ringStopVisible(s, has)));
          markRing();
          setSlideDir(dir);
          if ((TOP_BOOKS as readonly string[]).includes(next)) { setVault(null); setUi({ section: next as SectionId }); }
          else { if (ui.section === "subs") setUi({ section: "income" }); setVault(next as VaultTab); }
          ringLand(e.currentTarget, next);
          return;
        }
        if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy)) return;
        swiped.current = true;
        const dir = dx < 0 ? 1 : -1;
        setSlideDir(dir);
        if (hub === "desk") window.dispatchEvent(new CustomEvent("faro-lens", { detail: dir }));
        else if (hub === "books" && (vault === "owed" || vault === "owe")) setVault(vault === "owed" ? "owe" : "owed");
        else if (hub === "books" && vault) {
          const stops = VAULT.filter((id) => vaultStopVisible(id, has));
          const i = stops.indexOf(vault as (typeof VAULT)[number]);
          if (stops.length) setVault(stops[(Math.max(0, i) + dir + stops.length) % stops.length]!);
        } else goSection(dir);
      }}
      onClickCapture={(e) => {
        if (!swiped.current) return;
        swiped.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {hub === "books" ? (
        <BooksHub vault={vault} onVault={setVault} segRef={segRef} vaultRef={vaultRef} slideDir={slideDir} onSlide={setSlideDir} />
      ) : null}
      {hub === "study" ? (
        <div className="pane">
          <div className="seg is-follow is-pair" ref={segRef} role="tablist" aria-label={t("hub.study")}>
            <i className="seg-pill" aria-hidden />
            {STUDY.map((id) => (
              <button key={id} type="button" role="tab" aria-selected={ui.section === id} aria-current={ui.section === id ? "page" : undefined} onClick={() => setUi({ section: id })}>
                <span className="seg-ico" aria-hidden><SectionIcon id={id} className="size-3.5" /></span>
                <span className="seg-label">{t(`nav.${id}`)}</span>
              </button>
            ))}
          </div>
          <StudyFaces section={ui.section} />
        </div>
      ) : null}
      {hub === "desk" ? <Desk /> : null}
      {hub === "settings" ? <SettingsScreen /> : null}
      {hub === "folios" ? (<><FoliosChips />{ui.section === "archivo" ? <ArchivoScreen /> : ui.section === "bitacora" ? <BitacoraScreen /> : <HistorialScreen />}</>) : null}
    </main>
  );
}

function placeFor(kind: LineKind): SectionId {
  if (kind.startsWith("income")) return "income";
  if (kind === "expense-fixed") return "fixed";
  if (kind === "expense-variable") return "variable";
  if (kind === "purchase") return "shops";
  return "subs";
}

function buildCal(session: ReturnType<typeof useFaro>["session"], year: number, month: number) {
  const key = `${year}-${String(month).padStart(2, "0")}`;
  // La puerta anti-fuga (descanso.ts): el calendario no nombra ni suma lo apartado —
  // nombres y totales de buildCal fluyen de este único filtro.
  const lines = session ? monthLines(session.ledger, key).filter((line) => line.active && !line.rest) : [];
  const settings = session?.ledger.settings;
  const lead = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const count = new Date(year, month, 0).getDate();
  const days = new Map<number, { items: { id: string; name: string; kind: LineKind; vault?: VaultTab }[]; dots: Array<"good" | "bad"> }>();
  let income = 0;
  let expense = 0;
  let undated = 0;
  const today = new Date();
  for (const line of lines) {
    const minor = settings ? convertMinor(line.amountMinor, line.currency, settings.display, settings.rateE4) : line.amountMinor;
    const incoming = line.kind.startsWith("income");
    if (incoming) income += minor;
    else expense += minor;
    const dated = line.bookedOn?.startsWith(key) ? Number(line.bookedOn.slice(8, 10)) : 0;
    if (!dated) {
      undated += 1;
      continue;
    }
    const slot = days.get(dated) ?? { items: [], dots: [] };
    // 1.3.118: a Remesas line names its recipient ("Remesas · <persona>").
    const to = session ? recipientName(session.ledger, line) : "";
    if (line.concept) slot.items.push({ id: line.id, name: to ? `${line.concept} · ${to}` : line.concept, kind: line.kind });
    const tone = incoming ? "good" : "bad";
    if (!slot.dots.includes(tone)) slot.dots.push(tone);
    days.set(dated, slot);
  }
  // 1.3.92: the day each Me deben amount is due to come back (only while something is still owed). Not money yet: no totals.
  if (session) {
    for (const row of lentOf(session.ledger)) {
      if (row.archived || !row.dueOn.startsWith(key) || lentState(session.ledger, row).left <= 0) continue;
      const day = Number(row.dueOn.slice(8, 10));
      const slot = days.get(day) ?? { items: [], dots: [] };
      slot.items.push({ id: `due-${row.id}`, name: `${settings?.lang === "en" ? "Collect" : "Cobrar"} · ${row.person}`, kind: "income-variable", vault: "owed" });
      if (!slot.dots.includes("good")) slot.dots.push("good");
      days.set(day, slot);
    }
  }
  // 1.3.107: credit card payment due dates (while the card has a balance). Not money moved: no totals.
  if (session) {
    for (const card of cardsOf(session.ledger)) {
      const f = cardFigures(session.ledger, card);
      if (!f.known || f.balance <= 0 || !f.dueOn.startsWith(key)) continue;
      const day = Number(f.dueOn.slice(8, 10));
      const slot = days.get(day) ?? { items: [], dots: [] };
      slot.items.push({ id: `card-${card.id}`, name: `${settings?.lang === "en" ? "Card due" : "Pagar tarjeta"} · ${card.name}`, kind: "expense-variable", vault: "owe" });
      if (!slot.dots.includes("bad")) slot.dots.push("bad");
      days.set(day, slot);
    }
  }
  const cells = Array.from({ length: count }, (_, i) => {
    const day = i + 1;
    return {
      day,
      today: today.getFullYear() === year && today.getMonth() + 1 === month && today.getDate() === day,
      dots: days.get(day)?.dots ?? [],
    };
  });
  return { lead, cells, days, income, expense, undated };
}

type FloatGeo = { x: number; y: number; w: number; h: number; bx: number; by: number; alpha: number };
const FLOAT_KEY = "faro-float-geo";
const BUBBLE = 58;
const vwNow = () => window.innerWidth;
// How long the last content re-flow after a resize took (ms); starts pessimistic.
let settleCost = 999;
// Per CSS animation name: does it animate anything the compositor cannot (so it costs main-thread frames)?
const heavyAnim = new Map<string, boolean>();

function floatDefaults(): FloatGeo {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const phone = vw < 640;
  const w = phone ? vw - 28 : Math.min(400, vw - 32);
  const h = phone ? Math.round(vh * 0.52) : Math.min(600, vh - 160);
  return { x: vw - w - 14, y: phone ? Math.round(vh * 0.22) : 96, w, h, bx: vw - BUBBLE - 8, by: Math.round(vh * 0.38), alpha: 1 };
}

function floatMins() {
  return { minW: Math.min(240, window.innerWidth - 16), minH: Math.min(220, window.innerHeight - 80) };
}

function clampFloat(g: FloatGeo): FloatGeo {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const { minW, minH } = floatMins();
  const w = Math.round(Math.min(vw - 16, Math.max(minW, g.w)));
  const h = Math.round(Math.min(vh - 16, Math.max(minH, g.h)));
  return {
    w,
    h,
    x: Math.round(Math.min(vw - w - 8, Math.max(8, g.x))),
    y: Math.round(Math.min(vh - h - 8, Math.max(8, g.y))),
    bx: Math.round(Math.min(vw - BUBBLE - 6, Math.max(6, g.bx))),
    by: Math.round(Math.min(vh - BUBBLE - 90, Math.max(64, g.by))),
    alpha: g.alpha === 0.85 || g.alpha === 0.65 ? g.alpha : 1,
  };
}

// Below ~360px of content the screens would cut numbers and labels, so the content keeps a 360px layout (the narrowest phone Faro is tuned for) and is scaled
// to fit (CSS zoom). Above that it re-flows by container queries at 1:1.
const FLOAT_LAYOUT = 360;
function floatZoom(w: number) {
  return Math.round(Math.min(1, (w - 2) / FLOAT_LAYOUT) * 1000) / 1000;
}

type FloatEdge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
const FLOAT_EDGES: FloatEdge[] = ["n", "s", "e", "w", "ne", "nw", "sw", "se"];

// Resize from any edge or corner: the opposite edge stays put, size stays within [min, viewport - 8px margins].
function resizeFloat(g: FloatGeo, edge: FloatEdge, dx: number, dy: number): FloatGeo {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const { minW, minH } = floatMins();
  let { x, y, w, h } = g;
  if (edge.includes("e")) w = Math.min(vw - 8 - x, Math.max(minW, g.w + dx));
  if (edge.includes("w")) { const r = g.x + g.w; x = Math.min(r - minW, Math.max(8, g.x + dx)); w = r - x; }
  if (edge.includes("s")) h = Math.min(vh - 8 - y, Math.max(minH, g.h + dy));
  if (edge.includes("n")) { const b = g.y + g.h; y = Math.min(b - minH, Math.max(8, g.y + dy)); h = b - y; }
  return clampFloat({ ...g, x, y, w, h });
}

function loadFloat(): FloatGeo {
  try {
    const raw = JSON.parse(localStorage.getItem(FLOAT_KEY) ?? "null") as Partial<FloatGeo> | null;
    if (raw && typeof raw.w === "number") return clampFloat({ ...floatDefaults(), ...raw });
  } catch { /* ignore */ }
  return clampFloat(floatDefaults());
}

function FloatWindow({ section, onSection, folded, onFold, onClose, onFull }: {
  section: SectionId;
  onSection: (id: SectionId) => void;
  folded: boolean;
  onFold: (folded: boolean) => void;
  onClose: () => void;
  onFull: (id: SectionId) => void;
}) {
  const { t } = useFaro();
  const [geo, setGeo] = useState<FloatGeo>(loadFloat);
  const live = useRef(geo);
  live.current = geo;
  const winRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const fit = () => setGeo((g) => clampFloat(g));
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(FLOAT_KEY, JSON.stringify(geo)); } catch { /* ignore */ }
  }, [geo]);
  useEffect(() => {
    if (folded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && winRef.current?.contains(document.activeElement)) onFold(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [folded, onFold]);

  // `content` false while dragging: --fz is inherited by the whole content, so changing it per frame would restyle and re-lay
  // out every node inside (measured: 1.5 s frames at 4× CPU); the frozen content carries its own --fz until it re-flows.
  const paint = (g: FloatGeo, content = true) => {
    const win = winRef.current;
    if (win) {
      win.style.left = `${g.x}px`;
      win.style.top = `${g.y}px`;
      win.style.width = `${g.w}px`;
      win.style.height = `${g.h}px`;
      if (content) win.style.setProperty("--fz", String(floatZoom(g.w)));
    }
    const bub = bubbleRef.current;
    if (bub) {
      bub.style.left = `${g.bx}px`;
      bub.style.top = `${g.by}px`;
    }
  };

  // 1.3.105 drag engine. Pointer capture on the handle; the finger's newest position (coalesced events, plus at most one
  // frame of velocity look-ahead while it is moving fast) is painted once per frame straight to style. No React state and no
  // class changes until pointerup (classes would wake spa/fit.ts's observer for a whole-document fit pass).
  // Move = a compositor-only transform. Resize = the frame follows the finger every frame while the content inside keeps its
  // width (frozen px, clipped by .float-clip) and re-flows only when that is cheap (≤ ~100 ms cadence, adaptive), when the
  // finger pauses, and on release. Height follows every frame (it only resizes the scroller). Main-thread animations inside
  // the window and non-composited ones behind it are paused for the drag and resumed after.
  const grab = (mode: "move" | "bubble" | FloatEdge) => (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    if (mode === "move" && (e.target as HTMLElement).closest("button")) return;
    if (mode !== "move" && mode !== "bubble") e.stopPropagation();
    if (e.pointerType === "mouse" && mode !== "bubble") e.preventDefault();
    const el = e.currentTarget;
    try { el.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    const pid = e.pointerId;
    const sx = e.clientX;
    const sy = e.clientY;
    const start = { ...live.current };
    const shell = mode === "bubble" ? bubbleRef.current : winRef.current;
    const resize = mode !== "move" && mode !== "bubble";
    const body = resize ? winRef.current?.querySelector<HTMLElement>(".float-body") ?? null : null;
    let moved = false;
    let last = start;
    let frame = 0;
    let fx = sx;
    let fy = sy;
    let ft = e.timeStamp;
    const trail: [number, number, number][] = [[e.timeStamp, sx, sy]];
    let pred: [number, number] | null = null;
    let paused: Animation[] = [];
    let flowW = 0;
    let flowAt = 0;
    let flowSlow = false;
    // Measured (1.3.105, Tron Asesor/Central at 4× CPU): one content re-flow costs 250–1000 ms, so mid-stroke re-flows are
    // only allowed where the last settle of this window was fast (≤ 24 ms, a fast desktop); otherwise on pause and release.
    const flowFast = settleCost <= 24;
    let flowCheck = 0;
    let idle = 0;
    const geoFor = (x: number, y: number): FloatGeo => {
      const dx = x - sx;
      const dy = y - sy;
      if (mode === "move") return clampFloat({ ...start, x: start.x + dx, y: start.y + dy });
      if (mode === "bubble") return clampFloat({ ...start, bx: start.bx + dx, by: start.by + dy });
      return resizeFloat(start, mode, dx, dy);
    };
    const pauseAnims = () => {
      if (!shell || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      try {
        paused = document.getAnimations().filter((a) => {
          if (a.playState !== "running") return false;
          const t = (a.effect as KeyframeEffect | null)?.target as Element | null;
          if (!t) return false;
          if (shell.contains(t) || t instanceof SVGElement) return true;
          const key = (a as CSSAnimation).animationName;
          const known = key ? heavyAnim.get(key) : undefined;
          if (known !== undefined) return known;
          const kf = (a.effect as KeyframeEffect).getKeyframes();
          const heavy = kf.some((k) => Object.keys(k).some((p) => !["offset", "easing", "composite", "computedOffset", "transform", "opacity", "translate", "scale", "rotate"].includes(p)));
          if (key) heavyAnim.set(key, heavy);
          return heavy;
        });
        for (const a of paused) a.pause();
      } catch { paused = []; }
    };
    const resumeAnims = () => {
      for (const a of paused) {
        const t = (a.effect as KeyframeEffect | null)?.target as Element | null;
        if (a.playState === "paused" && t?.isConnected) { try { a.play(); } catch { /* gone */ } }
      }
      paused = [];
    };
    // Re-flow the content to the frame's width (resize only). Adaptive: if the last re-flow made the next frame late,
    // wait for a pause or the release instead of re-flowing mid-stroke.
    const flow = (g: FloatGeo, now: number) => {
      if (!body) return;
      const w = g.w - 2;
      if (w === flowW) return;
      flowW = w;
      flowAt = now;
      body.style.width = `${w}px`;
      body.style.setProperty("--fz", String(floatZoom(g.w)));
      const t0 = performance.now();
      cancelAnimationFrame(flowCheck);
      flowCheck = requestAnimationFrame(() => { flowSlow = performance.now() - t0 > 34; });
    };
    let calmed = false;
    let ended = false;
    const draw = (now: number) => {
      frame = 0;
      // Pause the animations right after the stroke's first frame is out (getAnimations flushes style: never before it).
      if (!calmed && mode !== "bubble") { calmed = true; setTimeout(() => { if (!ended) pauseAnims(); }, 0); }
      let x = fx;
      let y = fy;
      // Look-ahead: the browser's own pointer prediction (getPredictedEvents, Chrome's filter), at most ~12 ms past the newest
      // real sample and only while samples are fresh, so a stopped finger is never overshot. Release always lands exact.
      if (pred && now - ft < 40) { x = pred[0]; y = pred[1]; }
      last = geoFor(x, y);
      if (mode === "move") {
        const win = winRef.current;
        if (win) win.style.transform = `translate3d(${last.x - start.x}px, ${last.y - start.y}px, 0)`;
      } else {
        paint(last, !resize);
        // The big soft drag shadow is a separate layer scaled with the frame (no blur re-raster per frame).
        if (shade) shade.style.transform = `scale(${last.w / start.w}, ${last.h / start.h})`;
      }
      if (resize && flowFast && !flowSlow && now - flowAt >= 100) flow(last, now);
    };
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return;
      const list = ev.getCoalescedEvents?.() ?? [];
      for (const c of list.length ? list : [ev]) trail.push([c.timeStamp, c.clientX, c.clientY]);
      while (trail.length > 2 && ev.timeStamp - trail[0][0] > 120) trail.shift();
      fx = ev.clientX;
      fy = ev.clientY;
      ft = ev.timeStamp;
      pred = null;
      for (const p of ev.getPredictedEvents?.() ?? []) if (p.timeStamp - ft <= 12) pred = [p.clientX, p.clientY];
      if (!moved) {
        if (Math.hypot(fx - sx, fy - sy) < (mode === "move" || mode === "bubble" ? 5 : 2)) return;
        moved = true;
        shell?.setAttribute("data-moving", "");
        if (resize) shell?.setAttribute("data-edge", mode);
        if (mode === "move" && shell) shell.style.willChange = "transform";
      }
      if (resize) {
        clearTimeout(idle);
        // Pause = the finger was already slowing to a stop (path length of its last ~80 ms of samples is short), not a busy
        // pipeline holding the next events back (then input is pending, or the samples still show a fast stroke/turnaround).
        idle = window.setTimeout(() => {
          if (frame) return;
          const nav = navigator as Navigator & { scheduling?: { isInputPending?: () => boolean } };
          if (nav.scheduling?.isInputPending?.()) return;
          const recent = trail.filter((p) => ft - p[0] <= 80);
          let path = 0;
          for (let i = 1; i < recent.length; i++) path += Math.hypot(recent[i][1] - recent[i - 1][1], recent[i][2] - recent[i - 1][2]);
          if (path > 12) return;
          last = geoFor(fx, fy);
          paint(last, false);
          if (shade) shade.style.transform = `scale(${last.w / start.w}, ${last.h / start.h})`;
          flow(last, performance.now());
        }, 200);
      }
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return;
      ended = true;
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("lostpointercapture", onUp);
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
      cancelAnimationFrame(flowCheck);
      clearTimeout(idle);
      shell?.removeAttribute("data-moving");
      shell?.removeAttribute("data-edge");
      if (mode === "bubble") {
        if (!moved) { onFold(false); return; }
        last = clampFloat({ ...last, bx: last.bx + BUBBLE / 2 < vwNow() / 2 ? 6 : vwNow() - BUBBLE - 6 });
      }
      if (!moved) {
        if (body) { body.style.width = ""; body.style.removeProperty("--fz"); body.style.willChange = ""; }
        resumeAnims();
        return;
      }
      // Settle on the finger's true last position (no look-ahead), in one frame: frame, content width and zoom together.
      if (ev.type === "pointerup") last = mode === "bubble" ? last : geoFor(ev.clientX, ev.clientY);
      paint(last);
      if (mode === "move" && shell) { shell.style.transform = ""; shell.style.willChange = ""; }
      if (body) {
        const same = flowW === last.w - 2;
        body.style.width = "";
        body.style.removeProperty("--fz");
        body.style.willChange = "";
        if (!same) { const t0 = performance.now(); requestAnimationFrame(() => { settleCost = performance.now() - t0; }); }
      }
      resumeAnims();
      setGeo(last);
    };
    // Prepare on touch-down without forcing style or layout (no visible change). The content keeps its width (frame - 2px border).
    const shade = resize ? winRef.current?.querySelector<HTMLElement>(".float-shade") ?? null : null;
    if (shade) { shade.style.width = `${start.w}px`; shade.style.height = `${start.h}px`; shade.style.transform = ""; }
    if (body) {
      flowW = start.w - 2;
      body.style.width = `${flowW}px`;
      body.style.setProperty("--fz", String(floatZoom(start.w)));
      body.style.willChange = "transform";
      flowAt = performance.now();
    }
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("lostpointercapture", onUp);
  };

  const nudge = (e: ReactKeyboardEvent<HTMLElement>, kind: "move" | "size") => {
    const step = e.shiftKey ? 40 : 12;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    setGeo((g) => clampFloat(kind === "move" ? { ...g, x: g.x + d[0], y: g.y + d[1] } : { ...g, w: g.w + d[0], h: g.h + d[1] }));
  };

  const map = useCallback((api: Api): Api => paneApi(api, {
    ui: { ...api.ui, section },
    goSection: (delta: number) => onSection(stepSection(section, delta)),
    setUi: (patch) => {
      const { section: next, ...rest } = patch;
      if (next && next !== "settings") onSection(next);
      else if (next === "settings") api.setUi({ section: "settings" });
      if (Object.keys(rest).length) api.setUi(rest);
    },
  }), [section, onSection]);

  const name = hubOf(section) === "books" || hubOf(section) === "study" || hubOf(section) === "folios"
    ? t(section === "subs" ? "tab.subs" : `nav.${section}`)
    : t("nav.desk");

  // The content subtree does not depend on the geometry: memoized so committing a drag (setGeo) re-renders only the frame.
  const pane = useMemo(() => (
    <FaroPane map={map}>
      <div className="float-body">
        <div className="workspace">
          <SectionView />
        </div>
        <DockNav section={section} onSection={onSection} />
      </div>
    </FaroPane>
  ), [map, section, onSection]);

  if (folded) {
    return (
      <button
        ref={bubbleRef}
        type="button"
        className="float-bubble"
        style={{ left: geo.bx, top: geo.by }}
        aria-label={`${t("float.unfold")}: ${name}`}
        onPointerDown={grab("bubble")}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onFold(false); } }}
      >
        <i className="float-bubble-glow" aria-hidden />
        <SectionIcon id={section} className="size-5" />
      </button>
    );
  }

  return (
    <div className="float-layer">
    <div
      ref={winRef}
      className="float-win"
      role="dialog"
      aria-modal="false"
      aria-label={`${t("float")}: ${name}`}
      style={{ left: geo.x, top: geo.y, width: geo.w, height: geo.h, ["--float-alpha" as string]: geo.alpha, ["--fz" as string]: floatZoom(geo.w) }}
    >
      <i className="float-shade" aria-hidden />
      <div className="float-bar" onPointerDown={grab("move")} onDoubleClick={() => onFold(true)}>
        <span className="float-handle" tabIndex={0} role="button" aria-label={t("float.move")} onKeyDown={(e) => nudge(e, "move")}><i /></span>
        <span className="float-title"><SectionIcon id={section} className="size-3.5" />{name}</span>
        <span className="float-tools">
          <button type="button" aria-label={t("float.alpha")} aria-pressed={geo.alpha < 1} onClick={() => setGeo((g) => ({ ...g, alpha: g.alpha === 1 ? 0.85 : g.alpha === 0.85 ? 0.65 : 1 }))}><Blend /></button>
          <button type="button" aria-label={t("float.full")} onClick={() => onFull(section)}><Maximize2 /></button>
          <button type="button" aria-label={t("float.fold")} onClick={() => onFold(true)}><Minus /></button>
          <button type="button" aria-label={t("float.close")} onClick={onClose}><X /></button>
        </span>
      </div>
      <div className="float-clip">{pane}</div>
      {FLOAT_EDGES.filter((d) => d !== "se").map((d) => <span key={d} className={`float-size is-${d}`} aria-hidden onPointerDown={grab(d)} />)}
      <span className="float-size is-se" role="button" tabIndex={0} aria-label={t("float.size")} onPointerDown={grab("se")} onKeyDown={(e) => nudge(e, "size")}><i className="float-grip" /></span>
    </div>
    </div>
  );
}
