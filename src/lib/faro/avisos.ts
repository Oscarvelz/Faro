/**
 * AVISOS (cosecha del chat de Inspiración; propuesta del panel aprobada
 * por Oscar el 2026-12-01, recomendaciones 1 a 8): la cuenta única de lo
 * que el panel lateral muestra. Un aviso nace de un hecho del libro, no
 * de un temporizador: borradores esperando revisión en la bandeja, pagos
 * que vencen en los próximos 7 días (la ventana de vencimientos de la
 * casa, dues.ts) y el resumen del mes que cerró.
 *
 * El orden es por vencimiento, no por llegada (recomendación 4): primero
 * los pagos, del más cercano al más lejano; después los borradores, que
 * no vencen pero envejecen; de último el resumen, que es información.
 * Solo se puede FIJAR un aviso con acción y con fin (recomendación 1):
 * los borradores y los pagos sí; el resumen no, porque la información
 * sin fin se fosiliza en Central.
 *
 * Descartar un aviso lo manda a la papelera del panel, de donde vuelve
 * con un toque; la papelera se vacía sola a los 7 días (recomendación
 * 6, la lección de la papelera espejo). Fijados y descartados viven en
 * el aparato (localStorage), como otras preferencias de la casa: no son
 * parte del libro y no sincronizan.
 */
import { dateFmt } from "./datefmt";
import { duesWindow } from "./dues";
import { summarize } from "./engine";
import { formatMoney } from "./money";
import { todayIso } from "./loans";
import type { Lang, LedgerState } from "./types";

export type Aviso = {
  id: string;
  kind: "due" | "drafts" | "recap" | "mine";
  title: string;
  /** La fecha quieta bajo el título, en otra letra y sin su
   * peso (fallo de Oscar, 2026-12-09): el título queda en una
   * línea y el mes baja a su línea, escrito entero y con su
   * mayúscula. */
  sub?: string;
  /** Las cifras como filas limpias (entró, salió, apartado),
   * cuando el aviso las trae: la cara las presenta con su icono
   * y su cifra a la derecha, sin prosa. */
  facts?: { icon: "in" | "out" | "save"; label: string; value: string }[];
  body: string;
  /** Fecha de vencimiento (solo pagos): manda en el orden. */
  dueOn?: string;
  /** Fijable en Central: tiene acción y tiene fin. */
  pinnable: boolean;
};

const L = (lang: Lang, es: string, en: string) => (lang === "en" ? en : es);

export function buildAvisos(state: LedgerState, lang: Lang, today: string = todayIso()): Aviso[] {
  // Pausar avisos: mientras la pausa vive, el panel calla entero; su
  // estado se lee aparte (avisosPausedUntil) y se muestra en la bandeja.
  if (avisosPausedUntil() && (avisosPausedUntil() as string) >= today) return [];
  const out: Aviso[] = [];
  const cur = state.settings.display;
  const money = (n: number) => formatMoney(n, cur, lang);
  // Pagos que vencen en 7 días, del más cercano al más lejano.
  const dues = duesWindow(state, 7, today)
    .filter((d) => d.on >= today && d.kind !== "lent")
    .sort((a, b) => (a.on < b.on ? -1 : 1));
  for (const d of dues) {
    out.push({
      id: `due:${d.id}:${d.on}`,
      kind: "due",
      title: L(lang, `Vence el ${d.on}: ${d.name}`, `Due on ${d.on}: ${d.name}`),
      body: d.amt !== null ? money(d.amt) : L(lang, "Sin monto anotado todavía.", "No amount noted yet."),
      dueOn: d.on,
      pinnable: true,
    });
  }
  // Los avisos de la persona (Mi aviso): con su día y su momento, en
  // orden de día, después de los pagos y antes que los borradores.
  for (const c of customAvisos()) {
    out.push({
      id: `mine:${c.id}`,
      kind: "mine",
      title: c.text,
      body: customWhenLabel(c, lang, today),
      dueOn: c.day,
      pinnable: true,
    });
  }
  // Borradores en la bandeja: un solo aviso con el conteo y la edad del más viejo.
  const drafts = (state.drafts ?? []).filter((d) => d.kind === "line");
  if (drafts.length) {
    const oldest = drafts.reduce((a, d) => (d.createdAt < a ? d.createdAt : a), drafts[0].createdAt).slice(0, 10);
    out.push({
      id: "drafts",
      kind: "drafts",
      title: L(lang, `${drafts.length} ${drafts.length === 1 ? "borrador" : "borradores"} por revisar`, `${drafts.length} ${drafts.length === 1 ? "draft" : "drafts"} to review`),
      body: L(lang, `El más viejo cayó el ${oldest}.\nNada entra a tu libro sin que lo revises.`, `The oldest arrived on ${oldest}.\nNothing enters your book without your review.`),
      pinnable: true,
    });
  }
  // El resumen del mes que cerró, si ese mes tuvo movimiento.
  const [y, m] = today.split("-").map(Number);
  const prev = new Date(y, m - 2, 1);
  const prevKey = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`;
  const prevLines = state.months[prevKey]?.lines ?? [];
  if (prevLines.some((l) => l.active)) {
    const s = summarize(state, prevKey, lang);
    out.push({
      id: `recap:${prevKey}`,
      kind: "recap",
      title: L(lang, "El mes que cerró, en corto", "The month that closed, in short"),
      sub: (() => { const mn = dateFmt(lang === "en" ? "en-US" : "es-NI", { month: "long" }).format(prev); return `${mn.charAt(0).toUpperCase()}${mn.slice(1)} ${prev.getFullYear()}`; })(),
      facts: [
        { icon: "in", label: L(lang, "Entró", "Came in"), value: money(s.income) },
        { icon: "out", label: L(lang, "Salió", "Went out"), value: money(s.expense) },
        { icon: "save", label: L(lang, "Apartado a ahorros", "Set aside to savings"), value: money(s.savingsFlow) },
      ],
      body: L(lang,
        `Entró ${money(s.income)} y salió ${money(s.expense)}.\nEl apartado a ahorros fue ${money(s.savingsFlow)}.`,
        `${money(s.income)} came in and ${money(s.expense)} went out.\nSet aside to savings: ${money(s.savingsFlow)}.`),
      pinnable: false,
    });
  }
  return out;
}

/* ------------------------------------------------ fijados y papelera */

const PIN_KEY = "faro-pinned-avisos";
const TRASH_KEY = "faro-panel-trash";
export const PIN_MAX = 3;
const TRASH_DAYS = 7;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function writeJson(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

export function pinnedIds(): string[] {
  const ids = readJson<string[]>(PIN_KEY, []);
  return Array.isArray(ids) ? ids.slice(0, PIN_MAX) : [];
}
export function pinAviso(id: string): boolean {
  const ids = pinnedIds();
  if (ids.includes(id)) return true;
  if (ids.length >= PIN_MAX) return false;
  writeJson(PIN_KEY, [...ids, id]);
  return true;
}
export function unpinAviso(id: string) {
  writeJson(PIN_KEY, pinnedIds().filter((x) => x !== id));
}

export type TrashEntry = { id: string; at: number };
export function trashedIds(now: number = Date.now()): string[] {
  const entries = readJson<TrashEntry[]>(TRASH_KEY, []);
  const alive = entries.filter((e) => now - e.at < TRASH_DAYS * 86400000);
  if (alive.length !== entries.length) writeJson(TRASH_KEY, alive);
  return alive.map((e) => e.id);
}
export function trashAviso(id: string, now: number = Date.now()) {
  const entries = readJson<TrashEntry[]>(TRASH_KEY, []).filter((e) => e.id !== id);
  writeJson(TRASH_KEY, [...entries, { id, at: now }]);
  unpinAviso(id);
}
export function restoreAviso(id: string) {
  writeJson(TRASH_KEY, readJson<TrashEntry[]>(TRASH_KEY, []).filter((e) => e.id !== id));
}

/* --------------------------------------- avisos de la persona y pausa */

/**
 * AVISO MÍO y PAUSAR (plan de envoltorio de Oscar, 2026-12-05): la
 * bandeja de oficios al pie del panel. El aviso mío lo escribe la
 * persona con su día y su momento (mañana, mediodía, noche o una hora);
 * vive en el aparato, como los fijados, y a su momento se presenta en
 * el panel y — con el permiso dado — como notificación mientras la app
 * está abierta. La pausa calla todos los avisos hasta su día, con su
 * estado visible en la misma bandeja.
 */
export type CustomMoment = "manana" | "mediodia" | "noche" | "hora";
export type CustomAviso = { id: string; text: string; day: string; moment: CustomMoment; time?: string; createdAt: string };

const MINE_KEY = "faro-avisos-mios";
const PAUSE_KEY = "faro-avisos-pausa";
export const MOMENT_HOUR: Record<CustomMoment, number> = { manana: 9, mediodia: 13, noche: 20, hora: 9 };

export function customAvisos(): CustomAviso[] {
  const list = readJson<CustomAviso[]>(MINE_KEY, []);
  return Array.isArray(list) ? [...list].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0)) : [];
}
export function addCustomAviso(c: CustomAviso) {
  writeJson(MINE_KEY, [...customAvisos(), c]);
}
export function removeCustomAviso(id: string) {
  writeJson(MINE_KEY, customAvisos().filter((c) => c.id !== id));
  unpinAviso(`mine:${id}`);
}
export function customWhenLabel(c: CustomAviso, lang: Lang, today: string): string {
  const moment = c.moment === "hora" && c.time
    ? L(lang, `a las ${c.time}`, `at ${c.time}`)
    : c.moment === "manana" ? L(lang, "en la mañana", "in the morning")
    : c.moment === "mediodia" ? L(lang, "al mediodía", "at midday")
    : L(lang, "en la noche", "in the evening");
  if (c.day === today) return L(lang, `Hoy, ${moment}.`, `Today, ${moment}.`);
  if (c.day < today) return L(lang, `Era el ${c.day}, ${moment}.`, `It was ${c.day}, ${moment}.`);
  return L(lang, `El ${c.day}, ${moment}.`, `On ${c.day}, ${moment}.`);
}
/** El instante en que el aviso mío se presenta: su día a su hora. */
export function customDueAt(c: CustomAviso): number {
  const hour = c.moment === "hora" && c.time ? Number(c.time.split(":")[0]) || 9 : MOMENT_HOUR[c.moment];
  const min = c.moment === "hora" && c.time ? Number(c.time.split(":")[1]) || 0 : 0;
  const d = new Date(`${c.day}T00:00:00`);
  d.setHours(hour, min, 0, 0);
  return d.getTime();
}

export function avisosPausedUntil(): string | null {
  const v = readJson<{ until?: string }>(PAUSE_KEY, {});
  return v && typeof v.until === "string" ? v.until : null;
}
export function setAvisosPause(until: string | null) {
  writeJson(PAUSE_KEY, until ? { until } : {});
}
