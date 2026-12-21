// Asesor rules (1.3.117): small, exact checks on the user's own books. Every rule carries the one number that backs it
// (integer minor units, never floats), the help topic that explains that number, and one place to go and act.
// Pure and read-only: it never writes the ledger. No guessing: a rule with too little history says nothing.
import { bookMode, readAdvisor, type BookMode } from "./advisor.ts";
import { cushionOf } from "./funds.ts";
import { savingsStock } from "./savings.ts";
import { insPremiumChange } from "./insurance.ts";
import { paceReading, paceSay } from "./patron.ts";
import { intervalOf, perYear } from "./cadence.ts";
export { perYear };
import { duesWindow } from "./dues.ts";
import { convertMinor, formatMoney, formatRate } from "./money.ts";
import type { Currency, Lang, LedgerState, Line, SectionId } from "./types.ts";

type Namer = { cat: (id: string) => string; sub: (id: string) => string; purchase: (id: string) => string; catalog: (id: string) => string };

export type RuleId = "pace" | "due" | "category" | "outlier" | "recurring" | "goal" | "cushion" | "floor" | "overcommit" | "insurance";
export type RuleTone = "good" | "calm" | "warn" | "bad";
/** Where the one tap goes: a line in its book, a whole book, or a manual-style place (screen + anchor). */
export type RuleGo =
  | { kind: "line"; section: SectionId; lineId: string }
  | { kind: "book"; section: SectionId }
  | { kind: "place"; topic: string; screen: "vault-owe" | "vault-meta" | "vault-emergencia" | "vault-save"; anchor?: string; fold?: string };
export type Rule = {
  id: RuleId;
  tone: RuleTone;
  /** Short row title (fits one line at 360 px / root 20 px). */
  title: string;
  /** Small caps label under the title: what the number is measured against. */
  kicker: string;
  /** The backing number, already formatted ("+$45.00", "12 días", "2,4 meses", "jun 2028"). */
  num: string;
  /** One plain sentence with the figures behind the number; money also shown in the other currency. */
  say: string;
  /** 0..1 fill of the row's bar (its reference is said in the help topic). */
  fill: number;
  /** Help topic for the number's (?). */
  topic: string;
  go: RuleGo;
  /** Exact values the tests check (minor units, days, months×10). */
  v: Record<string, number | string>;
  /** 1.3.494 (censo de mini-ayudas con figura): la hoja de cálculo de la fila —
      qué es, cómo se calcula y qué significa, con las cifras vivas ya puestas.
      Solo la llevan las reglas cuya mini-ayuda ES una forma (ritmo, colchón y
      piso de emergencia); su (?) abre la hoja Explain en vez de la burbuja sola. */
  explain?: { meaning: string; formula: string; implication: string };
  /** 1.3.982 (Oscar, 2026-12-19, «Ve, aprende. Vuelve.»): la banda de la
      fila — las cifras de la frase en celdas (cifra sobre rótulo), con la
      ropa de la banda de Presupuestos. La frase queda entera en el dato:
      la hoja de cálculo y las demás superficies la siguen leyendo; la
      torre y el área pintan la banda cuando la fila la lleva. */
  cells?: { v: string; l: string }[];
};
export type RuleGoal = { monthlyMinor: number; totalMinor: number; years: number };
export type RuleOptions = { today?: Date; goal?: RuleGoal | null; census?: boolean };

const L = (lang: Lang, es: string, en: string) => (lang === "en" ? en : es);
const pad = (n: number) => String(n).padStart(2, "0");
const isoOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function shiftKey(key: string, delta: number): string {
  const d = new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}
function monthsBetween(a: string, b: string): number {
  return (Number(b.slice(0, 4)) - Number(a.slice(0, 4))) * 12 + Number(b.slice(5, 7)) - Number(a.slice(5, 7));
}
/** Integer division rounded half away from zero (exact for safe integers). */
export function divRound(n: number, d: number): number {
  if (!d) return 0;
  const neg = (n < 0) !== (d < 0);
  const an = Math.abs(Math.trunc(n));
  const ad = Math.abs(Math.trunc(d));
  const q = Math.floor((an + Math.floor(ad / 2)) / ad);
  return neg ? -q : q;
}
/** Middle value of integers (even count: the lower of the two middles' rounded mean, so it never overstates). */
export function medianInt(values: number[]): number {
  const v = [...values].sort((a, b) => a - b);
  if (!v.length) return 0;
  const m = v.length >> 1;
  return v.length % 2 ? v[m]! : Math.floor((v[m - 1]! + v[m]!) / 2);
}
/** How many months one payment covers (1 for anything that repeats within a month). */
function periodMonths(cadence: string): number {
  const iv = intervalOf(cadence);
  if (!iv) return 1;
  if (iv.unit === "m") return iv.every;
  if (iv.unit === "y") return iv.every * 12;
  return Math.max(1, Math.floor(iv.every / 30));
}
function roleOf(state: LedgerState, categoryId: string): string {
  return state.structure.categories.find((c) => c.id === categoryId)?.role ?? "";
}
function sectionOf(kind: Line["kind"]): SectionId {
  if (kind.startsWith("income")) return "income";
  if (kind === "expense-fixed") return "fixed";
  if (kind === "expense-variable") return "variable";
  if (kind === "purchase") return "shops";
  return "subs";
}
const isOut = (state: LedgerState, l: Line) => l.active && !l.rest && !l.xfer && !l.kind.startsWith("income") && roleOf(state, l.categoryId) !== "savings";
const seriesKey = (l: Line) => l.seriesId || `${l.concept.trim().toLowerCase()}|${l.categoryId}`;

/** El modo mínimo de cada regla (la misma tabla que RULE_MIN_MODE en mode.ts;
 *  la cerca de modos296 la verifica contra el registro por comportamiento).
 *  La regla pace es el caso X-10: su forma patrón es de Completo, pero en
 *  Ritmo vive como descripción lineal — por eso el filtro la trata aparte. */
const RULE_MIN: Record<RuleId, BookMode> = {
  due: "esencial", category: "ritmo", outlier: "ritmo", recurring: "ritmo",
  pace: "completo", goal: "completo", cushion: "completo", floor: "completo",
  overcommit: "completo", insurance: "completo",
};
const MODE_RANK: Record<BookMode, number> = { esencial: 0, ritmo: 1, completo: 2 };

/** Every rule that has something true and useful to say about this month, worst first. */
export function adviceRules(state: LedgerState, key: string, lang: Lang, names: Namer, options: RuleOptions = {}): Rule[] {
  // 3.3 (T-5): el censo derivado corre la construcción COMO Completo y sin el
  // filtro de modo — cuenta los avisos que los constructores levantan de verdad
  // (leyendo la ventana de dues.ts y la lectura de patron.ts en su origen), no
  // los que el modo actual del libro ya dejó pasar. Ver alertCensus abajo.
  const census = options.census === true;
  const mode: BookMode = census ? "completo" : bookMode(state);
  const today = options.today ?? new Date();
  const { display, rateE4 } = state.settings;
  const other: Currency = display === "USD" ? "NIO" : "USD";
  const view = (l: Line) => (l.active && !l.rest ? convertMinor(l.amountMinor, l.currency, display, rateE4) : 0);
  const money = (n: number) => formatMoney(n, display, lang);
  const both = (n: number) => {
    const conv = convertMinor(n, display, other, rateE4);
    // El dato en córdobas entre paréntesis no lee centavos (Oscar,
    // 2026-12-19, sobre su captura): se redondea al córdoba entero.
    const shown = other === "NIO" ? Math.round(conv / 100) * 100 : conv;
    return `${money(n)} (${formatMoney(shown, other, lang)})`;
  };
  const signed = (n: number) => `${n < 0 ? "−" : "+"}${money(Math.abs(n))}`;
  const lineName = (l: Line) => l.concept || names.sub(l.subId) || names.cat(l.categoryId) || names.purchase(l.categoryId) || "—";
  const catName = (id: string) => names.cat(id) || names.purchase(id) || L(lang, "Otros", "Other");
  const fmtDay = (iso: string) => new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-NI", { day: "numeric", month: "short" }).format(new Date(`${iso}T12:00:00`)).replace(".", "");
  const fmtMonth = (k: string) => new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-NI", { month: "short", year: "numeric" }).format(new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, 1)).replace(".", "").replace(" de ", " ");
  const lines = state.months[key]?.lines ?? [];
  const reading = readAdvisor(state, key, lang, names, { today });
  // 1.3.290 (modelo de ahorros, oleada 4): the partition is the only stock any rule reads —
  // the goal rule's own snapshot walk and every other private count are gone.
  const stockAll = savingsStock(state, key);
  const income = reading.income;
  // A figure only counts as "notable" past 3% of income and never under US$20 (in the view currency).
  const floor = Math.max(display === "USD" ? 2000 : convertMinor(2000, "USD", display, rateE4), divRound(income * 3, 100));
  const todayKey = `${today.getFullYear()}-${pad(today.getMonth() + 1)}`;
  const current = key === todayKey;
  const rules: Rule[] = [];

  /* 1. Pace: at this month's day-to-day pace, how many days the money that is left lasts.
     1.3.248: with two or more closed months, the learned pattern (patron.ts) takes
     this rule's surface — tone, kicker, number and sentence come from paceSay, the
     same reading Central's note and the shell's notification judge by. While the
     pattern is still learning, the rule below is the honest scaffolding: the daily
     variable pace, exactly as it always was. */
  if (current && income > 0) {
    const day = today.getDate();
    const dim = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const daysLeft = dim - day;
    const todayIso = isoOf(today);
    const daily = lines.filter((l) => isOut(state, l) && (l.kind === "expense-variable" || l.kind === "purchase") && roleOf(state, l.categoryId) !== "debt" && (!l.bookedOn || l.bookedOn.slice(0, 10) <= todayIso));
    const spent = daily.reduce((a, l) => a + view(l), 0);
    const left = reading.left;
    const paceRd = paceReading(state, key, today);
    // La forma patrón de la regla solo nace en Completo (A-3): en Ritmo la
    // regla cae a su andamiaje lineal de siempre, que es la descripción.
    const patternFires = mode === "completo" && paceRd.status === "ready" && paceRd.spentMinor > 0;
    if (daysLeft > 0 && (spent > 0 || patternFires)) {
      const perDay = divRound(spent, day);
      const covered = left > 0 && spent > 0 ? Math.floor((left * day) / spent) : 0;
      const atEnd = left - divRound(spent * daysLeft, day);
      const enough = covered >= daysLeft;
      const runOut = isoOf(new Date(today.getFullYear(), today.getMonth(), day + covered));
      if (patternFires) {
        const ps = paceSay(paceRd, lang, money, income);
        rules.push({
          id: "pace",
          tone: ps.tone,
          title: L(lang, "Ritmo del mes", "Month's pace"),
          kicker: L(lang, "Contra tu patrón", "Against your pattern"),
          num: money(paceRd.projectedMinor),
          say: ps.say,
          fill: paceRd.expectedMinor > 0 ? Math.min(1, paceRd.spentMinor / paceRd.expectedMinor) : 1,
          topic: "regla-ritmo",
          go: { kind: "book", section: "variable" },
          v: { spent, perDay, left, covered, daysLeft, atEnd, pSpent: paceRd.spentMinor, pExpected: paceRd.expectedMinor, pDelta: paceRd.deltaMinor, pProjected: paceRd.projectedMinor, pShare: paceRd.expectedSharePct, pMonths: paceRd.monthsUsed, verdict: paceRd.verdict ?? "" },
          explain: {
            meaning: L(lang, "Tu ritmo se mide contra tu propio patrón: lo que sueles llevar gastado a esta altura del mes, no contra una regla de afuera.", "Your pace is measured against your own pattern: what you usually have spent by this point in the month, not against an outside rule."),
            formula: L(lang, `Tu patrón esperaba ${money(paceRd.expectedMinor)} a hoy y llevas ${money(paceRd.spentMinor)} en ${day} ${day === 1 ? "día" : "días"}; a ese paso, el mes cierra en ${money(paceRd.projectedMinor)}.`, `Your pattern expected ${money(paceRd.expectedMinor)} by today and you are at ${money(paceRd.spentMinor)} over ${day} ${day === 1 ? "day" : "days"}; at this pace, the month closes at ${money(paceRd.projectedMinor)}.`),
            implication: ps.say,
          },
        });
      } else if (mode === "ritmo") {
        // Ola 1 (BR-3): en Ritmo la forma lineal DESCRIBE, no proyecta — ni
        // saldo de cierre ni fecha de agotamiento, tampoco como cifra-teaser
        // (la promesa de la etapa 3.2: «la descripción»). La proyección es
        // del Patrón, y el Patrón es de Completo. Todo número aquí es un
        // hecho de hoy: ritmo por día, gastado, días corridos y lo que queda.
        rules.push({
          id: "pace",
          tone: left <= 0 ? "bad" : "calm",
          title: L(lang, "Ritmo del mes", "Month's pace"),
          kicker: L(lang, `${money(perDay)} al día`, `${money(perDay)} a day`),
          num: left <= 0 ? signed(left) : money(left),
          say: left <= 0
            ? L(lang, `Ya no queda para el día a día: faltan ${both(-left)} y quedan ${daysLeft} días del mes.`, `Nothing is left for daily spending: ${both(-left)} short with ${daysLeft} days to go.`)
            : L(lang, `Al ritmo de ${money(perDay)} al día, llevas ${both(spent)} en ${day} ${day === 1 ? "día" : "días"} y te quedan ${both(left)}.`, `At ${money(perDay)} a day, you have spent ${both(spent)} over ${day} ${day === 1 ? "day" : "days"} and ${both(left)} is left.`),
          fill: Math.min(1, day / dim),
          topic: "regla-ritmo",
          go: { kind: "book", section: "variable" },
          v: { spent, perDay, left, covered, daysLeft, atEnd },
          explain: {
            meaning: L(lang, "El ritmo es lo que gastas al día en el gasto del día a día, medido solo con lo que ya pasó: en este modo ningún número mira al futuro.", "Pace is what you spend per day on day-to-day spending, measured only with what has already happened: in this mode no number looks into the future."),
            formula: L(lang, `Llevas ${both(spent)} en ${day} ${day === 1 ? "día" : "días"}: ${money(perDay)} al día. Te quedan ${both(left)} para los ${daysLeft} días que faltan.`, `You are at ${both(spent)} over ${day} ${day === 1 ? "day" : "days"}: ${money(perDay)} a day. ${both(left)} is left for the ${daysLeft} remaining days.`),
            implication: left <= 0
              ? L(lang, `Ya no queda para el día a día: faltan ${both(-left)} y quedan ${daysLeft} días del mes.`, `Nothing is left for daily spending: ${both(-left)} short with ${daysLeft} days to go.`)
              : L(lang, `Al ritmo de ${money(perDay)} al día, llevas ${both(spent)} en ${day} ${day === 1 ? "día" : "días"} y te quedan ${both(left)}.`, `At ${money(perDay)} a day, you have spent ${both(spent)} over ${day} ${day === 1 ? "day" : "days"} and ${both(left)} is left.`),
          },
        });
      } else {
        rules.push({
          id: "pace",
          tone: left <= 0 ? "bad" : enough ? "good" : "warn",
          title: L(lang, "Ritmo del mes", "Month's pace"),
          kicker: L(lang, `${money(perDay)} al día`, `${money(perDay)} a day`),
          num: enough ? signed(atEnd) : L(lang, `${covered} ${covered === 1 ? "día" : "días"}`, `${covered} ${covered === 1 ? "day" : "days"}`),
          say: left <= 0
            ? L(lang, `Ya no queda para el día a día: faltan ${both(-left)} y quedan ${daysLeft} días del mes.`, `Nothing is left for daily spending: ${both(-left)} short with ${daysLeft} days to go.`)
            : enough
              ? L(lang, `Al ritmo de ${money(perDay)} al día, lo que queda alcanza y cierras el mes con ${both(atEnd)}.`, `At ${money(perDay)} a day, what is left lasts and you close the month with ${both(atEnd)}.`)
              : L(lang, `Al ritmo de ${money(perDay)} al día, lo que queda, ${both(left)}, se acaba el ${fmtDay(runOut)}: ${daysLeft - covered} días antes del cierre.`, `At ${money(perDay)} a day, what is left, ${both(left)}, runs out on ${fmtDay(runOut)}: ${daysLeft - covered} days before month end.`),
          fill: left <= 0 ? 0 : Math.min(1, covered / daysLeft),
          topic: "regla-ritmo",
          go: { kind: "book", section: "variable" },
          v: { spent, perDay, left, covered, daysLeft, atEnd },
          explain: {
            meaning: L(lang, "El ritmo reparte lo que te queda entre los días que faltan y lo compara con lo que vienes gastando al día: así se sabe si alcanza o qué día se acaba.", "Pace spreads what you have left over the remaining days and compares it with what you have been spending per day: that is how you know whether it lasts, or on what day it runs out."),
            formula: left <= 0
              ? L(lang, `Lo que quedaba ya se pasó por ${both(-left)} y aún quedan ${daysLeft} días del mes.`, `What was left is already overspent by ${both(-left)} and ${daysLeft} days of the month still remain.`)
              : enough
                ? L(lang, `Gastas ${money(perDay)} al día y quedan ${daysLeft} días: lo que queda, ${both(left)}, alcanza y al cierre sobran ${both(atEnd)}.`, `You spend ${money(perDay)} a day and ${daysLeft} days remain: what is left, ${both(left)}, lasts and ${both(atEnd)} remains at the close.`)
                : L(lang, `Gastas ${money(perDay)} al día: lo que queda, ${both(left)}, cubre ${covered} ${covered === 1 ? "día" : "días"} y se acaba el ${fmtDay(runOut)}, ${daysLeft - covered} días antes del cierre.`, `You spend ${money(perDay)} a day: what is left, ${both(left)}, covers ${covered} ${covered === 1 ? "day" : "days"} and runs out on ${fmtDay(runOut)}, ${daysLeft - covered} days before the close.`),
            implication: left <= 0
              ? L(lang, `Ya no queda para el día a día: faltan ${both(-left)} y quedan ${daysLeft} días del mes.`, `Nothing is left for daily spending: ${both(-left)} short with ${daysLeft} days to go.`)
              : enough
                ? L(lang, `Al ritmo de ${money(perDay)} al día, lo que queda alcanza y cierras el mes con ${both(atEnd)}.`, `At ${money(perDay)} a day, what is left lasts and you close the month with ${both(atEnd)}.`)
                : L(lang, `Al ritmo de ${money(perDay)} al día, lo que queda, ${both(left)}, se acaba el ${fmtDay(runOut)}: ${daysLeft - covered} días antes del cierre.`, `At ${money(perDay)} a day, what is left, ${both(left)}, runs out on ${fmtDay(runOut)}: ${daysLeft - covered} days before month end.`),
          },
        });
      }
    }
  }

  /* 2. Payments due in the next 14 days — from the ONE dues window (dues.ts, 1.3.149): cuotas,
     card minimums and loans with a due day. This rule keeps its old reading of the window: the
     future only (overdue entries belong to book-side's list), money due IN (lent) is not a payment. */
  if (current) {
    const t0 = isoOf(today);
    const t7 = isoOf(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7));
    const items: { name: string; minor: number; on: string; go: RuleGo; card: boolean; amtKnown: boolean }[] = [];
    for (const e of duesWindow(state, 14, t0)) {
      if (e.kind === "lent" || e.on < t0) continue;
      const go: RuleGo = e.kind === "card"
        ? { kind: "place", topic: "tarjetas", screen: "vault-owe", fold: "debt-loans", anchor: "debt-cards" }
        : e.kind === "loan"
          ? { kind: "place", topic: "prestamos", screen: "vault-owe", fold: "debt-loans", anchor: "cobros-loans" }
          : { kind: "line", section: sectionOf(e.line!.kind), lineId: e.id };
      items.push({ name: e.line ? lineName(e.line) : e.name, minor: e.amt ?? 0, on: e.on, card: e.kind === "card", go, amtKnown: e.amt != null });
    }
    items.sort((a, b) => a.on.localeCompare(b.on) || b.minor - a.minor);
    if (items.length) {
      // Ola 2 (BR2-5): las sumas cuentan solo lo que tiene cifra — el préstamo
      // entra con amt null («no figure is invented») y la regla lo convertía
      // en un titular «C$0.00» y en un total que sumaba un pago y callaba el
      // otro. Sin cifra conocida, el titular es el conteo, no un cero; y la
      // frase declara cuántos pagos no tienen importe.
      const in7 = items.filter((i) => i.on <= t7 && i.amtKnown).reduce((a, i) => a + i.minor, 0);
      const in14 = items.filter((i) => i.amtKnown).reduce((a, i) => a + i.minor, 0);
      const unknownCount = items.filter((i) => !i.amtKnown).length;
      const in7Items = items.filter((i) => i.on <= t7);
      const kickerAmt = in7Items.some((i) => i.amtKnown) ? money(in7) : in7Items.length ? L(lang, "sin importe conocido", "no known amount") : money(0);
      const unknownPart = unknownCount
        ? L(lang, unknownCount === 1 ? " De uno no se conoce el importe." : ` De ${unknownCount} no se conoce el importe.`, unknownCount === 1 ? " One has no known amount." : ` ${unknownCount} have no known amount.`)
        : "";
      const left = reading.left;
      const list = items.slice(0, 3).map((i) => (i.amtKnown ? `${i.name} ${money(i.minor)} ${L(lang, "el", "on")} ${fmtDay(i.on)}` : `${i.name} ${L(lang, "el", "on")} ${fmtDay(i.on)}`)).join(", ");
      rules.push({
        id: "due",
        tone: income > 0 && in14 > left ? "warn" : "calm",
        title: L(lang, "Pagos en 14 días", "Due in 14 days"),
        kicker: L(lang, `7 días: ${kickerAmt}`, `7 days: ${kickerAmt}`),
        num: in14 > 0 || !unknownCount ? money(in14) : L(lang, `${items.length} ${items.length === 1 ? "pago" : "pagos"}`, `${items.length} ${items.length === 1 ? "payment" : "payments"}`),
        say: (L(lang, in14 > 0 ? `${items.length} ${items.length === 1 ? "pago" : "pagos"} por ${both(in14)}: ${list}${items.length > 3 ? "…" : ""}.` : `${items.length} ${items.length === 1 ? "pago" : "pagos"} con fecha: ${list}${items.length > 3 ? "…" : ""}.`, in14 > 0 ? `${items.length} ${items.length === 1 ? "payment" : "payments"} for ${both(in14)}: ${list}${items.length > 3 ? "…" : ""}.` : `${items.length} ${items.length === 1 ? "payment" : "payments"} with dates: ${list}${items.length > 3 ? "…" : ""}.`) + unknownPart).replace("….", "."),
        fill: left > 0 ? Math.min(1, in14 / left) : 1,
        topic: "regla-pagos",
        go: items[0]!.go,
        v: { in7, in14, count: items.length, first: items[0]!.name },
      });
    }
  }

  /* 3. A category above its own average of the last 3 months (needs 2 of those months with data). */
  {
    const prior = [1, 2, 3].map((i) => shiftKey(key, -i)).filter((k) => (state.months[k]?.lines ?? []).some((l) => isOut(state, l) && view(l) > 0));
    if (prior.length >= 2) {
      const byCat = (k: string) => {
        const m = new Map<string, number>();
        for (const l of state.months[k]?.lines ?? []) {
          if (!isOut(state, l) || roleOf(state, l.categoryId) === "debt") continue;
          m.set(l.categoryId || "other", (m.get(l.categoryId || "other") ?? 0) + view(l));
        }
        return m;
      };
      const now = byCat(key);
      const past = prior.map(byCat);
      let best: { id: string; now: number; avg: number; delta: number; pct: number } | null = null;
      let ups = 0;
      for (const [id, n] of now) {
        const avg = divRound(past.reduce((a, m) => a + (m.get(id) ?? 0), 0), prior.length);
        const delta = n - avg;
        if (avg <= 0 || delta * 100 < avg * 25 || delta < floor) continue;
        ups += 1;
        if (!best || delta > best.delta) best = { id, now: n, avg, delta, pct: divRound(delta * 100, avg) };
      }
      if (best) {
        const top = lines.filter((l) => isOut(state, l) && (l.categoryId || "other") === best!.id).sort((a, b) => view(b) - view(a))[0]!;
        const name = catName(best.id);
        rules.push({
          id: "category",
          tone: "warn",
          title: L(lang, `${name} subió`, `${name} went up`),
          kicker: L(lang, `+${best.pct}% vs promedio`, `+${best.pct}% vs average`),
          num: signed(best.delta),
          say: L(lang, `${name}: ${both(best.now)} este mes contra ${money(best.avg)} de promedio en ${prior.length} meses${ups > 1 ? `; ${ups - 1} categoría${ups > 2 ? "s" : ""} más también subió` : ""}. Lo que más pesó: ${lineName(top)} (${money(view(top))}).`, `${name}: ${both(best.now)} this month against a ${money(best.avg)} average over ${prior.length} months${ups > 1 ? `; ${ups - 1} more ${ups > 2 ? "categories" : "category"} also rose` : ""}. The heaviest line: ${lineName(top)} (${money(view(top))}).`),
          fill: Math.min(1, best.now / (best.avg * 2)),
          topic: "regla-categoria",
          go: { kind: "line", section: sectionOf(top.kind), lineId: top.id },
          v: { cat: best.id, now: best.now, avg: best.avg, delta: best.delta, pct: best.pct, months: prior.length, ups },
        });
      }
    }
  }

  /* 4. One line far above its own usual (median of its last 6 months, at least 2 of them). */
  {
    const hist = new Map<string, number[]>();
    for (let i = 1; i <= 6; i += 1) {
      const per = new Map<string, number>();
      for (const l of state.months[shiftKey(key, -i)]?.lines ?? []) if (isOut(state, l) && roleOf(state, l.categoryId) !== "debt") per.set(seriesKey(l), (per.get(seriesKey(l)) ?? 0) + view(l));
      for (const [s, n] of per) if (n > 0) hist.set(s, [...(hist.get(s) ?? []), n]);
    }
    let best: { line: Line; amount: number; usual: number; excess: number; months: number } | null = null;
    const nowBy = new Map<string, { line: Line; amount: number }>();
    for (const l of lines) {
      if (!isOut(state, l) || roleOf(state, l.categoryId) === "debt") continue;
      const s = seriesKey(l);
      const cur = nowBy.get(s);
      nowBy.set(s, { line: cur && view(cur.line) >= view(l) ? cur.line : l, amount: (cur?.amount ?? 0) + view(l) });
    }
    for (const [s, { line, amount }] of nowBy) {
      const past = hist.get(s) ?? [];
      if (past.length < 2) continue;
      const usual = medianInt(past);
      const excess = amount - usual;
      if (usual <= 0 || amount * 2 < usual * 3 || excess < floor) continue;
      if (!best || excess > best.excess) best = { line, amount, usual, excess, months: past.length };
    }
    if (best) {
      const name = lineName(best.line);
      rules.push({
        id: "outlier",
        tone: "warn",
        title: L(lang, "Fuera de lo normal", "Out of the ordinary"),
        kicker: name,
        num: signed(best.excess),
        say: L(lang, `${name}: ${both(best.amount)} este mes; lo normal son ${money(best.usual)} (mediana de ${best.months} meses). Revisa si es un cobro de más.`, `${name}: ${both(best.amount)} this month; usual is ${money(best.usual)} (median of ${best.months} months). Check it is not an overcharge.`),
        fill: Math.min(1, best.amount / (best.usual * 2)),
        topic: "regla-atipico",
        go: { kind: "line", section: sectionOf(best.line.kind), lineId: best.line.id },
        v: { amount: best.amount, usual: best.usual, excess: best.excess, months: best.months },
      });
    }
  }

  /* 5. Recurring charges (Cuotas, not loan payments): their exact cost per month and per year, by cadence. */
  {
    const last = new Map<string, { line: Line; key: string }>();
    for (let i = 11; i >= 0; i -= 1) {
      const k = shiftKey(key, -i);
      for (const l of state.months[k]?.lines ?? []) {
        if (l.kind !== "subscription" || l.xfer || roleOf(state, l.categoryId) === "debt") continue;
        last.set(seriesKey(l), { line: l, key: k });
      }
    }
    const live = [...last.values()].filter(({ line, key: k }) => line.active && !line.rest && line.amountMinor > 0 && monthsBetween(k, key) < periodMonths(line.cadence || "monthly"));
    if (live.length) {
      const yearOf = (l: Line) => { const [n, d] = perYear(l.cadence || "monthly"); return divRound(convertMinor(l.amountMinor, l.currency, display, rateE4) * n, d); };
      const year = live.reduce((a, { line }) => a + yearOf(line), 0);
      const month = divRound(year, 12);
      const top = [...live].sort((a, b) => yearOf(b.line) - yearOf(a.line))[0]!.line;
      const heavy = income > 0 && month * 100 >= income * 5;
      rules.push({
        id: "recurring",
        tone: heavy ? "warn" : "calm",
        title: L(lang, "Cargos fijos", "Recurring charges"),
        kicker: L(lang, `${money(year)} al año`, `${money(year)} a year`),
        num: money(month),
        say: L(lang, `${live.length} ${live.length === 1 ? "cargo" : "cargos"} cuestan ${both(month)} al mes, ${money(year)} al año. El más caro: ${lineName(top)}, ${money(yearOf(top))} al año.`, `${live.length} ${live.length === 1 ? "charge costs" : "charges cost"} ${both(month)} a month, ${money(year)} a year. The priciest: ${lineName(top)}, ${money(yearOf(top))} a year.`),
        fill: income > 0 ? Math.min(1, (month * 10) / income) : 0,
        topic: "regla-cargos",
        go: { kind: "book", section: "subs" },
        v: { count: live.length, month, year, top: lineName(top) },
      });
    }
  }

  /* 6. Meta: what you really set aside (average of the last 3 months) against your plan, with the date you get there. */
  {
    const goal = options.goal ?? null;
    // 1.3.290: the Goal's stock is the partition's Meta series (kept + pledged + the
    // undeclared pile) — this rule's old private walk counted every deposit a later
    // snapshot already included, the double count the census branded. The 3-month
    // `put` below stays a flow: how fast you feed it is a different question (§2.3).
    let stock = 0;
    for (const row of stockAll.series.values()) if (row.subId.endsWith(".meta")) stock += row.minor;
    let put = 0;
    for (let i = 0; i < 3; i += 1) for (const l of state.months[shiftKey(key, -i)]?.lines ?? []) if (l.active && roleOf(state, l.categoryId) === "savings" && l.subId.endsWith(".meta")) put += view(l);
    const pace = divRound(put, 3);
    const target = goal && goal.totalMinor > 0 ? goal.totalMinor : 0;
    if (target > 0 || pace > 0 || stock > 0) {
      const rest = Math.max(0, target - stock);
      const monthsAt = (perMonth: number) => (rest <= 0 ? 0 : perMonth > 0 ? Math.ceil(rest / perMonth) : -1);
      const mine = monthsAt(pace);
      const plan = goal && goal.monthlyMinor > 0 ? monthsAt(goal.monthlyMinor) : -1;
      const when = (m: number) => fmtMonth(shiftKey(todayKey, m));
      const done = target > 0 && rest <= 0;
      const behind = target > 0 && !done && goal && goal.monthlyMinor > 0 && pace < goal.monthlyMinor;
      // La banda (1.3.982): las cifras de la frase en celdas. El plan entra
      // solo cuando la frase lo nombra (su misma condición); sin meta la
      // frase es una invitación, no datos, y la fila no lleva banda.
      const planCells: { v: string; l: string }[] = plan >= 0 && plan !== mine
        ? [{ v: money(goal!.monthlyMinor), l: L(lang, "plan al mes", "plan a month") }, { v: when(plan), l: L(lang, "llegas", "you arrive") }]
        : [];
      const goalCells: { v: string; l: string }[] | undefined = !target
        ? undefined
        : done
          ? [{ v: money(stock), l: L(lang, "juntaste", "gathered") }, { v: money(target), l: L(lang, "tu meta", "your goal") }]
          : [{ v: money(stock), l: L(lang, "llevas", "saved") }, { v: money(target), l: L(lang, "meta", "goal") }, ...planCells];
      rules.push({
        id: "goal",
        tone: done ? "good" : target > 0 && pace <= 0 ? "warn" : behind ? "warn" : target > 0 ? "good" : "calm",
        title: L(lang, "Ritmo de tu Meta", "Your Goal's pace"),
        kicker: L(lang, `${money(pace)} al mes`, `${money(pace)} a month`),
        num: done ? L(lang, "Lista", "Done") : target > 0 ? (mine >= 0 ? when(mine) : L(lang, "Sin fecha", "No date")) : money(stock),
        // Ley de envoltorio (Oscar, 2026-12-19): cada hecho una sola vez
        // por superficie — la cifra grande de la fila ya dice el monto
        // llevado y la fecha a este ritmo; la frase no los repite.
        say: !target
          ? L(lang, `Apartas ${money(pace)} al mes (promedio de 3 meses). Ponle un plan y te digo cuándo llegas.`, `You set aside ${money(pace)} a month (3-month average). Give it a plan and I'll say when you get there.`)
          : done
            ? L(lang, `Ya juntaste ${both(stock)}, más que tu meta de ${money(target)}.`, `You already gathered ${both(stock)}, more than your ${money(target)} goal.`)
            : mine < 0
              ? L(lang, `Llevas ${money(stock)} de ${both(target)} y en 3 meses no apartaste nada.${plan >= 0 ? ` Con tu plan de ${money(goal!.monthlyMinor)} al mes llegas en ${when(plan)}.` : ""}`, `You have ${money(stock)} of ${both(target)} and set nothing aside in 3 months.${plan >= 0 ? ` With your ${money(goal!.monthlyMinor)} a month plan you'd arrive in ${when(plan)}.` : ""}`)
              : L(lang, `Llevas ${money(stock)} de ${both(target)}. Apartas ${money(pace)} al mes${plan >= 0 && plan !== mine ? `; con tu plan de ${money(goal!.monthlyMinor)}, llegas en ${when(plan)}` : ""}.`, `You have ${money(stock)} of ${both(target)}. You set aside ${money(pace)} a month${plan >= 0 && plan !== mine ? `; with your ${money(goal!.monthlyMinor)} plan, you'd arrive in ${when(plan)}` : ""}.`),
        cells: goalCells,
        fill: target > 0 ? Math.min(1, stock / target) : 0,
        topic: "regla-meta",
        go: { kind: "place", topic: "meta", screen: "vault-meta" },
        v: { stock, pace, target, rest, months: mine, planMonths: plan },
      });
    }
  }

  /* 7. Emergency cushion: months of essential bills your savings cover (tenths, rounded down so it never overstates). */
  if (reading.essentialsMonthly > 0) {
    const ess = reading.essentialsMonthly;
    const stock = reading.cushionStock;
    const want = state.settings.emergencyMonths || 3;
    const tenths = Math.floor((stock * 10) / ess);
    const txt = new Intl.NumberFormat(lang === "en" ? "en-US" : "es-NI", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(tenths / 10);
    rules.push({
      id: "cushion",
      tone: tenths >= want * 10 ? "good" : tenths >= 10 ? "calm" : "warn",
      title: L(lang, "Colchón", "Cushion"),
      kicker: L(lang, `meta ${want} meses`, `goal ${want} months`),
      num: L(lang, `${txt} ${tenths === 10 ? "mes" : "meses"}`, `${txt} ${tenths === 10 ? "month" : "months"}`),
      say: L(lang, `Tienes ${both(stock)} guardado y lo esencial te cuesta ${money(ess)} al mes. ${tenths >= want * 10 ? "Ya cubres tu meta." : `Para ${want} meses te faltan ${money(Math.max(0, ess * want - stock))}.`}`, `You have ${both(stock)} saved and essentials cost ${money(ess)} a month. ${tenths >= want * 10 ? "You already cover your goal." : `For ${want} months you need ${money(Math.max(0, ess * want - stock))} more.`}`),
      cells: [
        { v: money(stock), l: L(lang, "guardado", "saved") },
        { v: money(ess), l: L(lang, "lo esencial al mes", "essentials a month") },
        ...(tenths >= want * 10
          ? [{ v: money(ess * want), l: L(lang, "tu meta", "your goal") }]
          : [{ v: money(Math.max(0, ess * want - stock)), l: L(lang, "te faltan", "you need") }]),
      ],
      fill: Math.min(1, tenths / (want * 10)),
      topic: "regla-colchon",
      go: { kind: "place", topic: "emergencia", screen: "vault-emergencia" },
      v: { stock, ess, tenths, want },
      explain: {
        meaning: L(lang, "El colchón es lo que tienes guardado para pagar lo esencial si un mes no entra nada: se mide en meses, no en una cifra sola.", "The cushion is what you have saved to pay the essentials if a month brings nothing in: it is measured in months, not in a single figure."),
        formula: L(lang, `Tienes ${both(stock)} guardado y lo esencial te cuesta ${money(ess)} al mes: son ${txt} ${tenths === 10 ? "mes" : "meses"}. Tu meta es ${want} meses, que son ${money(ess * want)}.`, `You have ${both(stock)} saved and essentials cost you ${money(ess)} a month: that is ${txt} ${tenths === 10 ? "month" : "months"}. Your goal is ${want} months, which is ${money(ess * want)}.`),
        implication: tenths >= want * 10
          ? L(lang, "Ya cubres tu meta: el colchón está completo.", "You already cover your goal: the cushion is complete.")
          : L(lang, `Para ${want} meses te faltan ${money(Math.max(0, ess * want - stock))}: esa es la brecha entre tu colchón y tu meta.`, `For ${want} months you need ${money(Math.max(0, ess * want - stock))} more: that is the gap between your cushion and your goal.`),
      },
    });
  }

  /* 8. The emergency floor (§3/§4.3, 1.3.290): a saldo emergency fund is a floor written
     over its host's balance. When what stays free of that balance no longer reaches the
     floor, the Asesor says so with the missing figure — and only then: silence when the
     floor is covered, and when no emergency fund rides a balance at all. */
  {
    const cush = cushionOf(stockAll);
    if (cush.floorShortfall > 0) {
      rules.push({
        id: "floor",
        tone: "warn",
        title: L(lang, "Piso de emergencia", "Emergency floor"),
        kicker: L(lang, "Emergencia", "Emergency"),
        num: money(cush.floorShortfall),
        say: L(lang, `Tu piso de emergencia no está cubierto: faltan ${both(cush.floorShortfall)}.`, `Your emergency floor is not covered: ${both(cush.floorShortfall)} missing.`),
        fill: cush.emergencyFloor > 0 ? Math.max(0, (cush.emergencyFloor - cush.floorShortfall) / cush.emergencyFloor) : 0,
        topic: "colchon",
        go: { kind: "place", topic: "emergencia", screen: "vault-emergencia" },
        v: { shortfall: cush.floorShortfall, floor: cush.emergencyFloor },
        explain: {
          meaning: L(lang, "Tu fondo de emergencia marca un piso sobre el saldo de su cuenta: esa parte del saldo tiene nombre y no se gasta en otra cosa.", "Your emergency fund marks a floor over its account's balance: that part of the balance has a name and is not spent on anything else."),
          formula: L(lang, `El piso es ${money(cush.emergencyFloor)} y lo que hoy queda libre de ese saldo no lo alcanza: faltan ${both(cush.floorShortfall)}.`, `The floor is ${money(cush.emergencyFloor)} and what is free of that balance today does not reach it: ${both(cush.floorShortfall)} is missing.`),
          implication: L(lang, `Esos ${both(cush.floorShortfall)} son la brecha entre tu piso y lo que hoy queda libre: hasta cubrirla, el fondo no está entero.`, `That ${both(cush.floorShortfall)} is the gap between your floor and what is free today: until it is covered, the fund is not whole.`),
        },
      });
    }

    /* 9. Over-commitment (§4.3, 1.3.290): a host whose balance fell below the saldo limits
       riding on it — its Libre dropped under zero. One calm note, the worst host, with
       its figures; the guard at declaration time prevents this, so it can only appear
       when money later leaves the account. */
    const worst = cush.overCommitted[0];
    if (worst) {
      const hostName = names.sub(worst.host) || worst.host;
      rules.push({
        id: "overcommit",
        tone: "warn",
        title: L(lang, "El libre bajó de cero", "Free balance below zero"),
        kicker: hostName,
        num: signed(worst.libre),
        say: L(lang, `En ${hostName} tus fondos del saldo apartan ${both(worst.committed)}, pero el saldo es ${money(worst.balance)}: el libre quedó en ${signed(worst.libre)}.`, `In ${hostName} your balance funds set apart ${both(worst.committed)}, but the balance is ${money(worst.balance)}: the free balance is now ${signed(worst.libre)}.`),
        fill: worst.balance > 0 ? Math.min(1, worst.committed / worst.balance) : 1,
        topic: "donde-vive",
        go: { kind: "place", topic: "donde-vive", screen: "vault-save" },
        v: { host: worst.host, balance: worst.balance, committed: worst.committed, libre: worst.libre },
      });
    }
  }

  /* 10. Seguro de vida (1.3.273, orden de Oscar): el Asesor solo habla del
     seguro si la prima ANOTADA cambió contra la anterior de la misma pieza —
     aunque sea un centavo — y lo dice en el mes del cambio, con los dos
     importes en su moneda. Ninguna otra opinión sobre el seguro existe: ni
     su peso, ni su cobertura; y la póliza jamás se cuenta como dinero. */
  {
    const change = insPremiumChange(state, isoOf(today));
    if (change && change.monthKey === key) {
      const piece = names.catalog(change.itemId) || change.itemId;
      const was = formatMoney(change.wasMinor, change.wasCur, lang);
      const now = formatMoney(change.nowMinor, change.nowCur, lang);
      const sameCur = change.wasCur === change.nowCur;
      const verb = !sameCur ? L(lang, "cambió", "changed") : change.nowMinor > change.wasMinor ? L(lang, "subió", "rose") : L(lang, "bajó", "fell");
      const wasView = convertMinor(change.wasMinor, change.wasCur, display, rateE4);
      const nowView = convertMinor(change.nowMinor, change.nowCur, display, rateE4);
      rules.push({
        id: "insurance",
        tone: "calm",
        title: L(lang, "La prima cambió", "The premium changed"),
        kicker: piece,
        num: now,
        say: L(lang, `La prima de ${piece} ${verb}: era ${was} y ahora es ${now}.`, `${piece}'s premium ${verb}: it was ${was} and is now ${now}.`),
        fill: Math.max(wasView, nowView) > 0 ? Math.min(1, nowView / Math.max(wasView, nowView)) : 0,
        topic: "seguro-vida",
        go: { kind: "line", section: "fixed", lineId: change.lineId },
        v: { piece: change.itemId, was: change.wasMinor, now: change.nowMinor, wasCur: change.wasCur, nowCur: change.nowCur },
      });
    }
  }

  const rank: Record<RuleTone, number> = { bad: 0, warn: 1, calm: 2, good: 3 };
  const order: RuleId[] = ["pace", "due", "category", "outlier", "recurring", "goal", "cushion", "floor", "overcommit", "insurance"];
  // 3.2 (A-1): la lista nace acotada al modo — una regla cuya función el modo
  // no muestra no se dice en ese modo, en ninguna superficie que la consuma.
  // El censo (T-5) no filtra: su trabajo es contar lo que hay, no lo que se ve.
  const visible = census ? rules : rules.filter((r) => (r.id === "pace" ? mode !== "esencial" : MODE_RANK[mode] >= MODE_RANK[RULE_MIN[r.id]]));
  return visible.sort((a, b) => rank[a.tone] - rank[b.tone] || order.indexOf(a.id) - order.indexOf(b.id));
}

/**
 * El censo de alertas derivado en la fuente (tres modos, etapa 3.3 — T-5,
 * cierra el aviso D-5): cuántos avisos VIVOS levanta cada familia en este
 * libro y este mes, contados donde nacen — los constructores de arriba, que
 * leen la ventana única de vencimientos (dues.ts) y la lectura del patrón
 * (patron.ts) en su origen. NO pasa por el filtro de modo de adviceRules: un
 * censo leído de una corrida ya filtrada no puede ver las familias que el
 * modo actual ya silenció, y la pantalla de impacto necesita exactamente
 * esas. La tabla familia→modo mínimo vive en mode.ts (RULE_MIN_MODE); la
 * cerca de modos297 verifica que las dos tablas cuentan lo mismo.
 */
export function alertCensus(state: LedgerState, key: string, lang: Lang, names: Namer, options: RuleOptions = {}): { id: RuleId; count: number }[] {
  const byFamily = new Map<RuleId, number>();
  for (const rule of adviceRules(state, key, lang, names, { ...options, census: true })) {
    byFamily.set(rule.id, (byFamily.get(rule.id) ?? 0) + 1);
  }
  return [...byFamily.entries()].map(([id, count]) => ({ id, count }));
}

/** The rate line under the rules: the same rate Cambio uses for every converted figure.
 *  One fact on one line (Oscar, 2026-12-19, ley de envoltorio): what the
 *  brackets mean lives in the «tasa» topic its own help opens. */
export function rateLine(state: LedgerState, lang: Lang): string {
  return L(lang, `Cambio: US$1 = C$${formatRate(state.settings.rateE4)}`, `Exchange: US$1 = C$${formatRate(state.settings.rateE4)}`);
}
