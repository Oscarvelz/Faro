/**
 * Credit cards (1.3.107): "el crédito es una forma de préstamo". Cards live under Debo → Préstamos → Tarjetas.
 * - A card's balance comes from dated readings (`snaps`: a screenshot of the bank app read on the device, or a manual
 *   update), kept forever, oldest first. The trend, the sparkline and "creciendo/bajando" read them.
 * - Paying a card ("Abonar") is a TRANSFER line (xfer, inactive, `cardId`), never spending: every purchase made with the
 *   card was already logged as an expense, so counting the payment too would count the same money twice. The payment
 *   lowers the card's balance until the next reading (a reading saved after it already includes it: `seen`).
 * - Presets (Chase Freedom Unlimited, Wells Fargo Active Cash, PayPal Cashback World Mastercard) are virtual: names,
 *   marks and colours only, never numbers. A preset is stored only once the user gives it data; removing one is
 *   remembered in `cardsOff` (synced, backed up, sample mode has its own ledger). Restore brings them back.
 * Pure: no DOM. Amounts in minor units of the card's currency.
 */
import { convertMinor, normCurrency } from "./money";
import { ISO_DAY, isRealDay, todayIso } from "./loans";
import type { CardSnap, CreditCard, Currency, LedgerState, Line, RewardSnap } from "./types";

export const CARD_PRESETS: { id: string; name: string; issuer: string; mark: string; color: string; network: string; manualOnly?: boolean }[] = [
  { id: "chase", name: "Chase Freedom Unlimited", issuer: "Chase", mark: "chase", color: "#117aca", network: "visa", manualOnly: true },
  { id: "wellsfargo", name: "Wells Fargo Active Cash", issuer: "Wells Fargo", mark: "wellsfargo", color: "#d71e28", network: "visa" },
  { id: "paypal", name: "PayPal Cashback World Mastercard", issuer: "PayPal", mark: "paypal", color: "#003087", network: "mastercard" },
];

/** Generic art styles for any other card (with the user's colour). */
export const ART_STYLES = ["wave", "band", "glow", "plain"] as const;
/** The art a card shows: its own choice, else its issuer's, else "wave". */
export function artOf(c: Pick<CreditCard, "art" | "mark">): string {
  if (c.art) return c.art;
  return c.mark === "chase" || c.mark === "wellsfargo" || c.mark === "paypal" ? c.mark : "wave";
}
/** Network a text names (Visa, Mastercard, Amex, Discover) or "". */
export function networkIn(text: string): string {
  return /\bvisa\b/i.test(text) ? "visa" : /master\s*card|masterca|world elite|\bworld\b/i.test(text) ? "mastercard" : /amex|american express/i.test(text) ? "amex" : /discover/i.test(text) ? "discover" : "";
}

/** Issuers the reader and the marks know (any other bank works too: generic mark, name match). */
export const ISSUERS: { mark: string; name: string; color: string; ink: string; mono: string; words: RegExp }[] = [
  { mark: "chase", name: "Chase", color: "#117aca", ink: "#ffffff", mono: "C", words: /\bchase\b|freedom (unlimited|flex)|sapphire/i },
  { mark: "wellsfargo", name: "Wells Fargo", color: "#d71e28", ink: "#ffcd41", mono: "WF", words: /wells\s*fargo|active cash|autograph|reflect/i },
  { mark: "paypal", name: "PayPal", color: "#003087", ink: "#4fc3f7", mono: "P", words: /pay\s*pal|cashback world/i },
  { mark: "capitalone", name: "Capital One", color: "#004879", ink: "#ffffff", mono: "C1", words: /capital\s*one|quicksilver|savor|venture/i },
  { mark: "discover", name: "Discover", color: "#ff6000", ink: "#ffffff", mono: "D", words: /\bdiscover\b/i },
  { mark: "amex", name: "American Express", color: "#2e77bc", ink: "#ffffff", mono: "AX", words: /american express|\bamex\b|blue cash/i },
  { mark: "citi", name: "Citi", color: "#056dae", ink: "#ffffff", mono: "citi", words: /\bciti(bank)?\b|double cash|custom cash/i },
  { mark: "bofa", name: "Bank of America", color: "#e31837", ink: "#ffffff", mono: "BA", words: /bank of america|\bbofa\b/i },
  { mark: "apple", name: "Apple Card", color: "#1d1d1f", ink: "#ffffff", mono: "A", words: /apple card/i },
  /* OLA 834: los quince también en las marcas, con la misma clave
   * cerrada del selector de cuentas. Goldman deja de caer en Apple:
   * es su propio banco. */
  { mark: "usbank", name: "U.S. Bank", color: "#0c2074", ink: "#ffffff", mono: "US", words: /u\.?s\.?\s*bank|altitude (go|connect)|cash\+|smartly/i },
  { mark: "pnc", name: "PNC", color: "#f58025", ink: "#ffffff", mono: "PNC", words: /\bpnc\b|cash unlimited/i },
  { mark: "truist", name: "Truist", color: "#2e1a47", ink: "#ffffff", mono: "T", words: /\btruist\b|enjoy (cash|beyond|travel)/i },
  { mark: "td", name: "TD Bank", color: "#00a651", ink: "#ffffff", mono: "TD", words: /\btd( bank)?\b|double up/i },
  { mark: "goldmansachs", name: "Goldman Sachs", color: "#7399c6", ink: "#ffffff", mono: "GS", words: /goldman( sachs)?/i },
  { mark: "citizens", name: "Citizens", color: "#00945e", ink: "#ffffff", mono: "C", words: /\bcitizens\b|summit( reserve)?/i },
];

export const issuerOf = (mark: string) => ISSUERS.find((i) => i.mark === mark);

/** The issuer a free text names ("WELLS FARGO ACTIVE CASH VISA") or "". */
export function issuerIn(text: string): string {
  return ISSUERS.find((i) => i.words.test(text))?.mark ?? "";
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : undefined);

function normalizeSnap(s: CardSnap): CardSnap | null {
  if (!s || typeof s.balanceMinor !== "number" || typeof s.on !== "string" || !ISO_DAY.test(s.on)) return null;
  return {
    on: s.on, at: typeof s.at === "string" ? s.at : `${s.on}T12:00:00.000Z`, balanceMinor: Math.round(s.balanceMinor),
    ...(num(s.availMinor) !== undefined ? { availMinor: num(s.availMinor) } : {}),
    ...(num(s.limitMinor) !== undefined ? { limitMinor: num(s.limitMinor) } : {}),
    ...(num(s.minMinor) !== undefined ? { minMinor: num(s.minMinor) } : {}),
    ...(num(s.statementMinor) !== undefined ? { statementMinor: num(s.statementMinor) } : {}),
    ...(typeof s.dueOn === "string" && ISO_DAY.test(s.dueOn) ? { dueOn: s.dueOn } : {}),
    ...(num(s.aprBps) ? { aprBps: num(s.aprBps) } : {}),
    src: s.src === "shot" ? "shot" : "manual",
    ...(num(s.lastPayMinor) !== undefined ? { lastPayMinor: num(s.lastPayMinor) } : {}),
    ...(typeof s.lastPayOn === "string" && ISO_DAY.test(s.lastPayOn) ? { lastPayOn: s.lastPayOn } : {}),
    ...(Array.isArray(s.notes) && s.notes.length ? { notes: s.notes.filter((n) => n && typeof n.label === "string" && typeof n.text === "string").map((n) => ({ label: n.label.slice(0, 60), text: n.text.slice(0, 40) })) } : {}),
    ...(Array.isArray(s.seen) && s.seen.length ? { seen: s.seen.filter((x) => typeof x === "string") } : {}),
  };
}

function normalizeRw(s: RewardSnap): RewardSnap | null {
  if (!s || typeof s.on !== "string" || !ISO_DAY.test(s.on)) return null;
  const amount = num(s.amountMinor);
  const points = num(s.points);
  const earned = num(s.earnedMinor);
  if (amount === undefined && points === undefined && earned === undefined && s.src !== "redeem") return null;
  return {
    on: s.on, at: typeof s.at === "string" ? s.at : `${s.on}T12:00:00.000Z`,
    ...(amount !== undefined ? { amountMinor: Math.max(0, amount) } : {}),
    ...(points !== undefined ? { points: Math.max(0, points) } : {}),
    ...(earned !== undefined ? { earnedMinor: Math.max(0, earned), earnedSpan: s.earnedSpan === "life" ? "life" : "year" } : {}),
    src: s.src === "shot" ? "shot" : s.src === "redeem" ? "redeem" : "manual",
    ...(s.src === "redeem" && num(s.redeemed) ? { redeemed: num(s.redeemed) } : {}),
    ...(s.src === "redeem" && (s.how === "credit" || s.how === "deposit") ? { how: s.how } : {}),
    ...(typeof s.lineId === "string" && s.lineId ? { lineId: s.lineId } : {}),
  };
}

export function normalizeCard(c: CreditCard): CreditCard {
  const rw = (Array.isArray(c.rw) ? c.rw : []).map(normalizeRw).filter((s): s is RewardSnap => !!s).sort((a, b) => a.on.localeCompare(b.on) || a.at.localeCompare(b.at));
  return {
    id: String(c.id),
    name: typeof c.name === "string" ? c.name : "",
    issuer: typeof c.issuer === "string" ? c.issuer : "",
    mark: typeof c.mark === "string" ? c.mark : "",
    color: typeof c.color === "string" && /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : "#5b6b78",
    ...(typeof c.art === "string" && c.art ? { art: c.art } : {}),
    ...(typeof c.network === "string" && c.network ? { network: c.network } : {}),
    last4: typeof c.last4 === "string" ? c.last4.replace(/\D/g, "").slice(-4) : "",
    currency: normCurrency(c.currency, "USD"),
    limitMinor: typeof c.limitMinor === "number" && c.limitMinor > 0 ? Math.round(c.limitMinor) : null,
    dueDay: typeof c.dueDay === "number" && c.dueDay >= 1 && c.dueDay <= 31 ? Math.round(c.dueDay) : 0,
    aprBps: typeof c.aprBps === "number" && c.aprBps > 0 ? Math.round(c.aprBps) : 0,
    ...(typeof c.promoUntil === "string" && ISO_DAY.test(c.promoUntil) ? { promoUntil: c.promoUntil } : {}),
    autopay: c.autopay === true ? true : c.autopay === false ? false : null,
    rewards: typeof c.rewards === "string" ? c.rewards : "",
    ...(c.manualOnly ? { manualOnly: true } : {}),
    snaps: (Array.isArray(c.snaps) ? c.snaps : []).map(normalizeSnap).filter((s): s is CardSnap => !!s).sort((a, b) => a.on.localeCompare(b.on) || a.at.localeCompare(b.at)),
    ...(rw.length ? { rw } : {}),
    ...(c.preset ? { preset: String(c.preset) } : {}),
    ...(c.archived ? { archived: true, archivedOn: c.archivedOn ?? "" } : {}),
  };
}

export function presetCard(id: string, currency: Currency = "USD"): CreditCard | null {
  const p = CARD_PRESETS.find((x) => x.id === id);
  if (!p) return null;
  return normalizeCard({ id: `card-${p.id}`, name: p.name, issuer: p.issuer, mark: p.mark, color: p.color, network: p.network, last4: "", currency, limitMinor: null, dueDay: 0, aprBps: 0, autopay: null, rewards: "", manualOnly: p.manualOnly, snaps: [], preset: p.id });
}

/** Stored cards only (archived too). */
export function storedCards(state: LedgerState | null | undefined): CreditCard[] {
  return Array.isArray(state?.cards) ? state!.cards!.filter((c) => c && typeof c.id === "string").map(normalizeCard) : [];
}

/** Every card on screen: stored ones (not archived) plus the presets not removed and not stored yet, in a stable order. */
export function cardsOf(state: LedgerState | null | undefined): CreditCard[] {
  const stored = storedCards(state);
  const off = new Set(state?.cardsOff ?? []);
  const out: CreditCard[] = [];
  for (const p of CARD_PRESETS) {
    const have = stored.find((c) => c.preset === p.id);
    if (have) { if (!have.archived && !off.has(p.id)) out.push(have); continue; }
    if (off.has(p.id)) continue;
    const fresh = presetCard(p.id);
    if (fresh) out.push(fresh);
  }
  for (const c of stored) if (!c.preset && !c.archived) out.push(c);
  return out;
}

/** The person's OWN cards: the stored ones, not archived and not switched
 * off. This is the list a question about "your card" may name: the virtual
 * presets inside cardsOf are the screen's catalogue (they exist so the
 * person can give one data), not cards the book says the person has: a
 * preset only becomes theirs once it is stored (putCard), and from then on
 * it is in this list like any other stored card. */
export function cardsOwned(state: LedgerState | null | undefined): CreditCard[] {
  const off = new Set(state?.cardsOff ?? []);
  return storedCards(state).filter((c) => !c.archived && !(c.preset && off.has(c.preset)));
}

/** Presets that Restore would bring back (removed, or archived after removal). */
export function presetsOff(state: LedgerState | null | undefined): string[] {
  const shown = new Set(cardsOf(state).map((c) => c.preset).filter(Boolean));
  return CARD_PRESETS.map((p) => p.id).filter((id) => !shown.has(id));
}

/** Writes a card (a preset becomes stored the first time it gets data or an edit). */
export function putCard(state: LedgerState, card: CreditCard): LedgerState {
  const c = normalizeCard(card);
  const list = storedCards(state);
  const i = list.findIndex((x) => x.id === c.id);
  const next = i >= 0 ? list.map((x, j) => (j === i ? c : x)) : [...list, c];
  const off = c.preset ? (state.cardsOff ?? []).filter((x) => x !== c.preset) : state.cardsOff;
  return { ...state, cards: next, ...(off ? { cardsOff: off } : {}) };
}

/** Ola 11 (G11-2): los campos gobernados de la ficha y su llave en el
 * borrador de CardForm (campo de la tarjeta ← llave del borrador). El
 * guardado de la forma FUSIONA contra el registro vigente, como la raíz
 * de LineForm: un campo cuyo texto en el borrador es exactamente el que
 * la forma nació leyendo (la mano no lo tocó en esta sesión) se lee del
 * registro VIVO al guardar, no de la foto nacida o aparcada. Antes,
 * save() componía el registro entero desde el borrador y putCard lo
 * reemplazaba: editar solo el nombre en una pestaña borraba la tasa que
 * otra pestaña acababa de fijar, en silencio. Lo que no vive en el
 * borrador (snaps, rw, preset, archivado) ni siquiera pasa por aquí:
 * viaja en la base viva sobre la que el candidato se compone. */
export const CARD_DRAFT_MAP: ReadonlyArray<readonly [keyof CreditCard, string]> = [
  ["name", "name"], ["issuer", "issuer"], ["mark", "mark"], ["color", "color"], ["art", "art"],
  ["network", "network"], ["last4", "last4"], ["aprBps", "apr"], ["promoUntil", "promo"],
  ["limitMinor", "limit"], ["dueDay", "dueDay"], ["autopay", "autopay"], ["rewards", "rewards"],
];

/** Ola 12 (F5): los campos DERIVADOS de la ficha y su campo fuente. La
 * red no tiene campo propio en la forma: el candidato la deriva del
 * nombre (`networkIn(name)` en proceed). Si la fusión la tratara como un
 * campo más, un renombre a un nombre clasificable perdería la red que el
 * propio renombre deriva — la fusión descartaba en silencio el fruto del
 * campo que la mano SÍ tocó.
 * Ola 13 (OBS-G13-1, la trampa se cierra hoy): el EMISOR también se deriva
 * en la fuente — `proceed` compone `issuer: d.issuer || issuerOf(mark)?.name`
 * cuando el texto del emisor va vacío: el emisor nace de la MARCA. Hoy la
 * marca no tiene selector en edición, así que el par duerme; el día que
 * nazca ese selector, tocar la marca sin tocar el emisor debe arrastrar el
 * emisor derivado del candidato, no resucitar el de lo vivo. */
export const CARD_DERIVED_FROM: ReadonlyArray<readonly [keyof CreditCard, keyof CreditCard]> = [
  ["network", "name"],
  ["issuer", "mark"],
];

export function fuseCardDraft(live: CreditCard, candidate: CreditCard, draft: Record<string, string>, born: Record<string, string>): CreditCard {
  const next: CreditCard = { ...candidate };
  for (const [field, key] of CARD_DRAFT_MAP) {
    if (draft[key] === born[key]) (next as Record<string, unknown>)[field] = live[field];
  }
  // Ola 12 (F5): un campo derivado sigue el testigo de su campo FUENTE —
  // si la fuente fue tocada y el derivado no (no tiene mano propia), el
  // valor derivado del candidato entra; no se lee de lo vivo.
  const keyOf = new Map(CARD_DRAFT_MAP.map(([field, key]) => [field, key] as const));
  for (const [derived, source] of CARD_DERIVED_FROM) {
    const dKey = keyOf.get(derived);
    const sKey = keyOf.get(source);
    if (!dKey || !sKey) continue;
    if (draft[sKey] !== born[sKey] && draft[dKey] === born[dKey]) {
      (next as Record<string, unknown>)[derived] = candidate[derived];
    }
  }
  return next;
}

/** Card payment lines (transfers with cardId), oldest first. */
export function cardPays(state: LedgerState, id: string): Line[] {
  const out: Line[] = [];
  for (const bucket of Object.values(state.months)) for (const line of bucket.lines) if (line.cardId === id) out.push(line);
  return out.sort((a, b) => (a.bookedOn || a.monthKey).localeCompare(b.bookedOn || b.monthKey));
}

/**
 * Remove a card. One with readings or payments is archived (its history is never lost; Restore brings a preset back
 * with it); one without data is dropped. A preset is remembered in cardsOff either way.
 */
export function dropCard(state: LedgerState, id: string, today = todayIso()): LedgerState {
  const card = cardsOf(state).find((c) => c.id === id) ?? storedCards(state).find((c) => c.id === id);
  if (!card) return state;
  const keep = card.snaps.length > 0 || (card.rw?.length ?? 0) > 0 || cardPays(state, id).length > 0;
  const stored = storedCards(state);
  const cards = keep
    ? (stored.some((c) => c.id === id) ? stored.map((c) => (c.id === id ? { ...c, archived: true, archivedOn: today } : c)) : [...stored, { ...card, archived: true, archivedOn: today }])
    : stored.filter((c) => c.id !== id);
  const cardsOff = card.preset ? [...new Set([...(state.cardsOff ?? []), card.preset])] : state.cardsOff;
  return { ...state, cards, ...(cardsOff ? { cardsOff } : {}) };
}

/**
 * ONE card back from its archive (el Archivo universal): the same per-card transform
 * restorePresets applies to every preset at once — `archived` cleared — and, for a preset,
 * its id leaves `cardsOff` (only its own; restorePresets clears the whole list because it
 * brings them all back). An archived user card had no other door back: the Tarjetas group
 * never lists it. Same item, two doors — the transform is the area's own.
 */
export function restoreCard(state: LedgerState, id: string): LedgerState {
  const stored = storedCards(state);
  const card = stored.find((c) => c.id === id);
  if (!card || !card.archived) return state;
  const cards = stored.map((c) => (c.id === id ? { ...c, archived: undefined, archivedOn: undefined } : c));
  const cardsOff = card.preset ? (state.cardsOff ?? []).filter((p) => p !== card.preset) : state.cardsOff;
  return { ...state, cards: cards.map(normalizeCard), ...(cardsOff ? { cardsOff } : {}) };
}

/** Ola 14 (Guardián G14-5): la existencia de una tarjeta en TRES estados,
 * con UNA sola pregunta para quien la pregunte — la forma al guardar y su
 * commit al componer leen la misma respuesta del mismo libro. Antes cada
 * puerta preguntaba a un testigo distinto: save() al prop del render
 * (que solo sabe que la tarjeta salió de la cara) y proceed() al estado
 * del commit (storedCards primero) — y disentían justo en el caso que
 * importa: el preset con historial que «Empezar de cero» ARCHIVA (no
 * destruye: su texto promete «Restaurar la trae de vuelta») salía de
 * cardsOf, la forma anunciaba «esta tarjeta ya no existe… sin su
 * historial» — mentira — y «guardar como nueva» forjaba una duplicada
 * destinada a convivir con la original restaurada, sin una palabra.
 * - "alive": guardada y visible, o el preset virtual de cardsOf.
 * - "archived": guardada con `archived` — vive en el Archivo, con su
 *   historial; componer sobre ella en silencio la desarchivaría de
 *   facto, así que el commit tampoco funde: la palabra es de la persona.
 * - "gone": no hay registro en ninguna casa — el fantasma verdadero. */
export type CardExistence = "alive" | "archived" | "gone";
export function cardExistence(state: LedgerState | null | undefined, id: string | undefined): CardExistence {
  if (!id) return "gone";
  const stored = storedCards(state).find((c) => c.id === id);
  if (stored) return stored.archived ? "archived" : "alive";
  return cardsOf(state).some((c) => c.id === id) ? "alive" : "gone";
}

/** "Empezar de cero": every preset off in one step (their history archived, restorable). User cards stay. */
export function dropPresets(state: LedgerState, today = todayIso()): LedgerState {
  return cardsOf(state).filter((c) => c.preset).reduce((s, c) => dropCard(s, c.id, today), state);
}

/** RotateCcw: presets come back, with their history when they had any. */
export function restorePresets(state: LedgerState): LedgerState {
  // Ola 19 (G19-3): sin ninguna preset archivada y sin la marca
  // cardsOff, no hay nada que restaurar — identidad, y la puerta
  // guardada de su sitio no deja marco.
  if (state.cardsOff === undefined && !storedCards(state).some((c) => c.preset && c.archived)) return state;
  const cards = storedCards(state).map((c) => (c.preset && c.archived ? { ...c, archived: undefined, archivedOn: undefined } : c));
  const { cardsOff: _drop, ...rest } = state;
  return { ...(rest as LedgerState), cards: cards.map(normalizeCard) };
}

/* ---------- figures ---------- */

const payDay = (l: Line) => l.bookedOn || `${l.monthKey}-01`;

/** Payments that the latest reading does not include yet: dated on/after it and not seen when it was saved. */
function paidSince(state: LedgerState, card: CreditCard, snap: CardSnap | undefined, until?: string): number {
  return cardPays(state, card.id).reduce((s, l) => {
    const d = payDay(l);
    if (until && d > until) return s;
    if (snap && (d < snap.on || snap.seen?.includes(l.id))) return s;
    return s + convertMinor(l.amountMinor, l.currency, card.currency, state.settings.rateE4);
  }, 0);
}

export type CardFigures = {
  known: boolean;
  balance: number;
  limit: number | null;
  avail: number | null;
  /** 0–1+ (balance / limit), null when no limit is known. */
  util: number | null;
  min: number | null;
  dueOn: string;
  last: CardSnap | null;
  /** Change since the previous reading on another day (positive = the debt grew). */
  delta: number | null;
  since: string;
  paid: number;
};

/** The day of the next payment: the bank's date when it is still ahead, else the card's due day. */
export function nextDue(card: CreditCard, last: CardSnap | null, today = todayIso()): string {
  if (last?.dueOn && last.dueOn >= today) return last.dueOn;
  if (!card.dueDay) return "";
  const t = new Date(`${today}T12:00:00`);
  for (let k = 0; k < 2; k++) {
    const y = t.getFullYear(), m = t.getMonth() + k;
    const last = new Date(y, m + 1, 0).getDate();
    const d = new Date(y, m, Math.min(card.dueDay, last), 12);
    const iso = todayIso(d);
    if (iso >= today) return iso;
  }
  return "";
}

/**
 * The due date that has already passed for the current cycle, when it has (1.3.147): the bank's own
 * date from the latest reading wins; only when the reading carries none does the card's due day
 * (this month's, already past) speak. Empty when nothing is past due.
 */
function pastDueOn(card: CreditCard, last: CardSnap | null, today: string): string {
  if (last?.dueOn) return last.dueOn < today ? last.dueOn : "";
  if (!card.dueDay) return "";
  const t = new Date(`${today}T12:00:00`);
  const lastDay = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  const d = todayIso(new Date(t.getFullYear(), t.getMonth(), Math.min(card.dueDay, lastDay), 12));
  return d < today ? d : "";
}

export function cardFigures(state: LedgerState, card: CreditCard, today = todayIso()): CardFigures {
  const last = card.snaps[card.snaps.length - 1] ?? null;
  // 1.3.147: payments count up to today — a payment dated next month no longer lowers today's balance.
  const paid = last ? paidSince(state, card, last, today) : 0;
  const balance = last ? Math.max(0, last.balanceMinor - paid) : 0;
  const limit = card.limitMinor ?? last?.limitMinor ?? (last && last.availMinor != null ? last.balanceMinor + last.availMinor : null);
  const avail = limit != null ? Math.max(0, limit - balance) : null;
  const prev = last ? [...card.snaps].reverse().find((s) => s.on < last.on) ?? null : null;
  // 1.3.147 (closes the 1.3.146 caveat): an unpaid card past its due date surfaces that PAST date as
  // dueOn instead of rolling forward to the next cycle, so the widget and the notifications can call
  // it overdue. A payment since the reading that covers the bank's minimum covers the cycle and the
  // forward behavior returns; a paid-off card is never overdue.
  let dueOn = nextDue(card, last, today);
  if (last && balance > 0) {
    const past = pastDueOn(card, last, today);
    const covered = last.minMinor != null && paid >= last.minMinor;
    if (past && !covered) dueOn = past;
  }
  return {
    known: !!last, balance, limit, avail,
    util: limit && limit > 0 ? balance / limit : null,
    min: last?.minMinor ?? null,
    dueOn,
    last, paid,
    delta: last && prev ? last.balanceMinor - prev.balanceMinor : null,
    since: prev?.on ?? "",
  };
}

/** Balance at the end of a day (for the debt chart): the last reading on/before it minus payments after it up to that day. */
export function cardBalanceAt(state: LedgerState, card: CreditCard, day: string): number {
  if (card.archived && card.archivedOn && card.archivedOn <= day) return 0;
  const snap = [...card.snaps].reverse().find((s) => s.on <= day);
  if (!snap) return 0;
  return Math.max(0, snap.balanceMinor - paidSince(state, card, snap, day));
}

/** Totals of the cards on screen, in the view currency. */
export function cardTotals(state: LedgerState | null | undefined, today = todayIso()) {
  const zero = { count: 0, known: 0, balance: 0, limit: 0, avail: 0, min: 0, util: null as number | null, limited: 0 };
  if (!state) return zero;
  const { display, rateE4 } = state.settings;
  const v = (m: number, c: Currency) => convertMinor(m, c, display, rateE4);
  const acc = cardsOf(state).reduce((a, c) => {
    const f = cardFigures(state, c, today);
    if (!f.known) return { ...a, count: a.count + 1 };
    return {
      ...a, count: a.count + 1, known: a.known + 1, balance: a.balance + v(f.balance, c.currency),
      limit: a.limit + (f.limit ? v(f.limit, c.currency) : 0), limited: a.limited + (f.limit ? v(f.balance, c.currency) : 0),
      avail: a.avail + (f.avail ? v(f.avail, c.currency) : 0), min: a.min + (f.min ? v(f.min, c.currency) : 0),
    };
  }, zero);
  return { ...acc, util: acc.limit > 0 ? acc.limited / acc.limit : null };
}

/* ---------- writing ---------- */

export type CardUpdate = { lastPayMinor?: number | null; lastPayOn?: string; notes?: { label: string; text: string }[]; aprBps?: number | null; balanceMinor: number; availMinor?: number | null; limitMinor?: number | null; minMinor?: number | null; dueOn?: string; statementMinor?: number | null; last4?: string; autopay?: boolean | null; on?: string; src: "shot" | "manual" };

/** Stores one reading (never replaces an older one; an identical repeat on the same day is skipped).
 * Ola 15 (Guardián G15-2): una lectura NUNCA desarchiva. La escritura
 * conserva el `archived` que el registro trae — antes el put escribía
 * `archived: undefined` y TODA lectura (la forma de actualización, el
 * guardado del escaneo, el aplicador por lotes) resucitaba la tarjeta
 * archivada por efecto lateral, en silencio, contra la doctrina del
 * fantasma: desarchivar viaja solo por sus puertas nombradas
 * (restoreCard, restorePresets, la ruta restore-save de commitDraft). La
 * lectura sobre una archivada cae en el Archivo, con su historial, y la
 * tarjeta se queda donde la persona la dejó. */
export function addReading(state: LedgerState, cardId: string, u: CardUpdate, today = todayIso(), now = new Date().toISOString()): LedgerState {
  const card = cardsOf(state).find((c) => c.id === cardId) ?? storedCards(state).find((c) => c.id === cardId);
  if (!card || !Number.isFinite(u.balanceMinor) || u.balanceMinor < 0) return state;
  const on = u.on && ISO_DAY.test(u.on) ? u.on : today;
  const snap = normalizeSnap({
    on, at: now, balanceMinor: u.balanceMinor, src: u.src,
    ...(u.availMinor != null ? { availMinor: u.availMinor } : {}),
    ...(u.limitMinor != null ? { limitMinor: u.limitMinor } : {}),
    ...(u.minMinor != null ? { minMinor: u.minMinor } : {}),
    ...(u.statementMinor != null ? { statementMinor: u.statementMinor } : {}),
    ...(u.dueOn ? { dueOn: u.dueOn } : {}),
    ...(u.aprBps ? { aprBps: u.aprBps } : {}),
    ...(u.lastPayMinor != null ? { lastPayMinor: u.lastPayMinor } : {}),
    ...(u.lastPayOn ? { lastPayOn: u.lastPayOn } : {}),
    ...(u.notes?.length ? { notes: u.notes } : {}),
    // PREJUDICE PJ-3: a reading can only include payments dated on or before ITS OWN date.
    // The old list marked every payment that existed at save time — readings are backdated
    // by nature (a Nov 1 statement saved Nov 16), so a Nov 10 payment was swallowed as
    // "already included" and the balance stayed too high until the next reading.
    seen: cardPays(state, card.id).filter((l) => payDay(l) <= on).map((l) => l.id),
  })!;
  const last = card.snaps[card.snaps.length - 1];
  const same = last && last.on === snap.on && last.balanceMinor === snap.balanceMinor && last.availMinor === snap.availMinor && last.minMinor === snap.minMinor && last.limitMinor === snap.limitMinor && last.dueOn === snap.dueOn;
  const snaps = same ? card.snaps : [...card.snaps, snap];
  const dueDay = snap.dueOn ? Number(snap.dueOn.slice(8, 10)) : card.dueDay;
  return putCard(state, {
    ...card, snaps, dueDay,
    ...(u.last4 && /^\d{4}$/.test(u.last4) ? { last4: u.last4 } : {}),
    ...(u.autopay != null ? { autopay: u.autopay } : {}),
    ...(u.aprBps && u.aprBps > 0 ? { aprBps: u.aprBps } : {}),
  });
}

/** "Abonar": a transfer line toward the card (inactive xfer, so it never counts as spending), in the card's currency.
 * `src` (paso 4, 2026-11-26): lo que salió de la cuenta origen cuando el
 * abono se oyó en otra moneda; se guarda en los campos opcionales de la
 * línea y los lectores lo toleran ausente. */
export function payCard(state: LedgerState, cardId: string, amountMinor: number, date: string, id: string, label: string, src?: { minor: number; currency: Currency }): LedgerState {
  const card = cardsOf(state).find((c) => c.id === cardId) ?? storedCards(state).find((c) => c.id === cardId);
  if (!card || amountMinor <= 0) return state;
  const day = isRealDay(date) ? date : todayIso();
  const line: Line = {
    id, seriesId: id, monthKey: day.slice(0, 7), kind: "expense-variable", concept: `${label} · ${card.name}`, amountMinor, currency: card.currency,
    active: false, note: "", categoryId: "", subId: "", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "",
    cadence: "", nextDue: "", aprBps: card.aprBps, balanceMinor: null, balanceCurrency: card.currency, icon: "CreditCard", history: [],
    bookedOn: day, xfer: true, cardId,
    ...(src ? { srcMinor: src.minor, srcCurrency: src.currency } : {}),
  };
  const bucket = state.months[line.monthKey] ?? { lines: [] };
  const withLine = { ...state, months: { ...state.months, [line.monthKey]: { lines: [...bucket.lines, line] } } };
  // A preset paid before any reading becomes stored so the payment has its card.
  return storedCards(withLine).some((c) => c.id === card.id) ? withLine : putCard(withLine, card);
}

/** When a card has no APR yet the plan estimates with a typical card rate and says so. */
export const APR_GUESS_BPS = 2400;

/** Whole months from today until a promo 0% ends (0 when none or past). */
export function promoMonths(promoUntil: string | undefined, today = todayIso()): number {
  if (!promoUntil || promoUntil <= today) return 0;
  const a = new Date(`${today}T12:00:00`), b = new Date(`${promoUntil}T12:00:00`);
  return Math.max(0, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0));
}

/** Interest a card costs this month at its rate (0 inside a promo), in the card's currency. */
export function cardMonthlyInterest(card: CreditCard, balance: number, today = todayIso()): number {
  if (promoMonths(card.promoUntil, today) > 0) return 0;
  return Math.round((balance * (card.aprBps || APR_GUESS_BPS)) / (10000 * 12));
}

/** Card line in the payoff plan (view currency): revolving interest on what is left, its minimum payment. */
export function cardPlanDebts(state: LedgerState | null | undefined, today = todayIso()) {
  if (!state) return [];
  const { display, rateE4 } = state.settings;
  return cardsOf(state).map((c) => {
    const f = cardFigures(state, c, today);
    const left = convertMinor(f.balance, c.currency, display, rateE4);
    const apr = c.aprBps || APR_GUESS_BPS;
    const free = promoMonths(c.promoUntil, today);
    // A minimum the bank showed; else the usual floor (1% + interest, at least $25, never above the balance).
    const est = Math.max(convertMinor(2500, "USD", display, rateE4), Math.round(left * 0.01 + (free ? 0 : (left * apr) / (10000 * 12))));
    const min = Math.min(left, f.min != null && f.min > 0 ? convertMinor(f.min, c.currency, display, rateE4) : est);
    return {
      id: c.id, name: c.name, left, asentado: { [c.currency]: f.balance }, monthlyInterest: free ? 0 : Math.round((left * apr) / (10000 * 12)), aprBps: apr, revolving: true, min, card: true,
      minGuess: !(f.min != null && f.min > 0), aprGuess: !c.aprBps, freeMonths: free,
    };
  }).filter((d) => d.left > 0);
}

/** Utilization advice level: under 10% great, under 30% fine, under 50% high, else very high. */
export function utilLevel(util: number | null): "none" | "great" | "ok" | "high" | "max" {
  if (util == null) return "none";
  if (util < 0.1) return "great";
  if (util < 0.3) return "ok";
  if (util < 0.5) return "high";
  return "max";
}

/** What would bring utilization under 30% (view currency), 0 when already under. */
export function toThirty(balance: number, limit: number): number {
  return limit > 0 ? Math.max(0, balance - Math.floor(limit * 0.3)) : 0;
}

/* ---------- rewards (1.3.109) ---------- */
/*
 * A card's rewards (cash back) are money the bank holds for the user: an ASSET, counted on the "Me deben" side and in the
 * Balance neto, never subtracted from the card debt. Every update is a dated reading (`rw`), like the balance readings.
 * Canjear (redeem) never counts twice:
 * - statement credit: a transfer line toward the card (xfer, inactive, cardId + rwCard) lowers the card balance, and the
 *   rewards reading drops by the same amount. Asset and debt fall together; nothing is spending or income.
 * - deposit to the bank: an income line (rwCard) and the rewards reading drops by the same amount. The money moves from
 *   "rewards" to "income"; Estudio counts rewards when they are EARNED (reading increases), so it skips these lines.
 */

export type RewardsNow = { known: boolean; amount: number; points: number | null; on: string; last: RewardSnap | null };

/** The card's rewards today (card currency): the latest money reading (a redemption counts), points as a note. */
export function rewardsOf(card: Pick<CreditCard, "rw">): RewardsNow {
  const rw = card.rw ?? [];
  const money = [...rw].reverse().find((s) => s.amountMinor !== undefined) ?? null;
  const pts = [...rw].reverse().find((s) => s.points !== undefined) ?? null;
  return { known: !!money, amount: money?.amountMinor ?? 0, points: pts?.points ?? null, on: money?.on ?? pts?.on ?? "", last: money };
}

/** Rewards on/before a day (card currency), 0 before the first reading or after the card was archived. */
export function rewardsAt(card: CreditCard, day: string): number {
  if (card.archived && card.archivedOn && card.archivedOn <= day) return 0;
  const s = [...(card.rw ?? [])].reverse().find((x) => x.on <= day && x.amountMinor !== undefined);
  return s?.amountMinor ?? 0;
}

/** Rewards of the cards on screen, in the view currency, biggest first. Archived cards drop out (their history stays). */
export function rewardsTotals(state: LedgerState | null | undefined) {
  if (!state) return { total: 0, count: 0, rows: [] as { card: CreditCard; minor: number; view: number; points: number | null; on: string }[] };
  const { display, rateE4 } = state.settings;
  const rows = cardsOf(state).map((card) => {
    const r = rewardsOf(card);
    return { card, minor: r.amount, view: convertMinor(r.amount, card.currency, display, rateE4), points: r.points, on: r.on };
  }).filter((r) => r.minor > 0 || (r.points ?? 0) > 0).sort((a, b) => b.view - a.view);
  return { total: rows.reduce((s, r) => s + r.view, 0), count: rows.filter((r) => r.minor > 0).length, rows };
}

/**
 * What each reading added (card currency): increases since the previous money reading; after a redemption the count
 * starts again from what was left. A drop without a redemption in Faro (redeemed at the bank) just resets the base.
 */
export function rewardsEarned(card: Pick<CreditCard, "rw">): { on: string; minor: number }[] {
  const out: { on: string; minor: number }[] = [];
  let prev = 0;
  for (const s of card.rw ?? []) {
    if (s.amountMinor === undefined) continue;
    if (s.src !== "redeem" && s.amountMinor > prev) out.push({ on: s.on, minor: s.amountMinor - prev });
    prev = s.amountMinor;
  }
  return out;
}

export type RewardsUpdate = { amountMinor?: number | null; points?: number | null; earnedMinor?: number | null; earnedSpan?: "year" | "life" | null; src: "shot" | "manual"; on?: string };

/** Stores one rewards reading (never replaces an older one; the same values again on the same day are skipped).
 * Ola 15 (Guardián G15-2): como addReading — una lectura de recompensas
 * tampoco desarchiva; el `archived` del registro se conserva y
 * desarchivar viaja solo por sus puertas nombradas. */
export function addRewards(state: LedgerState, cardId: string, u: RewardsUpdate, today = todayIso(), now = new Date().toISOString()): LedgerState {
  const card = cardsOf(state).find((c) => c.id === cardId) ?? storedCards(state).find((c) => c.id === cardId);
  const amount = u.amountMinor != null && Number.isFinite(u.amountMinor) && u.amountMinor >= 0 ? Math.round(u.amountMinor) : undefined;
  const points = u.points != null && Number.isFinite(u.points) && u.points >= 0 ? Math.round(u.points) : undefined;
  const earned = u.earnedMinor != null && Number.isFinite(u.earnedMinor) && u.earnedMinor >= 0 ? Math.round(u.earnedMinor) : undefined;
  if (!card || (amount === undefined && points === undefined && earned === undefined)) return state;
  const on = u.on && ISO_DAY.test(u.on) ? u.on : today;
  const rw = card.rw ?? [];
  const last = rw[rw.length - 1];
  if (last && last.on === on && last.amountMinor === amount && last.points === points && last.earnedMinor === earned) return state;
  const snap = normalizeRw({ on, at: now, src: u.src, ...(amount !== undefined ? { amountMinor: amount } : {}), ...(points !== undefined ? { points } : {}), ...(earned !== undefined ? { earnedMinor: earned, earnedSpan: u.earnedSpan === "life" ? "life" : "year" } : {}) })!;
  return putCard(state, { ...card, rw: [...rw, snap] });
}

/**
 * Canjear: uses `amountMinor` (card currency, at most what is there) of the card's rewards.
 * "credit" → a transfer toward the card (lowers its balance; never spending or income).
 * "deposit" → an income line "Recompensas de tarjetas" with the card as its source.
 * Either way the rewards reading drops by the same amount, so the money is never counted twice.
 */
export function redeemRewards(state: LedgerState, cardId: string, how: "credit" | "deposit", amountMinor: number, date: string, id: string, label: string, now = new Date().toISOString()): LedgerState {
  const card = cardsOf(state).find((c) => c.id === cardId) ?? storedCards(state).find((c) => c.id === cardId);
  if (!card) return state;
  const have = rewardsOf(card).amount;
  const use = Math.min(have, Math.round(amountMinor));
  if (!(use > 0)) return state;
  const day = isRealDay(date) ? date : todayIso();
  const base: Line = {
    id, seriesId: id, monthKey: day.slice(0, 7), kind: how === "credit" ? "expense-variable" : "income-variable", concept: `${label} · ${card.name}`, amountMinor: use, currency: card.currency,
    active: how === "deposit", note: "", categoryId: "", subId: "", recurring: false, storeId: "", providerId: "", productCode: "", productUrl: "",
    cadence: "", nextDue: "", aprBps: 0, balanceMinor: null, balanceCurrency: card.currency, icon: "BadgePercent", history: [], bookedOn: day, rwCard: card.id,
    ...(how === "credit" ? { xfer: true, cardId: card.id } : {}),
  };
  const bucket = state.months[base.monthKey] ?? { lines: [] };
  const withLine = { ...state, months: { ...state.months, [base.monthKey]: { lines: [...bucket.lines, base] } } };
  const snap = normalizeRw({ on: day, at: now, amountMinor: have - use, src: "redeem", redeemed: use, how, lineId: id })!;
  return putCard(withLine, { ...card, rw: [...(card.rw ?? []), snap] });
}

/** Redemption lines of a card (statement credits and deposits), oldest first. */
export function rewardLines(state: LedgerState, id: string): Line[] {
  const out: Line[] = [];
  for (const bucket of Object.values(state.months)) for (const line of bucket.lines) if (line.rwCard === id) out.push(line);
  return out.sort((a, b) => (a.bookedOn || a.monthKey).localeCompare(b.bookedOn || b.monthKey));
}
