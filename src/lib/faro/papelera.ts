/**
 * LA PAPELERA ESPEJO (cosecha del chat de Inspiración, la lección de la
 * app de escaneo): borrar es mover, no destruir. deleteLine deja la
 * línea aquí; esta pieza la restaura a su mes, la borra para siempre a
 * pedido, y purga sola lo que lleva 30 días — la papelera no es un
 * segundo archivo eterno. Tope de 100 entradas: al pasar, las más
 * viejas se van primero.
 */
import type { LedgerState } from "./types";

export const TRASH_CAP = 100;
export const TRASH_DAYS = 30;

export function withTrashed(state: LedgerState, line: LedgerState["months"][string]["lines"][number], monthKey: string, nowIso: string): LedgerState {
  const rest = (state.trash ?? []).filter((e) => e.line.id !== line.id);
  const trash = [{ line, monthKey, deletedAt: nowIso }, ...rest].slice(0, TRASH_CAP);
  return { ...state, trash };
}

export function withoutTrashEntry(state: LedgerState, lineId: string): LedgerState {
  if (!state.trash?.some((e) => e.line.id === lineId)) return state;
  return { ...state, trash: state.trash.filter((e) => e.line.id !== lineId) };
}

/** Restaurar: la línea vuelve a su mes (si el mes ya no existe, nace) y
 * sale de la papelera. Si una línea con el mismo id ya vive en el libro
 * (una copia posterior), la entrada se descarta sin duplicar. */
export function restoreTrashed(state: LedgerState, lineId: string): LedgerState {
  const entry = state.trash?.find((e) => e.line.id === lineId);
  if (!entry) return state;
  const cleared = withoutTrashEntry(state, lineId);
  const bucket = cleared.months[entry.monthKey];
  if (bucket?.lines.some((l) => l.id === lineId)) return cleared;
  return {
    ...cleared,
    months: { ...cleared.months, [entry.monthKey]: { lines: [...(bucket?.lines ?? []), entry.line] } },
  };
}

export function purgeTrash(state: LedgerState, nowIso: string): LedgerState {
  if (!state.trash?.length) return state;
  // La retención la elige la persona (trashDays); sin ajuste, 30.
  const days = state.settings.trashDays && state.settings.trashDays > 0 ? state.settings.trashDays : TRASH_DAYS;
  const limit = Date.parse(nowIso) - days * 86400000;
  const alive = state.trash.filter((e) => Date.parse(e.deletedAt) >= limit);
  return alive.length === state.trash.length ? state : { ...state, trash: alive };
}
