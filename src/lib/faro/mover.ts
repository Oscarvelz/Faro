import { envelopeEventsOf, envelopesOf, liveEnvelopesOf, makeEvent, newEnvelopeId } from "./sobre";
import type { LedgerState } from "./types";

/**
 * MOVER TIPOS Y CLASES ENTRE CATEGORÍAS (orden de Oscar, 2026-12-20):
 * lo que el usuario crea se puede llevar a otra categoría sin
 * recrearlo. El tipo viaja entero — nombre, monto, clases y atadura
 * (la atadura mira a la estructura, no al plan, y no se rompe por el
 * viaje) — y las líneas asentadas a su nombre lo siguen: su destino
 * se reescribe al plan nuevo, para que la cuenta no se pierda. Si la
 * categoría de destino no tiene plan vivo, nace uno con las fechas
 * del plan de origen y el nombre de su categoría; su total es el
 * monto del tipo que llega. La clase viaja igual, a un tipo del plan
 * de destino. Todo queda en el registro de los dos planes.
 */

function rewriteLines(state: LedgerState, match: (envId: string, partId: string, subId?: string) => boolean, to: { envId: string; partId: string; subId?: string }): LedgerState["months"] {
  let touched = false;
  const months: LedgerState["months"] = {};
  for (const [mk, bucket] of Object.entries(state.months)) {
    months[mk] = {
      ...bucket,
      lines: bucket.lines.map((l) => {
        if (l.partRef && match(l.partRef.envId, l.partRef.partId, l.partRef.subId)) {
          touched = true;
          /* El destino nuevo manda en plan y tipo; la clase que la
           * línea ya nombraba se conserva cuando el viaje es del
           * tipo entero (to sin subId). */
          const subId = to.subId ?? l.partRef.subId;
          return { ...l, partRef: { envId: to.envId, partId: to.partId, ...(subId ? { subId } : {}) } };
        }
        return l;
      }),
    };
  }
  return touched ? months : state.months;
}

export function movePartToCategory(
  state: LedgerState,
  envId: string,
  partId: string,
  destCatId: string,
  destCatName: string,
  today: string,
): LedgerState {
  const src = envelopesOf(state).find((e) => e.id === envId);
  const part = src?.parts.find((p) => p.id === partId);
  if (!src || !part || src.categoryId === destCatId) return state;
  const dest = liveEnvelopesOf(state).find((e) => e.categoryId === destCatId && e.currency === src.currency);
  if (dest && dest.id === src.id) return state;
  const born = dest ?? {
    id: newEnvelopeId(),
    name: destCatName,
    categoryId: destCatId,
    totalMinor: part.amountMinor,
    currency: src.currency,
    from: src.from,
    to: src.to,
    parts: [part],
    state: "live" as const,
  };
  const envelopes = envelopesOf(state)
    .map((e) => {
      if (e.id === src.id) return { ...e, parts: e.parts.filter((p) => p.id !== partId) };
      if (dest && e.id === dest.id) return { ...e, parts: [...e.parts, part] };
      return e;
    })
    .concat(dest ? [] : [born]);
  const months = rewriteLines(state, (eId, pId) => eId === src.id && pId === partId, { envId: born.id, partId });
  const events = [
    ...envelopeEventsOf(state),
    ...(dest ? [] : [makeEvent(born, "created", { at: today })]),
    makeEvent(src, "part-removed", { at: today, partId, partName: part.name }),
    makeEvent(born, "part-added", { at: today, partId, partName: part.name, toMinor: part.amountMinor }),
  ];
  return { ...state, envelopes, months, envelopeEvents: events };
}

export function moveSubToPart(
  state: LedgerState,
  envId: string,
  partId: string,
  subId: string,
  destEnvId: string,
  destPartId: string,
  today: string,
): LedgerState {
  const src = envelopesOf(state).find((e) => e.id === envId);
  const part = src?.parts.find((p) => p.id === partId);
  const sub = part?.subs.find((x) => x.id === subId);
  const dest = envelopesOf(state).find((e) => e.id === destEnvId);
  const destPart = dest?.parts.find((p) => p.id === destPartId);
  if (!src || !part || !sub || !dest || !destPart) return state;
  if (dest.id === src.id && destPartId === partId) return state;
  const envelopes = envelopesOf(state).map((e) => {
    if (e.id === src.id && e.id === dest.id) {
      return {
        ...e,
        parts: e.parts.map((p) => {
          if (p.id === partId) return { ...p, subs: p.subs.filter((x) => x.id !== subId) };
          if (p.id === destPartId) return { ...p, subs: [...p.subs, sub] };
          return p;
        }),
      };
    }
    if (e.id === src.id) return { ...e, parts: e.parts.map((p) => (p.id === partId ? { ...p, subs: p.subs.filter((x) => x.id !== subId) } : p)) };
    if (e.id === dest.id) return { ...e, parts: e.parts.map((p) => (p.id === destPartId ? { ...p, subs: [...p.subs, sub] } : p)) };
    return e;
  });
  const months = rewriteLines(
    state,
    (eId, pId, sId) => eId === src.id && pId === partId && sId === subId,
    { envId: dest.id, partId: destPartId, subId },
  );
  const events = [
    ...envelopeEventsOf(state),
    makeEvent(src, "part-removed", { at: today, partId, partName: part.name, subId, subName: sub.name }),
    makeEvent(dest, "part-added", { at: today, partId: destPartId, partName: destPart.name, subId, subName: sub.name, toMinor: sub.amountMinor }),
  ];
  return { ...state, envelopes, months, envelopeEvents: events };
}
