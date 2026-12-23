import { dateFmt } from "./datefmt";
import { movementDate } from "./descanso";
import { isSpendLine, monthLines, roleOf } from "./engine";
import { convertMinor, formatMoney } from "./money";
import type {
  Currency, Envelope, EnvelopeClose, EnvelopeEvent, EnvelopePart, EnvelopeSub, EnvelopeTie, LedgerState,
} from "./types";

/**
 * EL SOBRE (1.3.948) — LA ÚNICA CUENTA del sobre, hermana de budgetOf.
 * Diseño de registro: ~/workspace/faro-sobres/diseno.md.
 *
 * La cuenta de dos pisos: la PARTE manda y la SUBPARTE desglosa. El
 * total del sobre suma partes, nunca subpartes por su lado; el gasto
 * de una subparte atada ya vive dentro del gasto de su parte y ninguna
 * superficie lo suma dos veces. La cuenta corre en UNA SOLA PASADA por
 * sobre: un recorrido del rango reparte cada línea a su parte y a su
 * subparte a la vez. Toda cifra del sobre («sin repartir», «te quedan»,
 * el cierre) sale de esta misma suma, nunca de una resta paralela.
 *
 * El criterio del gasto es el de la casa (isSpendLine; inactivo, en
 * descanso o transferencia no cuenta; el rol de ahorro nunca cuenta).
 * Gasto en la moneda del sobre cuenta directo; en la otra moneda se
 * convierte por línea con la tasa anotada y se declara; sin tasa, esa
 * parte queda SIN CONTAR y declarada en uncounted. Ninguna cifra se
 * inventa.
 *
 * Una parte sin atadura es A MANO: spentMinor null, ninguna superficie
 * finge su conteo. Si la parte es a mano pero alguna subparte suya está
 * atada, la parte cuenta por sus subpartes (su gasto es la suma de
 * ellas) — la parte sigue mandando: su total es el de sus subpartes,
 * no un conteo propio paralelo.
 */

export const newEnvelopeId = (): string =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/-/g, "").slice(0, 12);

/** Los sobres del libro, leídos con desconfianza (un registro dañado
 * se salta, jamás tumba la cuenta). */
export function envelopesOf(state: LedgerState): Envelope[] {
  if (!Array.isArray(state.envelopes)) return [];
  return state.envelopes.filter(
    (e): e is Envelope => !!e && typeof e === "object" && typeof e.id === "string" && typeof e.name === "string"
      && Number.isFinite(e.totalMinor) && typeof e.from === "string" && typeof e.to === "string" && Array.isArray(e.parts),
  );
}

export function envelopeEventsOf(state: LedgerState): EnvelopeEvent[] {
  if (!Array.isArray(state.envelopeEvents)) return [];
  return state.envelopeEvents.filter(
    (e): e is EnvelopeEvent => !!e && typeof e === "object" && typeof e.id === "string" && typeof e.envelopeId === "string" && typeof e.at === "string",
  );
}

export type SubFigure = {
  sub: EnvelopeSub;
  /** null cuando la subparte es a mano (o su parte la cubre sin desglose contable). */
  spentMinor: number | null;
  leftMinor: number;
  overMinor: number;
};

export type PartFigure = {
  part: EnvelopePart;
  /** null cuando la parte es a mano sin ninguna subparte atada. */
  spentMinor: number | null;
  leftMinor: number;
  overMinor: number;
  /** Lo no repartido DENTRO de la parte: su monto menos la suma de sus
   * subpartes (negativo = repartido de más dentro de la parte). */
  unassignedMinor: number;
  subs: SubFigure[];
};

export type EnvelopeFigure = {
  env: Envelope;
  /** La suma de las partes: lo repartido del total. */
  allocatedMinor: number;
  /** total − repartido (negativo = repartido de más, declarado). */
  unassignedMinor: number;
  overAllocatedMinor: number;
  /** El gasto contado del sobre entero: la suma de las partes contadas. */
  spentMinor: number;
  /** total − gastado: lo que queda del sobre contra su total. */
  leftMinor: number;
  overMinor: number;
  parts: PartFigure[];
  converted: boolean;
  rateE4: number;
  uncounted: { currency: Currency; minor: number; count: number }[];
};

type Bucket = { part: number; subs: Map<string, number>; filed: boolean };

function monthKeysBetween(from: string, to: string): string[] {
  const keys: string[] = [];
  let [y, m] = [Number(from.slice(0, 4)), Number(from.slice(5, 7))];
  const endY = Number(to.slice(0, 4)), endM = Number(to.slice(5, 7));
  while (y < endY || (y === endY && m <= endM)) {
    keys.push(`${y}-${String(m).padStart(2, "0")}`);
    m += 1; if (m > 12) { m = 1; y += 1; }
  }
  return keys;
}

export function envelopeFigure(state: LedgerState, env: Envelope): EnvelopeFigure {
  const rateE4 = state.settings.rateE4;
  const rateOk = Number.isFinite(rateE4) && rateE4 > 0;
  // Los mapas de atadura: la línea cae en UN solo sitio por pasada.
  const bySubPart = new Map<string, { p: number; s: number }>(); // subId -> subparte atada
  const bySubAsPart = new Map<string, number>();                 // subId -> parte atada a esa sub
  const byCat = new Map<string, number>();                       // categoryId -> parte atada a la categoría
  // Una atadura cuyo ciudadano ya no existe en la estructura se lee
  // A MANO (defensa de la cuenta, §7): borrar una subcategoría jamás
  // fabrica un conteo sobre un id muerto. untieDead la convierte en
  // manual en el libro, con su evento; esta lectura es la red.
  const tieAlive = (t: EnvelopeTie | undefined): boolean => {
    if (!t) return false;
    const cat = state.structure.categories.find((c) => c.id === t.categoryId);
    if (!cat) return false;
    return t.kind === "cat" || cat.subs.some((s) => s.id === t.subId);
  };
  env.parts.forEach((p, pi) => {
    if (p.tie?.kind === "cat" && tieAlive(p.tie)) byCat.set(p.tie.categoryId, pi);
    if (p.tie?.kind === "sub" && tieAlive(p.tie)) bySubAsPart.set(p.tie.subId, pi);
    p.subs.forEach((s, si) => { if (s.tie?.kind === "sub" && tieAlive(s.tie)) bySubPart.set(s.tie.subId, { p: pi, s: si }); });
  });
  const buckets: Bucket[] = env.parts.map(() => ({ part: 0, subs: new Map<string, number>(), filed: false }));
  let converted = false;
  const uncountedMap = new Map<Currency, { minor: number; count: number }>();
  const addUncounted = (currency: Currency, minor: number) => {
    const u = uncountedMap.get(currency) ?? { minor: 0, count: 0 };
    u.minor += minor; u.count += 1;
    uncountedMap.set(currency, u);
  };
  for (const key of monthKeysBetween(env.from, env.to)) {
    for (const l of monthLines(state, key)) {
      if (!l.active || l.rest || l.xfer) continue;
      const day = movementDate(l);
      if (day < env.from || day > env.to) continue;
      if (!isSpendLine(state.structure, l)) continue;
      if (roleOf(state.structure, l.categoryId) === "savings") continue;
      // Resolución en una pasada. Primero manda el destino que la
      // propia línea nombra (la ruta B, Oscar 2026-12-20): si el
      // gasto se asentó a un tipo o a una clase de ESTE plan, ahí
      // cae, sin pasar por las ataduras. Si el destino ya no existe
      // en el plan, la línea cae a la resolución de siempre.
      let pi = -1, si = -1;
      let filed = false;
      if (l.partRef && l.partRef.envId === env.id) {
        const rp = env.parts.findIndex((p) => p.id === l.partRef!.partId);
        if (rp >= 0) {
          pi = rp; filed = true;
          if (l.partRef.subId) {
            const rs = env.parts[rp].subs.findIndex((s) => s.id === l.partRef!.subId);
            if (rs >= 0) si = rs;
          }
        }
      }
      if (pi < 0) {
        // La resolución de siempre: la atadura más específica manda.
        if (l.subId && bySubPart.has(l.subId)) { const hit = bySubPart.get(l.subId)!; pi = hit.p; si = hit.s; }
        else if (l.subId && bySubAsPart.has(l.subId)) { pi = bySubAsPart.get(l.subId)!; }
        else if (byCat.has(l.categoryId)) {
          pi = byCat.get(l.categoryId)!;
          // El desglose: si la parte tiene una subparte atada a esta sub, la línea también la desglosa.
          const part = env.parts[pi];
          const sIdx = part.subs.findIndex((s) => s.tie?.kind === "sub" && s.tie.subId === l.subId);
          if (sIdx >= 0) si = sIdx;
        }
      }
      if (pi < 0) continue;
      let amount = l.amountMinor;
      if (l.currency !== env.currency) {
        if (!rateOk) { addUncounted(l.currency, l.amountMinor); continue; }
        amount = convertMinor(l.amountMinor, l.currency, env.currency, rateE4);
        converted = true;
      }
      if (filed) buckets[pi].filed = true;
      buckets[pi].part += amount;
      if (si >= 0) {
        const sub = env.parts[pi].subs[si];
        buckets[pi].subs.set(sub.id, (buckets[pi].subs.get(sub.id) ?? 0) + amount);
      }
    }
  }
  const parts: PartFigure[] = env.parts.map((part, pi) => {
    const subs: SubFigure[] = part.subs.map((sub) => {
      const has = buckets[pi].subs.has(sub.id);
      // Una clase con gastos asentados a su nombre cuenta por esa
      // vía aunque no tenga atadura (la ruta B): su cubeta tiene la
      // cifra. Sin cubeta, manda la atadura de siempre; sin ninguna
      // de las dos, la clase es a mano y no cuenta.
      const spent = has ? buckets[pi].subs.get(sub.id)! : (sub.tie && tieAlive(sub.tie) ? 0 : null);
      return { sub, spentMinor: spent, leftMinor: spent === null ? sub.amountMinor : Math.max(0, sub.amountMinor - spent), overMinor: spent === null ? 0 : Math.max(0, spent - sub.amountMinor) };
    });
    let spent: number | null;
    if (part.tie && tieAlive(part.tie)) spent = buckets[pi].part;
    else if (buckets[pi].filed) spent = buckets[pi].part;
    else if (subs.some((s) => s.spentMinor !== null)) spent = subs.reduce((acc, s) => acc + (s.spentMinor ?? 0), 0);
    else spent = null;
    const subAllocated = part.subs.reduce((acc, s) => acc + s.amountMinor, 0);
    return {
      part,
      spentMinor: spent,
      leftMinor: spent === null ? part.amountMinor : Math.max(0, part.amountMinor - spent),
      overMinor: spent === null ? 0 : Math.max(0, spent - part.amountMinor),
      unassignedMinor: part.amountMinor - subAllocated,
      subs,
    };
  });
  const allocated = env.parts.reduce((acc, p) => acc + p.amountMinor, 0);
  const spent = parts.reduce((acc, p) => acc + (p.spentMinor ?? 0), 0);
  return {
    env,
    allocatedMinor: allocated,
    unassignedMinor: env.totalMinor - allocated,
    overAllocatedMinor: Math.max(0, allocated - env.totalMinor),
    spentMinor: spent,
    leftMinor: Math.max(0, env.totalMinor - spent),
    overMinor: Math.max(0, spent - env.totalMinor),
    parts,
    converted,
    rateE4,
    uncounted: [...uncountedMap.entries()].map(([currency, u]) => ({ currency, minor: u.minor, count: u.count })),
  };
}

/** El resumen sellado de un cierre: la foto de la cuenta en el momento
 * de cerrar. Después de esto, ninguna edición del libro lo mueve. */
export function sealClose(state: LedgerState, env: Envelope, closedAt: string): EnvelopeClose {
  const f = envelopeFigure(state, env);
  return {
    closedAt,
    totalMinor: env.totalMinor,
    spentMinor: f.spentMinor,
    parts: f.parts.map((pf) => ({
      partId: pf.part.id,
      name: pf.part.name,
      amountMinor: pf.part.amountMinor,
      spentMinor: pf.spentMinor,
      subs: pf.subs.map((sf) => ({ subId: sf.sub.id, name: sf.sub.name, amountMinor: sf.sub.amountMinor, spentMinor: sf.spentMinor })),
    })),
    uncounted: f.uncounted,
    converted: f.converted,
  };
}

/** Sella los sobres vivos cuyo fin ya pasó (la transición que el
 * proveedor aplica al cargar: el cierre es automático al pasar la
 * fecha, como manda el diseño §3). Devuelve el mismo estado si no hay
 * nada que sellar. */
export function sealDueEnvelopes(state: LedgerState, today: string): LedgerState {
  const envs = envelopesOf(state);
  const due = envs.filter((e) => e.state === "live" && today > e.to);
  if (!due.length) return state;
  let events = envelopeEventsOf(state);
  const sealed = envs.map((e) => {
    if (!(e.state === "live" && today > e.to)) return e;
    const close = sealClose(state, e, today);
    events = [...events, makeEvent(e, "closed", { at: today })];
    return { ...e, state: "closed" as const, close };
  });
  return { ...state, envelopes: sealed, envelopeEvents: events };
}

/** Un hecho nuevo del registro (§4): guarda el hecho, nunca la frase. */
export function makeEvent(env: Envelope, kind: EnvelopeEvent["kind"], extra: Partial<EnvelopeEvent> & { at: string }): EnvelopeEvent {
  return { id: newEnvelopeId(), envelopeId: env.id, envelopeName: env.name, currency: env.currency, kind, ...extra };
}

/** La cerca de solapes (§7): una categoría o subcategoría no puede
 * estar atada a dos sobres con fechas que se cruzan, ni a dos partes
 * del mismo sobre, ni una parte a la categoría y otra a su
 * subcategoría dentro del mismo sobre. Devuelve el conflicto NOMBRADO
 * (en qué sobre y parte vive) o null. `self` excluye la atadura que se
 * está editando. */
export function tieConflict(
  state: LedgerState,
  candidate: { from: string; to: string; envelopeId: string },
  tie: EnvelopeTie,
  self?: { partId: string; subId?: string },
): { envelopeName: string; partName: string } | null {
  const crosses = (aFrom: string, aTo: string, bFrom: string, bTo: string) => aFrom <= bTo && bFrom <= aTo;
  const clashes = (other: EnvelopeTie): boolean => {
    if (tie.kind === "cat" && other.kind === "cat") return tie.categoryId === other.categoryId;
    if (tie.kind === "sub" && other.kind === "sub") return tie.subId === other.subId;
    if (tie.kind === "cat" && other.kind === "sub") return tie.categoryId === other.categoryId;
    if (tie.kind === "sub" && other.kind === "cat") return tie.categoryId === other.categoryId;
    return false;
  };
  for (const env of envelopesOf(state)) {
    if (env.state === "archived") continue;
    const sameEnvelope = env.id === candidate.envelopeId;
    if (!sameEnvelope && !crosses(candidate.from, candidate.to, env.from, env.to)) continue;
    for (const part of env.parts) {
      const check = (t: EnvelopeTie | undefined, partName: string, partId: string, subId?: string) => {
        if (!t) return null;
        /* Dentro de la MISMA parte no hay choque: la atadura de la
         * parte y las de sus subpartes son el desglose de dos pisos,
         * no un solape — la parte atada a una categoría y su
         * subparte atada a una subcategoría de esa categoría es la
         * forma normal de la pieza. El choque vive ENTRE partes
         * distintas, y entre dos subpartes hermanas solo cuando
         * atan el mismo sub (el duplicado exacto). */
        if (sameEnvelope && self && partId === self.partId) {
          if (subId === self.subId) return null;
          if (self.subId === undefined && subId !== undefined) return null;
          if (self.subId !== undefined && subId === undefined) return null;
        }
        return clashes(t) ? { envelopeName: env.name, partName } : null;
      };
      const hit = check(part.tie, part.name, part.id, undefined);
      if (hit) return hit;
      for (const sub of part.subs) {
        const hitSub = check(sub.tie, sub.name, part.id, sub.id);
        if (hitSub) return hitSub;
      }
    }
  }
  return null;
}

/** La sugerencia al atar (§2), con su única regla nombrable: el tope
 * actual de la categoría si lo tiene; si no, su gasto en el mismo
 * rango del mes anterior; si no hay ninguno de los dos, no hay
 * sugerencia. La cifra sale en la moneda del sobre. */
export function suggestedAmount(state: LedgerState, tie: EnvelopeTie, envCurrency: Currency, from: string, to: string): number | null {
  const rateE4 = state.settings.rateE4;
  const rateOk = Number.isFinite(rateE4) && rateE4 > 0;
  const inEnvCurrency = (minor: number, currency: Currency): number | null => {
    if (currency === envCurrency) return minor;
    return rateOk ? convertMinor(minor, currency, envCurrency, rateE4) : null;
  };
  const cat = state.structure.categories.find((c) => c.id === tie.categoryId);
  if (!cat) return null;
  if (tie.kind === "cat" && cat.capMinor !== undefined && Number.isFinite(cat.capMinor) && cat.capMinor > 0) {
    return inEnvCurrency(cat.capMinor, (cat.capCurrency === "NIO" ? "NIO" : "USD") as Currency);
  }
  // El mismo rango, un mes atrás.
  const shift = (iso: string) => {
    const y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7)), d = iso.slice(8, 10);
    const pm = m === 1 ? 12 : m - 1, py = m === 1 ? y - 1 : y;
    return `${py}-${String(pm).padStart(2, "0")}-${d}`;
  };
  const ghost: Envelope = {
    id: "__sugerencia__", name: "", totalMinor: 0, currency: envCurrency,
    from: shift(from), to: shift(to), state: "live",
    parts: [{ id: "__p__", name: "", amountMinor: 0, tie, subs: [] }],
  };
  const f = envelopeFigure(state, ghost);
  const spent = f.parts[0]?.spentMinor ?? null;
  return spent !== null && spent > 0 ? spent : null;
}

/** El gasto contado de una categoría en un rango, en su propia moneda
 * de conteo — lo que «usar como base» enseña junto a cada parte: lo
 * que de verdad se gastó en el sobre de origen. Sale de la cuenta
 * única, parte por parte (sobreFigure del origen). */
export function originSpentByPart(state: LedgerState, env: Envelope): Map<string, number | null> {
  const f = envelopeFigure(state, env);
  return new Map(f.parts.map((pf) => [pf.part.id, pf.spentMinor]));
}

/** La estructura viva contra el sobre (§7): una atadura cuyo ciudadano
 * fue borrado de la estructura pasa A MANO, con el nombre guardado en
 * la parte, y el sobre lo registra como evento. Las categorías de Faro
 * no se borran (se ocultan); las subcategorías sí, desde la tarjeta de
 * su categoría — esta receta corre dentro de ese mismo commit y como
 * mantenimiento al abrir las superficies del sobre. */
export function untieDead(state: LedgerState, today: string): LedgerState {
  const envs = envelopesOf(state);
  let events = envelopeEventsOf(state);
  let touched = false;
  const next = envs.map((env) => {
    if (env.state === "archived") return env;
    let envTouched = false;
    const parts = env.parts.map((part) => {
      const dead = (t: EnvelopeTie | undefined): boolean => {
        if (!t) return false;
        const cat = state.structure.categories.find((c) => c.id === t.categoryId);
        if (!cat) return true;
        return t.kind === "sub" && !cat.subs.some((s) => s.id === t.subId);
      };
      let p = part;
      if (dead(part.tie)) {
        events = [...events, makeEvent(env, "untied", { at: today, partId: part.id, partName: part.name })];
        p = { ...p, tie: undefined };
        envTouched = true;
      }
      const subs = p.subs.map((sub) => {
        if (!dead(sub.tie)) return sub;
        events = [...events, makeEvent(env, "untied", { at: today, partId: part.id, partName: part.name, subId: sub.id, subName: sub.name })];
        envTouched = true;
        return { ...sub, tie: undefined };
      });
      return envTouched ? { ...p, subs } : p;
    });
    if (envTouched) { touched = true; return { ...env, parts }; }
    return env;
  });
  return touched ? { ...state, envelopes: next, envelopeEvents: events } : state;
}

/** «Usar como base» (§9): la copia viva de un sobre — nombre, partes y
 * montos tal cual, ids nuevos en todo, fechas elegidas en el momento,
 * sin cierre ni estado heredado. Un solo verbo en toda la app y una
 * sola receta: la tarjeta del sobre y la carpeta del Archivo la
 * comparten. */
export function copyAsBase(source: Envelope, from: string, to: string): Envelope {
  return {
    id: newEnvelopeId(),
    name: source.name,
    totalMinor: source.totalMinor,
    currency: source.currency,
    from,
    to,
    state: "live",
    bornFrom: source.id,
    parts: source.parts.map((p) => ({
      id: newEnvelopeId(),
      name: p.name,
      amountMinor: p.amountMinor,
      tie: p.tie ? { ...p.tie } : undefined,
      subs: p.subs.map((s) => ({ id: newEnvelopeId(), name: s.name, amountMinor: s.amountMinor, tie: s.tie ? { ...s.tie } : undefined })),
    })),
  };
}

/* ---------- las frases del registro: el hecho se compone al leer ----------
 * El evento guarda el HECHO (tipo, ids, montos, fecha), nunca la
 * frase: la frase se compone aquí, al leer, en el idioma de la
 * pantalla o de la respuesta. La comparten el pliegue «Cambios» de la
 * tarjeta y la consulta del Asesor («¿qué cambió?»), para que el
 * registro se cuente con las mismas palabras en todas partes. */

const evL = (lang: string, es: string, en: string) => (lang === "en" ? en : es);
const evDay = (lang: string, iso: string): string =>
  dateFmt(lang === "en" ? "en-US" : "es-NI", { day: "numeric", month: "short" }).format(new Date(`${iso.slice(0, 10)}T12:00:00`)).replace(".", "");
export const fmtRangeShort = (lang: string, from: string, to: string): string =>
  from === to ? evDay(lang, from) : `${evDay(lang, from)} – ${evDay(lang, to)}`;

export function eventPhrase(ev: EnvelopeEvent, lang: string): { fact: string; figures?: string } {
  const cur = (ev.currency ?? "USD") as Currency;
  const money = (n?: number) => (n === undefined ? "" : formatMoney(n, cur, lang as "es" | "en"));
  const part = ev.partName ? `«${ev.partName}»` : "";
  const sub = ev.subName ? `«${ev.subName}»` : "";
  switch (ev.kind) {
    case "created": return { fact: evL(lang, "Se creó el presupuesto", "The budget was created") };
    case "restored": return { fact: evL(lang, "Volvió desde el archivo, con fechas nuevas", "It came back from the Archive, with new dates") };
    case "renamed": return ev.partId
      ? { fact: evL(lang, `El tipo se renombró de «${ev.fromName ?? ""}» a «${ev.toName ?? ""}»`, `The type was renamed from "${ev.fromName ?? ""}" to "${ev.toName ?? ""}"`) }
      : { fact: evL(lang, `Se renombró de «${ev.fromName ?? ""}» a «${ev.toName ?? ""}»`, `Renamed from "${ev.fromName ?? ""}" to "${ev.toName ?? ""}"`) };
    case "total": return { fact: evL(lang, "El total cambió", "The total changed"), figures: `${money(ev.fromMinor)} → ${money(ev.toMinor)}` };
    case "dates": return { fact: evL(lang, "Las fechas cambiaron", "The dates changed"), figures: ev.toName ? fmtRangeShort(lang, ev.toName.split("/")[0], ev.toName.split("/")[1] ?? ev.toName) : undefined };
    case "part-added": return { fact: evL(lang, `Se añadió el tipo ${part}`, `The type ${part} was added`), figures: money(ev.toMinor) || undefined };
    case "part-removed": return { fact: evL(lang, `Se quitó el tipo ${part}`, `The type ${part} was removed`) };
    case "amount": return { fact: evL(lang, `El tipo ${part} cambió`, `The type ${part} changed`), figures: `${money(ev.fromMinor)} → ${money(ev.toMinor)}` };
    case "sub-amount": return { fact: evL(lang, `La clase ${sub} de ${part} cambió`, `The class ${sub} of ${part} changed`), figures: `${money(ev.fromMinor)} → ${money(ev.toMinor)}` };
    case "tie": return { fact: evL(lang, `La atadura de ${part || sub} cambió`, `The tie of ${part || sub} changed`) };
    case "category": return { fact: evL(lang, `Ahora vive bajo la categoría «${ev.toName ?? ""}»`, `It now lives under the category "${ev.toName ?? ""}"`) };
    case "untied": return { fact: evL(lang, `${part || sub} quedó a mano: su categoría ya no está`, `${part || sub} is by hand now: its category is gone`) };
    case "closed": return { fact: evL(lang, "Se cerró el presupuesto", "The budget was closed") };
    case "archived": return { fact: evL(lang, "Se archivó el presupuesto", "The budget was archived") };
    case "deleted": return { fact: evL(lang, "Se eliminó para siempre", "It was deleted for good") };
    default: return { fact: "" };
  }
}

export const liveEnvelopesOf = (state: LedgerState): Envelope[] => envelopesOf(state).filter((e) => e.state === "live");
export const closedEnvelopesOf = (state: LedgerState): Envelope[] => envelopesOf(state).filter((e) => e.state === "closed");
export const archivedEnvelopesOf = (state: LedgerState): Envelope[] => envelopesOf(state).filter((e) => e.state === "archived");
