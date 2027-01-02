import { changeLight } from "@/lib/faro/late-cards";
import { once, openBook } from "@/lib/faro/live-book";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  useSyncExternalStore,
} from "react";
import { CLOUD_READY, fetchOfficialRate, pullLedger, pushLedger, type RemoteRow } from "@/lib/faro/api";
import { advicePrints, readStoredGoals, wake, type WakeLog, type WakeResult } from "@/lib/faro/awake";
import { applyTemplate, birthChoiceStructure, createInitial, isLedger, isLedgerDeep, makeNamer, moveNamed, withRemesas, withSeguroDeVida } from "@/lib/faro/defaults";
import { announcedAbsent, apartDecision, browserPackStorage, listQuarantine, localWorkVerdict, packLedgerOk, packText, quarantinePack, readQuarantine, stampWritten, storedRevision, tabConflictOutcome, tabVerdict, type QuarantineEntry } from "@/lib/faro/packguard";
import { applyDeviceLayer, deviceSectionOf, snapshotDeviceLayer } from "@/lib/faro/devicelayer";
import { bootPlace, clearVuelta, isMainSection, lastMainPlace, readPlace, readVuelta, writePlace, writeVuelta, type Vuelta } from "@/lib/faro/navplace";
import { guardPanelExit, hasPanelExit } from "@/lib/faro/panel-exit";
import { guardEditorExit, hasEditorExit } from "@/lib/faro/editor-exit";
import { markTornFlows } from "@/lib/faro/flow-park";
import { applyDueFile, dueFileSectionOf, snapshotDueFile } from "@/lib/faro/duefile";
import { syncDecision } from "@/lib/faro/syncdecide";
import { shouldAutoRate } from "@/lib/faro/sharelink";
import { buildAdvice, buildBudget, buildInsights, categorySlices, monthLines, spendCategorySlices, summarize } from "@/lib/faro/engine";
import { monthName, translate } from "@/lib/faro/i18n";
import { convertMinor, eventCombo, formatGuest, formatMoney, formatMoneyShort, formatRate, isTypingTarget, monthKey as toKey, parseRate, productHref, shiftMonth, toGuestMinor, uid } from "@/lib/faro/money";
import { blankSession, commit as commitSession, commitAnnounced as commitAnnouncedSession, commitFinal as commitFinalSession, commitGuarded as commitGuardedSession, copyRecurring, redo as redoSession, undo as undoSession, type Session } from "@/lib/faro/reducer";
import { searchLedger, type Hit } from "@/lib/faro/search";
import { deleteRestingLines, deleteSpan, hideLines, hidePeriod, restoreSpan } from "@/lib/faro/descanso";
import { sampleLanding, sampleResidue, stripSample, withSampleArc } from "@/lib/faro/sample";
import { dataMode, sampleOn, sealedOn, stageOn, takeSwitchRemount } from "@/lib/faro/samplemode";
import { featureForGo, featureMinMode, hasFeature, isMode, modeOf, modeReaches, type FeatureId, type Mode } from "@/lib/faro/mode";
import { ModeGate } from "./mode-gate";
import { CategoryGate } from "./category-gate";
import { importToast } from "./bank-dock";
import { autoBackup, backupBlob, gunzip, listBackups, readBackup, type BackupInfo } from "@/spa/vault";
import type { Category, Lang, LedgerState, Line, SectionId, TemplateId, ThemeId } from "@/lib/faro/types";
import "@/lib/manual/back";
import { readY, requestFocus, writeY } from "@/lib/manual/nav";
import { findTopic } from "@/lib/manual/topics";
import { placeName, screenPatch, type GoLike, type VaultTab } from "@/lib/manual/places";
import { moveCobros, lentOf } from "@/lib/faro/debts";
import { todayIso } from "@/lib/faro/loans";
import { autopaySealedOn, autopaySealedSeries, sealAutopayDay, settleAutopay, type AutopaySealStorage } from "@/lib/faro/autopay";
import { settleLogbook } from "@/lib/faro/bitacora";
import { DEFAULT_SHORTCUTS, NIGHT_THEMES, THEME_IDS } from "@/lib/faro/types";

/** Una parte del cuerpo en la forma del mockup de Oscar (2026-12-18): cada
 * consecuencia con su icono, la primera en tarjeta con sus cifras en
 * pastillas. La traen los borrados del Archivo; las demás ventanas siguen
 * con el cuerpo de texto. */
export type ConfirmPart = { icon: "card" | "cloud" | "chart" | "book"; text: string; /** La segunda línea de la tarjeta: la continuación del hecho, en su mismo estilo. */ sub?: string; /** La nota secundaria de la tarjeta: texto menor, sin énfasis (la fecha de la línea). */ note?: string; pills?: string[] };
type ConfirmOpts = { title: string; body: string; danger?: boolean; yes?: string; no?: string; center?: boolean; run: () => void; /** La línea bajo el título (p. ej. «Esta acción no se puede deshacer»): la trae la forma de partes. */ subtitle?: string; /** El cuerpo en partes con icono: si viene, manda sobre el texto. */ parts?: ConfirmPart[]; /** La puerta de GitHub (Oscar, chat de ventanas, 2026-11-10): la ventana más irreversible exige ESCRIBIR este texto exacto para armar el botón de confirmar — que el usuario demuestre que sabe lo que está haciendo, no solo que tocó dos veces. Vive en «Eliminar cuenta» y en «Empezar de nuevo» (el vaciado del libro: orden de Oscar del 2026-12-25, porque el libro entero se va y es serio como la cuenta): cerrar sesión es ida y vuelta y no la merece (su corrección del 2026-11-11), y los borrados dentro del Archivo de Folios tampoco: para esos basta la ventana de confirmación (orden de Oscar del 2026-12-18, que retiró el typeText que archivo.tsx llevaba desde el 2026-11-12). Y se escribe LETRA POR LETRA (misma orden): el campo no acepta un salto de más de un carácter — pegar el correo o tocarlo cuando el teclado lo ofrece no cuenta. */ typeText?: string; /** La nota visible de la puerta escrita (p. ej. que hay que escribir letra por letra): se pinta bajo el campo, solo cuando la ventana la trae. */ typeNote?: string; /** Una salida amable DENTRO de la ventana, antes del punto de no retorno (p. ej. «Descargar mi libro» al eliminar la cuenta): corre sin cerrar la ventana. */ extraLabel?: string; extraRun?: () => void };
// La puerta escrita ganó una segunda casa por orden de Oscar (2026-11-12, el Historial):
// eliminar un período apartado en el Archivo universal la exige con el mismo ritual
// (el correo de la sesión, exacto y case sensitive, sin ayuda del teclado — las
// propiedades del campo están cercadas en puerta-escrita.test.ts). Cerrar sesión y
// Ocultar son ida y vuelta y siguen sin merecerla.
/** Load-time seeds: the sample arc, then the one-time Remesas categories (1.3.86). */
function seedLedger(ledger: LedgerState): { ledger: LedgerState; added: boolean; sample: boolean } {
  // 1.3.87: the sample lives only in sample mode (its own store). 1.3.280: the seed is the
  // six-month arc («la casa de ejemplo») with its upgrade rule (withSampleArc).
  // 1.3.975 (decisión de Oscar, 2026-12-20): la muestra legada sale del libro personal
  // SIEMPRE, sin pedir pureza. La puerta vieja solo limpiaba el libro que se leía puro
  // contra la plantilla de hoy; una copia que vivió versiones ya no se lee pura y su
  // residuo se quedaba para siempre (el caso de Oscar: las 15 líneas de agosto vivas en
  // su libro con su interruptor apagado). Ahora la carga quita el residuo por su
  // identidad (las filas demo y el mobiliario exacto de la semilla) y nada más: lo que
  // el usuario asentó, editó o fijó con otra cifra es suyo y no se toca. El modo de
  // ejemplo (su almacén sellado) no pasa por esta ley: sigue con withSampleArc.
  const a = sampleOn() ? withSampleArc(ledger) : sampleResidue(ledger) ? { ledger: { ...stripSample(ledger), revision: ledger.revision + 1, updatedAt: new Date().toISOString() }, added: true } : { ledger, added: false };
  const b = withRemesas(a.ledger);
  // 1.3.271: la pieza del seguro de vida llega a los libros personales; el libro de
  // ejemplo no la recibe de esta ola (es provincia de la línea de Estructura).
  const b2 = sampleOn() ? { ledger: b.ledger, added: false } : withSeguroDeVida(b.ledger);
  const c = withDeviceCobros(b2.ledger);
  return { ledger: c.ledger, added: a.added || b.added || b2.added || c.moved > 0, sample: sampleOn() && a.added };
}

/** 1.3.92: Me deben moves from this device into the ledger once (idempotent by id); the device copy stays, plus a backup key. */
function withDeviceCobros(ledger: LedgerState): { ledger: LedgerState; moved: number } {
  let raw: unknown = null;
  try {
    const text = localStorage.getItem("faro-cobros");
    if (!text) return { ledger, moved: 0 };
    raw = JSON.parse(text);
    if (localStorage.getItem("faro-cobros-backup") === null) localStorage.setItem("faro-cobros-backup", text);
  } catch { return { ledger, moved: 0 }; }
  return moveCobros(ledger, raw, ledger.settings.lang === "en" ? "Payment" : "Abono");
}

type Notice = string;

/** ¿Esta página es la misma visita que vuelve (recarga, o la app que el teléfono mató en segundo plano)? El historial
 *  sobrevive a las dos; al cerrar Faro del todo nace vacío. Se mira al cargar, antes de que nadie escriba en él. */
const CAME_BACK = typeof history !== "undefined" && history.state != null;

type UiState = {
  section: SectionId;
  year: number;
  month: number;
  query: string;
  highlight: string;
  calcOpen: boolean;
  instruments: boolean;
  help: boolean;
  rebind: string | null;
  draft: Line["kind"] | null;
  editing: string | null;
  notice: Notice;
  /** Manual layer: null closed, "" open at the cover, "<topicId>" open at that entry, "@az" at the A–Z index. */
  manual: string | null;
  /** Libros savings tab (Ahorros / Meta / Retiro / Emergencia), a real history step. */
  vault: VaultTab | null;
  /** Bumped by an in-page jump, so back returns to the spot it left. */
  spot: number;
};

type PlaceKeys = "section" | "year" | "month" | "help" | "instruments" | "draft" | "editing" | "manual" | "vault" | "spot";
type Place = Pick<UiState, PlaceKeys> & { y?: number };
const PLACE_KEYS: PlaceKeys[] = ["section", "year", "month", "help", "instruments", "draft", "editing", "manual", "vault", "spot"];
const samePlace = (a: Place, b: Place) => PLACE_KEYS.every((k) => a[k] === b[k]);
/** Keys whose change remounts what you see, so back has to bring the scroll back. */
const SCREEN_KEYS: PlaceKeys[] = ["section", "year", "month", "vault", "spot"];

export type Api = {
  userId: string;
  ready: boolean;
  session: Session | null;
  ui: UiState;
  setUi: (patch: Partial<UiState>) => void;
  sync: "offline" | "syncing" | "saved" | "local" | "error" | "conflict";
  hasConflict: boolean;
  /** Cuarentena visible (1.3.166): copias apartadas por daño, restaurables desde Ajustes. */
  quarantined: QuarantineEntry[];
  restoreQuarantine: (ts: number) => void;
  /** C2 (1.3.166): el libro cambió en otra pestaña/ventana y esta ya se puso al día. */
  tabConflict: boolean;
  dismissTabConflict: () => void;
  t: (key: string) => string;
  lang: Lang;
  monthLabel: string;
  key: string;
  lines: Line[];
  names: ReturnType<typeof makeNamer>;
  summary: ReturnType<typeof summarize> | null;
  insights: ReturnType<typeof buildInsights>;
  advice: ReturnType<typeof buildAdvice>;
  budget: ReturnType<typeof buildBudget> | null;
  slices: ReturnType<typeof categorySlices>;
  hits: Hit[];
  fmt: (minor: number) => string;
  fmtShort: (minor: number) => string;
  viewLine: (line: Line) => string;
  recordLine: (line: Line) => string;
  /** La invitada (Captura F7): la vista traducida está activa solo en
   * esta sesión (D3: Faro reabre siempre en la moneda oficial). guest =
   * la invitada configurada con su tasa, o null si no hay ninguna. */
  guestOn: boolean;
  guest: { code: string; per: number; asOf: string; source: string } | null;
  toggleGuest: () => void;
  openGuestConfig: () => void;
  refreshGuestRate: () => void;
  commit: (recipe: (s: LedgerState) => LedgerState, detail: string | (() => string)) => void;
  /** Ola 18 (BR18-1): el commit cuya receta puede abortar SIN MARCO —
   * devuelve null (o su propio estado) y no nace ni entrada de
   * Actividad, ni revisión, ni fotograma de Deshacer. Es la puerta de
   * las recetas que abortan con veredicto (la forma de tarjeta y sus
   * hermanas); el commit ordinario conserva su marco siempre, incluida
   * la entrada deliberada y veraz de la confirmación de modo que no
   * aplicó. */
  commitGuarded: (recipe: (s: LedgerState) => LedgerState | null, detail: string | (() => string)) => void;
  /** 1.3.447 (puerto de la Rama Agente, E4): la mano del proveedor que
   * escribe settings.mode, expuesta para la orden confirmada del
   * Asesor («cambia el modo a ritmo»). La cerca de modos293 sigue
   * intacta: la escritura sigue naciendo solo aquí dentro y en el
   * selector de Ajustes — la caja dispone por esta mano, no escribe. */
  chooseMode: (mode: Mode) => void;
  /** Ola 19 (BR19-1): el commit cuyo aborto deja su entrada veraz pero
   * NO marco: la receta que devuelve su propio estado (o null) escribe
   * solo la línea de registro — sin subir la revisión y sin apilar
   * fotograma de Deshacer. Es la puerta de la confirmación de modo, cuya
   * entrada deliberada dice la verdad («la confirmación no aplicó») y
   * cuyo aborto ya no cuesta un Deshacer. Un aterrizaje compone estado
   * nuevo y enmarca entero, como siempre. */
  commitAnnounced: (recipe: (s: LedgerState) => LedgerState | null, detail: string | (() => string)) => void;
  /** Ola 32 (Familia 9, Q32-1 de Cara): el commit que espera su
   * escritura — la promesa se resuelve cuando el pack en disco cumple
   * la prueba (proof), o falso si la escritura no aterriza. Para los
   * actos cuyo siguiente paso exige que ESTE cambio ya sea durable
   * (la ceremonia de salida: el folio en disco antes de cerrar la
   * membresía en el servidor). */
  commitFlushed: (recipe: (s: LedgerState) => LedgerState, detail: string | (() => string), proof: (l: LedgerState) => boolean) => Promise<boolean>;
  /** El descanso (Historial → Archivo): apartar un período, mostrarlo de nuevo, borrarlo.
   *  Los únicos caminos de la UI hacia descanso.ts: la puerta anti-fuga se pone y se quita
   *  en un solo sitio, nunca a mano en una pantalla. */
  hidePeriodRange: (from: string, to: string, label?: string) => void;
  restoreRestingSpan: (spanId: string) => void;
  deleteRestingSpan: (spanId: string) => void;
  /** El motor de selección (2026-11-13): apartar líneas elegidas (deshacible, como
   *  apartar un período) y borrar líneas apartadas elegidas (commitFinal, como
   *  borrar un período). Los únicos caminos de la UI hacia esas dos puertas. */
  hideLineSelection: (ids: string[], label?: string) => void;
  deleteRestingLineSelection: (ids: string[]) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  confirm: (opts: ConfirmOpts) => void;
  focusAmount: (fn: ((n: number) => void) | null) => void;
  insertAmount: (n: number) => boolean;
  syncNow: () => void;
  refreshRate: () => void;
  saveRate: (raw: string) => void;
  exportJson: () => void;
  importFile: (file: File) => void;
  pickFolder: () => void;
  backups: BackupInfo[];
  backupNow: () => void;
  restoreBackup: (info: BackupInfo) => void;
  resetBook: () => void;
  restoreConflict: () => void;
  goSection: (delta: number) => void;
  goMonth: (delta: number) => void;
  goToday: () => void;
  setMonth: (year: number, month: number) => void;
  copyPrev: () => void;
  awakeOn: boolean;
  setAwakeOn: (on: boolean) => void;
  wake: WakeResult | null;
  wakeLog: WakeLog[];
  notePlanCopied: () => void;
  dismissFinding: (id: string, reason: string) => void;
  planStale: boolean;
  /** True while the last save to this device failed (storage full/blocked); the shell shows a banner until a write lands. */
  persistFailed: boolean;
  /** Number of places on the stack (1 = nothing to go back to): read it with useDepth(). It grows on every page change,
   *  and as a value of this context it had the whole app rendered a second time after each one. */
  depthStore: DepthStore;
  /** Name of the place under the current one ("Central", "Meta"…), for "Volver a …". */
  backName: () => string;
  /** Open the manual at the cover ("") or at an entry. Always a new history step. */
  openManual: (id?: string) => void;
  /** El modo de uso de la persona (etapa 2): el filtro de lectura del sistema
   *  entero. Ausente en el libro = Completo (modeOf). */
  mode: Mode;
  /** HasFeature (etapa 2): ¿esta función vive en el modo de la persona? El
   *  ÚNICO punto por el que las superficies preguntan — nadie filtra por su
   *  cuenta contra el registro (cerca de grep en modos294.test.ts). */
  has: (feature: FeatureId) => boolean;
  /** Jump to where a topic lives (screen, fold, element). `from` = the manual entry being read, so back lands on it.
   *  `explain` = the explanation to open IF the jump falls because its destination sleeps (ola 1, SALIDAS-1):
   *  a caller whose target TOPIC also sleeps in this mode passes a living explanation, so the fall never
   *  opens the Manual on a topic the Manual itself filters out. Absent, the fall opens `id` as always. */
  goTopic: (id: string, go: GoLike, from?: string, explain?: string) => void;
  /** Make the current spot a step, before an in-page jump. */
  markSpot: () => void;
};

/** Los iconos de las partes del cuerpo (trazo de la casa, como el sello).
 * El de la tarjeta de la pérdida era el bote que Oscar mandó en su
 * recorte (2026-12-26), ubicado con la máquina desde su imagen,
 * píxel a píxel, no a mano: el asa es un medio punto (pies al 8.6
 * y 15.4, alto 2.7), la tapa va del 4.3 al 19.5 (ejes, no bordes),
 * el cuerpo del 5.9 al 18.0 con las esquinas de abajo al 1.8, las
 * rayas al 10.3 y 13.7 del 10.5 al 15.4, y el trazo mide 1.85. La
 * medida vive en faro-center-study/bote-medida.txt. La tarjeta ya
 * no lo pinta (Oscar, 2026-12-26: fuera la pastilla, el texto solo
 * en su caja premium); el dibujo queda en la librería, medido. */
const PART_ICONS: Record<ConfirmPart["icon"], ReactNode> = {
  card: (<svg viewBox="0 0 24 24" style={{ strokeWidth: 1.85 }}><path d="M8.6 6.1a3.4 3.4 0 0 1 6.8 0" /><path d="M4.3 5.9h15.2" /><rect x="5.9" y="7.2" width="12.1" height="12.6" rx="1.8" /><path d="M10.3 10.5v4.9M13.7 10.5v4.9" /></svg>),
  cloud: (<svg viewBox="0 0 24 24"><path d="M6.8 19a4.2 4.2 0 1 1 .45-8.37 6 6 0 0 1 11.6 1.23A3.6 3.6 0 0 1 17.8 19h-4.3" /><path d="M12 12.5V21" /><path d="m8.9 15.4 3.1-3.1 3.1 3.1" /></svg>),
  chart: (<svg viewBox="0 0 24 24"><path d="m3 17.5 6-6 4 4 7.5-7.5" /><path d="M14.8 8H21v6.2" /></svg>),
  book: (<svg viewBox="0 0 24 24"><path d="M5.5 4.6A1.6 1.6 0 0 1 7.1 3H19.5v14.5H7.1a1.6 1.6 0 0 0-1.6 1.6V4.6Z" /><path d="M5.5 19.1A1.6 1.6 0 0 0 7.1 20.7h12.4v-3.2" /></svg>),
};

type DepthStore = { get: () => number; set: (n: number) => void; subscribe: (fn: () => void) => () => void };
function createDepthStore(): DepthStore {
  let depth = 1;
  const heard = new Set<() => void>();
  return {
    get: () => depth,
    set: (n) => { if (n !== depth) { depth = n; heard.forEach((fn) => fn()); } },
    subscribe: (fn) => { heard.add(fn); return () => { heard.delete(fn); }; },
  };
}
const Ctx = createContext<Api | null>(null);
const PaneCtx = createContext<Api | null>(null);

/**
 * La sesión para una página, con lo suyo cambiado. Las lecturas perezosas (insights, advice, budget, slices) siguen siéndolo:
 * copiar con `...api` las calculaba todas en cada cambio, aunque la página no las mirara.
 */
export function paneApi(api: Api, own: Partial<Api>): Api {
  return Object.defineProperties(Object.defineProperties({}, Object.getOwnPropertyDescriptors(api)), Object.getOwnPropertyDescriptors(own)) as Api;
}

export function FaroPane({ map, children }: { map: (api: Api) => Api; children: ReactNode }) {
  const api = useContext(Ctx);
  const parent = useContext(PaneCtx);
  const base = parent ?? api;
  const mapped = useMemo(() => (base ? map(base) : null), [base, map]);
  if (!mapped) return children;
  return <PaneCtx.Provider value={mapped}>{children}</PaneCtx.Provider>;
}

/** The app-wide api (ignores split/float pane mapping): the manual and "Ir allí" always act on the top pane. */
export function useFaroRoot(): Api {
  const v = useContext(Ctx);
  if (!v) throw new Error("Faro missing");
  return v;
}

/** Number of places on the stack; only the screens that ask for it render when it changes. */
export function useDepth(): number {
  const { depthStore } = useFaroRoot();
  return useSyncExternalStore(depthStore.subscribe, depthStore.get, depthStore.get);
}

export function useFaro(): Api {
  const pane = useContext(PaneCtx);
  const v = useContext(Ctx);
  const api = pane ?? v;
  if (!api) throw new Error("Faro missing");
  return api;
}

function packKey(userId: string) {
  return `faro.pack.${userId}`;
}
function conflictKey(userId: string) {
  return `faro.conflict.${userId}`;
}

/** C2 (1.3.166): el trabajo de ESTA pestaña, apartado cuando el libro se movió en otra. */
function tabConflictKey(userId: string) {
  return `faro.conflict.${userId}.tab`;
}

function readPack(userId: string): { ledger: LedgerState; dirty: boolean } | null {
  try {
    const raw = localStorage.getItem(packKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ledger?: unknown; dirty?: boolean };
    // 1.3.166 (C1): la lectura de arranque valida EN PROFUNDIDAD — un pack con corrupción de
    // campo ya no «pasa» para luego explotar dentro del arranque.
    if (!isLedgerDeep(parsed.ledger)) return null;
    return { ledger: parsed.ledger, dirty: Boolean(parsed.dirty) };
  } catch {
    return null;
  }
}

/**
 * 1.3.146: a pack that exists but cannot be read (damaged JSON, an old shape) is set aside raw — newest 3 kept —
 * before the fresh book overwrites the pack key, so booting empty never silently destroys the only local copy.
 * Returns true when a copy was set aside. A genuine first run (no pack at all) never quarantines.
 *
 * 1.3.166 (oleada 2 del corazón): la mecánica vive ahora en packguard — validación PROFUNDA
 * (un pack con corrupción de campo también se aparta: era el hueco C1), rotación que nunca
 * expulsa la última copia buena (C5), y `force` para el catch del arranque: el pack existía
 * pero el arranque falló, así que se aparta aunque valide — la preservación gana el empate.
 */
function quarantineCorruptPack(userId: string, force = false): boolean {
  try {
    return quarantinePack(browserPackStorage(), userId, { force });
  } catch {
    return false;
  }
}

function deviceId(): string {
  const k = "faro.device";
  let id = localStorage.getItem(k);
  if (!id) {
    id = uid();
    localStorage.setItem(k, id);
  }
  return id;
}

async function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("faro-files", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("handles");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveHandle(handle: FileSystemDirectoryHandle) {
  const db = await idb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction("handles", "readwrite");
    tx.objectStore("handles").put(handle, "dir");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function loadHandle(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const db = await idb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("handles", "readonly");
      const req = tx.objectStore("handles").get("dir");
      req.onsuccess = () => resolve((req.result as FileSystemDirectoryHandle | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

function download(filename: string, text: string | Uint8Array, type: string) {
  const blob = new Blob([text as BlobPart], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

const now = () => new Date();

/** The bar colour a theme paints with (meta theme-color): written at the flip neck and by the session effect alike. */
function chromeForTheme(shown: ThemeId): string {
  return shown === "ion-noche" ? "#070b12" : shown === "tron" ? "#02060c" : shown === "cyberpunk" ? "#0b0a08" : NIGHT_THEMES.includes(shown) ? "#0e1114" : "#f4f1ea";
}

export function FaroProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [sync, setSync] = useState<Api["sync"]>("local");
  const [hasConflict, setHasConflict] = useState(false);
  const [awakeOn, setAwakeOnState] = useState(true);
  const [wakeView, setWakeView] = useState<WakeResult | null>(null);
  const [wakeLog, setWakeLog] = useState<WakeLog[]>([]);
  const [goalTick, setGoalTick] = useState(0);
  const [planStale, setPlanStale] = useState(false);
  // La vista invitada (Captura F7): SOLO de esta sesión — al reabrir,
  // Faro amanece en su moneda oficial (fallo D3); nada de esto se guarda.
  const [guestOn, setGuestOn] = useState(false);
  const [persistFailed, setPersistFailed] = useState(false);
  const persistFailedRef = useRef(false);
  // Oleada 2 del corazón (1.3.166): C2 — el sello de revisión que esta pestaña cargó o guardó por
  // última vez (baseRevRef), si su guardado está bloqueado por un pack ilegible (tabBlockedRef),
  // la revisión adoptada tras el último aviso (para no repetir el aviso en bucle), el aviso
  // visible (tabBanner) y la lista de cuarentena que Ajustes muestra (C4).
  const baseRevRef = useRef<number | null>(null);
  const tabBlockedRef = useRef(false);
  const tabAdoptRevRef = useRef<number | null>(null);
  const [tabBanner, setTabBanner] = useState(false);
  // La pantalla inicial de elección (tres modos, D-1): nace armada SOLO si el
  // arranque no encontró paquete alguno (cuenta nueva en este aparato) y se
  // resuelve tras la primera sincronía — si la nube trae un libro, ese libro ya
  // existe y jamás la ve. Vive aquí, hermana de la puerta del candado: antes de
  // la primera sesión útil, nunca en medio de una.
  const [modeGateOpen, setModeGateOpen] = useState(false);
  // LA PUERTA DE CATEGORÍAS (1.3.529): la segunda puerta del nacimiento.
  // La abre SOLO la mano que cierra la del modo (chooseMode/skipModeGate):
  // nace encadenada a la elección del modo en esta misma sesión, así ningún
  // libro traído por la nube o restaurado la ve jamás — su candidatura es la
  // del modo (libro fresco, sin paquete, sin sello) y nada más.
  const [catsGateOpen, setCatsGateOpen] = useState(false);
  const modeBirthRef = useRef(false);
  const remoteBookRef = useRef(false);
  const modeGateDoneRef = useRef(false);
  const [quarantined, setQuarantined] = useState<QuarantineEntry[]>([]);
  const wroteRef = useRef<{ raw: string; ledger: LedgerState } | null>(null);
  const flipGen = useRef(0); // 1.3.159: generation of the current fr-flip; stale lifts check it before removing the class.
  const planCopied = useRef(false);
  const dismissedRef = useRef<{ id: string; reason: string }[]>([]);
  const wakeBase = useRef<{ ledger: LedgerState; advice: ReturnType<typeof advicePrints>; goals: ReturnType<typeof readStoredGoals>; key: string } | null>(null);
  const wakeTimer = useRef(0);
  // Awake log / dismissals belong to the mode this provider mounted in (sample keys are namespaced;
  // this also stops a timer from one mode writing after the switch, before the tree remounts).
  const wakeMode = useRef(dataMode());
  const wakeQuiet = useRef<boolean | null>(null); // first wake after a mode switch is not logged
  if (wakeQuiet.current === null) wakeQuiet.current = takeSwitchRemount();
  const dayRef = useRef("");
  const [confirmState, setConfirm] = useState<ConfirmOpts | null>(null);
  /** Lo escrito en la puerta de GitHub; se vacía con cada ventana nueva. */
  const [confirmTyped, setConfirmTyped] = useState("");
  useEffect(() => { setConfirmTyped(""); }, [confirmState]);
  const [depthStore] = useState(createDepthStore);
  const setDepth = depthStore.set;
  const [vuelta] = useState<Vuelta | null>(() => (CAME_BACK ? readVuelta(browserPackStorage(), userId, Date.now()) : null));
  useEffect(() => { clearVuelta(browserPackStorage(), userId); }, [userId]); // vale una sola vez
  const [ui, setUiState] = useState<UiState>(() => {
    const d = now();
    const base: UiState = {
      section: "desk",
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      query: "",
      highlight: "",
      calcOpen: false,
      instruments: false,
      help: false,
      rebind: null,
      draft: null,
      editing: null,
      notice: "",
      manual: null,
      vault: null,
      spot: 0,
    };
    // 1.3.180 (el lugar): el piso se desmonta detrás del bloqueo y se reconstruye en cada
    // desbloqueo, recarga o arranque en frío — el aterrizaje es donde el dueño lo dejó,
    // leído de SU clave en la capa del aparato (navplace.ts). Sin lugar guardado (primera
    // vez, otro dueño, salida explícita), el objeto de arriba queda byte a byte igual.
    // Solo página + mes + pestaña de Bóveda: hojas, editores y borradores nunca vuelven.
    // 1.3.228 (la ley del arranque): bootPlace cerca Ajustes fuera del aterrizaje —
    // Central es la pantalla de inicio y un arranque jamás abre en Ajustes; el lugar
    // principal guardado manda, y un registro que solo conoce Ajustes cae a Central
    // con el mes y la pestaña del dueño intactos.
    const place = bootPlace(readPlace(browserPackStorage(), userId));
    if (place) {
      base.section = place.section;
      base.year = place.year;
      base.month = place.month;
      base.vault = place.vault;
      // 1.3.701 (Oscar, 2026-12-07: «el calendario se mueva con el calendario
      // del teléfono»): un lugar guardado en un mes que ya pasó no retiene la
      // vista — el mes amanece en el mes real del aparato, en cero, listo para
      // anotar. El lugar manda entero cuando su mes es el mes en curso o un
      // mes futuro elegido a propósito; la página y la pestaña de Bóveda se
      // restauran siempre.
      if (place.year * 12 + place.month < d.getFullYear() * 12 + (d.getMonth() + 1)) {
        base.year = d.getFullYear();
        base.month = d.getMonth() + 1;
      }
    }
    if (vuelta) { base.section = vuelta.section; base.year = vuelta.year; base.month = vuelta.month; base.vault = vuelta.vault; }
    return base;
  });
  // El lugar se escribe al navegar: cada cambio de página, mes o pestaña de Bóveda queda
  // guardado bajo la clave del dueño en el acto (la restauración de «atrás» también: él
  // ESTÁ ahí). Es capa del aparato — nunca pasa por commit/undo ni sincroniza como libro.
  // 1.3.228: Ajustes nunca se escribe como lugar — el registro guarda siempre el último
  // lugar PRINCIPAL, así el arranque siempre tiene un lugar principal al que volver.
  // Estar en Ajustes no borra el lugar guardado: simplemente no lo pisa (y ni el mes ni
  // la pestaña de Bóveda pueden cambiar desde Ajustes, así que nada se pierde).
  useEffect(() => {
    if (!isMainSection(ui.section)) return;
    writePlace(browserPackStorage(), userId, { section: ui.section, year: ui.year, month: ui.month, vault: ui.vault });
  }, [ui.section, ui.year, ui.month, ui.vault, userId]);
  const amountRef = useRef<((n: number) => void) | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const syncing = useRef(false);
  sessionRef.current = session;
  // OLA 32 (Familia 9, Q32-1 de Cara): LOS QUE ESPERAN LA ESCRITURA —
  // commitFlushed registra aquí su prueba, y el efecto de
  // persistencia asienta la lista: verdad cuando el pack escrito en
  // disco cumple la prueba; falso cuando el camino de esta sesión ya
  // no puede escribirla (pestaña bloqueada, conflicto que aparta la
  // copia, adopción del pack guardado, fallo de escritura). El
  // desenlace siempre se dice — nadie espera en silencio.
  const flushWaitersRef = useRef<{ proof: (l: LedgerState) => boolean; resolve: (ok: boolean) => void }[]>([]);
  const settleFlush = (written: LedgerState | null, ok: boolean) => {
    if (!flushWaitersRef.current.length) return;
    const rest: { proof: (l: LedgerState) => boolean; resolve: (ok: boolean) => void }[] = [];
    for (const w of flushWaitersRef.current) {
      if (!ok) w.resolve(false);
      else if (written && w.proof(written)) w.resolve(true);
      else rest.push(w);
    }
    flushWaitersRef.current = rest;
  };

  const places = useRef<Place[]>([]);
  /** Before the view changes, write down where the current place is scrolled to. */
  const snap = useCallback(() => {
    const top = places.current[places.current.length - 1];
    if (top) top.y = readY();
  }, []);
  const uiRef = useRef(ui);
  const setUi = useCallback((patch: Partial<UiState>) => {
    // LA PUERTA ÚNICA (Oscar, chat de ventanas, 2026-11-10, cerrando la lista de la
    // 1.3.182): toda navegación que SALE de Ajustes desmonta el árbol donde vive la
    // tarjeta abierta de Estructura. El dock y el pliegue ya entregaban su navegación
    // a guardPanelExit; el barrido entre páginas, los saltos de búsqueda y calendario,
    // el logo a Central y la ventana flotante a pantalla completa navegaban por la
    // suya y se llevaban lo preparado en silencio. En vez de perseguir cada camino,
    // la puerta vive AQUÍ, en el único setUi por el que pasa toda navegación: si el
    // parche cambia la sección saliendo de Ajustes y hay una tarjeta registrada, la
    // navegación se entrega a su salida — limpia, corre al momento dentro de su
    // finish; con trabajo, el aviso manda y un rechazo deja todo como estaba.
    // Las restauraciones internas (lugares, capas) usan setUiState y no pasan por aquí.
    // 1.3.336 (Oscar, 2026-11-20): la misma puerta guarda al editor de línea
    // abierto (editor-exit.ts) — cambiar de sección con el editor montado se
    // lo llevaba en silencio aunque su propio Cancelar sí pregunta al salir
    // sucio. Con un editor registrado, la navegación se entrega a su salida:
    // limpio, se cierra y la navegación corre dentro de su finish; sucio, el
    // aviso manda y un rechazo deja todo como estaba.
    if (
      patch.section !== undefined &&
      patch.section !== uiRef.current.section &&
      hasEditorExit()
    ) {
      guardEditorExit(() => {
        if (PLACE_KEYS.some((k) => k in patch)) snap();
        setUiState((u) => ({ ...u, ...patch }));
      });
      return;
    }
    if (
      patch.section !== undefined &&
      patch.section !== uiRef.current.section &&
      uiRef.current.section === "settings" &&
      hasPanelExit()
    ) {
      guardPanelExit(() => {
        if (PLACE_KEYS.some((k) => k in patch)) snap();
        setUiState((u) => ({ ...u, ...patch }));
      });
      return;
    }
    if (PLACE_KEYS.some((k) => k in patch)) snap();
    setUiState((u) => ({ ...u, ...patch }));
  }, [snap]);

  const applying = useRef(false);
  const confirmRef = useRef(confirmState);
  confirmRef.current = confirmState;
  uiRef.current = ui;

  // 1.3.164: Back at the root asks «¿Salir de Faro?» before leaving — in the browser and in the
  // Android shell alike (the shell's FaroBack lands here through the same popstate, or through
  // the faro-root-back event when no entry was left to step to). Quedarme just closes the dialog:
  // the root branch has already re-pushed its guard entry, so the next Back asks again — it never
  // falls through and never traps. Salir lets the exit proceed exactly as it did before the
  // question existed.
  const exitOkRef = useRef(false);
  const showExitConfirm = useCallback(() => {
    if (confirmRef.current) return; // a dialog is already up — one question at a time
    const lg = sessionRef.current?.ledger.settings.lang ?? "es";
    const tr = (k: string) => translate(lg, k);
    setConfirm({
      title: tr("exit.title"),
      body: tr("exit.body"),
      yes: tr("exit.leave"),
      no: tr("exit.stay"),
      // 1.3.191: Oscar's one ask — the exit WINDOW sits at the center of the
      // screen. The dialog itself is the design he approved; nothing else moves.
      center: true,
      run: () => {
        const bridge = (window as Window & { FaroNative?: { exitNow?: () => void; atRoot?: (msg: string) => void } }).FaroNative;
        // The newest shell knows exitNow() and finishes at once. A shell from before it only has
        // atRoot (its press-again-to-exit): the first call arms that window, the second confirms
        // it — Salir still leaves, by the shell's own rule, until the shell update lands.
        if (bridge?.exitNow) { try { bridge.exitNow(); return; } catch { /* fall through */ } }
        if (bridge?.atRoot) { try { bridge.atRoot(tr("exit.again")); bridge.atRoot(tr("exit.again")); return; } catch { /* fall through */ } }
        // Browser / PWA: consume the guard and step off the app's history for real.
        exitOkRef.current = true;
        history.back();
      },
    });
  }, []);
  const showExitConfirmRef = useRef(showExitConfirm);
  showExitConfirmRef.current = showExitConfirm;

  useEffect(() => {
    const place: Place = {
      section: ui.section,
      year: ui.year,
      month: ui.month,
      help: ui.help,
      instruments: ui.instruments,
      draft: ui.draft,
      editing: ui.editing,
      manual: ui.manual,
      vault: ui.vault,
      spot: ui.spot,
    };
    const last = places.current[places.current.length - 1];
    if (applying.current) {
      applying.current = false;
      const missed = (place.instruments && !last?.instruments) || (place.help && !last?.help);
      if (!missed) return;
    }
    if (last && (last.instruments || last.help) && !place.instruments && !place.help) {
      places.current.pop();
      places.current.push(place);
      history.replaceState({ faro: places.current.length }, "");
      return;
    }
    if (last && samePlace(last, place)) return;
    places.current.push(place);
    history.pushState({ faro: places.current.length, overlay: place.instruments ? "instruments" : place.help ? "help" : place.manual !== null ? "manual" : "" }, "");
    setDepth(places.current.length);
  }, [ui.section, ui.year, ui.month, ui.help, ui.instruments, ui.draft, ui.editing, ui.manual, ui.vault, ui.spot]);

  useEffect(() => {
    // La ley de la salida (Oscar, chat de ventanas, 2026-11-10): desde Ajustes no se sale
    // de la app. El lugar guardado reconstruye el piso EN Ajustes tras cada bloqueo, así
    // que el primer Atrás allí era un Atrás de raíz y preguntaba «¿Salir de Faro?» parado
    // en Ajustes. Ahora ese Atrás primero sale de Ajustes — a la última página principal
    // de la pila, o a Central si no hay ninguna — sin preguntar nada; la pregunta de
    // salida solo nace parada en una página principal.
    const leaveSettings = () => {
      const live = uiRef.current;
      const main = lastMainPlace(places.current);
      const dest: Place = main ?? {
        section: "desk",
        year: live.year,
        month: live.month,
        help: false,
        instruments: false,
        draft: null,
        editing: null,
        manual: null,
        vault: null,
        spot: 0,
      };
      places.current = [dest];
      applying.current = true;
      setUiState((u) => ({ ...u, section: dest.section, year: dest.year, month: dest.month, manual: dest.manual, vault: dest.vault, spot: dest.spot, instruments: false, help: false, calcOpen: false }));
      history.pushState({ faro: 1 }, "");
      setDepth(1);
    };
    const closeOverlay = () => {
      const live = uiRef.current;
      applying.current = true;
      while (places.current.length > 0) {
        const top = places.current[places.current.length - 1];
        if (!top?.instruments && !top?.help) break;
        places.current.pop();
      }
      if (places.current.length === 0) {
        places.current.push({
          section: live.section,
          year: live.year,
          month: live.month,
          help: false,
          instruments: false,
          draft: live.draft,
          editing: live.editing,
          manual: live.manual,
          vault: live.vault,
          spot: live.spot,
        });
      }
      // Back to the place under the overlay: it may be another screen or the manual ("Ir allí" → Cambio → back).
      const under = places.current[places.current.length - 1]!;
      setUiState((u) => ({ ...u, section: under.section, year: under.year, month: under.month, manual: under.manual, vault: under.vault, spot: under.spot, instruments: false, help: false, calcOpen: false }));
      history.pushState({ faro: places.current.length }, "");
      setDepth(places.current.length);
    };
    let restoring = 0;
    const stopRestore = () => { restoring = 0; };
    /** Bring a place's scroll back, holding it while late content settles; the user scrolling cancels. */
    const restore = (y: number) => {
      const token = ++restoring;
      const until = Date.now() + 2500;
      const tick = () => {
        if (token !== restoring) return;
        writeY(y);
        const settled = Math.abs(readY() - y) < 2;
        if (settled && Date.now() > until - 1900) { restoring = 0; return; }
        if (Date.now() < until) requestAnimationFrame(tick);
        else restoring = 0;
      };
      requestAnimationFrame(tick);
    };
    // Salir a otra app deja apuntado el punto exacto; volver a una app que el teléfono mató regresa a él.
    const leave = () => {
      const u = uiRef.current;
      writeVuelta(browserPackStorage(), userId, { section: u.section, year: u.year, month: u.month, vault: u.vault, y: readY(), at: Date.now() });
    };
    const onLeave = () => { if (document.visibilityState === "hidden") leave(); };
    document.addEventListener("visibilitychange", onLeave);
    window.addEventListener("pagehide", leave);
    const onShell = () => { if (vuelta?.y) restore(vuelta.y); };
    window.addEventListener("faro:shell-ready", onShell, { once: true });
    window.addEventListener("wheel", stopRestore, { passive: true });
    window.addEventListener("touchstart", stopRestore, { passive: true });
    const onPop = () => {
      const hold = window as Window & { __faroSkipPop?: number };
      if ((hold.__faroSkipPop ?? 0) > 0) {
        hold.__faroSkipPop = (hold.__faroSkipPop ?? 1) - 1;
        return;
      }
      const live = uiRef.current;
      if (confirmRef.current) {
        setConfirm(null);
        history.pushState({ faro: places.current.length }, "");
        return;
      }
      if (live.instruments || live.help) {
        closeOverlay();
        return;
      }
      if (live.calcOpen) {
        setUiState((u) => ({ ...u, calcOpen: false }));
        history.pushState({ faro: places.current.length }, "");
        return;
      }
      // Stepping off the manual (or between its entries): the back is the manual's. A screen under it (Cobros and its
      // forms, a lens, a sheet) never sees it, so it stays exactly as it was when the manual opened over it.
      const onManual = places.current.length > 1 && places.current[places.current.length - 1]!.manual !== null;
      const ev = new CustomEvent("faro-back", { cancelable: true });
      if (!onManual && !window.dispatchEvent(ev)) {
        history.pushState({ faro: places.current.length }, "");
        return;
      }
      if (places.current.length > 1) {
        const left = places.current.pop()!;
        const prev = places.current[places.current.length - 1];
        if (prev) {
          applying.current = true;
          const { y, ...fields } = prev;
          setUiState((u) => ({ ...u, ...fields, query: "", highlight: "" }));
          const moved = SCREEN_KEYS.some((k) => left[k] !== prev[k]) || (left.manual !== null && prev.manual === null);
          if (moved && typeof y === "number" && prev.manual === null) restore(y);
        }
        setDepth(places.current.length);
        return;
      }
      // La puerta de la salida: parado en Ajustes, este Atrás sale de Ajustes, no de la app.
      if (!isMainSection(live.section)) { guardPanelExit(leaveSettings); return; }
      // 1.3.164: the root. The one step Salir itself authorized falls off the app's history
      // without re-arming and without asking again — the exit proceeds.
      if (exitOkRef.current) { exitOkRef.current = false; return; }
      history.pushState({ faro: 1 }, "");
      // Nothing was left to close: Back at the root asks before leaving. The guard entry just
      // pushed keeps the question armed — Quedarme closes the dialog and the next Back asks again.
      showExitConfirmRef.current();
    };
    window.addEventListener("popstate", onPop);
    // The Android shell's FaroBack found no entry to step to (the true first entry): same
    // question — but the same door applies: in Ajustes it steps out to a main page instead
    // of asking, and with the question already up it does nothing.
    const onRootBack = () => {
      if (confirmRef.current) return;
      /* OLA 662 (orden de Oscar desde su teléfono, 2026-12-06): LA
       * VENTANA DE AVISOS VA PRIMERA TAMBIÉN EN ESTA RUTA. Cuando la
       * cáscara no encuentra paso de historial, el atrás llega por
       * «faro-root-back» y esta ruta iba directa a Ajustes o a la
       * pregunta de salida sin ofrecerle el toque a la ventana — en
       * su teléfono, atrás con la ventana abierta preguntaba la
       * salida con la ventana abierta encima. La ruta de popstate
       * sí lanza el «faro-back» cancelable antes de retroceder; esta
       * hace lo mismo: si la ventana está abierta, la cancela, se
       * pliega con su transición y el atrás se gasta ahí; solo con
       * la ventana cerrada el atrás sigue su camino normal. */
      if (!window.dispatchEvent(new CustomEvent("faro-back", { cancelable: true }))) return;
      if (!isMainSection(uiRef.current.section)) { guardPanelExit(leaveSettings); return; }
      showExitConfirmRef.current();
    };
    window.addEventListener("faro-root-back", onRootBack);
    const live = window as Window & { __faroProviderLive?: number };
    live.__faroProviderLive = (live.__faroProviderLive ?? 0) + 1;
    return () => {
      live.__faroProviderLive = Math.max(0, (live.__faroProviderLive ?? 1) - 1);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("faro-root-back", onRootBack);
      document.removeEventListener("visibilitychange", onLeave);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("faro:shell-ready", onShell);
      window.removeEventListener("wheel", stopRestore);
      window.removeEventListener("touchstart", stopRestore);
    };
  }, []);

  useEffect(() => {
    let bootLang: Lang = "es";
    try {
      const saved = readPack(userId);
      const corruptAside = saved ? false : quarantineCorruptPack(userId);
      const lang = localStorage.getItem("faro-lang") === "en" ? "en" : "es";
      bootLang = lang;
      // El espejo del modo (patrón faro-lang): un libro sellado no puede leer el
      // paquete de la persona — el namespace de samplemode lo aparta — así que el
      // modo viaja por esta llave compartida (SHARED_EXACT) y el libro sellado lo
      // toma prestado abajo, junto al idioma y el tema. El libro real manda por
      // su propio paquete; el espejo solo viste a los sellados (D-2 de la etapa 1).
      const modeMirror = localStorage.getItem("faro-mode");
      const stored = localStorage.getItem("faro-theme");
      const daySet = localStorage.getItem("faro-day") === "1";
      const known = (value: string | null): value is ThemeId => !!value && THEME_IDS.includes(value as ThemeId);
      const theme: ThemeId = daySet && known(stored) ? stored : "claro";
      let ledger = saved?.ledger ?? createInitial(lang, theme);
      let dirty = saved?.dirty ?? false;
      // Sample mode wears the personal look (theme, language) without ever writing personal books.
      // Ola 3 (Cambios C3-4): el préstamo del modo solo viste a un libro sellado
      // que no trae el suyo — la casa de ejemplo guarda SU modo cuando la
      // persona lo cambia dentro de la visita, y el arranque ya no lo pisa en
      // silencio con el del espejo en cada entrada. El idioma y el tema sí se
      // siguen prestando: son el aspecto personal, no un dato de la casa.
      if (sealedOn() && saved) ledger = { ...ledger, settings: { ...ledger.settings, lang, ...(daySet && known(stored) ? { theme: stored } : {}), ...(ledger.settings.mode === undefined && isMode(modeMirror) ? { mode: modeMirror } : {}) } };
      // Ola 2 (E2-1): el libro de ESCENARIO nace vacío por aislamiento
      // supremo — enterStage() limpia su namespace en cada lanzamiento, así
      // que nunca hay paquete guardado y el préstamo de arriba jamás ocurría:
      // el escenario se representaba en Completo para todo el mundo y las
      // Presentaciones por modo quedaban anuladas en la práctica. El libro
      // de escenario toma el modo del espejo AL NACER — nace vestido con el
      // modo de la persona, que es la cara sobre la que la lección se
      // representa; sus guardados posteriores ya lo traen dentro.
      // Ola 3 (E3-1): el nacimiento vestido es de TODO libro sellado, no solo
      // del escenario — la casa de ejemplo nacía desnuda (sin paquete no hay
      // préstamo posible) y su cara efectiva era Completo para todo el mundo:
      // su índice ofrecía los 21 módulos y sus lecciones se representaban en
      // Completo vistiendo a una persona de Esencial o de Ritmo.
      if (sealedOn() && !saved && isMode(modeMirror)) {
        ledger = { ...ledger, settings: { ...ledger.settings, mode: modeMirror } };
      }
      const seeded = seedLedger(ledger);
      ledger = seeded.ledger;
      if (seeded.added) dirty = true;
      if (ledger.settings.theme === "ion") {
        ledger = { ...ledger, settings: { ...ledger.settings, theme: "ion-noche" }, revision: ledger.revision + 1, updatedAt: new Date().toISOString() };
        dirty = true;
      }
      if (!daySet) {
        localStorage.setItem("faro-day", "1");
        if (ledger.settings.theme !== "claro") {
          ledger = {
            ...ledger,
            settings: { ...ledger.settings, theme: "claro" },
            revision: ledger.revision + 1,
            updatedAt: new Date().toISOString(),
          };
          dirty = true;
        }
      }
      baseRevRef.current = saved ? ledger.revision : null; // C2: el sello con el que esta pestaña cargó
      modeBirthRef.current = !saved && !corruptAside && !sealedOn();
      setSession(blankSession(ledger, dirty));
      if (corruptAside) setUi({ notice: translate(lang, "pack.corrupt") });
      // 1.3.540: el aterrizaje se lee de la ventana del propio libro (su tercer
      // mes), no de un agosto fijo: el arco v5 se corre con el calendario.
      // 1.3.701 (Oscar, 2026-12-07: «el calendario se mueva con el calendario del
      // teléfono»): ese aterrizaje es SOLO de la muestra recién sembrada. El brazo
      // que también aterrizaba cuando el mes real en curso estaba vacío clavaba a
      // todo libro con filas del arco en el mes del arco al abrir cada mes nuevo —
      // y pisaba hasta un lugar guardado en el mes en curso — porque el mes en
      // curso vacío es el estado normal del día 1, el estado desde el que el dueño
      // empieza a anotar, no una señal de volver a la muestra.
      const landing = seeded.sample ? sampleLanding(ledger) : null;
      if (landing) setUi({ year: landing.year, month: landing.month, section: "desk" });
      setHasConflict(Boolean(localStorage.getItem(conflictKey(userId)) || localStorage.getItem(tabConflictKey(userId))));
    } catch {
      // 1.3.166: el pack existía pero el arranque falló — se aparta SIEMPRE (force), aunque
      // validara: un fallo de motor no debe costar el libro. La preservación gana el empate.
      if (quarantineCorruptPack(userId, true)) setUi({ notice: translate(bootLang, "pack.corrupt") });
      setSession(blankSession(createInitial("es", "claro"), false));
    } finally {
      setReady(true);
    }
  }, [userId]);

  /** C2 (1.3.166): adopta el libro guardado — esta pestaña se pone al día antes de seguir editando.
   * Ola 30 (Familia 7, Q30-C1): devuelve su DESENLACE — true si la adopción
   * aterrizó, false si el pack no validó y la pestaña quedó bloqueada. El
   * llamante que anuncia la puesta al día (surfaceTabConflict) decide su
   * banner con este veredicto: anunciar sin aterrizar era el quiebre. */
  function adoptStoredPack(missedText: string | null = null): boolean {
    const stored = readPack(userId);
    if (!stored) {
      // El pack guardado no valida en profundidad: se aparta y esta pestaña deja de escribir
      // hasta que el usuario resuelva (restaurar una copia o recargar). Nunca se pisa.
      quarantineCorruptPack(userId, true);
      tabBlockedRef.current = true;
      return false;
    }
    baseRevRef.current = stored.ledger.revision;
    tabAdoptRevRef.current = stored.ledger.revision;
    // Ola 3 (Cambios C3-3): la cuarta puerta también anuncia el modo que
    // llega — era la última mudanza de cara sin palabra: la pestaña limpia
    // adoptaba el libro de su hermana y despertaba en otro modo en silencio
    // (ni el selector ni aviso alguno lo decían). Como sus tres hermanas
    // curadas (la nube, la copia, el archivo), nombrar, no bloquear; la
    // palabra dice «pestaña» porque de una pestaña viene, no de un aparato.
    const prevMode = sessionRef.current ? modeOf(sessionRef.current.ledger.settings) : null;
    const landedMode = modeOf(stored.ledger.settings);
    // Ola 10 (C10-1): si la adopción cruza la frontera que desmonta la
    // pantalla de Deudas (debt.scale), los flujos aparcados quedan
    // marcados como RASGADOS antes de que la cara se recompose: su casa,
    // al volver a pintarse, los restaura con su trabajo sin guardar en
    // vez de perderlo en silencio (principio 8; lib/faro/flow-park.ts).
    if (prevMode !== null && hasFeature(prevMode, "debt.scale") !== hasFeature(landedMode, "debt.scale")) markTornFlows();
    setSession(blankSession(stored.ledger, stored.dirty));
    if (prevMode !== null && landedMode !== prevMode) {
      const inLang = stored.ledger.settings.lang ?? "es";
      const arrived = translate(inLang, "mode.arrived.tab").replace("{name}", translate(inLang, `mode.${landedMode}`));
      // Ola 6 (C6-1): si la puerta trae una confesión (el apartado no cupo),
      // viaja DENTRO de este toast — el dock es de un solo toast y la
      // llegada reemplazaba a la confesión antes de que se pintara. Cada
      // frase habla el idioma del libro al que pertenece.
      importToast({ text: missedText ? `${missedText} ${arrived}` : arrived });
    } else if (missedText) {
      importToast({ text: missedText });
    }
    return true;
  }

  /**
   * C2 (1.3.166): el libro se movió en otra pestaña y ESTA tiene trabajo propio sin guardar.
   * Comportamiento honesto mínimo: el trabajo se aparta a la puerta de conflicto existente
   * (la ranura la decide apartDecision — Ajustes → Copias lo ofrece desde el mismo botón),
   * el aviso persistente lo dice, y la pestaña adopta el libro vigente. Nada se pierde en
   * silencio y nada pisa el libro nuevo.
   * Ola 5 (OBS-C5-1): el apartado exige trabajo local de verdad y el banner solo se levanta
   * si la copia quedó guardada; ver el cuerpo de la función.
   */
  function surfaceTabConflict() {
    const cur = sessionRef.current;
    let kept = false;
    let attempted = false;
    if (cur) {
      const mine = JSON.stringify(cur.ledger);
      const stored = readPack(userId);
      const storedJson = stored ? JSON.stringify(stored.ledger) : null;
      // Ola 5 (OBS-C5-1): apartar exige trabajo local DE VERDAD — la
      // revisión se movió de la base Y el contenido difiere del libro
      // guardado. El veredicto entre pestañas cuenta la sesión recién
      // sembrada como sucia (la siembra marca dirty sin trabajo de la
      // persona): esa pestaña apartaba un libro idéntico al guardado y el
      // banner afirmaba un trabajo que no hubo. Sin trabajo local no hay
      // ranura ni banner: se adopta en silencio. Si el pack guardado no
      // se puede leer, comparar es imposible y la preservación gana el
      // empate: se aparta como siempre.
      // Ola 20 (§B): la fórmula vive en packguard (localWorkVerdict) y
      // aprende que la entrada ANUNCIADA es trabajo local aunque la
      // revisión no se haya movido: la entrada es contenido del
      // registro, y la llegada extranjera ya no la evapora en silencio.
      const hasLocalWork = localWorkVerdict(mine, storedJson, cur.ledger, stored?.ledger ?? null, baseRevRef.current);
      if (hasLocalWork) {
        attempted = true;
        try {
          // La ranura la decide apartDecision (packguard): jamás se pisa
          // una divergencia viva; si ninguna ranura puede guardar, no se
          // aparta y abajo se dice con palabras llanas.
          const decision = apartDecision(mine, storedJson ?? "", localStorage.getItem(conflictKey(userId)), localStorage.getItem(tabConflictKey(userId)));
          if (decision === "first" || decision === "reuse-first") { localStorage.setItem(conflictKey(userId), mine); kept = true; }
          else if (decision === "second" || decision === "reuse-second") { localStorage.setItem(tabConflictKey(userId), mine); kept = true; }
          else if (decision === "kept") kept = true;
        } catch { kept = false; /* el apartado falló: el aviso de abajo dice la verdad */ }
      }
      try {
        setHasConflict(Boolean(localStorage.getItem(conflictKey(userId)) || localStorage.getItem(tabConflictKey(userId))));
      } catch { /* sin almacén no hay conflicto que anunciar */ }
    }
    // El banner promete que el trabajo «quedó guardado aparte»: solo se
    // levanta cuando la copia quedó guardada de verdad. Si se intentó y
    // no se pudo, se dice eso — ni más, ni menos.
    // Ola 6 (C6-1): la confesión ya no se despacha como toast propio — el
    // dock guarda un solo toast y el de la llegada (adoptStoredPack) la
    // reemplazaba en el mismo gesto, sin llegar a pintarse jamás; ahora la
    // confesión viaja dentro del toast de la adopción. Y el banner viejo
    // cae: si colgaba de un apartado anterior, seguir afirmando «quedó
    // guardado aparte» tras este blocked sería prometer la retención que
    // acaba de fallar (la oferta de Copias sigue viva por hasConflict,
    // que lee las ranuras, no por este banner).
    let missedText: string | null = null;
    if (!kept && attempted && cur) {
      missedText = translate(cur.ledger.settings.lang ?? "es", "pack.apartMissed");
    }
    // Ola 30 (Familia 7, Q30-C1): el banner se decide DESPUÉS de la
    // adopción y con su desenlace en la mano (la fórmula vive en
    // packguard: tabConflictOutcome). Antes el banner se levantaba
    // por el apartado — que sí aterrizó — y la adopción caía después
    // en su rama de fallo sin decir nada: el banner afirmaba «ya se
    // puso al día» sobre una pestaña bloqueada con su libro viejo.
    // Sin aterrizaje: el banner cae y se levanta el aviso de copia
    // dañada, el mismo que el arranque pone ante el mismo hecho.
    const landed = adoptStoredPack(missedText);
    const outcome = tabConflictOutcome(kept, landed);
    if (outcome === "banner") setTabBanner(true);
    else if (outcome === "notice-corrupt") {
      setTabBanner(false);
      setUi({ notice: translate(cur?.ledger.settings.lang ?? "es", "pack.corrupt") });
    } else if (missedText) {
      setTabBanner(false);
    }
  }

  useEffect(() => {
    if (!session) return;
    const seeded = seedLedger(session.ledger);
    if (seeded.added) {
      setSession(blankSession(seeded.ledger, true));
      if (seeded.sample) { const landing = sampleLanding(seeded.ledger); if (landing) setUi({ year: landing.year, month: landing.month, section: "desk" }); }
      return;
    }
    // Oleada 2 del corazón (1.3.166, C2): antes de escribir, esta pestaña comprueba que el
    // libro no se haya movido en otra pestaña/ventana. Con el veredicto "write" el camino es
    // EXACTAMENTE el de siempre (incluido el banner de fallo de escritura, intacto).
    if (tabBlockedRef.current) { settleFlush(null, false); return; }
    let storedRaw: string | null = null;
    try { storedRaw = localStorage.getItem(packKey(userId)); } catch { storedRaw = null; }
    if (storedRaw && baseRevRef.current !== null && storedRevision(storedRaw) === null) {
      settleFlush(null, false);
      surfaceTabConflict(); // el pack guardado ya no se puede leer: jamás se pisa a ciegas
      return;
    }
    // Ola 21 (§B-21): el veredicto recibe también el CONTENIDO — en la
    // ventana de igual revisión, un pack que conoce una entrada
    // anunciada que esta pestaña no conoce no se pisa: la puerta de
    // conflicto aparta esta copia y adopta el pack, y las dos entradas
    // sobreviven (la suya en el libro, la de aquí en la ranura). El
    // libro guardado se lee del mismo crudo ya en la mano; si no valida
    // en profundidad, el contenido es null y el veredicto juzga solo
    // por el sello, como siempre.
    // Cura A de «Faro ligero» (2026-12-18): el veredicto solo mira el contenido en la ventana de
    // igual revisión (guardado = base = sesión); fuera de ella lo ignora, así que el libro guardado
    // se lee y se valida en profundidad solo ahí. El sello sale de la misma lectura (storedRevision
    // recuerda el último crudo).
    let storedLedger: LedgerState | null = null;
    const storedRevNow = storedRevision(storedRaw);
    if (storedRaw && storedRevNow !== null && storedRevNow === baseRevRef.current && session.ledger.revision === baseRevRef.current) {
      // Si es letra por letra lo que esta pestaña escribió la última vez, ya se sabe qué libro es.
      if (wroteRef.current?.raw === storedRaw) storedLedger = wroteRef.current.ledger;
      else try {
        const p = JSON.parse(storedRaw) as { ledger?: unknown };
        storedLedger = isLedgerDeep(p.ledger) ? (p.ledger as LedgerState) : null;
      } catch { storedLedger = null; }
    }
    const verdict = tabVerdict(storedRevision(storedRaw), baseRevRef.current, session.ledger.revision, session.dirty, { mine: session.ledger, stored: storedLedger });
    if (verdict === "surface") { settleFlush(null, false); surfaceTabConflict(); return; }
    if (verdict === "adopt") { settleFlush(null, false); adoptStoredPack(); return; }
    // 1.3.146: a failed write (full storage) must not pass as saved — the shell shows a banner until a write lands.
    try {
      const raw = packText(session.ledger, session.dirty);
      localStorage.setItem(packKey(userId), raw);
      stampWritten(raw, session.ledger.revision);
      wroteRef.current = { raw, ledger: session.ledger };
      baseRevRef.current = session.ledger.revision;
      if (tabAdoptRevRef.current !== null && session.ledger.revision > tabAdoptRevRef.current) setTabBanner(false);
      if (persistFailedRef.current) { persistFailedRef.current = false; setPersistFailed(false); }
      // OLA 32 (Familia 9): el pack quedó en disco — los que esperaban
      // ESTA escritura se asientan contra el libro escrito.
      settleFlush(session.ledger, true);
    } catch {
      settleFlush(null, false);
      if (!persistFailedRef.current) { persistFailedRef.current = true; setPersistFailed(true); }
    }
    const shown = session.ledger.settings.theme === "ion" ? "ion-noche" : session.ledger.settings.theme;
    document.documentElement.dataset.theme = shown;
    if (shown === "tron" && !document.getElementById("tron-fonts")) {
      const l = document.createElement("link");
      l.id = "tron-fonts"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700&family=Exo+2:wght@400;500;600;700&display=swap";
      document.head.appendChild(l);
    }
    document.documentElement.lang = session.ledger.settings.lang;
    localStorage.setItem("faro-theme", shown);
    localStorage.setItem("faro-lang", session.ledger.settings.lang);
    // El espejo del modo se reescribe de la sesión en cada guardado, como el del
    // idioma: es la única vía por la que un libro sellado conoce el modo de la
    // persona. Lleva el modo EFECTIVO (ausente = completo), que es la verdad.
    // Ola 2 (E2-1): la sesión del ESCENARIO no lo reescribe — representa
    // sobre un modo prestado y sus experimentos (el módulo de los modos
    // invita a tocarlo) no son el modo de la persona; antes lo dejaba en
    // «completo» y ni un remontaje dentro del escenario podía ya tomar
    // prestado el modo verdadero.
    // Ola 3 (E3-1): la misma ley cubre a la CASA DE EJEMPLO — su sesión
    // escribía «completo» en el espejo al entrar (su libro nace sin modo y
    // el efectivo es Completo), y toda lección lanzada desde dentro de la
    // casa nacía ya envenenada en Completo. Ninguna sesión sellada escribe
    // el espejo: el espejo es solo del libro real de la persona.
    if (!sealedOn()) localStorage.setItem("faro-mode", modeOf(session.ledger.settings));
    const chrome = chromeForTheme(shown);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", chrome);
  }, [session, userId]);

  // C2 (1.3.166): el evento storage avisa en vivo — otra pestaña guardó. Si esta está limpia,
  // adopta en silencio; si tiene trabajo propio, lo aparta y avisa (nunca pisa, nunca pierde).
  useEffect(() => {
    if (!ready) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== packKey(userId) || tabBlockedRef.current) return;
      const storedRev = storedRevision(e.newValue);
      const base = baseRevRef.current;
      if (storedRev === null || base === null) return;
      if (storedRev <= base) {
        // Ola 21 (§B-21): a igual revisión el guardado ajeno puede traer
        // una entrada ANUNCIADA que esta pestaña no conoce — el único
        // contenido que cambia el libro sin mover el sello. Si esta
        // pestaña está limpia (sin trabajo y en su base), adopta en
        // silencio: los registros de las dos pestañas convergen en vida
        // y el próximo guardado real de esta pestaña llevará la entrada
        // consigo, en vez de pisarla al escribir. Si esta pestaña tiene
        // trabajo (o su propia entrada pendiente), no se toca nada: su
        // propia puerta de escritura juzgará el contenido al guardar.
        if (storedRev === base) {
          const cur = sessionRef.current;
          if (cur && !cur.dirty && cur.ledger.revision === base) {
            const stored = readPack(userId);
            if (stored && announcedAbsent(stored.ledger, cur.ledger)) adoptStoredPack();
          }
        }
        return;
      }
      const cur = sessionRef.current;
      if (!cur) return;
      if (!cur.dirty && cur.ledger.revision === base) adoptStoredPack();
      else surfaceTabConflict();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, userId]);

  // C4 (1.3.166): la lista de cuarentena que Ajustes muestra (se refresca al quedar listo).
  useEffect(() => {
    if (!ready) return;
    try { setQuarantined(listQuarantine(browserPackStorage(), userId)); } catch { /* la lista es informativa */ }
  }, [ready, userId]);

  // 1.3.159: lift fr-flip only AFTER the swapped tree has committed — two frames counted from
  // this layout effect (post-commit, pre-paint), so the first painted frame of the new theme is
  // always inside the kill window, however long reconciliation took. A generation guard keeps a
  // stale lift from dropping a newer flip's class; the timer is only a net for a hidden tab,
  // where rAF may never fire and nothing is on screen anyway.
  const shownTheme = session?.ledger.settings.theme === "ion" ? "ion-noche" : session?.ledger.settings.theme;
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("fr-flip")) return;
    const gen = flipGen.current;
    let raf = 0;
    const lift = () => { if (flipGen.current === gen) root.classList.remove("fr-flip"); };
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(lift); });
    const timer = window.setTimeout(lift, 700);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(timer); };
  }, [shownTheme]);

  const applyRemote = useCallback((row: RemoteRow, dirtyLocal: LedgerState | null) => {
    try {
      const parsed = JSON.parse(row.dataJson) as unknown;
      if (!isLedgerDeep(parsed)) return false;
      const seeded = seedLedger(parsed);
      // Ola 2 (C2-3): el modo que llega se ANUNCIA — era la única mudanza de
      // cara del sistema sin palabra (ni pantalla, ni aviso, ni toast). Si el
      // libro que aterriza trae otro modo, al aplicarlo se dice, con el mismo
      // gesto del aviso de subida: nombrar, no bloquear.
      const prevMode = sessionRef.current ? modeOf(sessionRef.current.ledger.settings) : null;
      const landedMode = modeOf(seeded.ledger.settings);
      // Ola 6 (C6-1): la confesión del blocked se captura, no se despacha —
      // el toast de la llegada la reemplazaba en el dock único antes de
      // pintarse. Abajo se compone un solo toast con las dos verdades.
      let missedText: string | null = null;
      if (dirtyLocal) {
        // PREJUDICE PJ-8: the aparted book gets the tab door's protection — the
        // first slot if it is free, the second otherwise. This write used to be
        // unconditional: a second lost sync overwrote the first aparted book
        // before the user ever judged it, destroyed unoffered.
        // Ola 5 (OBS-C5-1): la protección es ahora la decisión compartida
        // (apartDecision): una divergencia viva jamás se pisa en ninguna
        // de las dos puertas; si ninguna ranura puede guardar la copia
        // desplazada, se dice con palabras llanas en vez de prometer.
        const mineJson = JSON.stringify(dirtyLocal);
        const decision = apartDecision(mineJson, JSON.stringify(seeded.ledger), localStorage.getItem(conflictKey(userId)), localStorage.getItem(tabConflictKey(userId)));
        if (decision === "first" || decision === "reuse-first") localStorage.setItem(conflictKey(userId), mineJson);
        else if (decision === "second" || decision === "reuse-second") localStorage.setItem(tabConflictKey(userId), mineJson);
        else if (decision === "blocked") missedText = translate(seeded.ledger.settings.lang ?? "es", "pack.apartMissed");
        setHasConflict(true);
        setSync("conflict");
      }
      baseRevRef.current = seeded.ledger.revision; // C2: la base de esta pestaña pasa a ser el libro aplicado
      remoteBookRef.current = true; // un libro que llega de la nube YA existe: cancela la pantalla inicial de elección
      setModeGateOpen(false);
      // Ola 10 (C10-1): la puerta de la nube marca los flujos rasgados
      // igual que la de la pestaña — la adopción desmonta la misma casa
      // venga de donde venga.
      if (prevMode !== null && hasFeature(prevMode, "debt.scale") !== hasFeature(landedMode, "debt.scale")) markTornFlows();
      setSession(blankSession(seeded.ledger, Boolean(dirtyLocal) || seeded.added));
      if (prevMode !== null && landedMode !== prevMode) {
        const inLang = seeded.ledger.settings.lang ?? "es";
        const arrived = translate(inLang, "mode.arrived.notice").replace("{name}", translate(inLang, `mode.${landedMode}`));
        importToast({ text: missedText ? `${missedText} ${arrived}` : arrived });
      } else if (missedText) {
        importToast({ text: missedText });
      }
      return true;
    } catch {
      return false;
    }
  }, [userId]);

  const [backups, setBackups] = useState<BackupInfo[]>([]);
  const backingUp = useRef(false);
  const runBackup = useCallback(async (force = false) => {
    const led = sessionRef.current?.ledger;
    if (!led || backingUp.current || sealedOn()) return;
    backingUp.current = true;
    try {
      const online = typeof navigator === "undefined" || navigator.onLine !== false;
      // 1.3.168 (la puerta): cada copia lleva la capa del aparato como sección hermana.
      // 1.3.169: y el Archivo de Debo en la suya (duefile.ts), por la misma vía.
      const done = await autoBackup(userId, led, { online, force, device: snapshotDeviceLayer(browserPackStorage(), userId), dueFile: snapshotDueFile(browserPackStorage()) });
      if (done.device || done.cloud || force || backups.length === 0) setBackups(await listBackups(userId));
      if (force) {
        // The notice names what actually landed, from the real flags — never "saved here" when the device write failed.
        const key = done.device && done.cloud ? "backup.done.both" : done.device ? "backup.done.device" : done.cloud ? "backup.done.cloud" : "backup.done.fail";
        setUi({ notice: translate(sessionRef.current?.ledger.settings.lang ?? "es", key) });
      }
    } catch { /* keep going */ } finally { backingUp.current = false; }
  }, [userId, backups.length, setUi]);

  const syncNow = useCallback(async () => {
    const current = sessionRef.current;
    if (!current || syncing.current) return;
    if (!CLOUD_READY || sealedOn()) {
      setSync("local");
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setSync("offline");
      return;
    }
    syncing.current = true;
    setSync("syncing");
    try {
      const remote = await pullLedger();
      const local = sessionRef.current;
      if (!local) return;
      // 1.3.166: la decisión vive en syncdecide — manda el sello de revisión; el reloj de pared
      // (updatedAt) ya NO desempata. A igual revisión y local limpio se queda el incumbente
      // ("saved"), donde antes el reloj aplicaba el remoto en silencio (C7/W5).
      const action = syncDecision(remote, { revision: local.ledger.revision, dirty: local.dirty });
      if (action === "apply-remote" && remote) {
        applyRemote(remote, local.dirty ? local.ledger : null);
        if (!local.dirty) setSync("saved");
        return;
      }
      if (action === "saved") { setSync("saved"); return; }
      if (action === "local") { setSync("local"); return; }
      const pushed = await pushLedger({
        data: {
          dataJson: JSON.stringify(local.ledger),
          revision: local.ledger.revision,
          updatedAt: local.ledger.updatedAt,
          deviceId: deviceId(),
        },
      });
      if (pushed.stale && pushed.row) {
        applyRemote(pushed.row, local.ledger);
        return;
      }
      // Solo queda «subido» el libro que de verdad subió: lo anotado mientras la subida viajaba tiene otra revisión
      // y sigue pendiente. Marcarlo limpio dejaba que otro aparato lo pisara sin pasar por la puerta de conflicto.
      const sent = local.ledger.revision;
      setSession((s) => (s && s.ledger.revision === sent ? { ...s, dirty: false } : s));
      setSync("saved");
      return;
    } catch {
      setSync(typeof navigator !== "undefined" && navigator.onLine === false ? "offline" : "error");
    } finally {
      syncing.current = false;
    }
  }, [applyRemote]);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => void syncNow(), 400);
    const firstCopy = window.setTimeout(() => void runBackup(), 6000);
    const copyPoll = window.setInterval(() => void runBackup(), 15 * 60_000);
    const poll = window.setInterval(() => void syncNow(), 12000);
    const onVis = () => {
      if (document.visibilityState === "hidden") {
        void syncNow();
        void runBackup();
        void (async () => {
          if (sealedOn()) return;
          const handle = await loadHandle();
          const led = sessionRef.current?.ledger;
          if (!handle || !led) return;
          const withPerm = handle as FileSystemDirectoryHandle & {
            queryPermission?: (descriptor: { mode: "readwrite" }) => Promise<PermissionState>;
          };
          const q = withPerm.queryPermission ? await withPerm.queryPermission({ mode: "readwrite" }) : "prompt";
          if (q !== "granted") return;
          const file = await handle.getFileHandle(`Faro_Backup_${todayIso(new Date(led.updatedAt))}.json.gz`, { create: true });
          const writable = await file.createWritable();
          await writable.write((await backupBlob(led, snapshotDeviceLayer(browserPackStorage(), userId), snapshotDueFile(browserPackStorage()))) as BlobPart);
          await writable.close();
        })().catch(() => undefined);
      } else void syncNow(); // al volver a Faro lo pendiente sube ya, sin esperar la vuelta de los 12 s
    };
    const onOff = () => setSync("offline");
    const onOn = () => void syncNow();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("offline", onOff);
    window.addEventListener("online", onOn);
    window.addEventListener("beforeunload", onVis);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(poll);
      window.clearTimeout(firstCopy);
      window.clearInterval(copyPoll);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("offline", onOff);
      window.removeEventListener("online", onOn);
      window.removeEventListener("beforeunload", onVis);
    };
  }, [ready, syncNow, runBackup]);

  useEffect(() => {
    if (!session?.dirty) return;
    const timer = window.setTimeout(() => void syncNow(), 800);
    return () => window.clearTimeout(timer);
  }, [session?.dirty, session?.ledger.revision, syncNow]);

  const commit = useCallback((recipe: (s: LedgerState) => LedgerState, detail: string | (() => string)) => {
    setSession((s) => (s ? commitSession(s, recipe, detail) : s));
  }, []);
  // OLA 32 (Familia 9, Q32-1 de Cara): EL COMMIT QUE ESPERA SU
  // ESCRITURA — despacha el commit ordinario y devuelve la promesa
  // de su persistencia REAL: verdad cuando el pack escrito en disco
  // cumple la prueba del llamador; falso cuando la escritura no
  // aterriza. Nace para la ceremonia de salida del libro compartido:
  // su ley («el folio aterriza PRIMERO») valía en orden de programa
  // pero no en orden de disco — el commit es estado de React y la
  // escritura del pack corre en el efecto posterior (~200 ms
  // después en la medición de la caza); cerrar la membresía en el
  // servidor dentro de esa ventana dejaba a la persona fuera y sin
  // folio si la app moría en ella. La red de los 10 s: si ningún
  // camino asienta la espera, se resuelve falso — un desenlace
  // dicho, jamás una espera muda.
  const commitFlushed = useCallback((recipe: (s: LedgerState) => LedgerState, detail: string | (() => string), proof: (l: LedgerState) => boolean): Promise<boolean> => {
    if (!sessionRef.current || tabBlockedRef.current) return Promise.resolve(false);
    const p = new Promise<boolean>((resolve) => {
      const w = { proof, resolve };
      flushWaitersRef.current.push(w);
      window.setTimeout(() => {
        const i = flushWaitersRef.current.indexOf(w);
        if (i >= 0) { flushWaitersRef.current.splice(i, 1); resolve(false); }
      }, 10000);
    });
    commit(recipe, detail);
    return p;
  }, [commit]);
  // Ola 18 (BR18-1): la puerta guardada — la receta que aborta devuelve
  // null y el guardado no deja marco (ver commitGuarded en reducer.ts).
  const commitGuarded = useCallback((recipe: (s: LedgerState) => LedgerState | null, detail: string | (() => string)) => {
    setSession((s) => (s ? commitGuardedSession(s, recipe, detail) : s));
  }, []);
  // Ola 19 (BR19-1): la puerta del aborto declarado — entrada veraz sin
  // marco (ver commitAnnounced en reducer.ts).
  const commitAnnounced = useCallback((recipe: (s: LedgerState) => LedgerState | null, detail: string | (() => string)) => {
    setSession((s) => (s ? commitAnnouncedSession(s, recipe, detail) : s));
  }, []);
  // D3: el commit sin deshacer — solo para lo que la puerta escrita ya declaró final
  // (eliminar un período apartado). La ventana dice «Esto no se puede deshacer» y el
  // código obedece a las palabras, nunca al revés.
  const commitFinal = useCallback((recipe: (s: LedgerState) => LedgerState, detail: string | (() => string)) => {
    setSession((s) => (s ? commitFinalSession(s, recipe, detail) : s));
  }, []);
  // La pantalla inicial de elección escribe el modo por commit ordinario — el
  // campo viaja con el libro como cualquier dato de la persona. Saltarla TAMBIÉN
  // escribe: Esencial (el fallo manda avisado, nunca en silencio; el aviso lo
  // pone la propia pantalla al saltar). Son, con el selector de Ajustes, las dos
  // únicas manos que escriben settings.mode (cerca en modos293.test.ts).
  const chooseMode = useCallback((mode: Mode) => {
    setModeGateOpen(false);
    commit((s) => ({ ...s, settings: { ...s.settings, mode } }), mode);
    setCatsGateOpen(true); // 1.3.529: tras el modo, la puerta de categorías
  }, [commit]);
  const skipModeGate = useCallback(() => {
    setModeGateOpen(false);
    commit((s) => ({ ...s, settings: { ...s.settings, mode: "esencial" as Mode } }), "esencial");
    setCatsGateOpen(true); // 1.3.529: saltar el modo no salta las categorías
  }, [commit]);
  // LA PUERTA DE CATEGORÍAS (1.3.529): sus tres manos. El continuar poda la
  // estructura con la elección y escribe catsBorn en el MISMO commit — la
  // puerta y su marca son un solo hecho, deshacible como cualquier otro.
  // Crear escribe en el acto (la creada ya vive en el libro, regla del
  // mecanismo) con la forma exacta de la casa (la de Estructura). El idioma
  // de las pastillas sigue el rito de Ajustes: espejo faro-lang y commit.
  const continueCatsGate = useCallback((offIds: string[]) => {
    setCatsGateOpen(false);
    commit((s) => ({ ...s, settings: { ...s.settings, catsBorn: true }, structure: birthChoiceStructure(s.structure, offIds) }), "cats");
  }, [commit]);
  const createCatsGate = useCallback((name: string, icon: string, color: string, group: "fixed" | "variable") => {
    commit((s) => {
      const id = `c-${uid().slice(0, 8)}`;
      const order = s.structure.categories.filter((c) => c.group === group).length;
      const cat: Category = { id, nameKey: "", customName: name, icon, hidden: false, order, group, role: "", subs: [], color };
      return { ...s, structure: { ...s.structure, categories: [...s.structure.categories, cat] } };
    }, name);
  }, [commit]);
  const catsGateLang = useCallback((next: Lang) => {
    try { localStorage.setItem("faro-lang", next); } catch { /* el commit manda */ }
    commit((s) => ({ ...s, settings: { ...s.settings, lang: next } }), next);
  }, [commit]);
  // La resolución de la pantalla inicial: espera a que la primera sincronía
  // asiente (syncNow se autoprotege de la concurrencia; el bucle solo observa).
  // Sin nube (modo local) asienta al instante; con nube, un libro remoto aplicado
  // cancela la candidatura y la pantalla nunca nace.
  useEffect(() => {
    if (!ready || !modeBirthRef.current || modeGateDoneRef.current) return;
    modeGateDoneRef.current = true;
    let alive = true;
    void (async () => {
      for (let i = 0; i < 40 && alive; i += 1) {
        await syncNow();
        if (!alive || remoteBookRef.current) return;
        if (!syncing.current) break;
        await new Promise((r) => window.setTimeout(r, 250));
      }
      if (!alive || remoteBookRef.current) return;
      const s = sessionRef.current;
      if (s && s.ledger.settings.mode === undefined) setModeGateOpen(true);
    })();
    return () => { alive = false; };
  }, [ready, syncNow]);
  // Ola 2 (C2-1): si el Deshacer/Rehacer se detiene en la frontera del modo
  // (la pila tiene historia pero el paso siguiente la cruza), el aparato lo
  // DICE — una detención silenciosa sería otra mudanza sin palabra.
  const undo = useCallback(() => {
    const s = sessionRef.current;
    if (!s) return;
    const next = undoSession(s);
    if (next === s) {
      if (s.past.length > 0) setUi({ notice: translate(s.ledger.settings.lang ?? "es", "mode.undo.frontier") });
      return;
    }
    setSession(next);
  }, [setUi]);
  const redo = useCallback(() => {
    const s = sessionRef.current;
    if (!s) return;
    const next = redoSession(s);
    if (next === s) {
      if (s.future.length > 0) setUi({ notice: translate(s.ledger.settings.lang ?? "es", "mode.undo.frontier") });
      return;
    }
    setSession(next);
  }, [setUi]);

  const lang: Lang = session?.ledger.settings.lang ?? "es";
  // El modo de la persona, leído del libro en cada render (etapa 2): el
  // contexto lo expone junto a has() y es la única lectura que las superficies
  // necesitan — el campo viaja con el libro y su ausencia vale Completo.
  const mode: Mode = session ? modeOf(session.ledger.settings) : "completo";
  const t = useCallback((key: string) => translate(lang, key), [lang]);
  const key = toKey(ui.year, ui.month);
  const structureNow = session?.ledger.structure;
  const names = useMemo(() => makeNamer(structureNow ?? createInitial().structure, lang), [structureNow, lang]);
  const lines = session ? monthLines(session.ledger, key) : [];
  // 1.3.117: the month's figures are computed once per ledger/month/language (not on every tap), and the heavy readings
  // (Estudio's numbers, the Asesor's advice and budget, the category slices) only when a screen asks for them, so
  // opening Faro and its cards never waits on them.
  const ledgerNow = session?.ledger ?? null;
  openBook(ledgerNow); // desde aquí, cada pregunta a este libro se contesta una vez (live-book.ts)
  const bookId = `${key}|${lang}|${new Date().toDateString()}`;
  const summary = useMemo(() => (ledgerNow ? summarize(ledgerNow, key, lang) : null), [ledgerNow, key, lang]);
  const lazy = useMemo(() => {
    let i: ReturnType<typeof buildInsights> | null = null;
    let a: ReturnType<typeof buildAdvice> | null = null;
    let b: ReturnType<typeof buildBudget> | null | undefined;
    let sl: ReturnType<typeof categorySlices> | null = null;
    return {
      insights: () => (i ??= ledgerNow ? once(ledgerNow, `lecturas|${bookId}|${ledgerNow.settings.theme}`, () => buildInsights(ledgerNow, key, lang, names)) : []),
      advice: () => (a ??= ledgerNow ? once(ledgerNow, `consejos|${bookId}`, () => buildAdvice(ledgerNow, key, lang, names)) : []),
      budget: () => (b === undefined ? (b = ledgerNow ? buildBudget(ledgerNow, key, lang, names) : null) : b),
      // Ola 13 (BR13-A3): las rebanadas del proveedor alimentan UNA sola cara,
      // el donut del Estudio bajo «En qué se va el gasto» — leen las del gasto
      // (spendCategorySlices), no la pila de movimiento entera.
      slices: () => (sl ??= ledgerNow ? spendCategorySlices(ledgerNow, key, names, lang) : []),
    };
  }, [ledgerNow, key, lang, names]);
  const hits = session && ui.query.trim().length >= 2 ? searchLedger(session.ledger, ui.query, lang, names) : [];
  const liveWake = useRef({ ledger: session?.ledger ?? null, advice: lazy.advice, key, lang, names, awakeOn });
  liveWake.current = { ledger: session?.ledger ?? null, advice: lazy.advice, key, lang, names, awakeOn };

  useEffect(() => {
    try {
      const log = JSON.parse(localStorage.getItem("faro-awake-log") || "[]") as WakeLog[];
      if (Array.isArray(log)) setWakeLog(log.slice(0, 40));
      const dismissed = JSON.parse(localStorage.getItem("faro-awake-dismiss") || "[]") as { id: string; reason: string }[];
      if (Array.isArray(dismissed)) dismissedRef.current = dismissed;
    } catch { /* the log is optional */ }
    const ping = () => setGoalTick((n) => n + 1);
    const onVis = () => { if (document.visibilityState === "visible") ping(); };
    window.addEventListener("faro-awake-goal", ping);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("faro-awake-goal", ping);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // 1.3.163 (audit W3): a slow clock for the tab left open AND visible across midnight — it
  // re-derives "today" through the same goalTick ping the visibility return uses (the wake
  // effect below does the re-deriving, month follow included), never a parallel mechanism.
  // It pings only when the local day actually moved since the last derivation.
  useEffect(() => {
    const id = window.setInterval(() => {
      const d = new Date();
      const t = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if (dayRef.current && dayRef.current !== t) setGoalTick((n) => n + 1);
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const cur = liveWake.current;
    if (!cur.ledger) return;
    const today = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;
    const prevDay = dayRef.current;
    const dayChanged = prevDay !== "" && prevDay !== today;
    // 1.3.163 (audit W3): the calendar rolled while the app stayed open. When the user is simply
    // looking at "this month" — the month that was current when state was last derived — the
    // view follows the calendar into the new month. A month the user deliberately navigated to
    // is never yanked away (their month no longer equals the derived one).
    if (dayChanged && prevDay.slice(0, 7) !== today.slice(0, 7)) {
      const u = uiRef.current;
      if (`${u.year}-${String(u.month).padStart(2, "0")}` === prevDay.slice(0, 7)) {
        setUi({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) });
      }
    }
    dayRef.current = today;
    window.clearTimeout(wakeTimer.current);
    wakeTimer.current = window.setTimeout(() => {
      const now = liveWake.current;
      if (!now.ledger || dataMode() !== wakeMode.current) return;
      const goals = readStoredGoals(now.ledger.settings.display, now.ledger.settings.rateE4);
      const before = wakeBase.current;
      const opened = !before || dayChanged || before.key !== now.key;
      try {
        const result = wake({
          before: before?.ledger ?? null,
          after: now.ledger,
          monthKey: now.key,
          lang: now.lang,
          names: now.names,
          goalsBefore: before?.goals ?? goals,
          goalsAfter: goals,
          adviceBefore: before?.advice ?? [],
          adviceAfter: advicePrints(now.advice()),
          planCopied: planCopied.current,
          dismissed: dismissedRef.current,
          enabled: true,
          opened,
        });
        wakeBase.current = { ledger: now.ledger, advice: advicePrints(now.advice()), goals, key: now.key };
        setWakeView(result);
        if (result.stalePlan) setPlanStale(true);
        const quiet = wakeQuiet.current;
        wakeQuiet.current = false;
        if (result.log.event !== "sin-cambio" && !quiet) {
          setWakeLog((prev) => {
            const next = [result.log, ...prev].slice(0, 40);
            try { if (dataMode() === wakeMode.current) localStorage.setItem("faro-awake-log", JSON.stringify(next)); } catch { /* ignore */ }
            return next;
          });
        }
      } catch (error) {
        const fail: WakeLog = {
          at: new Date().toISOString(),
          event: "fallo",
          recalculated: [],
          changed: [],
          silent: true,
          error: error instanceof Error ? error.message : "fallo",
        };
        setWakeLog((prev) => {
          const next = [fail, ...prev].slice(0, 40);
          try { if (dataMode() === wakeMode.current) localStorage.setItem("faro-awake-log", JSON.stringify(next)); } catch { /* ignore */ }
          return next;
        });
      }
    }, wakeBase.current ? 450 : 0);
    return () => window.clearTimeout(wakeTimer.current);
  }, [session?.ledger.revision, session?.ledger.updatedAt, key, goalTick, awakeOn]);

  // Ola 6 (1.3.356): el pago automático se asienta al abrir — una vez
  // por día y libro real (nunca en libros de ejemplo o escenario). Lo
  // asentado entra por el commit ordinario: queda en el historial y
  // Deshacer lo deshace como cualquier anotación. La marca del día hace
  // que un Deshacer aguante el resto del día; la serie se apaga en su
  // cuota, no borrando cargos (el tema del Manual lo dice).
  // Cura de la ola 23 (G23-2): la marca YA NO es un useRef — moría con
  // el montaje y Deshacer + reabrir el mismo día re-asentaba en silencio
  // lo deshecho. El sello vive en el aparato, atado al libro por su uid
  // (autopay.ts declara la doctrina entera); Deshacer no lo borra porque
  // no vive en el libro. Si el aparato no guarda (localStorage cerrado),
  // el sello degrada a esta sesión con el ref de abajo — declarado, y el
  // motor sigue idempotente por construcción.
  // Cura de la ola 24 (G24-2): el sello ya no es todo-o-nada — guarda
  // QUÉ series asentaron hoy. El pase corre con el conjunto sellado como
  // exclusión (el motor no camina las series selladas) y sella solo las
  // recién asentadas: la serie que despierta al mediodía — activada,
  // restaurada o adoptada tras el asentamiento de otra — asienta a su
  // siguiente apertura el mismo día; la deshecha no re-asienta, porque
  // su serie quedó en el conjunto. La forma legada del sello (el día
  // entero sellado) sigue deteniendo el pase, como antes.
  // Cura de la ola 25 (G25-2 + Q25-C1): cada serie sella bajo su PROPIA
  // llave — el conjunto ya no es un JSON que se lee-mezcla-escribe, así
  // que dos pestañas desfasadas no pueden perderse sellos entre sí, y el
  // Deshacer de una serie aguanta el resto del día también bajo ese
  // intercalado (la doctrina entera vive en autopay.ts).
  const autopaySealRef = useRef<{ day: string; series: Set<string> }>({ day: "", series: new Set() });
  useEffect(() => {
    if (!session || dataMode() !== "real") return;
    const today = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;
    const sealStorage: AutopaySealStorage = {
      read: (k) => localStorage.getItem(k),
      write: (k, v) => { localStorage.setItem(k, v); },
      // OLA 25 (G25-2): el conjunto de series selladas se lee
      // enumerando las llaves por serie del propio sello.
      keys: (prefix) => {
        const out: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(prefix)) out.push(k);
        }
        return out;
      },
    };
    if (autopaySealedOn(sealStorage, userId, today)) return;
    const sessionSeal = autopaySealRef.current;
    if (sessionSeal.day !== today) { sessionSeal.day = today; sessionSeal.series = new Set(); }
    const sealedSeries = new Set<string>([...autopaySealedSeries(sealStorage, userId, today), ...sessionSeal.series]);
    const { state, settled } = settleAutopay(session.ledger, today, sealedSeries);
    if (!settled.length) return;
    // El sello se escribe SOLO cuando el pase asienta (cierre de la
    // cura 23, medido en vivo): sellar también el pase vacío dejaba
    // sin asentamiento hasta mañana a la serie que despertaba el
    // mismo día — una cuota creada o activada tras la primera
    // apertura, un libro restaurado o adoptado al mediodía — cuando
    // la conducta de siempre era asentar a la siguiente apertura. El
    // sello existe para que un Deshacer aguante el resto del día, y
    // donde nada se asentó no hay nada que aguantar.
    const settledSeries = [...new Set(settled.map((s) => s.seriesId))];
    for (const id of settledSeries) sessionSeal.series.add(id);
    sealAutopayDay(sealStorage, userId, today, settledSeries);
    const en = session.ledger.settings.lang === "en";
    const label = settled.length === 1
      ? (en ? `Autopay: ${settled[0]!.concept}` : `Pago automático: ${settled[0]!.concept}`)
      : (en ? `Autopay: ${settled.length} payments` : `Pago automático: ${settled.length} pagos`);
    commit(() => state, label);
  }, [session, commit]);

  // La Bitácora se asienta al abrir (1.3.367): los meses cerrados ganan
  // su foto callada y los años cerrados con registro se encuadernan en
  // su edición — sin ceremonia alguna (F-B1: la mensual no se anuncia;
  // la anual se anuncia con su tarjeta en Central, no aquí). El pase es
  // idempotente: asentado el libro, devuelve el mismo estado y no hay
  // confirmación; un Deshacer de la encuadernación la re-asienta a la
  // siguiente apertura, como el autopay re-asienta su día.
  useEffect(() => {
    if (!session || dataMode() !== "real") return;
    const today = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;
    const { state, changed } = settleLogbook(session.ledger, today);
    if (!changed) return;
    const en = session.ledger.settings.lang === "en";
    commit(() => state, en ? "Logbook settled" : "Bitácora asentada");
  }, [session, commit]);

  // La tasa se trae sola (mapa §18.5 — 1.3.362): al abrir un libro real,
  // si la tasa guardada no es la manual del usuario y no es de hoy, se
  // trae la pública una vez y se guarda CON su fuente y su fecha. La
  // manual manda siempre (shouldAutoRate lo cerca en sharelink.ts). Sin
  // red, fetchOfficialRate cae a su respaldo BCN y, si el valor no
  // cambia, ni siquiera se anota: el piso offline queda intacto y el
  // historial sin ruido.
  const rateDayRef = useRef("");
  useEffect(() => {
    if (!session || dataMode() !== "real") return;
    const todayISO = new Date().toISOString().slice(0, 10);
    if (rateDayRef.current === todayISO) return;
    if (!shouldAutoRate(session.ledger.settings, todayISO)) { rateDayRef.current = todayISO; return; }
    rateDayRef.current = todayISO;
    void fetchOfficialRate().then((rate) => {
      commit((s) => {
        if (!shouldAutoRate(s.settings, todayISO)) return s;
        if (s.settings.rateE4 === rate.rateE4 && s.settings.rateAsOf === rate.asOf) return s;
        return { ...s, settings: { ...s.settings, rateE4: rate.rateE4, rateSource: rate.source, rateAsOf: rate.asOf } };
      }, `Tasa ${rate.source} ${formatRate(rate.rateE4)}`);
    }).catch(() => { /* sin red: la tasa guardada sigue mandando */ });
  }, [session, commit]);

  const setAwakeOn = useCallback((on: boolean) => {
    if (!on) return;
    setAwakeOnState(true);
  }, []);
  const notePlanCopied = useCallback(() => {
    planCopied.current = true;
    setPlanStale(false);
  }, []);
  const dismissFinding = useCallback((id: string, reason: string) => {
    const next = [...dismissedRef.current.filter((item) => item.id !== id), { id, reason }];
    dismissedRef.current = next;
    try { if (dataMode() === wakeMode.current) localStorage.setItem("faro-awake-dismiss", JSON.stringify(next)); } catch { /* ignore */ }
    setWakeView((cur) => (cur ? { ...cur, findings: cur.findings.filter((item) => !(item.id === id && item.reason === reason)) } : cur));
  }, []);

  // La invitada configurada (código + tasa con fecha y fuente), o null.
  const guest = useMemo(() => {
    const s = session?.ledger.settings;
    if (!s?.guestCur || !s.guestRate || !(s.guestRate.per > 0)) return null;
    return { code: s.guestCur, per: s.guestRate.per, asOf: s.guestRate.asOf, source: s.guestRate.source };
  }, [session?.ledger.settings]);
  const guestActive = guestOn && !!guest;
  const fmt = useCallback(
    (minor: number) => {
      const s = session?.ledger.settings;
      if (guestActive && guest && s) return formatGuest(toGuestMinor(minor, s.display, s.rateE4, guest.per, guest.code), guest.code, lang);
      return formatMoney(minor, s?.display ?? "NIO", lang);
    },
    [session?.ledger.settings, lang, guestActive, guest],
  );
  const fmtShort = useCallback(
    (minor: number) => {
      const s = session?.ledger.settings;
      if (guestActive && guest && s) return formatGuest(toGuestMinor(minor, s.display, s.rateE4, guest.per, guest.code), guest.code, lang);
      return formatMoneyShort(minor, s?.display ?? "NIO", lang);
    },
    [session?.ledger.settings, lang, guestActive, guest],
  );
  const viewLine = useCallback(
    (line: Line) => {
      const settings = session?.ledger.settings;
      if (!settings) return "";
      if (guestActive && guest) {
        // La línea se triangula desde SU moneda por el dólar, un redondeo.
        const asDisplay = line.currency === settings.display ? line.amountMinor : null;
        const minor = asDisplay != null
          ? toGuestMinor(asDisplay, settings.display, settings.rateE4, guest.per, guest.code)
          : toGuestMinor(convertMinor(line.amountMinor, line.currency, "USD", settings.rateE4), "USD", settings.rateE4, guest.per, guest.code);
        return formatGuest(minor, guest.code, lang);
      }
      const minor = convertMinor(line.amountMinor, line.currency, settings.display, settings.rateE4);
      return formatMoney(minor, settings.display, lang);
    },
    [session?.ledger.settings, lang, guestActive, guest],
  );
  const recordLine = useCallback((line: Line) => formatMoney(line.amountMinor, line.currency, lang), [lang]);

  const toggleGuest = useCallback(() => setGuestOn((on) => !on), []);
  const openGuestConfig = useCallback(() => {
    setUiState((u) => ({ ...u, section: "settings" }));
    // El pliegue se abre cuando Ajustes ya montó (su oído faro-open vive allí).
    window.setTimeout(() => window.dispatchEvent(new CustomEvent<string>("faro-open", { detail: "guest" })), 60);
  }, []);
  // La tasa pública de la invitada (referencia del BCE vía frankfurter):
  // se pide solo cuando falta o envejeció, jamás pisa una tasa manual, y
  // un fallo de red no toca nada — la última tasa guardada sigue mandando.
  const fetchGuestRate = useCallback(async (force = false) => {
    const s = session?.ledger.settings;
    if (!s?.guestCur || sealedOn()) return;
    const cur = s.guestRate;
    if (cur?.source === "manual") return;
    if (!force && cur?.asOf) {
      const age = Date.now() - new Date(`${cur.asOf}T12:00:00`).getTime();
      if (Number.isFinite(age) && age < 36 * 3600 * 1000) return;
    }
    try {
      const res = await fetch(`https://api.frankfurter.app/latest?from=USD&to=${encodeURIComponent(s.guestCur)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { rates?: Record<string, number>; date?: string };
      const per = data.rates?.[s.guestCur];
      if (!per || !(per > 0)) return;
      commit((st) => st.settings.guestCur === s.guestCur
        ? { ...st, settings: { ...st.settings, guestRate: { per, asOf: data.date ?? new Date().toISOString().slice(0, 10), source: "BCE" } } }
        : st, "Tasa de la invitada");
    } catch { /* sin conexión: manda la última tasa guardada */ }
  }, [session?.ledger.settings, commit]);
  useEffect(() => { void fetchGuestRate(); }, [fetchGuestRate]);
  const refreshGuestRate = useCallback(() => { void fetchGuestRate(true); }, [fetchGuestRate]);

  const goSection = useCallback((delta: number) => {
    snap();
    setUiState((u) => {
      const books = ["income", "fixed", "variable", "shops", "subs"] as const;
      const study = ["stats", "advice"] as const;
      // Folios (Oscar, 2026-11-13): el par Historial⇄Archivo recorre su propio
      // bucle de dos, EXACTAMENTE como el par de Estudio — deslizar el dedo en la
      // pantalla salta de la una a la otra. Sin este bucle, el gesto caía al bucle
      // de Central y el deslizamiento expulsaba al dueño de Folios.
      const folios = ["historial", "archivo", "bitacora"] as const;
      const loop = (books as readonly string[]).includes(u.section)
        ? books
        : (study as readonly string[]).includes(u.section)
          ? study
          : (folios as readonly string[]).includes(u.section)
            ? folios
            : (["desk"] as const);
      const i = loop.indexOf(u.section as never);
      const next = loop[(i + delta + loop.length) % loop.length] ?? u.section;
      return { ...u, section: next, draft: null, editing: null };
    });
  }, [snap]);
  const goMonth = useCallback((delta: number) => {
    snap();
    setUiState((u) => {
      const n = shiftMonth(u.year, u.month, delta);
      return { ...u, ...n, draft: null, editing: null };
    });
  }, [snap]);
  const goToday = useCallback(() => {
    snap();
    const n = new Date();
    setUiState((u) => ({ ...u, year: n.getFullYear(), month: n.getMonth() + 1, draft: null, editing: null }));
  }, [snap]);
  const setMonth = useCallback((year: number, month: number) => {
    snap();
    setUiState((u) => ({ ...u, year, month, draft: null, editing: null }));
  }, [snap]);

  const openManual = useCallback((id = "") => {
    snap();
    setUiState((u) => ({ ...u, manual: id, calcOpen: false }));
  }, [snap]);
  const markSpot = useCallback(() => {
    snap();
    setUiState((u) => ({ ...u, spot: u.spot + 1 }));
  }, [snap]);
  const goTopic = useCallback((id: string, go: GoLike, from?: string, explain?: string) => {
    const live = uiRef.current;
    const top = places.current[places.current.length - 1];
    // Reading an entry in the manual: back from the app lands on that entry, not where the manual was opened.
    if (from && top && live.manual !== null && top.manual !== from) {
      top.manual = from;
      setUiState((u) => ({ ...u, manual: from }));
    }
    // Estudio's "Lo que me deben" card only exists once someone owes you. With nobody yet, land where they are added
    // (Cobros → Me deben) instead of glowing the Estudio tab as a stand-in.
    if (go.fold === "owed") {
      let none = true;
      none = lentOf(sessionRef.current?.ledger).length === 0;
      if (none) go = { screen: "cobros", anchor: "cobros-in" };
    }
    // Etapa 2 (HasFeature): TODO salto se valida contra el modo en este único
    // punto — «Ir allí» del Manual, los enlaces [[…]], las (?), el buscador de
    // Ajustes, el Asesor y los toques del widget pasan todos por aquí (huecos
    // J-1, S-3, T-1). Si el destino duerme en el modo de la persona, el salto
    // cae a la EXPLICACIÓN: el Manual abierto en el tema que lo cuenta, y un
    // aviso nombra el modo donde la función vive. Nunca cae a la nada.
    const feature = featureForGo(go);
    const bookNow = sessionRef.current?.ledger;
    if (feature && bookNow && !hasFeature(modeOf(bookNow.settings), feature)) {
      // Ola 1 (SALIDAS-1): la explicación de la caída es la que el llamador
      // declara viva (`explain`) cuando el tema destino también duerme;
      // sin declaración, la de siempre: el propio tema del salto.
      openManual(explain ?? id);
      importToast({ text: t("mode.dormant.notice").replace("{name}", t(`mode.${featureMinMode(feature)}`)) });
      return;
    }
    // Cura de la ola 23 (§N-23-1): un destino que featureForGo devuelve
    // universal (el escritorio entero es «mueble universal»: null) no
    // puede esconder que la FUNCIÓN del tema duerme. El tema sigue a su
    // función (fallo 25) y declara su modo: si la persona no lo alcanza,
    // el salto cae a la explicación por la misma puerta de arriba,
    // nombrando ese modo. El espécimen: la nota de la lista-plan saltaba
    // en Esencial a una Central cuya bandeja no muestra Planes, y la
    // única palabra era el toast genérico de foco — sin nombrar el plan,
    // la Bandeja ni Ritmo. En Ritmo la misma puerta aterriza en su
    // tarjeta, como siempre.
    if (!feature && bookNow) {
      const topicMode = findTopic(id)?.mode;
      if (topicMode && !modeReaches(modeOf(bookNow.settings), topicMode)) {
        openManual(explain ?? id);
        importToast({ text: t("mode.dormant.notice").replace("{name}", t(`mode.${topicMode}`)) });
        return;
      }
    }
    const res = screenPatch(go);
    // Wide screens show Cambio as a side panel, not the phone sheet.
    if (go.screen === "tools" && window.innerWidth >= 1100) {
      delete res.patch.instruments;
      res.open.unshift("money-aside");
    }
    const { patch, open } = res;
    requestFocus({ topic: id, anchor: go.anchor, fold: open.join(" ") || undefined, lens: go.lens, screen: go.screen });
    snap();
    setUiState((u) => {
      const next = { ...u, ...patch, draft: null, editing: null, calcOpen: false, query: "", highlight: "" };
      const same = PLACE_KEYS.every((k) => next[k] === u[k]);
      // Already there: still make it a step, so back returns to the spot you jumped from.
      return same ? { ...next, spot: u.spot + 1 } : next;
    });
    window.setTimeout(() => window.dispatchEvent(new Event("faro-focus")), 40);
  }, [snap, openManual, t]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ui.rebind) {
        if (e.key === "Escape") {
          setUi({ rebind: null });
          return;
        }
        e.preventDefault();
        const combo = eventCombo(e);
        if (!combo || combo === "Shift" || combo === "Mod") return;
        commit((s) => {
          const shortcuts = { ...s.settings.shortcuts };
          for (const [action, bound] of Object.entries(shortcuts)) {
            if (bound === combo) delete shortcuts[action];
          }
          shortcuts[ui.rebind ?? ""] = combo;
          return { ...s, settings: { ...s.settings, shortcuts } };
        }, `Atajo ${ui.rebind}`);
        setUi({ rebind: null });
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        if (confirmState) {
          setConfirm(null);
          return;
        }
        if (ui.instruments || ui.help) {
          // Opened by "Ir allí" from the manual: Esc walks back to the manual, the same path as phone back.
          const under = places.current[places.current.length - 2];
          const top = places.current[places.current.length - 1];
          if ((top?.instruments || top?.help) && under && under.manual !== ui.manual) history.back();
          else setUi({ instruments: false, help: false, calcOpen: false });
          return;
        }
        if (ui.calcOpen) {
          setUi({ calcOpen: false });
          return;
        }
        if (isTypingTarget(e.target)) {
          (e.target as HTMLElement).blur();
          return;
        }
        const back = new CustomEvent("faro-back", { cancelable: true });
        const onManual = places.current.length > 1 && places.current[places.current.length - 1]!.manual !== null;
        if (!onManual && !window.dispatchEvent(back)) return;
        if (places.current.length > 1) history.back();
        return;
      }
      if (confirmState) return;
      // Ola 2 (C2-2): un diálogo modal local (la pantalla de impacto y toda
      // hoja con aria-modal) es dueño del teclado mientras vive — los atajos
      // globales no mutan la sesión bajo un modal que el proveedor no conoce.
      // Antes el único guarda era el confirmState propio y Mod+Z deshacía
      // bajo la pantalla de impacto abierta.
      if (typeof document !== "undefined" && document.querySelector('[aria-modal="true"]')) return;
      const typing = isTypingTarget(e.target);
      const combo = eventCombo(e);
      const shortcuts = { ...DEFAULT_SHORTCUTS, ...(session?.ledger.settings.shortcuts ?? {}) };
      const action = Object.entries(shortcuts).find(([, c]) => c === combo)?.[0];
      if (!action) return;
      if (typing && action !== "search" && action !== "sync") return;
      if (action === "sync" || action === "search" || action === "export") e.preventDefault();
      if (action === "nav-prev") goSection(-1);
      else if (action === "nav-next") goSection(1);
      else if (action === "undo") undo();
      else if (action === "redo" || action === "redo-alt") redo();
      else if (action === "search") {
        const el = document.getElementById("faro-search");
        el?.focus();
      } else if (action === "sync") void syncNow();
      else if (action === "export") exportJson();
      else if (action === "toggle-currency") {
        commit((s) => ({ ...s, settings: { ...s.settings, display: s.settings.display === "NIO" ? "USD" : "NIO" } }), "Vista de moneda");
      } else if (action === "new-line") {
        const kind = ui.section === "fixed" ? "expense-fixed" : ui.section === "variable" ? "expense-variable" : ui.section === "shops" ? "purchase" : ui.section === "subs" ? "subscription" : "income-fixed";
        setUi({ draft: kind, section: ui.section === "desk" || ui.section === "stats" || ui.section === "advice" || ui.section === "settings" ? "income" : ui.section });
      } else if (action === "settings") setUi({ section: "settings" });
      else if (action === "month-prev") goMonth(-1);
      else if (action === "month-next") goMonth(1);
      else if (action === "calculator") {
        if (window.innerWidth < 1100) setUi({ calcOpen: true, instruments: true });
        else setUi({ calcOpen: true });
      }
      else if (action === "help") setUi({ help: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function exportJson() {
    if (!session) return;
    const stamp = todayIso();
    void backupBlob(session.ledger, snapshotDeviceLayer(browserPackStorage(), userId), snapshotDueFile(browserPackStorage())).then((bytes) => {
      const gz = bytes[0] === 0x1f && bytes[1] === 0x8b;
      download(`Faro_${sampleOn() ? "Ejemplo" : stageOn() ? "Escenario" : "Backup"}_${stamp}.json${gz ? ".gz" : ""}`, bytes, gz ? "application/gzip" : "application/json");
    });
  }

  function askRestore(text: string, title: string, stampIso?: string) {
    const parsed = JSON.parse(text) as { ledger?: unknown; v?: unknown; exportedAt?: unknown };
    const ledger = isLedger(parsed) ? parsed : parsed.ledger;
    // 1.3.168 (la puerta): la sección `device` del respaldo (la capa del aparato). Ausente en
    // respaldos viejos → null → la capa queda intacta. Dañada → null: jamás bloquea el libro.
    const device = deviceSectionOf(parsed);
    // 1.3.169: la sección `dueFile` (el Archivo de Debo). La misma regla: ausente o dañada →
    // null → el Archivo de este aparato queda intacto; presente → reemplaza entero.
    const dueFile = dueFileSectionOf(parsed);
    // 1.3.166 (C1): la puerta de restauración también valida en profundidad — una copia con
    // corrupción de campo se rechaza como «dañada» en vez de entrar y explotar al arrancar.
    if (!isLedgerDeep(ledger)) { setUi({ notice: t("backup.bad") }); return; }
    // 1.3.163 (audit C6): the door says what it is about to restore BEFORE anything is replaced —
    // the copy's format version and its date, read from the backup wrapper itself (vault.ts writes
    // { app, v, exportedAt, ledger }). A version this Faro does not know is refused outright (a
    // v=99 copy used to restore in silence); a copy with no recorded date is named as such,
    // honestly — a date is never invented for it. The safety copy below is untouched.
    const wrapped = !isLedger(parsed);
    if (wrapped && parsed.v !== undefined && parsed.v !== 1) { setUi({ notice: t("backup.versionBad") }); return; }
    const stamp = wrapped && typeof parsed.exportedAt === "string" && !Number.isNaN(Date.parse(parsed.exportedAt))
      ? new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-NI", { dateStyle: "long" }).format(new Date(parsed.exportedAt))
      : stampIso && !Number.isNaN(Date.parse(stampIso))
        ? new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-NI", { dateStyle: "long" }).format(new Date(stampIso))
        : null;
    const info = stamp ? t("backup.restore.from").replace("{date}", stamp) : t("backup.restore.nodate");
    // Ola 2 (C2-3): la confirmación nombra también el modo de la copia cuando
    // difiere del vigente — decía el formato y la fecha, jamás la cara que
    // viene dentro.
    const landedMode = modeOf((ledger as LedgerState).settings);
    const curMode = sessionRef.current ? modeOf(sessionRef.current.ledger.settings) : null;
    const modeInfo = curMode !== null && landedMode !== curMode
      ? ` ${t("mode.restore.names").replace("{name}", t(`mode.${landedMode}`))}`
      : "";
    setConfirm({
      title,
      body: `${t("backup.restore.body")} ${info}${modeInfo}`,
      danger: true,
      yes: t("backup.restore.yes"),
      run: () => {
        const apply = () => {
          const updatedAt = new Date().toISOString();
          const restoredRev = (sessionRef.current?.ledger.revision ?? 1) + 1;
          baseRevRef.current = restoredRev; // C2: la base pasa a ser el libro restaurado
          tabBlockedRef.current = false;
          setSession(blankSession({ ...ledger, revision: restoredRev, updatedAt }, true));
          // 1.3.168: la capa del respaldo entra con el libro (solo-poner, solo claves de la
          // lista); la puerta de conflicto refleja la copia que la capa haya traído.
          if (device) {
            applyDeviceLayer(browserPackStorage(), device);
            setHasConflict(Boolean(localStorage.getItem(conflictKey(userId)) || localStorage.getItem(tabConflictKey(userId))));
          }
          // 1.3.169: el Archivo del respaldo aterriza en su clave global, junto a la capa —
          // solo si la sección vino (la regla de la sección ausente protege el de este aparato).
          if (dueFile) applyDueFile(browserPackStorage(), dueFile);
        };
        const cur = sessionRef.current?.ledger;
        if (!cur) { apply(); return; }
        void autoBackup(userId, cur, { online: false, safety: true, device: snapshotDeviceLayer(browserPackStorage(), userId), dueFile: snapshotDueFile(browserPackStorage()) }).catch(() => undefined).finally(apply);
      },
    });
  }

  const value: Api = {
    userId,
    ready,
    session,
    ui,
    setUi,
    sync,
    hasConflict,
    quarantined,
    restoreQuarantine: (ts) => {
      const raw = readQuarantine(browserPackStorage(), userId, ts);
      if (!raw || !packLedgerOk(raw)) return; // una copia dañada no se restaura: la UI ni la ofrece
      // Por la misma puerta que una copia de la bóveda: confirmación con fecha y copia de
      // seguridad automática del libro actual (askRestore). La fecha es la de la copia apartada.
      askRestore(raw, t("backup.restore.title"), new Date(ts).toISOString());
    },
    tabConflict: tabBanner,
    dismissTabConflict: () => setTabBanner(false),
    t,
    lang,
    mode,
    has: (feature: FeatureId) => hasFeature(mode, feature),
    monthLabel: `${monthName(lang, ui.month)} ${ui.year}`,
    key,
    lines,
    names,
    summary,
    get insights() { return lazy.insights(); },
    get advice() { return lazy.advice(); },
    get budget() { return lazy.budget(); },
    get slices() { return lazy.slices(); },
    hits,
    fmt,
    fmtShort,
    viewLine,
    recordLine,
    guestOn: guestActive,
    guest,
    toggleGuest,
    openGuestConfig,
    refreshGuestRate,
    commit,
    commitGuarded,
    chooseMode,
    commitAnnounced,
    commitFlushed,
    hidePeriodRange: (from, to, label) => {
      // Ola 19 (G19-1, clase A): hidePeriod se niega por identidad cuando
      // la ventana no aparta nada — por la puerta guardada, la negativa
      // no deja marco ni entrada que afirme un apartado inexistente.
      commitGuarded((s) => hidePeriod(s, from, to, label).state, label ?? "Ocultar período");
    },
    restoreRestingSpan: (spanId) => {
      // Ola 19 (G19-2, clase B): restoreSpan devuelve el estado intacto
      // cuando el período ya no vive — sin marco fantasma.
      commitGuarded((s) => restoreSpan(s, spanId), "Mostrar de nuevo");
    },
    deleteRestingSpan: (spanId) => {
      commitFinal((s) => deleteSpan(s, spanId), "Eliminar período");
    },
    hideLineSelection: (ids, label) => {
      // Ola 19 (G19-1, clase A): hideLines se niega por identidad cuando
      // ninguna línea nombrada puede apartarse — sin marco.
      commitGuarded((s) => hideLines(s, ids, label).state, label ?? "Ocultar selección");
    },
    deleteRestingLineSelection: (ids) => {
      commitFinal((s) => deleteRestingLines(s, ids), "Eliminar selección");
    },
    undo,
    redo,
    canUndo: Boolean(session && session.past.length),
    canRedo: Boolean(session && session.future.length),
    confirm: (opts) => setConfirm(opts),
    focusAmount: (fn) => {
      amountRef.current = fn;
    },
    insertAmount: (n) => {
      if (!amountRef.current) return false;
      amountRef.current(n);
      return true;
    },
    syncNow: () => void syncNow(),
    refreshRate: () => {
      void fetchOfficialRate().then((rate) => {
        commit(
          (s) => ({ ...s, settings: { ...s.settings, rateE4: rate.rateE4, rateSource: rate.source, rateAsOf: rate.asOf } }),
          `Tasa ${rate.source} ${formatRate(rate.rateE4)}`,
        );
      }).catch(() => setSync("error"));
    },
    saveRate: (raw) => {
      const rateE4 = parseRate(raw);
      if (!rateE4) return;
      commit(
        (s) => ({ ...s, settings: { ...s.settings, rateE4, rateSource: "manual", rateAsOf: new Date().toISOString().slice(0, 10) } }),
        `Tasa manual ${formatRate(rateE4)}`,
      );
    },
    exportJson,
    importFile: (file) => {
      void file.arrayBuffer().then((buf) => gunzip(new Uint8Array(buf))).then((text) => askRestore(text, t("settings.import"))).catch(() => setUi({ notice: t("backup.bad") }));
    },
    backups,
    backupNow: () => { void runBackup(true); },
    restoreBackup: (info) => {
      void readBackup(userId, info).then((text) => { if (text) askRestore(text, t("backup.restore.title")); else setUi({ notice: t("backup.bad") }); }).catch(() => setUi({ notice: t("backup.bad") }));
    },
    resetBook: () => {
      // Empezar de nuevo (Oscar, 2026-12-25): vaciar el libro conservando
      // la cuenta. Corre por el mismo camino que restaurar una copia:
      // primero la copia de seguridad automática del libro actual (con
      // ella, el libro borrado puede volver entero), después el libro
      // nuevo en una sesión sin pasado (blankSession quema Deshacer) y
      // con la revisión subida, para que la sincronización lo lleve a la
      // cuenta y a los demás dispositivos. Del libro viejo se conservan
      // solo los ajustes de la persona: idioma y tema (en el nacimiento),
      // moneda de vista, tasa y modo.
      const cur = sessionRef.current?.ledger;
      if (!cur) return;
      const fresh = createInitial(cur.settings.lang, cur.settings.theme);
      fresh.settings = {
        ...fresh.settings,
        display: cur.settings.display,
        mode: cur.settings.mode,
        rateE4: cur.settings.rateE4,
        rateSource: cur.settings.rateSource,
        rateAsOf: cur.settings.rateAsOf,
      };
      const apply = () => {
        const updatedAt = new Date().toISOString();
        const rev = (cur.revision ?? 1) + 1;
        baseRevRef.current = rev;
        tabBlockedRef.current = false;
        setSession(blankSession({ ...fresh, revision: rev, updatedAt }, true));
      };
      void autoBackup(userId, cur, { online: false, safety: true, device: snapshotDeviceLayer(browserPackStorage(), userId), dueFile: snapshotDueFile(browserPackStorage()) }).catch(() => undefined).finally(apply);
    },
    pickFolder: () => {
      const picker = (window as Window & { showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle> }).showDirectoryPicker;
      if (!picker) {
        setUi({ notice: t("settings.folderNo") });
        return;
      }
      void picker().then((handle) => saveHandle(handle)).catch(() => undefined);
    },
    restoreConflict: () => {
      // 1.3.166 (C2): la copia de la pestaña (.tab) entra por la misma puerta cuando la
      // principal está libre; al restaurarla, el libro vigente pasa a ser la copia ofrecida.
      const fromTab = !localStorage.getItem(conflictKey(userId));
      const raw = localStorage.getItem(conflictKey(userId)) ?? localStorage.getItem(tabConflictKey(userId));
      if (!raw) return;
      const ledger = JSON.parse(raw) as unknown;
      if (!isLedgerDeep(ledger)) return;
      // Ola 2 (C2-3): la confirmación nombra el modo que la copia trae cuando
      // difiere del vigente — el texto genérico de borrado no decía que
      // restaurar también cambia la cara.
      const landedMode = modeOf(ledger.settings);
      const curMode = session ? modeOf(session.ledger.settings) : null;
      setConfirm({
        title: t("settings.conflict"),
        // Ola 6 (C6-3): la confirmación ya no toma prestado delete.warn —
        // ese texto promete «Puedes deshacerlo con Deshacer» y este camino
        // pasa por blankSession: la pila de Deshacer se quema y el libro
        // actual no queda en ninguna parte. Restaurar tiene su propio
        // texto, y dice la verdad (pack.restoreWarn).
        body: curMode !== null && landedMode !== curMode
          ? `${t("pack.restoreWarn")} ${t("mode.restore.names").replace("{name}", t(`mode.${landedMode}`))}`
          : t("pack.restoreWarn"),
        danger: true,
        yes: t("yes"),
        run: () => {
          const updatedAt = new Date().toISOString();
          const restoredRev = (session?.ledger.revision ?? ledger.revision) + 1;
          baseRevRef.current = restoredRev;
          tabBlockedRef.current = false;
          setSession(blankSession({ ...ledger, revision: restoredRev, updatedAt }, true));
          if (fromTab) {
            localStorage.removeItem(tabConflictKey(userId));
            const other = readPack(userId)?.ledger;
            if (other) localStorage.setItem(conflictKey(userId), JSON.stringify(other));
          } else {
            localStorage.removeItem(conflictKey(userId));
          }
          // Ola 6 (OBS-C6-2): la oferta relee las DOS ranuras, como el
          // arranque — si la .tab aún guarda una copia, Copias la sigue
          // ofreciendo sin esperar a una recarga.
          setHasConflict(Boolean(localStorage.getItem(conflictKey(userId)) || localStorage.getItem(tabConflictKey(userId))));
        },
      });
    },
    goSection,
    goMonth,
    goToday,
    setMonth,
    copyPrev: () => {
      if (!session) return;
      const prev = shiftMonth(ui.year, ui.month, -1);
      const from = toKey(prev.year, prev.month);
      const result = copyRecurring(session.ledger, from, key);
      if (!result.count) {
        setUi({ notice: t("desk.nothing") });
        return;
      }
      commit(() => result.state, t("desk.copied"));
      setUi({ notice: t("desk.copied") });
    },
    awakeOn,
    setAwakeOn,
    wake: wakeView,
    wakeLog,
    notePlanCopied,
    dismissFinding,
    planStale,
    persistFailed,
    depthStore,
    backName: () => {
      const under = places.current[places.current.length - 2];
      return under ? placeName(under, lang) : placeName({ section: "settings" }, lang);
    },
    openManual,
    goTopic,
    markSpot,
  };

  // Apply the theme during render, before children paint, so colour maths (isTron, tints) and CSS flip in the same frame.
  // 1.3.159: THE FLIP NECK — everything a flip needs happens in this one task: fr-flip goes on (it kills
  // every colour transition), the theme attribute swaps, the meta bar colour is written HERE (not in a
  // post-commit effect). The kill and the swap reach the browser in ONE style pass, so no colour ever has a
  // transition to start; forcing a reflow between them (until 23 dic 2026) only laid the page out twice. The
  // class comes off only in the post-commit layout effect above — never on a fuse counted from render,
  // which a slow phone could burn before the new theme ever painted (Oscar's two-speed flip).
  if (session && typeof document !== "undefined") {
    const shownNow = session.ledger.settings.theme === "ion" ? "ion-noche" : session.ledger.settings.theme;
    const root = document.documentElement;
    if (root.dataset.theme !== shownNow) {
      changeLight(document.querySelector<HTMLElement>("main")); // measured before the swap: what is off screen changes a moment later
      root.classList.add("fr-flip");
      root.dataset.theme = shownNow;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", chromeForTheme(shownNow));
      flipGen.current += 1;
    }
  }

  return (
    <Ctx.Provider value={value}>
      {children}
      {confirmState ? (
        <div className={`ask-back${confirmState.center ? " is-center" : ""}`} role="presentation" onMouseDown={() => setConfirm(null)}>
          <div className={`ask${confirmState.danger ? " is-danger" : ""}${confirmState.parts ? " is-parts" : ""}`} data-anchor="ask-dialog" role="alertdialog" aria-modal="true" aria-labelledby="faro-confirm-title" aria-describedby="faro-confirm-body" onMouseDown={(e) => e.stopPropagation()}>
            <i className="ask-glow" aria-hidden />
            <span className="ask-seal" aria-hidden>
              {confirmState.danger ? (
                <svg viewBox="0 0 24 24"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
              ) : (
                <svg viewBox="0 0 32 32"><path d="M16 4.5 20.4 13H11.6L16 4.5Z" className="ask-lamp" /><rect x="14.2" y="13" width="3.6" height="10.5" rx="1" /><path d="M7.5 27h17" /></svg>
              )}
            </span>
            <h2 id="faro-confirm-title" className="ask-title">{confirmState.title}</h2>
            {confirmState.subtitle ? <p className="ask-sub">{confirmState.subtitle}</p> : null}
            {confirmState.parts ? (
              <div id="faro-confirm-body" className="ask-parts">
                {confirmState.parts.map((part, i) => i === 0 ? (
                  <div key={i} className="askp-card">
                    <div>
                      <p className="askp-text">{part.text}</p>
                      {part.sub ? <p className="askp-sub">{part.sub}</p> : null}
                      {part.note ? <p className="askp-note">{part.note}</p> : null}
                      {part.pills ? (
                        <div className="askp-pills">
                          {part.pills.map((pill, j) => {
                            const sign = pill.startsWith("+ ") || pill.startsWith("− ") ? pill.charAt(0) : null;
                            return <span key={j} className="askp-pill">{sign ? <><span className="askp-sign" aria-hidden>{sign === "+" ? (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>) : (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" /></svg>)}</span>{pill.slice(2)}</> : pill}</span>;
                          })}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <div key={i} className="askp-row">
                    <span className="askp-rico" data-icon={part.icon} aria-hidden>{PART_ICONS[part.icon]}</span>
                    <p className="askp-text">{part.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div id="faro-confirm-body" className="ask-bodies">
                {confirmState.body.split(/\n{2,}/).map((par, i) => (
                  <p key={i} className="ask-body">{par}</p>
                ))}
              </div>
            )}
            {confirmState.extraLabel && confirmState.extraRun ? (
              <button type="button" className="ask-extra" onClick={() => confirmState.extraRun?.()}>
                {confirmState.parts ? (
                  <>
                    <svg viewBox="0 0 24 24" aria-hidden><path d="M12 4v10.5" /><path d="m6.6 10.4 5.4 5.4 5.4-5.4" /><path d="M4.5 20.5h15" /></svg>
                    <span className="ask-extra-label">{confirmState.extraLabel}</span>
                  </>
                ) : confirmState.extraLabel}
              </button>
            ) : null}
            {confirmState.typeText ? (
              <>
                <p className="ask-type-hint">{t("ask.type").replace("{text}", confirmState.typeText)}</p>
                <input
                  type="text"
                  className="field ask-type"
                  value={confirmTyped}
                  autoFocus
                  autoCapitalize="off"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={confirmState.typeText}
                  onChange={(e) => {
                    const v = e.target.value;
                    // Letra por letra (Oscar, 2026-12-18): un salto de más
                    // de un carácter de una vez es un pegado o el correo
                    // elegido del teclado, y no cuenta. Borrar de golpe sí
                    // vale: eso no arma nada.
                    if (v.length > confirmTyped.length + 1) return;
                    setConfirmTyped(v);
                  }}
                  onPaste={(e) => e.preventDefault()}
                  onDrop={(e) => e.preventDefault()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && confirmTyped === confirmState.typeText) {
                      confirmState.run();
                      setConfirm(null);
                    }
                  }}
                />
                {confirmState.typeNote ? <p className="ask-type-hint">{confirmState.typeNote}</p> : null}
              </>
            ) : null}
            <div className="ask-actions">
              <button type="button" className="ask-btn is-quiet" data-anchor="ask-no" onClick={() => setConfirm(null)}>{confirmState.no ?? t("cancel")}</button>
              <button
                type="button"
                data-anchor="ask-yes"
                autoFocus={!confirmState.typeText}
                disabled={!!confirmState.typeText && confirmTyped !== confirmState.typeText}
                className={`ask-btn ${confirmState.danger ? "is-danger" : "is-go"}`}
                onClick={() => {
                  confirmState.run();
                  setConfirm(null);
                }}
              >
                {confirmState.yes ?? t("yes")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {/* La ceremonia de primer arranque espera al escenario sellado: si la
          puerta se abriera sobre una Presentación en curso (su ventana de
          asentamiento de sync dura segundos), la lección quedaría atrapada
          bajo la elección — el escenario es ficción sellada, no un libro que
          nace; al salir del escenario, la puerta aparece para el libro real. */}
      {modeGateOpen && session && !stageOn() && session.ledger.settings.mode === undefined ? (
        <ModeGate lang={session.ledger.settings.lang} onChoose={chooseMode} onSkip={skipModeGate} />
      ) : null}
      {/* LA PUERTA DE CATEGORÍAS (1.3.529): se monta solo cuando la cadena
          del nacimiento la abrió (tras elegir o saltar el modo) y el libro
          aún no lleva su marca; un libro sellado jamás la ve. */}
      {catsGateOpen && session && !stageOn() && !session.ledger.settings.catsBorn ? (
        <CategoryGate lang={session.ledger.settings.lang} structure={session.ledger.structure} onLang={catsGateLang} onCreate={createCatsGate} onContinue={continueCatsGate} />
      ) : null}
    </Ctx.Provider>
  );
}

export { moveNamed, applyTemplate, productHref };
