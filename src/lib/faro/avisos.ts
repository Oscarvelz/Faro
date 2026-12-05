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
import { duesWindow } from "./dues";
import { summarize } from "./engine";
import { formatMoney } from "./money";
import { todayIso } from "./loans";
import type { Lang, LedgerState } from "./types";

export type Aviso = {
  id: string;
  kind: "due" | "drafts" | "recap";
  title: string;
  body: string;
  /** Fecha de vencimiento (solo pagos): manda en el orden. */
  dueOn?: string;
  /** Fijable en Central: tiene acción y tiene fin. */
  pinnable: boolean;
};

const L = (lang: Lang, es: string, en: string) => (lang === "en" ? en : es);

export function buildAvisos(state: LedgerState, lang: Lang, today: string = todayIso()): Aviso[] {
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
  // Borradores en la bandeja: un solo aviso con el conteo y la edad del más viejo.
  const drafts = (state.drafts ?? []).filter((d) => d.kind === "line");
  if (drafts.length) {
    const oldest = drafts.reduce((a, d) => (d.createdAt < a ? d.createdAt : a), drafts[0].createdAt).slice(0, 10);
    out.push({
      id: "drafts",
      kind: "drafts",
      title: L(lang, `${drafts.length} ${drafts.length === 1 ? "borrador" : "borradores"} por revisar`, `${drafts.length} ${drafts.length === 1 ? "draft" : "drafts"} to review`),
      body: L(lang, `El más viejo cayó el ${oldest}. Nada entra a tu libro sin que lo revises.`, `The oldest arrived on ${oldest}. Nothing enters your book without your review.`),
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
      title: L(lang, `El mes que cerró (${prevKey}), en corto`, `The month that closed (${prevKey}), in short`),
      body: L(lang,
        `Entró ${money(s.income)} y salió ${money(s.expense)}. El apartado a ahorros fue ${money(s.savingsFlow)}.`,
        `${money(s.income)} came in and ${money(s.expense)} went out. Set aside to savings: ${money(s.savingsFlow)}.`),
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
