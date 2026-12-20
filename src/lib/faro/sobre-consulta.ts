import { budgetOf } from "./budgets";
import { formatMoney } from "./money";
import {
  envelopeEventsOf, envelopeFigure, envelopesOf, eventPhrase, fmtRangeShort,
  type EnvelopeFigure,
} from "./sobre";
import type { Currency, Envelope, EnvelopePart, EnvelopeSub, Lang, LedgerState } from "./types";

/**
 * LA CONSULTA DE LOS SOBRES (1.3.948, diseño §5) — lo que el Asesor
 * sabe de los sobres, en un módulo propio que la puerta de ask2
 * consulta como consulta a Duet y a Grok: si la pregunta no es de
 * sobres, sale por null y la cascada sigue intacta.
 *
 * MAPA DE MODOS (declarado en el diseño): estas familias son
 * CONSULTA. Pedir un cambio (subir un monto, borrar el sobre) es
 * ORDEN y sale por null hacia la puerta de órdenes de la casa;
 * CREAR un sobre por orden NO nace en esta salida: la creación vive
 * en su pantalla de un paso y la consulta nace completa.
 *
 * Toda cifra sale de LA ÚNICA cuenta (sobre.ts, envelopeFigure) y de
 * budgetOf para el tope — ninguna cuenta paralela. Una parte A MANO
 * se dice a mano: el Asesor no finge su conteo. Un nombre ambiguo
 * nombra a las candidatas, nunca adivina. El cierre sellado se
 * cuenta desde su resumen sellado, no desde el libro vivo.
 */

export type SobreNames = { cat: (id: string) => string; sub: (id: string) => string };

export type SobreConsultaResult = {
  verdict: string;
  /** Piezas en la moneda de la vista (solo cuando el sobre vive en
   * ella; si no, la respuesta lleva sus cifras en su propia moneda
   * y no hay piezas). */
  pieces: { label: string; minor: number }[];
};

const L = (lang: Lang, es: string, en: string) => (lang === "en" ? en : es);

export const foldSobre = (s: string): string =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();

const money = (minor: number, currency: Currency, lang: Lang) => formatMoney(minor, currency, lang);

/* Las formas de ORDEN y del contrafactual: no son consulta de
 * sobres; la puerta calla y la cascada (órdenes, contrafactual)
 * sigue su curso. */
const ORDEN = /\b(crea|crear|borra|borrar|elimina|eliminar|quita|quitar|cambia|cambiar|sube|subir|baja|bajar|anade|anadir|agrega|agregar|archiva|archivar|ponle|pon)\b|\b(create|delete|remove|change|raise|lower|add|archive)\b/;
const CONTRAFACTUAL = /(hubiera|hubiese|habria|hadn'?t|if i'?d|would'?ve|if i had)/;
/* La proyección no es consulta de sobres: «el sobre recibe $55
 * cada lunes: ¿cuánto tendrá en junio?» pregunta por un ritmo
 * de apartado hacia el futuro, y su puerta es la proyección.
 * Esta cerca nació de la corrida de la 948: sin ella, la
 * puerta robaba cinco filas del banco sellado de pares
 * (encargo 4) donde «sobre» era palabra común. */
const PROYECCION = /(recibe|reciben|aporta|apartas|aporto|apartando|guardando|ahorrando|receives?|receiving|sets? aside|setting aside|saving).{0,30}\b(cada|every)\b|\b(cada|every) (lunes|martes|miercoles|jueves|viernes|sabado|domingo|semana|quincena|mes|monday|tuesday|wednesday|thursday|friday|saturday|sunday|week|month|payday)\b|\btendra\b|\btendras\b|will have|will it have/;
/* El total ahorrado tampoco: «contando el sobre de la casa,
 * ¿cuánto hay ahorrado…?» es de ahorros aunque nombre un sobre. */
const AHORRO_TOTAL = /(ahorrad|guardad|apartad|saved|set aside|put away|how much is saved)/;

type Hit =
  | { env: Envelope; part?: EnvelopePart; sub?: EnvelopeSub }
  | { ambiguous: string[] };

function findHits(state: LedgerState, t: string): Hit | null {
  const envs = envelopesOf(state).filter((e) => e.state !== "archived");
  // El sobre nombrado manda.
  const namedEnvs = envs.filter((e) => {
    const n = foldSobre(e.name);
    return n.length >= 3 && t.includes(n);
  });
  const searchIn = namedEnvs.length ? namedEnvs : envs;
  // La subparte nombrada (más específica que su parte).
  const subHits: { env: Envelope; part: EnvelopePart; sub: EnvelopeSub }[] = [];
  const partHits: { env: Envelope; part: EnvelopePart }[] = [];
  for (const env of searchIn) {
    for (const part of env.parts) {
      for (const sub of part.subs) {
        const n = foldSobre(sub.name);
        if (n.length >= 3 && t.includes(n)) subHits.push({ env, part, sub });
      }
      const n = foldSobre(part.name);
      if (n.length >= 3 && t.includes(n)) partHits.push({ env, part });
    }
  }
  if (subHits.length === 1) return subHits[0];
  if (subHits.length > 1) return { ambiguous: subHits.map((h) => `«${h.sub.name}» ${L0(h)}`) };
  if (partHits.length === 1) return partHits[0];
  if (partHits.length > 1) return { ambiguous: partHits.map((h) => `«${h.part.name}» ${L0(h)}`) };
  if (namedEnvs.length === 1) return { env: namedEnvs[0] };
  if (namedEnvs.length > 1) return { ambiguous: namedEnvs.map((e) => `«${e.name}»`) };
  return null;
}
const L0 = (h: { env: Envelope }) => `(${h.env.name})`;

function piecesFor(env: Envelope, display: Currency, lang: Lang, spent: number, left: number, over: number): { label: string; minor: number }[] {
  if (env.currency !== display) return [];
  const out = [{ label: L(lang, "Gastado", "Spent"), minor: spent }];
  out.push(over > 0 ? { label: L(lang, "Pasado por", "Over by"), minor: over } : { label: L(lang, "Te quedan", "You have left"), minor: left });
  return out;
}

function envAnswer(state: LedgerState, env: Envelope, lang: Lang, display: Currency): SobreConsultaResult {
  const range = fmtRangeShort(lang, env.from, env.to);
  if (env.close) {
    const c = env.close;
    const verdict = L(lang,
      `El sobre «${env.name}» (${range}) cerró con ${money(c.spentMinor, env.currency, lang)} gastados de ${money(c.totalMinor, env.currency, lang)}: ${c.parts.map((p) => p.spentMinor === null ? `«${p.name}» fue a mano, sin conteo` : `«${p.name}» ${money(p.spentMinor, env.currency, lang)} de ${money(p.amountMinor, env.currency, lang)}`).join("; ")}. El resumen está sellado: ya no se mueve aunque el libro cambie.`,
      `The envelope "${env.name}" (${range}) closed with ${money(c.spentMinor, env.currency, lang)} spent of ${money(c.totalMinor, env.currency, lang)}: ${c.parts.map((p) => p.spentMinor === null ? `"${p.name}" was by hand, with no count` : `"${p.name}" ${money(p.spentMinor, env.currency, lang)} of ${money(p.amountMinor, env.currency, lang)}`).join("; ")}. The summary is sealed: it no longer moves even if the book changes.`);
    return { verdict, pieces: piecesFor(env, display, lang, c.spentMinor, c.totalMinor - c.spentMinor, Math.max(0, c.spentMinor - c.totalMinor)) };
  }
  const fig: EnvelopeFigure = envelopeFigure(state, env);
  const unassigned = fig.unassignedMinor >= 0
    ? L(lang, `Quedan ${money(fig.unassignedMinor, env.currency, lang)} sin repartir.`, `${money(fig.unassignedMinor, env.currency, lang)} is still unassigned.`)
    : L(lang, `Está repartido de más por ${money(-fig.unassignedMinor, env.currency, lang)}.`, `It is over-allocated by ${money(-fig.unassignedMinor, env.currency, lang)}.`);
  const verdict = L(lang,
    `El sobre «${env.name}» (${range}) es de ${money(env.totalMinor, env.currency, lang)}: llevas ${money(fig.spentMinor, env.currency, lang)} gastados y ${fig.overMinor > 0 ? `te pasaste por ${money(fig.overMinor, env.currency, lang)}` : `te quedan ${money(fig.leftMinor, env.currency, lang)}`}. Repartido: ${money(fig.allocatedMinor, env.currency, lang)}. ${unassigned}`,
    `The envelope "${env.name}" (${range}) is ${money(env.totalMinor, env.currency, lang)}: you have spent ${money(fig.spentMinor, env.currency, lang)} and ${fig.overMinor > 0 ? `you are over by ${money(fig.overMinor, env.currency, lang)}` : `you have ${money(fig.leftMinor, env.currency, lang)} left`}. Allocated: ${money(fig.allocatedMinor, env.currency, lang)}. ${unassigned}`);
  return { verdict, pieces: piecesFor(env, display, lang, fig.spentMinor, fig.leftMinor, fig.overMinor) };
}

function partAnswer(state: LedgerState, env: Envelope, part: EnvelopePart, lang: Lang, display: Currency, names: SobreNames): SobreConsultaResult {
  const range = fmtRangeShort(lang, env.from, env.to);
  if (env.close) {
    const cp = env.close.parts.find((p) => p.partId === part.id);
    if (cp) {
      const verdict = cp.spentMinor === null
        ? L(lang, `La parte «${part.name}» del sobre «${env.name}» fue a mano: guardaba ${money(cp.amountMinor, env.currency, lang)} y no lleva conteo de gasto. Así quedó en el cierre sellado.`, `The part "${part.name}" of the envelope "${env.name}" was by hand: it held ${money(cp.amountMinor, env.currency, lang)} and carries no spend count. That is how it stands in the sealed close.`)
        : L(lang, `La parte «${part.name}» del sobre «${env.name}» cerró con ${money(cp.spentMinor, env.currency, lang)} gastados de ${money(cp.amountMinor, env.currency, lang)}${cp.spentMinor > cp.amountMinor ? `, pasada por ${money(cp.spentMinor - cp.amountMinor, env.currency, lang)}` : `, y le quedaron ${money(cp.amountMinor - cp.spentMinor, env.currency, lang)}`}. Es el resumen sellado del cierre.`, `The part "${part.name}" of the envelope "${env.name}" closed with ${money(cp.spentMinor, env.currency, lang)} spent of ${money(cp.amountMinor, env.currency, lang)}${cp.spentMinor > cp.amountMinor ? `, over by ${money(cp.spentMinor - cp.amountMinor, env.currency, lang)}` : `, with ${money(cp.amountMinor - cp.spentMinor, env.currency, lang)} left`}. It is the sealed closing summary.`);
      return { verdict, pieces: [] };
    }
  }
  const fig = envelopeFigure(state, env);
  const pf = fig.parts.find((p) => p.part.id === part.id);
  if (!pf) return envAnswer(state, env, lang, display);
  const tieTxt = part.tie
    ? part.tie.kind === "cat" ? names.cat(part.tie.categoryId) : names.sub(part.tie.subId)
    : null;
  if (pf.spentMinor === null) {
    return {
      verdict: L(lang,
        `La parte «${part.name}» del sobre «${env.name}» (${range}) es a mano: guarda su monto de ${money(part.amountMinor, env.currency, lang)} para planear, pero no lleva conteo de gasto. Si quieres que cuente, átala a una categoría desde su tarjeta.`,
        `The part "${part.name}" of the envelope "${env.name}" (${range}) is by hand: it holds its amount of ${money(part.amountMinor, env.currency, lang)} for planning, but it carries no spend count. If you want it to count, tie it to a category from its card.`),
      pieces: [],
    };
  }
  const inner = pf.unassignedMinor >= 0
    ? L(lang, ` Dentro de la parte quedan ${money(pf.unassignedMinor, env.currency, lang)} sin repartir entre sus subpartes.`, ` Inside the part, ${money(pf.unassignedMinor, env.currency, lang)} is still unassigned among its subparts.`)
    : L(lang, ` Sus subpartes están repartidas de más por ${money(-pf.unassignedMinor, env.currency, lang)}.`, ` Its subparts are over-allocated by ${money(-pf.unassignedMinor, env.currency, lang)}.`);
  return {
    verdict: L(lang,
      `La parte «${part.name}» del sobre «${env.name}» (${range})${tieTxt ? `, atada a ${tieTxt},` : ""} lleva ${money(pf.spentMinor, env.currency, lang)} gastados de ${money(part.amountMinor, env.currency, lang)}: ${pf.overMinor > 0 ? `va pasada por ${money(pf.overMinor, env.currency, lang)}` : `te quedan ${money(pf.leftMinor, env.currency, lang)}`}.${part.subs.length ? inner : ""}`,
      `The part "${part.name}" of the envelope "${env.name}" (${range})${tieTxt ? `, tied to ${tieTxt},` : ""} has ${money(pf.spentMinor, env.currency, lang)} spent of ${money(part.amountMinor, env.currency, lang)}: ${pf.overMinor > 0 ? `it is over by ${money(pf.overMinor, env.currency, lang)}` : `you have ${money(pf.leftMinor, env.currency, lang)} left`}.${part.subs.length ? inner : ""}`),
    pieces: piecesFor(env, display, lang, pf.spentMinor, pf.leftMinor, pf.overMinor),
  };
}

function subAnswer(state: LedgerState, env: Envelope, part: EnvelopePart, sub: EnvelopeSub, lang: Lang, display: Currency): SobreConsultaResult {
  if (env.close) {
    const cp = env.close.parts.find((p) => p.partId === part.id);
    const cs = cp?.subs.find((s) => s.subId === sub.id);
    if (cs) {
      return {
        verdict: cs.spentMinor === null
          ? L(lang, `La subparte «${sub.name}» de «${part.name}» fue a mano: guardaba ${money(cs.amountMinor, env.currency, lang)}, sin conteo. Así quedó en el cierre sellado.`, `The subpart "${sub.name}" of "${part.name}" was by hand: it held ${money(cs.amountMinor, env.currency, lang)}, with no count. That is how it stands in the sealed close.`)
          : L(lang, `La subparte «${sub.name}» de «${part.name}» cerró con ${money(cs.spentMinor, env.currency, lang)} gastados de ${money(cs.amountMinor, env.currency, lang)}. Es el resumen sellado del cierre.`, `The subpart "${sub.name}" of "${part.name}" closed with ${money(cs.spentMinor, env.currency, lang)} spent of ${money(cs.amountMinor, env.currency, lang)}. It is the sealed closing summary.`),
        pieces: [],
      };
    }
  }
  const fig = envelopeFigure(state, env);
  const sf = fig.parts.find((p) => p.part.id === part.id)?.subs.find((s) => s.sub.id === sub.id);
  if (!sf) return partAnswer(state, env, part, lang, display, { cat: (id) => id, sub: (id) => id });
  if (sf.spentMinor === null) {
    return {
      verdict: L(lang,
        `La subparte «${sub.name}» de «${part.name}» es a mano: guarda ${money(sub.amountMinor, env.currency, lang)} y no lleva conteo de gasto.`,
        `The subpart "${sub.name}" of "${part.name}" is by hand: it holds ${money(sub.amountMinor, env.currency, lang)} and carries no spend count.`),
      pieces: [],
    };
  }
  return {
    verdict: L(lang,
      `La subparte «${sub.name}» de «${part.name}» (sobre «${env.name}») lleva ${money(sf.spentMinor, env.currency, lang)} gastados de ${money(sub.amountMinor, env.currency, lang)}: ${sf.overMinor > 0 ? `va pasada por ${money(sf.overMinor, env.currency, lang)}` : `te quedan ${money(sf.leftMinor, env.currency, lang)}`}. Su gasto ya vive dentro del de su parte; no se suma dos veces.`,
      `The subpart "${sub.name}" of "${part.name}" (envelope "${env.name}") has ${money(sf.spentMinor, env.currency, lang)} spent of ${money(sub.amountMinor, env.currency, lang)}: ${sf.overMinor > 0 ? `it is over by ${money(sf.overMinor, env.currency, lang)}` : `you have ${money(sf.leftMinor, env.currency, lang)} left`}. Its spend already lives inside its part's; it is never counted twice.`),
    pieces: piecesFor(env, display, lang, sf.spentMinor, sf.leftMinor, sf.overMinor),
  };
}

export function responderSobre(
  state: LedgerState,
  rawPregunta: string,
  opts: { lang: Lang; names: SobreNames; display: Currency; today: string },
): SobreConsultaResult | null {
  const { lang, names, display } = opts;
  const t = foldSobre(rawPregunta);
  if (!t) return null;
  if (ORDEN.test(t) || CONTRAFACTUAL.test(t) || PROYECCION.test(t)) return null;
  const envs = envelopesOf(state);
  const anyEnv = envs.length > 0;
  const mentionsSobre = /\bsobre(s)?\b|\benvelope(s)?\b/.test(t);
  const hit = findHits(state, t);
  const pregunta = /\b(cuanto|cuanta|cuantos|como|que|queda|quedan|llevo|llevas|gaste|gastado|pasad|pase|paso|cerro|cierro|cambio|cambios|sin repartir|how much|how did|what|left|spent|over|unassigned|changed|close|closed)\b/.test(t);
  if (!pregunta) return null;

  // Sin sobres y la pregunta los nombra: la falta honesta.
  // Pero si pregunta por el total ahorrado, es de ahorros.
  if (!anyEnv) {
    if (mentionsSobre && AHORRO_TOTAL.test(t)) return null;
    if (mentionsSobre) {
      return {
        verdict: L(lang,
          "Todavía no tienes sobres. Un sobre es un presupuesto con nombre y fechas que se reparte en partes; lo creas en la chip de Presupuestos de Central o en su tarjeta de Estudio, en un solo paso.",
          "You have no envelopes yet. An envelope is a budget with a name and dates, split into parts; you create it in Central's Budgets chip or in its Study card, in one step."),
        pieces: [],
      };
    }
    return null;
  }
  if (!hit) {
    // «¿Cuánto queda sin repartir?» / «¿cómo va mi sobre?» sin nombre:
    // con un solo sobre vivo se responde; con varios, se nombran.
    if (!mentionsSobre && !/\bsin repartir\b|\bunassigned\b/.test(t)) return null;
    const live = envs.filter((e) => e.state === "live");
    if (live.length === 1) return envAnswer(state, live[0], lang, display);
    if (live.length > 1) {
      return {
        verdict: L(lang,
          `Tienes ${live.length} sobres vivos: ${live.map((e) => `«${e.name}»`).join(", ")}. Dime cuál y te doy su cuenta entera.`,
          `You have ${live.length} live envelopes: ${live.map((e) => `"${e.name}"`).join(", ")}. Tell me which one and I'll give you its whole count.`),
        pieces: [],
      };
    }
    return null;
  }
  if ("ambiguous" in hit) {
    return {
      verdict: L(lang,
        `Ese nombre vive en más de un sobre: ${hit.ambiguous.join(" y ")}. Dime de cuál sobre y te respondo de ese.`,
        `That name lives in more than one envelope: ${hit.ambiguous.join(" and ")}. Tell me which envelope and I'll answer for that one.`),
      pieces: [],
    };
  }

  const env = hit.env;
  // «¿Qué cambió?»: el registro del sobre, contado con sus frases.
  if (/\b(que cambio|que cambios|cambio en|cambios (en|del)|what changed|changes)\b/.test(t)) {
    const evs = envelopeEventsOf(state).filter((e) => e.envelopeId === env.id).slice(-3).reverse();
    if (!evs.length) {
      return { verdict: L(lang, `El sobre «${env.name}» no tiene cambios registrados todavía.`, `The envelope "${env.name}" has no recorded changes yet.`), pieces: [] };
    }
    const lines = evs.map((e) => {
      const p = eventPhrase(e, lang);
      return p.figures ? `${p.fact} (${p.figures})` : p.fact;
    });
    return {
      verdict: L(lang,
        `Lo último que cambió en el sobre «${env.name}»: ${lines.join("; ")}. El registro entero vive en el pliegue «Cambios» de su tarjeta, en Estudio.`,
        `The latest changes in the envelope "${env.name}": ${lines.join("; ")}. The whole record lives in the "Changes" fold of its card, in Study.`),
      pieces: [],
    };
  }
  // «Sin repartir»: del sobre entero o dentro de una parte nombrada.
  if (/\b(sin repartir|unassigned|unallocated)\b/.test(t)) {
    const fig = envelopeFigure(state, env);
    if (hit.part) {
      const pf = fig.parts.find((p) => p.part.id === hit.part!.id);
      if (pf) {
        return {
          verdict: pf.unassignedMinor >= 0
            ? L(lang, `Dentro de la parte «${hit.part.name}» del sobre «${env.name}» quedan ${money(pf.unassignedMinor, env.currency, lang)} sin repartir entre sus subpartes.`, `Inside the part "${hit.part.name}" of the envelope "${env.name}", ${money(pf.unassignedMinor, env.currency, lang)} is still unassigned among its subparts.`)
            : L(lang, `Las subpartes de «${hit.part.name}» están repartidas de más por ${money(-pf.unassignedMinor, env.currency, lang)}: suman más que la parte.`, `The subparts of "${hit.part.name}" are over-allocated by ${money(-pf.unassignedMinor, env.currency, lang)}: they add up to more than the part.`),
          pieces: [],
        };
      }
    }
    return {
      verdict: fig.unassignedMinor >= 0
        ? L(lang, `En el sobre «${env.name}» quedan ${money(fig.unassignedMinor, env.currency, lang)} sin repartir: el total es ${money(env.totalMinor, env.currency, lang)} y lo repartido entre sus partes, ${money(fig.allocatedMinor, env.currency, lang)}.`, `In the envelope "${env.name}", ${money(fig.unassignedMinor, env.currency, lang)} is unassigned: the total is ${money(env.totalMinor, env.currency, lang)} and what is allocated among its parts is ${money(fig.allocatedMinor, env.currency, lang)}.`)
        : L(lang, `El sobre «${env.name}» está repartido de más por ${money(-fig.unassignedMinor, env.currency, lang)}: sus partes suman más que el total de ${money(env.totalMinor, env.currency, lang)}. Se puede guardar así, pero la cuenta lo declara.`, `The envelope "${env.name}" is over-allocated by ${money(-fig.unassignedMinor, env.currency, lang)}: its parts add up to more than the total of ${money(env.totalMinor, env.currency, lang)}. It can be saved that way, but the count declares it.`),
      pieces: [],
    };
  }
  if (hit.sub && hit.part) return subAnswer(state, env, hit.part, hit.sub, lang, display);
  if (hit.part) {
    // La doble cuenta: la categoría de la parte también tiene tope
    // mensual — se dicen las dos, cada una con su período (§5).
    const part = hit.part;
    const base = partAnswer(state, env, part, lang, display, names);
    const catId = part.tie?.categoryId;
    if (catId) {
      const cat = state.structure.categories.find((c) => c.id === catId);
      const bf = cat ? budgetOf(state, cat, opts.today.slice(0, 7)) : null;
      if (bf && part.tie?.kind === "cat") {
        const capTxt = L(lang,
          ` Y aparte: ${names.cat(catId)} tiene su tope mensual de ${money(bf.capMinor, bf.capCurrency, lang)}, del que este mes te quedan ${money(bf.leftMinor, bf.capCurrency, lang)}. Son dos cuentas distintas: el tope es del mes y la parte es del sobre, en sus fechas.`,
          ` And apart from that: ${names.cat(catId)} has its monthly cap of ${money(bf.capMinor, bf.capCurrency, lang)}, of which you have ${money(bf.leftMinor, bf.capCurrency, lang)} left this month. They are two different counts: the cap is for the month and the part is for the envelope, on its dates.`);
        return { verdict: base.verdict + capTxt, pieces: base.pieces };
      }
    }
    return base;
  }
  return envAnswer(state, env, lang, display);
}
