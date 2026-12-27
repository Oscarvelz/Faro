/**
 * La mitad del libro de la cola del Asesor (ESCRITURA, la otra mitad es
 * AsesorCola en el shell): el widget asienta sin abrir la app y cada
 * asiento espera en la cola del shell con su identificador; al abrir,
 * la app recoge ANTES de mostrar nada que pudiera pedirlo otra vez,
 * archiva cada asiento como una línea normal y confirma de vuelta solo
 * lo archivado. El contrato que hace seguro el traspaso es el de la
 * casa (el de quickadd, espejado):
 * - El id del asiento ES el id de la línea (y su seriesId): recoger dos
 *   veces el mismo asiento actualiza la misma línea — nunca duplica.
 * - La línea cae en el mes del DÍA DEL ASIENTO, no en el de la recogida.
 * - La casa viaja por NOMBRE (el que la tarjeta mostró, camino
 *   «Categoría · Sub» o la categoría sola) y se resuelve contra la
 *   Estructura viva al recoger: casa borrada o de Ahorros → el asiento
 *   cae sin categoría, jamás en un lugar equivocado ni se pierde; sub
 *   borrada → se archiva en su categoría sin sub. Con casa resuelta, el
 *   kind sale de su grupo, como archiva la propia app; el libro elegido
 *   en la tarjeta (fijo o variable) manda solo cuando no hay casa.
 * - Lo mal formado no se confirma ni se archiva: se devuelve al shell
 *   con su razón (rechazar) para que la nota de la luciérnaga lo enseñe
 *   y la persona decida en la app; el resto de la cola sigue cayendo.
 */
import { upsertLine } from "./reducer";
import { makeNamer } from "./defaults";
import { isRealDay, QUICK_MAX_MINOR } from "./quickadd";
import type { Currency, Lang, LedgerState, Line, LineKind } from "./types";

export type AsesorEntry = {
  id: string;
  sign: "in" | "out";
  /** Monto en unidades menores (centavos) de `cur`, entero > 0. */
  minor: number;
  cur: Currency;
  /** Día local del asiento, YYYY-MM-DD. */
  day: string;
  /** Lo que la persona escribió en «Concepto»; "" = el genérico de la tarjeta. */
  concept: string;
  /** El nombre de la casa tal como la tarjeta lo mostró; "" = sin categoría. */
  cat: string;
  /** El libro elegido en la tarjeta. Sin casa resuelta, decide el kind. */
  fijo: boolean;
};

/** Lo que el shell entrega (un JSON array como texto), separado en lo
 *  archivable y lo rechazable. Un asiento sin id utilizable no se puede
 *  ni archivar ni rechazar: se descarta del plan y se queda en la cola,
 *  visible en la nota, como manda ESCRITURA con lo envenenado. */
export function parseAsesorEntries(raw: string, lang: Lang): { ok: AsesorEntry[]; bad: { id: string; why: string }[] } {
  const why = lang === "en" ? "It could not be filed: the entry arrived damaged." : "No se pudo asentar: el dato llegó dañado.";
  const ok: AsesorEntry[] = [];
  const bad: { id: string; why: string }[] = [];
  if (!raw) return { ok, bad };
  let arr: unknown;
  try { arr = JSON.parse(raw); } catch { return { ok, bad }; }
  if (!Array.isArray(arr)) return { ok, bad };
  for (const x of arr) {
    if (!x || typeof x !== "object") continue;
    const e = x as Record<string, unknown>;
    if (typeof e.id !== "string" || e.id.length < 8) continue;
    const minor = typeof e.minor === "number" ? Math.round(e.minor) : NaN;
    const valid =
      (e.sign === "in" || e.sign === "out") &&
      Number.isFinite(minor) && minor > 0 && minor <= QUICK_MAX_MINOR &&
      (e.cur === "NIO" || e.cur === "USD") &&
      typeof e.day === "string" && isRealDay(e.day);
    if (!valid) {
      // Ya rechazado una vez no se vuelve a marcar: sus intentos no crecen solos.
      if (typeof e.rechazo !== "string" || !e.rechazo) bad.push({ id: e.id, why });
      continue;
    }
    const concept = typeof e.concept === "string" ? e.concept.replace(/\s+/g, " ").trim().slice(0, 120) : "";
    const cat = typeof e.cat === "string" && e.cat.length <= 64 ? e.cat : "";
    ok.push({
      id: e.id, sign: e.sign as "in" | "out", minor, cur: e.cur as Currency, day: e.day as string,
      concept, cat, fijo: e.libro === "fixed",
    });
  }
  return { ok, bad };
}

/** La casa del asiento, resuelta por nombre contra la Estructura viva. */
function resolveAsesorHome(state: LedgerState, e: AsesorEntry, lang: Lang): { categoryId: string; subId: string; kind: LineKind } {
  const fallback: { categoryId: string; subId: string; kind: LineKind } = {
    categoryId: "", subId: "",
    kind: `${e.sign === "in" ? "income" : "expense"}-${e.fijo ? "fixed" : "variable"}` as LineKind,
  };
  if (!e.cat) return fallback;
  const names = makeNamer(state.structure, lang);
  const [catName, subName] = e.cat.split(" · ");
  const cat = state.structure.categories.find((c) => names.cat(c.id) === catName);
  if (!cat || cat.role === "savings") return fallback;
  const sub = subName ? cat.subs.find((s) => names.sub(s.id) === subName) : undefined;
  return {
    categoryId: cat.id,
    subId: sub ? sub.id : "",
    kind: `${e.sign === "in" ? "income" : "expense"}-${cat.group}` as LineKind,
  };
}

/** El asiento como línea del libro: indistinguible de una archivada en la app. */
export function asesorLine(e: AsesorEntry, lang: Lang, home: { categoryId: string; subId: string; kind: LineKind }): Line {
  return {
    id: e.id,
    seriesId: e.id,
    monthKey: e.day.slice(0, 7),
    kind: home.kind,
    concept: e.concept || (lang === "en" ? "Quick entry" : "Asiento rápido"),
    amountMinor: e.minor,
    currency: e.cur,
    active: true,
    note: "Widget",
    categoryId: home.categoryId,
    subId: home.subId,
    recurring: false,
    storeId: "",
    providerId: "",
    productCode: "",
    productUrl: "",
    cadence: "",
    nextDue: "",
    aprBps: 0,
    balanceMinor: null,
    balanceCurrency: e.cur,
    icon: "",
    history: [],
    bookedOn: e.day,
  };
}

/** Archiva los asientos en el libro (idempotente por id, como ingestQuick). */
export function ingestAsesor(state: LedgerState, entries: AsesorEntry[], lang: Lang): LedgerState {
  let s = state;
  for (const e of entries) s = upsertLine(s, asesorLine(e, lang, resolveAsesorHome(s, e, lang)));
  return s;
}
