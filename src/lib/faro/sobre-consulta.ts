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
 * consulta como consulta a los bancos sellados: si la pregunta no es de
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

/* LA ESCALERA EN LA VOZ (Oscar, 2026-12-20: «Ya no se llaman
 * sobres»): el presupuesto se nombra por su categoría, que es
 * la madre; sin categoría, por su nombre propio, pero el
 * sustantivo es siempre «presupuesto». La parte es el TIPO y
 * la subparte es la CLASE, en las dos lenguas. */
export const presuBase = (env: Envelope, names: SobreNames | undefined, lang: Lang): string => {
  const cat = env.categoryId && names ? names.cat(env.categoryId) : null;
  if (lang === "en") return cat ? `${cat} budget` : `"${env.name}" budget`;
  return cat ? `presupuesto de ${cat}` : `presupuesto «${env.name}»`;
};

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

function findHits(state: LedgerState, t: string, names?: SobreNames): Hit | null {
  const envs = envelopesOf(state).filter((e) => e.state !== "archived");
  // El presupuesto nombrado manda.
  const namedEnvs = envs.filter((e) => {
    const n = foldSobre(e.name);
    return n.length >= 3 && t.includes(n);
  });
  /* LA ESCALERA (2026-12-20): el presupuesto también se
   * encuentra por su categoría, la madre, cuando el turno
   * nombra la estructura («el presupuesto de Casa»): el
   * nombre de la categoría a secas no basta, porque nombra
   * también la categoría misma en otras preguntas. Y la
   * forma del tope («¿cuánto me queda de mi presupuesto
   * de X?») queda fuera entera: es de la familia del tope
   * mensual, no de este plan (la cerca de ES24). */
  if (!namedEnvs.length && names && /\b(presupuesto|presupuestos|sobre|sobres|budget|budgets|envelope|envelopes)\b/.test(t)
    && !/\b(cuanto|cuanta) me queda\b|\bme queda\b/.test(t)) {
    const byCat = envs.filter((e) => {
      if (!e.categoryId) return false;
      const n = foldSobre(names.cat(e.categoryId));
      return n.length >= 3 && t.includes(n);
    });
    if (byCat.length) namedEnvs.push(...byCat);
  }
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

function envAnswer(state: LedgerState, env: Envelope, lang: Lang, display: Currency, names?: SobreNames): SobreConsultaResult {
  const range = fmtRangeShort(lang, env.from, env.to);
  const P = presuBase(env, names, lang);
  if (env.close) {
    const c = env.close;
    const verdict = L(lang,
      `El ${P} (${range}) cerró con ${money(c.spentMinor, env.currency, lang)} gastados de ${money(c.totalMinor, env.currency, lang)}: ${c.parts.map((p) => p.spentMinor === null ? `«${p.name}» fue a mano, sin conteo` : `«${p.name}» ${money(p.spentMinor, env.currency, lang)} de ${money(p.amountMinor, env.currency, lang)}`).join("; ")}. El resumen está sellado: ya no se mueve aunque el libro cambie.`,
      `The ${P} (${range}) closed with ${money(c.spentMinor, env.currency, lang)} spent of ${money(c.totalMinor, env.currency, lang)}: ${c.parts.map((p) => p.spentMinor === null ? `"${p.name}" was by hand, with no count` : `"${p.name}" ${money(p.spentMinor, env.currency, lang)} of ${money(p.amountMinor, env.currency, lang)}`).join("; ")}. The summary is sealed: it no longer moves even if the book changes.`);
    return { verdict, pieces: piecesFor(env, display, lang, c.spentMinor, c.totalMinor - c.spentMinor, Math.max(0, c.spentMinor - c.totalMinor)) };
  }
  const fig: EnvelopeFigure = envelopeFigure(state, env);
  const unassigned = fig.unassignedMinor >= 0
    ? L(lang, `Quedan ${money(fig.unassignedMinor, env.currency, lang)} sin repartir.`, `${money(fig.unassignedMinor, env.currency, lang)} is still unassigned.`)
    : L(lang, `Está repartido de más por ${money(-fig.unassignedMinor, env.currency, lang)}.`, `It is over-allocated by ${money(-fig.unassignedMinor, env.currency, lang)}.`);
  const verdict = L(lang,
    `El ${P} (${range}) es de ${money(env.totalMinor, env.currency, lang)}: llevas ${money(fig.spentMinor, env.currency, lang)} gastados y ${fig.overMinor > 0 ? `te pasaste por ${money(fig.overMinor, env.currency, lang)}` : `te quedan ${money(fig.leftMinor, env.currency, lang)}`}. Repartido: ${money(fig.allocatedMinor, env.currency, lang)}. ${unassigned}`,
    `The ${P} (${range}) is ${money(env.totalMinor, env.currency, lang)}: you have spent ${money(fig.spentMinor, env.currency, lang)} and ${fig.overMinor > 0 ? `you are over by ${money(fig.overMinor, env.currency, lang)}` : `you have ${money(fig.leftMinor, env.currency, lang)} left`}. Allocated: ${money(fig.allocatedMinor, env.currency, lang)}. ${unassigned}`);
  return { verdict, pieces: piecesFor(env, display, lang, fig.spentMinor, fig.leftMinor, fig.overMinor) };
}

function partAnswer(state: LedgerState, env: Envelope, part: EnvelopePart, lang: Lang, display: Currency, names: SobreNames): SobreConsultaResult {
  const range = fmtRangeShort(lang, env.from, env.to);
  const P = presuBase(env, names, lang);
  if (env.close) {
    const cp = env.close.parts.find((p) => p.partId === part.id);
    if (cp) {
      const verdict = cp.spentMinor === null
        ? L(lang, `El tipo «${part.name}» del ${P} fue a mano: guardaba ${money(cp.amountMinor, env.currency, lang)} y no lleva conteo de gasto. Así quedó en el cierre sellado.`, `The type "${part.name}" of the ${P} was by hand: it held ${money(cp.amountMinor, env.currency, lang)} and carries no spend count. That is how it stands in the sealed close.`)
        : L(lang, `El tipo «${part.name}» del ${P} cerró con ${money(cp.spentMinor, env.currency, lang)} gastados de ${money(cp.amountMinor, env.currency, lang)}${cp.spentMinor > cp.amountMinor ? `, pasado por ${money(cp.spentMinor - cp.amountMinor, env.currency, lang)}` : `, y le quedaron ${money(cp.amountMinor - cp.spentMinor, env.currency, lang)}`}. Es el resumen sellado del cierre.`, `The type "${part.name}" of the ${P} closed with ${money(cp.spentMinor, env.currency, lang)} spent of ${money(cp.amountMinor, env.currency, lang)}${cp.spentMinor > cp.amountMinor ? `, over by ${money(cp.spentMinor - cp.amountMinor, env.currency, lang)}` : `, with ${money(cp.amountMinor - cp.spentMinor, env.currency, lang)} left`}. It is the sealed closing summary.`);
      return { verdict, pieces: [] };
    }
  }
  const fig = envelopeFigure(state, env);
  const pf = fig.parts.find((p) => p.part.id === part.id);
  if (!pf) return envAnswer(state, env, lang, display, names);
  const tieTxt = part.tie
    ? part.tie.kind === "cat" ? names.cat(part.tie.categoryId) : names.sub(part.tie.subId)
    : null;
  if (pf.spentMinor === null) {
    return {
      verdict: L(lang,
        `El tipo «${part.name}» del ${P} (${range}) es a mano: guarda su monto de ${money(part.amountMinor, env.currency, lang)} para planear, pero no lleva conteo de gasto. Si quieres que cuente, átalo a una categoría desde su tarjeta.`,
        `The type "${part.name}" of the ${P} (${range}) is by hand: it holds its amount of ${money(part.amountMinor, env.currency, lang)} for planning, but it carries no spend count. If you want it to count, tie it to a category from its card.`),
      pieces: [],
    };
  }
  const inner = pf.unassignedMinor >= 0
    ? L(lang, ` Dentro del tipo quedan ${money(pf.unassignedMinor, env.currency, lang)} sin repartir entre sus clases.`, ` Inside the type, ${money(pf.unassignedMinor, env.currency, lang)} is still unassigned among its classes.`)
    : L(lang, ` Sus clases están repartidas de más por ${money(-pf.unassignedMinor, env.currency, lang)}.`, ` Its classes are over-allocated by ${money(-pf.unassignedMinor, env.currency, lang)}.`);
  return {
    verdict: L(lang,
      `El tipo «${part.name}» del ${P} (${range})${tieTxt ? `, atado a ${tieTxt},` : ""} lleva ${money(pf.spentMinor, env.currency, lang)} gastados de ${money(part.amountMinor, env.currency, lang)}: ${pf.overMinor > 0 ? `va pasado por ${money(pf.overMinor, env.currency, lang)}` : `te quedan ${money(pf.leftMinor, env.currency, lang)}`}.${part.subs.length ? inner : ""}`,
      `The type "${part.name}" of the ${P} (${range})${tieTxt ? `, tied to ${tieTxt},` : ""} has ${money(pf.spentMinor, env.currency, lang)} spent of ${money(part.amountMinor, env.currency, lang)}: ${pf.overMinor > 0 ? `it is over by ${money(pf.overMinor, env.currency, lang)}` : `you have ${money(pf.leftMinor, env.currency, lang)} left`}.${part.subs.length ? inner : ""}`),
    pieces: piecesFor(env, display, lang, pf.spentMinor, pf.leftMinor, pf.overMinor),
  };
}

function subAnswer(state: LedgerState, env: Envelope, part: EnvelopePart, sub: EnvelopeSub, lang: Lang, display: Currency, names?: SobreNames): SobreConsultaResult {
  const P = presuBase(env, names, lang);
  if (env.close) {
    const cp = env.close.parts.find((p) => p.partId === part.id);
    const cs = cp?.subs.find((s) => s.subId === sub.id);
    if (cs) {
      return {
        verdict: cs.spentMinor === null
          ? L(lang, `La clase «${sub.name}» de «${part.name}» fue a mano: guardaba ${money(cs.amountMinor, env.currency, lang)}, sin conteo. Así quedó en el cierre sellado.`, `The class "${sub.name}" of "${part.name}" was by hand: it held ${money(cs.amountMinor, env.currency, lang)}, with no count. That is how it stands in the sealed close.`)
          : L(lang, `La clase «${sub.name}» de «${part.name}» cerró con ${money(cs.spentMinor, env.currency, lang)} gastados de ${money(cs.amountMinor, env.currency, lang)}. Es el resumen sellado del cierre.`, `The class "${sub.name}" of "${part.name}" closed with ${money(cs.spentMinor, env.currency, lang)} spent of ${money(cs.amountMinor, env.currency, lang)}. It is the sealed closing summary.`),
        pieces: [],
      };
    }
  }
  const fig = envelopeFigure(state, env);
  const sf = fig.parts.find((p) => p.part.id === part.id)?.subs.find((s) => s.sub.id === sub.id);
  if (!sf) return partAnswer(state, env, part, lang, display, names ?? { cat: (id) => id, sub: (id) => id });
  if (sf.spentMinor === null) {
    return {
      verdict: L(lang,
        `La clase «${sub.name}» de «${part.name}» es a mano: guarda ${money(sub.amountMinor, env.currency, lang)} y no lleva conteo de gasto.`,
        `The class "${sub.name}" of "${part.name}" is by hand: it holds ${money(sub.amountMinor, env.currency, lang)} and carries no spend count.`),
      pieces: [],
    };
  }
  return {
    verdict: L(lang,
      `La clase «${sub.name}» de «${part.name}» (${P}) lleva ${money(sf.spentMinor, env.currency, lang)} gastados de ${money(sub.amountMinor, env.currency, lang)}: ${sf.overMinor > 0 ? `va pasada por ${money(sf.overMinor, env.currency, lang)}` : `te quedan ${money(sf.leftMinor, env.currency, lang)}`}. Su gasto ya vive dentro del de su tipo; no se suma dos veces.`,
      `The class "${sub.name}" of "${part.name}" (the ${P}) has ${money(sf.spentMinor, env.currency, lang)} spent of ${money(sub.amountMinor, env.currency, lang)}: ${sf.overMinor > 0 ? `it is over by ${money(sf.overMinor, env.currency, lang)}` : `you have ${money(sf.leftMinor, env.currency, lang)} left`}. Its spend already lives inside its type's; it is never counted twice.`),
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
  const hit = findHits(state, t, names);
  const pregunta = /\b(cuanto|cuanta|cuantos|como|que|queda|quedan|llevo|llevas|gaste|gastado|pasad|pase|paso|cerro|cierro|cambio|cambios|sin repartir|how much|how did|what|left|spent|over|unassigned|changed|close|closed)\b/.test(t);
  if (!pregunta) return null;

  // Sin sobres y la pregunta los nombra: la falta honesta.
  // Pero si pregunta por el total ahorrado, es de ahorros.
  if (!anyEnv) {
    if (mentionsSobre && AHORRO_TOTAL.test(t)) return null;
    if (mentionsSobre) {
      return {
        verdict: L(lang,
          "Todavía no tienes presupuestos. Un presupuesto es un plan con nombre y fechas, bajo su categoría, que se reparte en tipos; lo creas en la chip de Presupuestos de Central o en su tarjeta de Estudio, en un solo paso.",
          "You have no budgets yet. A budget is a plan with a name and dates, under its category, split into types; you create it in Central's Budgets chip or in its Study card, in one step."),
        pieces: [],
      };
    }
    return null;
  }
  if (!hit) {
    // «¿Cuánto queda sin repartir?» / «¿cómo va mi presupuesto?»
    // sin nombre: con uno solo vivo se responde; con varios, se
    // nombran.
    if (!mentionsSobre && !/\bsin repartir\b|\bunassigned\b/.test(t)) return null;
    const live = envs.filter((e) => e.state === "live");
    if (live.length === 1) return envAnswer(state, live[0], lang, display, names);
    if (live.length > 1) {
      return {
        verdict: L(lang,
          `Tienes ${live.length} presupuestos vivos: ${live.map((e) => `«${e.name}»`).join(", ")}. Dime cuál y te doy su cuenta entera.`,
          `You have ${live.length} live budgets: ${live.map((e) => `"${e.name}"`).join(", ")}. Tell me which one and I'll give you its whole count.`),
        pieces: [],
      };
    }
    return null;
  }
  if ("ambiguous" in hit) {
    return {
      verdict: L(lang,
        `Ese nombre vive en más de un presupuesto: ${hit.ambiguous.join(" y ")}. Dime de cuál presupuesto y te respondo de ese.`,
        `That name lives in more than one budget: ${hit.ambiguous.join(" and ")}. Tell me which budget and I'll answer for that one.`),
      pieces: [],
    };
  }

  const env = hit.env;
  const P = presuBase(env, names, lang);
  // «¿Qué cambió?»: el registro del presupuesto, con sus frases.
  if (/\b(que cambio|que cambios|cambio en|cambios (en|del)|what changed|changes)\b/.test(t)) {
    const evs = envelopeEventsOf(state).filter((e) => e.envelopeId === env.id).slice(-3).reverse();
    if (!evs.length) {
      return { verdict: L(lang, `El ${P} no tiene cambios registrados todavía.`, `The ${P} has no recorded changes yet.`), pieces: [] };
    }
    const lines = evs.map((e) => {
      const p = eventPhrase(e, lang);
      return p.figures ? `${p.fact} (${p.figures})` : p.fact;
    });
    return {
      verdict: L(lang,
        `Lo último que cambió en el ${P}: ${lines.join("; ")}. El registro entero vive en el pliegue «Cambios» de su tarjeta, en Estudio.`,
        `The latest changes in the ${P}: ${lines.join("; ")}. The whole record lives in the "Changes" fold of its card, in Study.`),
      pieces: [],
    };
  }
  // «Sin repartir»: del presupuesto entero o dentro de un tipo.
  if (/\b(sin repartir|unassigned|unallocated)\b/.test(t)) {
    const fig = envelopeFigure(state, env);
    if (hit.part) {
      const pf = fig.parts.find((p) => p.part.id === hit.part!.id);
      if (pf) {
        return {
          verdict: pf.unassignedMinor >= 0
            ? L(lang, `Dentro del tipo «${hit.part.name}» del ${P} quedan ${money(pf.unassignedMinor, env.currency, lang)} sin repartir entre sus clases.`, `Inside the type "${hit.part.name}" of the ${P}, ${money(pf.unassignedMinor, env.currency, lang)} is still unassigned among its classes.`)
            : L(lang, `Las clases de «${hit.part.name}» están repartidas de más por ${money(-pf.unassignedMinor, env.currency, lang)}: suman más que el tipo.`, `The classes of "${hit.part.name}" are over-allocated by ${money(-pf.unassignedMinor, env.currency, lang)}: they add up to more than the type.`),
          pieces: [],
        };
      }
    }
    return {
      verdict: fig.unassignedMinor >= 0
        ? L(lang, `En el ${P} quedan ${money(fig.unassignedMinor, env.currency, lang)} sin repartir: el total es ${money(env.totalMinor, env.currency, lang)} y lo repartido entre sus tipos, ${money(fig.allocatedMinor, env.currency, lang)}.`, `In the ${P}, ${money(fig.unassignedMinor, env.currency, lang)} is unassigned: the total is ${money(env.totalMinor, env.currency, lang)} and what is allocated among its types is ${money(fig.allocatedMinor, env.currency, lang)}.`)
        : L(lang, `El ${P} está repartido de más por ${money(-fig.unassignedMinor, env.currency, lang)}: sus tipos suman más que el total de ${money(env.totalMinor, env.currency, lang)}. Se puede guardar así, pero la cuenta lo declara.`, `The ${P} is over-allocated by ${money(-fig.unassignedMinor, env.currency, lang)}: its types add up to more than the total of ${money(env.totalMinor, env.currency, lang)}. It can be saved that way, but the count declares it.`),
      pieces: [],
    };
  }
  if (hit.sub && hit.part) return subAnswer(state, env, hit.part, hit.sub, lang, display, names);
  if (hit.part) {
    // La doble cuenta: la categoría de la parte también tiene tope
    // mensual — se dicen las dos, cada una con su período (§5).
    const part = hit.part;
    const base = partAnswer(state, env, part, lang, display, names);
    const catId = part.tie?.categoryId;
    if (catId) {
      const cat = state.structure.categories.find((c) => c.id === catId);
      const bf = cat ? budgetOf(state, cat, opts.today.slice(0, 7), opts.today) : null;
      if (bf && part.tie?.kind === "cat") {
        const capTxt = L(lang,
          ` Y aparte: ${names.cat(catId)} tiene su tope mensual de ${money(bf.capMinor, bf.capCurrency, lang)}, del que este mes te quedan ${money(bf.leftMinor, bf.capCurrency, lang)}. Son dos cuentas distintas: el tope es del mes y el tipo es del presupuesto, en sus fechas.`,
          ` And apart from that: ${names.cat(catId)} has its monthly cap of ${money(bf.capMinor, bf.capCurrency, lang)}, of which you have ${money(bf.leftMinor, bf.capCurrency, lang)} left this month. They are two different counts: the cap is for the month and the type is for the budget, on its dates.`);
        return { verdict: base.verdict + capTxt, pieces: base.pieces };
      }
    }
    return base;
  }
  return envAnswer(state, env, lang, display, names);
}
