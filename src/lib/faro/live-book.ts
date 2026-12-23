import type { LedgerState } from "./types";

/*
 * EL LIBRO ABIERTO SE LEE UNA VEZ (23 dic 2026). Avisos, Central, Estudio, el Asesor y la guardia preguntaban lo mismo al mismo
 * libro —qué vence, cuánto hay guardado, qué precio subió— y cada uno lo recorría entero. Con un libro de tres años, cada
 * toque que cambiaba algo costaba cerca de un segundo en un teléfono modesto.
 *
 * Solo el libro que está abierto en la app guarda respuestas: el proveedor lo anuncia con `openBook` y nunca lo modifica (cada
 * cambio hace un libro nuevo). Cualquier otro —las pruebas, las simulaciones del Asesor, una copia— se lee fresco siempre.
 */
type Shelf = Map<string, unknown>;
const shelves = new WeakMap<LedgerState, Shelf>();
let last: LedgerState | null = null;

/**
 * Lo que cambia sin que cambie ninguna lectura del dinero: el sello, la bitácora de cambios, lo que se le preguntó al Asesor y
 * lo que aprendió (solo su propia caja lo lee, y nunca por aquí). El tema de la pantalla se mira aparte.
 */
const QUIET = new Set(["revision", "updatedAt", "audit", "settings", "askRecord", "askRecordGone", "askRecordKeepDays", "askRecordCleaned", "askPatterns"]);

function sameReading(a: LedgerState, b: LedgerState): boolean {
  const x = a as unknown as Record<string, unknown>, y = b as unknown as Record<string, unknown>;
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) if (!QUIET.has(k) && x[k] !== y[k]) return false;
  const s = a.settings as unknown as Record<string, unknown>, t = b.settings as unknown as Record<string, unknown>;
  for (const k of new Set([...Object.keys(s), ...Object.keys(t)])) if (k !== "theme" && s[k] !== t[k]) return false;
  return true;
}

/** El libro que la app tiene abierto. Si no cambió nada que se lea, conserva lo ya leído. */
export function openBook(ledger: LedgerState | null): void {
  if (!ledger || ledger === last) return;
  if (!shelves.has(ledger)) shelves.set(ledger, last && sameReading(last, ledger) ? shelves.get(last)! : new Map());
  last = ledger;
}

/** La respuesta a `id` sobre este libro, calculada una sola vez mientras esté abierto. Quien la reciba no la modifica. */
export function once<T>(ledger: LedgerState, id: string, read: () => T): T {
  const shelf = shelves.get(ledger);
  if (!shelf) return read();
  if (shelf.has(id)) return shelf.get(id) as T;
  const seen = read();
  shelf.set(id, seen);
  return seen;
}

type NameOf = (id: string) => string;
/**
 * Como `once`, para las lecturas que además preguntan nombres con una función que llega nueva cada vez: se guarda qué nombre dio
 * a cada pregunta, y la respuesta solo vale mientras los nombres sigan siendo esos.
 */
export function onceNamed<T, N extends NameOf[]>(ledger: LedgerState, id: string, names: N, read: (...names: N) => T): T {
  const shelf = shelves.get(ledger);
  if (!shelf) return read(...names);
  const had = shelf.get(id) as { asked: Map<string, string>[]; seen: T } | undefined;
  if (had && had.asked.every((asked, i) => [...asked].every(([q, a]) => names[i]!(q) === a))) return had.seen;
  const asked = names.map(() => new Map<string, string>());
  const seen = read(...(names.map((name, i) => (q: string) => {
    let a = asked[i]!.get(q);
    if (a === undefined) { a = name(q); asked[i]!.set(q, a); }
    return a;
  }) as N));
  shelf.set(id, { asked, seen });
  return seen;
}

export const isOpen = (ledger: LedgerState) => shelves.has(ledger);
