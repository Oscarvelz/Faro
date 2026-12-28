/**
 * La mitad del libro de la cola de PREGUNTAS del widget (Tiempo 2c; la
 * otra mitad es AsesorPreguntas en el shell): la pregunta se escribe o
 * se dicta en la tarjeta del widget sin abrir la app, espera en la cola
 * del shell y al abrir la app la recoge, la contesta contra el libro
 * vivo con el mismo motor de la caja (la llamada reducida que la propia
 * caja usa para re-preguntar desde el registro) y la escribe en el
 * registro de preguntas — de donde la foto del widget la lleva a la
 * torre en su cara de respuesta.
 *
 * El contrato del traspaso es el de la casa: peek mira sin vaciar, la
 * app confirma (ack) solo lo recogido. Recogido quiere decir dos cosas
 * honestas: contestada y registrada, o entregada en la caja del Asesor
 * cuando el motor necesita a la persona (una aclaración no se contesta
 * a ciegas: la pregunta se siembra en la caja, como si la hubiera
 * escrito allí). Lo mal formado no se confirma: se queda en la cola,
 * y la luciérnaga de la torre lo vigila si amaneció.
 */
import { answerBankQuestion } from "./ask2.ts";
import { entryFromResult } from "./askrecord.ts";
import { uid } from "./money.ts";
import type { ParseCtx } from "./textparse.ts";
import type { AskEntry, Lang, LedgerState } from "./types.ts";

export type WidgetPregunta = {
  id: string;
  q: string;
  /** Día local de la pregunta, YYYY-MM-DD. */
  day: string;
  /** Nacimiento, ISO. */
  at: string;
};

type Namer = Parameters<typeof answerBankQuestion>[3];

/** El día local en la forma de la caja (ask-box todayLocal): el motor
 *  lee «hoy» en la hora del teléfono, no en UTC. */
export function todayLocalOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Lo que el shell entrega (un JSON array como texto): solo entran las
 *  preguntas bien formadas, con id y texto utilizables. El resto no se
 *  confirma jamás: se queda en la cola del shell. */
export function parseWidgetPreguntas(raw: string): WidgetPregunta[] {
  if (!raw) return [];
  let arr: unknown;
  try { arr = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(arr)) return [];
  const out: WidgetPregunta[] = [];
  for (const x of arr) {
    if (!x || typeof x !== "object") continue;
    const e = x as Record<string, unknown>;
    if (typeof e.id !== "string" || e.id.length < 8) continue;
    if (typeof e.q !== "string" || !e.q.trim()) continue;
    out.push({
      id: e.id,
      q: e.q.trim(),
      day: typeof e.day === "string" ? e.day : "",
      at: typeof e.at === "string" ? e.at : "",
    });
  }
  return out;
}

/**
 * Contesta una pregunta del widget contra el libro vivo y devuelve la
 * entrada del registro, o null cuando el resultado no es una respuesta
 * registrable (el motor pide una aclaración, se abstiene o el trato es
 * social): entonces la pregunta no se finge contestada — el anfitrión
 * la siembra en la caja del Asesor y la persona la sigue allí.
 * El contexto de parseo es el de la caja, construido igual.
 */
export function answerWidgetPregunta(
  state: LedgerState,
  key: string,
  lang: Lang,
  names: Namer,
  q: string,
  now: Date,
): AskEntry | null {
  const today = todayLocalOf(now);
  const parseCtx: ParseCtx = {
    ledger: state,
    lang,
    today,
    display: state.settings.display ?? "USD",
    makeId: uid,
    now: now.toISOString(),
  };
  const r = answerBankQuestion(state, key, lang, names, q, parseCtx, today);
  return entryFromResult(q, r, now);
}
