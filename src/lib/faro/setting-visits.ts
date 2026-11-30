/* El ajuste a la mano (1.3.534, pedido de Oscar): la app cuenta en el
 * aparato qué pliegues de Ajustes se abren, para ofrecer a un toque el
 * que toca en la fila de la ficha Plegar. Al nacer, sin historial, la
 * puerta sugiere por dónde empezar; mientras aprende, ofrece el último
 * ajuste abierto; cuando un pliegue manda — cinco aperturas o más y más
 * que ningún otro — la puerta lo nombra el ajuste frecuente. En empate
 * manda el último. El conteo vive solo en el aparato (localStorage),
 * nunca sale de él y se borra con su estado. */

export interface SettingVisits {
  counts: Record<string, number>;
  last: string | null;
}

/** El pliegue de la sugerencia de arranque: el lugar nace ocupado. */
export const SETTING_DOOR_START = "presentaciones";

/** Cuántas aperturas hacen falta para que un pliegue mande como frecuente. */
export const SETTING_FREQUENT_MIN = 5;

export function emptyVisits(): SettingVisits {
  return { counts: {}, last: null };
}

export function parseVisits(raw: string | null): SettingVisits {
  if (!raw) return emptyVisits();
  try {
    const p = JSON.parse(raw) as Partial<SettingVisits>;
    const counts: Record<string, number> = {};
    if (p.counts && typeof p.counts === "object") {
      for (const [k, v] of Object.entries(p.counts)) {
        if (typeof v === "number" && Number.isFinite(v) && v > 0) counts[k] = Math.floor(v);
      }
    }
    return { counts, last: typeof p.last === "string" ? p.last : null };
  } catch {
    return emptyVisits();
  }
}

export function recordVisit(v: SettingVisits, id: string): SettingVisits {
  return { counts: { ...v.counts, [id]: (v.counts[id] ?? 0) + 1 }, last: id };
}

export type SettingDoorTarget =
  | { kind: "start"; id: string }
  | { kind: "last"; id: string }
  | { kind: "frequent"; id: string };

/** Qué ofrece la puerta, entre los pliegues que la vista actual sí trae
 * (un pliegue que el modo esconde nunca se promete). */
export function settingDoorTarget(v: SettingVisits, available: ReadonlySet<string>): SettingDoorTarget {
  let best: string | null = null;
  let bestN = 0;
  let tied = false;
  for (const id of available) {
    const n = v.counts[id] ?? 0;
    if (n > bestN) { best = id; bestN = n; tied = false; }
    else if (n === bestN && n > 0) { tied = true; }
  }
  if (best !== null && bestN >= SETTING_FREQUENT_MIN && !tied) return { kind: "frequent", id: best };
  if (v.last !== null && available.has(v.last)) return { kind: "last", id: v.last };
  return { kind: "start", id: SETTING_DOOR_START };
}

/* El almacén del aparato: una sola copia en memoria, espejo de
 * localStorage, con suscripción para la vista (el patrón de los grupos
 * plegables de la 531). */

const KEY = "faro.setting.visits";
let cache: SettingVisits | null = null;
const listeners = new Set<() => void>();

export function readSettingVisits(): SettingVisits {
  if (cache === null) {
    try { cache = parseVisits(localStorage.getItem(KEY)); }
    catch { cache = emptyVisits(); }
  }
  return cache;
}

export function recordSettingVisit(id: string): void {
  cache = recordVisit(readSettingVisits(), id);
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* sin almacenamiento */ }
  for (const l of listeners) l();
}

export function subscribeSettingVisits(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
