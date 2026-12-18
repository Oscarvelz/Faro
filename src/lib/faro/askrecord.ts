/* Tus preguntas (1.3.923): el registro de las respuestas del Asesor.
 *
 * El registro certifica lo que el Asesor DIJO, nunca lo que fue verdad:
 * el libro puede editarse hacia atrás, así que cada entrada guarda su
 * pregunta, su respuesta literal y su fecha, y toda cita se presenta
 * como lo dicho en su día. Las cifras y la clave de lectura se toman
 * del BankResult mismo, de la maquinaria que produjo la respuesta —
 * jamás se raspan del texto.
 *
 * El muro con el aprendizaje: este módulo no lee ni escribe
 * askPatterns; borrar aquí olvida respuestas y nunca desapriende.
 * Borrar es total: no queda copia de la entrada, solo una lápida
 * {day, n} sin contenido, que es lo que permite distinguir «eso ya no
 * está» de «nunca se preguntó» sin fingir memoria de lo borrado.
 */
import type { AskEntry, AskFigure, AskKey, Currency, LedgerState } from "./types.ts";
import type { BankResult } from "./ask2.ts";
import { foldQ } from "./lexicon.ts";

type Lang = "es" | "en";
const L = (lang: Lang, es: string, en: string): string => (lang === "en" ? en : es);

const rid = (): string => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/-/g, "").slice(0, 12);

export const dayOf = (d: Date): string => {
  const p = (n: number): string => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** El lector desconfiado del registro: la puerta del libro ya juzgó la
 * forma, pero ningún lector de la casa confía en la foto que recibe. */
export function askRecordOf(state: LedgerState): AskEntry[] {
  const raw = state.askRecord;
  if (!Array.isArray(raw)) return [];
  return raw.filter((e): e is AskEntry =>
    !!e && typeof e === "object"
    && typeof e.id === "string" && typeof e.at === "string" && typeof e.day === "string"
    && typeof e.q === "string" && typeof e.verdict === "string"
    && !!e.key && typeof e.key.family === "string" && Array.isArray(e.key.source)
    && Array.isArray(e.figures));
}

/** Las familias que NO se registran: el trato social y los flujos de la
 * caja no son respuestas sobre nada; todo lo demás que el banco
 * contesta (incluida «falta», la respuesta honesta) es registro. */
const UNRECORDED = new Set(["social", "meta", "memoria"]);

/** La clave de lectura de un resultado, compuesta de su propia
 * maquinaria: familia, fuentes, período o meses del marco, filtro. */
export function keyOfResult(r: Extract<BankResult, { kind: "answer" }>): AskKey {
  const key: AskKey = { family: String(r.family), source: [...(r.source ?? [])], period: null, months: null, filterLabel: null };
  const f = r.frame;
  if (f) {
    key.filterLabel = f.filter?.label ?? null;
    if (f.kind === "period1") {
      const p = f.period;
      key.period = p.kind === "month" ? { kind: "month", key: p.key, label: p.label }
        : p.kind === "range" ? { kind: "range", from: p.from, to: p.to, label: p.label }
        : { kind: "year", year: p.year, label: p.label };
    } else if (f.kind === "compare2") {
      key.months = [f.monthA, f.monthB];
    }
  }
  return key;
}

/** Las cifras sobre las que la respuesta se sostuvo: las piezas y, si
 * la respuesta era de figura, sus puntos — con su rótulo, sin tocar.
 * Una cifra que la figura repite de las piezas entra una sola vez:
 * el registro no duplica lo que la respuesta dijo una vez. */
export function figuresOfResult(r: Extract<BankResult, { kind: "answer" }>): AskFigure[] {
  const out: AskFigure[] = [];
  for (const p of r.pieces ?? []) out.push({ label: p.label, minor: p.minor });
  if (r.figure) for (const p of r.figure.points ?? []) {
    if (!out.some((f) => f.label === p.label && f.minor === p.minor)) out.push({ label: p.label, minor: p.minor });
  }
  return out;
}

/** La entrada de un intercambio completado, o null cuando el resultado
 * no es una respuesta registrable (trato, flujos, aclaraciones,
 * abstenciones). La pregunta y el veredicto van literales. */
export function entryFromResult(q: string, r: BankResult, now: Date): AskEntry | null {
  if (r.kind !== "answer") return null;
  if (UNRECORDED.has(String(r.family))) return null;
  const currency: Currency | null = r.draft?.currency ?? null;
  return {
    id: rid(),
    at: now.toISOString(),
    day: dayOf(now),
    q,
    verdict: r.verdict,
    note: r.note ?? null,
    key: keyOfResult(r),
    figures: figuresOfResult(r),
    currency,
  };
}

/** La igualdad de lecturas: misma familia, mismo período o meses, mismo
 * filtro. Las fuentes no igualan: la misma lectura puede leer dos
 * caminos del libro en días distintos y sigue siendo la misma. */
export function sameKey(a: AskKey, b: AskKey): boolean {
  if (a.family !== b.family) return false;
  if ((a.filterLabel ?? null) !== (b.filterLabel ?? null)) return false;
  const pa = a.period ?? null, pb = b.period ?? null;
  if ((pa === null) !== (pb === null)) return false;
  if (pa && pb) {
    if (pa.kind !== pb.kind) return false;
    if (pa.kind === "month" && pb.kind === "month" && pa.key !== pb.key) return false;
    if (pa.kind === "range" && pb.kind === "range" && (pa.from !== pb.from || pa.to !== pb.to)) return false;
    if (pa.kind === "year" && pb.kind === "year" && pa.year !== pb.year) return false;
  }
  const ma = a.months ?? null, mb = b.months ?? null;
  if ((ma === null) !== (mb === null)) return false;
  if (ma && mb && (ma[0] !== mb[0] || ma[1] !== mb[1])) return false;
  return true;
}

/** La entrada pasada más reciente de la misma lectura: el «ya
 * preguntaste esto» y la serie viven de aquí. */
export function latestOfKey(entries: AskEntry[], key: AskKey, beforeIso?: string): AskEntry | null {
  let best: AskEntry | null = null;
  for (const e of entries) {
    if (!sameKey(e.key, key)) continue;
    if (beforeIso && e.at >= beforeIso) continue;
    if (!best || e.at > best.at) best = e;
  }
  return best;
}

/** La serie de una lectura: todas sus entradas, la más nueva primero. */
export function seriesOf(entries: AskEntry[], key: AskKey): AskEntry[] {
  return entries.filter((e) => sameKey(e.key, key)).sort((a, b) => (a.at < b.at ? 1 : -1));
}

function addGone(gone: { day: string; n: number }[] | undefined, day: string, n: number): { day: string; n: number }[] {
  const out = [...(gone ?? [])];
  const hit = out.find((g) => g.day === day);
  if (hit) hit.n += n; else out.push({ day, n });
  return out;
}

/** Añade una entrada al registro (al final: el orden de llegada es el
 * orden del registro; la página ordena al mostrar). */
export function appendEntry(state: LedgerState, entry: AskEntry): LedgerState {
  return { ...state, askRecord: [...askRecordOf(state), entry] };
}

/** Borra una entrada y deja su lápida. Sin entrada, no hay cambio
 * (null): la puerta guardada no deja marco por un no-acto. */
export function removeEntry(state: LedgerState, id: string): LedgerState | null {
  const entries = askRecordOf(state);
  const hit = entries.find((e) => e.id === id);
  if (!hit) return null;
  return {
    ...state,
    askRecord: entries.filter((e) => e.id !== id),
    askRecordGone: addGone(state.askRecordGone, hit.day, 1),
  };
}

/** Fija o desfija una entrada. Las fijadas viven arriba en la página y
 * están exentas de la limpieza; solo se borran una a una, a mano. */
export function setPinned(state: LedgerState, id: string, pinned: boolean): LedgerState | null {
  const entries = askRecordOf(state);
  if (!entries.some((e) => e.id === id)) return null;
  return { ...state, askRecord: entries.map((e) => (e.id === id ? { ...e, pinned } : e)) };
}

/** La limpieza automática: fuera las no fijadas más viejas que la regla,
 * con su lápida por día y la cuenta para la línea de la página. Sin
 * regla (para siempre) o sin víctimas, no hay cambio (null). */
export function cleanRecord(state: LedgerState, now: Date): LedgerState | null {
  const keep = state.askRecordKeepDays;
  if (!keep || !(keep > 0)) return null;
  const entries = askRecordOf(state);
  const limit = new Date(now.getTime() - keep * 86400000);
  const limitDay = dayOf(limit);
  const dead = entries.filter((e) => !e.pinned && e.day < limitDay);
  if (dead.length === 0) return null;
  let gone = state.askRecordGone;
  const perDay = new Map<string, number>();
  for (const e of dead) perDay.set(e.day, (perDay.get(e.day) ?? 0) + 1);
  for (const [day, n] of perDay) gone = addGone(gone, day, n);
  return {
    ...state,
    askRecord: entries.filter((e) => e.pinned || e.day >= limitDay),
    askRecordGone: gone,
    askRecordCleaned: { at: now.toISOString(), n: dead.length },
  };
}

/** El tema canónico de cada familia, en los dos idiomas: la búsqueda de
 * la página casa con las palabras de la pregunta y con el tema de la
 * respuesta, y el tema vive en la clave, no en el texto. */
const FAMILY_TOPICS: Record<string, string> = {
  spend: "gasto gastos salida salidas spending spent expenses",
  income: "ingreso ingresos entrada entradas income earnings",
  left: "queda quedo sobra restante left remaining balance",
  how: "cuanto cuanto como how much how many",
  reach: "alcanza alcanza meta objetivo reach goal target",
  falta: "falta dato datos missing data",
  deuda: "deuda deudas prestamo prestamos tarjeta tarjetas debt debts loan loans card cards",
  cobros: "cobro cobros cuota cuotas cobro payments charges dues",
  ahorro: "ahorro ahorros apartado apartados savings saved set aside",
  free: "libre disponible free available",
};

/** La búsqueda de la página: todas las palabras de la consulta deben
 * vivir en la pregunta, la respuesta o el tema de su familia. */
export function searchRecord(entries: AskEntry[], query: string): AskEntry[] {
  const words = foldQ(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return entries;
  return entries.filter((e) => {
    const hay = foldQ(`${e.q} ${e.verdict} ${e.note ?? ""} ${FAMILY_TOPICS[e.key.family] ?? ""} ${e.key.filterLabel ?? ""} ${e.key.period?.label ?? ""}`);
    return words.every((w) => hay.includes(w));
  });
}

/** El rótulo de un día para la lista: Hoy, Ayer, o la fecha en llano. */
export function dayLabel(day: string, lang: Lang, today: string): string {
  if (day === today) return L(lang, "Hoy", "Today");
  const y = new Date(`${today}T12:00:00`);
  y.setDate(y.getDate() - 1);
  if (day === dayOf(y)) return L(lang, "Ayer", "Yesterday");
  const d = new Date(`${day}T12:00:00`);
  return d.toLocaleDateString(lang === "en" ? "en-US" : "es-ES", { day: "numeric", month: "long", year: "numeric" });
}

/** La fecha de un día, en llano, para las citas: «martes, 16 de diciembre». */
export function dateLabelOfDay(day: string, lang: Lang): string {
  const d = new Date(`${day}T12:00:00`);
  return d.toLocaleDateString(lang === "en" ? "en-US" : "es-ES", { weekday: "long", day: "numeric", month: "long" });
}

/** La fecha de una entrada, en llano, para las citas. */
export function entryDateLabel(e: AskEntry, lang: Lang): string {
  return dateLabelOfDay(e.day, lang);
}
