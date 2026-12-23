/**
 * La Bitácora M1 — el compositor de las tarjetas aprobadas por Oscar el
 * 2026-12-10. Cuenta una sola vez, congela nombre, cifra, fecha y serie,
 * y calla cuando el dato no existe. Ninguna tarjeta retrata lo que el
 * libro no sabe: los deseos son pilas de dinero, no objetos adivinados;
 * la historia de deudas usa préstamos y cobros exactos, nunca un saldo
 * pasado de tarjeta reconstruido a ojo.
 */
import { dateFmt } from "./datefmt";
import { lentOf, lentPays, lentState } from "./debts";
import { makeNamer } from "./defaults";
import { spendCategorySlices, summarize } from "./engine";
import { cushionOf, keptTotal } from "./funds";
import { loanPays, loanState, loansOf } from "./loans";
import { convertMinor, formatMoney } from "./money";
import { savingsStock } from "./savings";
import { normName } from "./subs";
import type { Currency, LedgerState, Line, LogText, LogV2, LogV2Card, LogV2Item, LogV2Point, LogV2Row } from "./types";
import { yearAccount } from "./waitlist";
import { yearReport } from "./year";

type Lg = "es" | "en";
const tx = (es: string, en: string): LogText => ({ es, en });
const same = (s: string): LogText => tx(s, s);
const both = (f: (lang: Lg) => string): LogText => tx(f("es"), f("en"));
const keyOf = (year: number, month: number) => `${year}-${String(month).padStart(2, "0")}`;
const keysOf = (year: number) => Array.from({ length: 12 }, (_, i) => keyOf(year, i + 1));
const dayOf = (l: Line) => l.bookedOn || `${l.monthKey}-01`;
const endOf = (key: string) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
};
const monthLong = (key: string, lang: Lg) => {
  const [y, m] = key.split("-").map(Number);
  const s = dateFmt(lang === "en" ? "en-US" : "es-NI", { month: "long" }).format(new Date(y, m - 1, 1));
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const median = (xs: number[]) => {
  const s = [...xs].filter((x) => x > 0).sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};
const pct = (part: number, whole: number) => whole > 0 ? Math.round((part / whole) * 100) : 0;

type Ctx = {
  state: LedgerState;
  display: Currency;
  rate: number;
  namesEs: ReturnType<typeof makeNamer>;
  namesEn: ReturnType<typeof makeNamer>;
  money: (minor: number, lang: Lg) => string;
  view: (minor: number, currency: Currency) => number;
};

function ctxOf(state: LedgerState): Ctx {
  const display = state.settings.display;
  const rate = state.settings.rateE4;
  return {
    state, display, rate,
    namesEs: makeNamer(state.structure, "es"),
    namesEn: makeNamer(state.structure, "en"),
    money: (minor, lang) => formatMoney(minor, display, lang),
    view: (minor, currency) => convertMinor(minor, currency, display, rate),
  };
}

const HELP = {
  price: tx("El precio que más subió según tus propias anotaciones del mismo cargo o producto. Sin dos precios exactos, esta tarjeta no nace.", "The price that rose most in your own records of the same charge or product. Without two exact prices, this card is not born."),
  saved: tx("Lo que moviste a tus ahorros. Sale del mismo flujo de apartado que suma Estudio; un mes sin apartado queda hueco.", "What you moved into savings. It comes from the same set-aside flow Study adds up; a month with none stays hollow."),
  owes: tx("Tus préstamos exactos, contados pago a pago. El saldo pasado de una tarjeta de crédito no se reconstruye a ojo, así que no entra en esta historia.", "Your exact loans, counted payment by payment. A credit card's past balance is not rebuilt by guesswork, so it does not enter this history."),
  owed: tx("Lo que te deben en préstamos dados, contado abono a abono. Los nombres son los de tu libro.", "What you are owed in loans you gave, counted payment by payment. The names are your book's own."),
  rank: tx("Cada mes se mide por lo que te quedó: entró menos salió. La línea marca tu promedio de los meses contados.", "Each month is measured by what was left: money in minus money out. The line marks your average across the counted months."),
  compare: tx("Los mismos motores de Estudio en los dos períodos. Solo nace si el libro trae el período anterior.", "Study's same engines in both periods. It is born only if the book carries the earlier period."),
  summary: tx("Entró, salió y te quedó, contados una sola vez al cerrar. Corregir el libro después no reescribe esta foto.", "Money in, money out and what was left, counted once at closing. Correcting the book later does not rewrite this photo."),
  loans: tx("Cada círculo crece con lo pagado ese mes en tus préstamos exactos. Un mes sin pago queda hueco.", "Each circle grows with what you paid that month on your exact loans. A month with no payment stays hollow."),
  top: tx("Tus categorías de gasto del año, sin contar el apartado como gasto. Las barras guardan su parte real del total.", "Your spending categories for the year, without counting set-asides as spending. The bars keep their real share of the total."),
  memberships: tx("La tienda donde más compraste y tus suscripciones más pagadas, desde las líneas anotadas. Sin esas líneas, no nace.", "The store where you bought most and your most-paid subscriptions, from recorded lines. Without those lines, it is not born."),
  unspent: tx("Cada pila mide el precio de algo que dejaste ir en tu lista de espera. Solo cuentan deseos dejados con precio; Faro no adivina el objeto.", "Each stack measures the price of something you let go on your waiting list. Only priced wishes you let go count; Faro does not guess the object."),
  cushion: tx("Tu colchón de la fórmula única de Faro, dividido entre tu gasto mensual usual. El retiro no cuenta como colchón.", "Your cushion from Faro's single formula, divided by your usual monthly spending. Retirement does not count as cushion."),
  outlier: tx("El mes que más se apartó de tu promedio. x̄ es el promedio de lo que te quedó en los meses contados.", "The month that strayed farthest from your average. x̄ is the average of what was left in the counted months."),
  accounts: tx("Tu dinero guardado al cerrar, contado una sola vez por la partición de ahorros. Lo comprometido dentro de una cuenta no se suma dos veces.", "Your kept money at closing, counted once by the savings partition. Money pledged inside an account is never added twice."),
  retirement: tx("El saldo de tu retiro al cerrar cada mes, desde la misma foto de ahorros de Faro. Sin retiro, esta tarjeta no nace.", "Your retirement balance at each month's close, from Faro's same savings photo. Without retirement, this card is not born."),
  cover: tx("La portada se compone solo de hechos contados en esta edición. Si un hecho no existe, no se dice.", "The cover is composed only of facts counted in this edition. If a fact does not exist, it is not said."),
  farewell: tx("Los hechos del año y sus ausencias honestas, congelados el día del conteo.", "The year's facts and its honest absences, frozen on the day it was counted."),
};

function linesIn(c: Ctx, keys: string[]): Line[] {
  return keys.flatMap((k) => (c.state.months[k]?.lines ?? []).filter((l) => l.active && !l.rest));
}

function priceCard(c: Ctx, keys: string[], scope: "month" | "year"): LogV2Card | null {
  const groups = new Map<string, { label: string; occ: { at: string; minor: number; currency: Currency }[] }>();
  for (const l of linesIn(c, keys)) {
    let id = "";
    if (l.kind === "purchase" && l.storeId) id = `p:${normName(l.concept)}|${l.storeId}`;
    else if (l.kind === "expense-fixed" || l.kind === "subscription" || l.recurring) id = `f:${l.seriesId || `${normName(l.concept)}|${l.categoryId}`}`;
    if (!id || l.amountMinor <= 0) continue;
    const g = groups.get(id) ?? { label: l.concept, occ: [] };
    g.occ.push({ at: dayOf(l), minor: l.amountMinor, currency: l.currency });
    groups.set(id, g);
  }
  const found = [...groups.values()]
    .filter((g) => g.occ.length >= (scope === "year" ? 4 : 2) && g.occ.every((o) => o.currency === g.occ[0].currency))
    .map((g) => {
      const occ = [...g.occ].sort((a, b) => a.at.localeCompare(b.at));
      // Escalones reales: una landing por precio distinto, en su primera fecha.
      const steps: typeof occ = [];
      for (const o of occ) if (!steps.length || steps[steps.length - 1].minor !== o.minor) steps.push(o);
      return { label: g.label, occ, steps, first: occ[0], last: occ[occ.length - 1] };
    })
    .filter((g) => g.last.minor > g.first.minor && (scope === "month" || (g.last.minor - g.first.minor) / g.first.minor > 0.10))
    .sort((a, b) => (b.last.minor - b.first.minor) / b.first.minor - (a.last.minor - a.first.minor) / a.first.minor)[0];
  if (!found) return null;
  const first = c.view(found.first.minor, found.first.currency);
  const last = c.view(found.last.minor, found.last.currency);
  const rise = last - first;
  const shown = found.steps.length > 7 ? [found.steps[0], ...found.steps.slice(1, -1).filter((_, i) => i % Math.ceil((found.steps.length - 2) / 5) === 0).slice(0, 5), found.steps[found.steps.length - 1]] : found.steps;
  return {
    id: `${scope}-price`, kind: "price",
    title: tx("El precio que subió", "The Price That Went Up"),
    figure: last,
    label: both((l) => l === "es" ? `${found.label}, ${scope === "month" ? "tu último pago" : "al cerrar el año"}` : `${found.label}, ${scope === "month" ? "your last payment" : "at the year's close"}`),
    quiet: both((l) => l === "es"
      ? `Empezó en ${c.money(first, l)} y subió ${found.steps.length - 1} ${found.steps.length === 2 ? "vez" : "veces"}${scope === "month" ? " dentro del mismo mes" : " en el año"}.`
      : `It started at ${c.money(first, l)} and rose ${found.steps.length - 1} ${found.steps.length === 2 ? "time" : "times"}${scope === "month" ? " within the same month" : " in the year"}.`),
    help: HELP.price,
    rows: [
      { label: tx(scope === "month" ? "Primer pago del mes" : "Primer precio del año", scope === "month" ? "First payment of the month" : "First price of the year"), minor: first },
      { label: tx(scope === "month" ? "Último pago del mes" : "Último precio del año", scope === "month" ? "Last payment of the month" : "Last price of the year"), minor: last },
      { label: tx("La subida", "The rise"), minor: rise, tone: "salmon", text: same(`+${pct(rise, first)}%`) },
    ],
    points: shown.map((o) => ({ at: o.at, minor: c.view(o.minor, o.currency) })),
    facts: { records: found.occ.length, rises: found.steps.length - 1, scope },
  };
}

function loanItems(c: Ctx, at: string): LogV2Item[] {
  return loansOf(c.state)
    .filter((l) => l.takenOn <= at)
    .map((l) => {
      const f = loanState(c.state, l, at);
      return { name: same(l.lender), minor: c.view(f.left, l.currency), paid: c.view(f.paid, l.currency), left: c.view(f.left, l.currency), original: c.view(l.amountMinor, l.currency), closed: f.left <= 0, at: l.takenOn };
    })
    .filter((x) => x.left! > 0 || x.paid! > 0)
    .sort((a, b) => b.left! - a.left!);
}

function lentItems(c: Ctx, at: string): LogV2Item[] {
  return lentOf(c.state)
    .filter((l) => !l.startedOn || l.startedOn <= at)
    .map((l) => {
      const f = lentState(c.state, l, at);
      return { name: same(l.person), minor: c.view(f.left, l.currency), paid: c.view(f.paid, l.currency), left: c.view(f.left, l.currency), original: c.view(l.amountMinor, l.currency), closed: f.left <= 0, at: l.startedOn };
    })
    .filter((x) => x.left! > 0)
    .sort((a, b) => b.left! - a.left!);
}

function foldedRows(items: LogV2Item[], limit = 2): LogV2Row[] {
  const rows: LogV2Row[] = items.slice(0, limit).map((x) => ({ label: x.name, minor: x.left ?? x.minor }));
  const rest = items.slice(limit);
  if (rest.length) rows.push({
    label: tx(`y ${rest.length} más`, `and ${rest.length} more`),
    minor: rest.reduce((a, x) => a + (x.left ?? x.minor), 0),
  });
  return rows;
}

function debtCard(c: Ctx, kind: "owes" | "owed", keys: string[], at: string, scope: "month" | "year"): LogV2Card | null {
  const items = (kind === "owes" ? loanItems(c, at) : lentItems(c, at)).filter((x) => x.left! > 0);
  const total = items.reduce((a, x) => a + x.left!, 0);
  if (total <= 0) return null;
  const points: LogV2Point[] = keys.map((k) => {
    const d = endOf(k) > at ? at : endOf(k);
    const rows = (kind === "owes" ? loanItems(c, d) : lentItems(c, d)).filter((x) => x.left! > 0);
    return { at: k, minor: rows.reduce((a, x) => a + x.left!, 0) };
  });
  const paidKeys = scope === "month" ? [at.slice(0, 7)] : keys;
  const paidInScope = kind === "owes"
    ? loansOf(c.state).flatMap((l) => loanPays(c.state, l.id)).filter((l) => !l.rest && paidKeys.includes(l.monthKey)).reduce((a, l) => a + c.view(l.amountMinor, l.currency), 0)
    : lentOf(c.state).flatMap((l) => lentPays(c.state, l.id)).filter((l) => !l.rest && paidKeys.includes(l.monthKey)).reduce((a, l) => a + c.view(l.amountMinor, l.currency), 0);
  return {
    id: `${scope}-${kind}`, kind,
    title: kind === "owes" ? tx("Lo que debes", "What You Owe") : tx("Lo que te deben", "What You Are Owed"),
    figure: total,
    label: tx(
      kind === "owes" ? `Debes al cerrar ${scope === "month" ? "el mes" : "el año"}` : `Te deben al cerrar ${scope === "month" ? "el mes" : "el año"}`,
      kind === "owes" ? `You owe at the ${scope}'s close` : `You are owed at the ${scope}'s close`),
    quiet: both((l) => l === "es"
      ? kind === "owes"
        ? `${paidInScope > 0 ? `Pagaste ${c.money(paidInScope, l)} de lo que debías. ` : ""}Te ${items.length === 1 ? "queda una deuda viva" : `quedan ${items.length} deudas vivas`}.`
        : `${items.length} ${items.length === 1 ? "persona te debe" : "personas te deben"}.${paidInScope > 0 ? ` Te pagaron ${c.money(paidInScope, l)} de lo que te debían.` : ""}`
      : kind === "owes"
        ? `${paidInScope > 0 ? `You paid ${c.money(paidInScope, l)} of what you owed. ` : ""}${items.length} live ${items.length === 1 ? "debt remains" : "debts remain"}.`
        : `${items.length} ${items.length === 1 ? "person owes" : "people owe"} you.${paidInScope > 0 ? ` They paid you ${c.money(paidInScope, l)} of what they owed.` : ""}`),
    help: kind === "owes" ? HELP.owes : HELP.owed,
    rows: foldedRows(items, 2), points, items,
    facts: { paid: paidInScope, count: items.length, scope },
  };
}

function summaryOf(c: Ctx, key: string) {
  return summarize(c.state, key, "es");
}
function hasData(c: Ctx, key: string) {
  return (c.state.months[key]?.lines ?? []).some((l) => l.active);
}
function topSpend(c: Ctx, keys: string[]) {
  const byId = new Map<string, { id: string; es: string; en: string; minor: number }>();
  for (const k of keys) {
    const es = spendCategorySlices(c.state, k, c.namesEs, "es");
    const en = spendCategorySlices(c.state, k, c.namesEn, "en");
    for (const s of es) {
      const row = byId.get(s.id) ?? { id: s.id, es: s.name, en: en.find((x) => x.id === s.id)?.name ?? s.name, minor: 0 };
      row.minor += s.minor;
      byId.set(s.id, row);
    }
  }
  return [...byId.values()].filter((x) => x.minor > 0).sort((a, b) => b.minor - a.minor);
}

function monthStory(c: Ctx, key: string, net: number, saved: number, rank: number, counted: number): LogText {
  return both((l) => {
    const parts: string[] = [];
    if (l === "es") {
      if (saved > 0) parts.push(`Apartaste ${c.money(saved, l)} antes de que el mes se cerrara.`);
      parts.push(net >= 0 ? `Te quedó ${c.money(net, l)} y el libro siguió en pie.` : `Salió ${c.money(-net, l)} más de lo que entró, y quedó dicho sin disfraz.`);
      if (counted > 1 && rank === 1) parts.push("Es tu mejor mes en lo que va del año.");
      else if (counted > 1) parts.push(`Quedó en el lugar ${rank} de los meses contados.`);
    } else {
      if (saved > 0) parts.push(`You set aside ${c.money(saved, l)} before the month closed.`);
      parts.push(net >= 0 ? `${c.money(net, l)} was left, and the book stayed standing.` : `${c.money(-net, l)} more went out than came in, said plainly.`);
      if (counted > 1 && rank === 1) parts.push("It is your best month so far this year.");
      else if (counted > 1) parts.push(`It stands ${rank} among the counted months.`);
    }
    return parts.join(" ");
  });
}

export function composeMonthV2(state: LedgerState, monthKey: string, countedOn: string): LogV2 {
  const c = ctxOf(state);
  const year = Number(monthKey.slice(0, 4));
  const monthNo = Number(monthKey.slice(5, 7));
  const ytd = keysOf(year).slice(0, monthNo);
  const counted = ytd.filter((k) => hasData(c, k));
  const sums = new Map(ytd.map((k) => [k, summaryOf(c, k)]));
  const s = sums.get(monthKey)!;
  const ranked = counted.map((k) => ({ at: k, minor: sums.get(k)!.opportunity })).sort((a, b) => b.minor - a.minor);
  const rank = Math.max(1, ranked.findIndex((x) => x.at === monthKey) + 1);
  const cards: LogV2Card[] = [];

  cards.push({
    id: "month-cover", kind: "month-cover",
    title: tx("Tu mes en Faro", "Your Month in Faro"),
    label: both((l) => monthLong(monthKey, l)),
    quiet: tx(`El puerto ${monthNo} del año.`, `Port ${monthNo} of the year.`),
    help: HELP.cover,
    story: monthStory(c, monthKey, s.opportunity, s.savingsFlow, rank, counted.length),
    points: keysOf(year).map((k) => ({ at: k, minor: hasData(c, k) && k <= monthKey ? 1 : 0 })),
    facts: { month: monthKey, monthNo, year },
  });

  const price = priceCard(c, [monthKey], "month");
  if (price) cards.push(price);

  if (s.savingsFlow > 0) {
    const points = ytd.map((k) => ({ at: k, minor: sums.get(k)!.savingsFlow }));
    cards.push({
      id: "month-saved", kind: "saved-month",
      title: tx("Lo que apartaste", "What You Set Aside"),
      figure: s.savingsFlow,
      label: tx("Apartado a ahorros en el mes", "Set aside into savings in the month"),
      quiet: both((l) => s.income > 0
        ? l === "es" ? `De cada 100 que entraron, apartaste ${pct(s.savingsFlow, s.income)} antes de gastar.` : `Of every 100 that came in, you set aside ${pct(s.savingsFlow, s.income)} before spending.`
        : l === "es" ? "El apartado del mes, contado desde tus líneas de ahorro." : "The month's set-aside, counted from your savings lines."),
      help: HELP.saved,
      rows: [
        { label: tx("Parte de lo que entró", "Share of what came in"), text: same(s.income > 0 ? `${pct(s.savingsFlow, s.income)}%` : "—") },
        { label: tx("Apartado en lo que va del año", "Set aside so far this year"), minor: points.reduce((a, p) => a + Math.max(0, p.minor), 0) },
      ],
      points, facts: { month: monthKey },
    });
  }

  const at = endOf(monthKey);
  const owes = debtCard(c, "owes", ytd.slice(-6), at, "month");
  if (owes) cards.push(owes);
  const owed = debtCard(c, "owed", ytd.slice(-6), at, "month");
  if (owed) cards.push(owed);

  if (counted.length >= 2) {
    const avg = Math.round(ranked.reduce((a, x) => a + x.minor, 0) / ranked.length);
    cards.push({
      id: "month-rank", kind: "rank",
      title: tx("Su lugar en el año", "Its Place in the Year"),
      figure: s.opportunity,
      label: tx(rank === 1 ? "Tu mejor mes en lo que va del año" : `Lugar ${rank} en lo que va del año`, rank === 1 ? "Your best month so far this year" : `Place ${rank} so far this year`),
      quiet: both((l) => l === "es"
        ? `Te quedó ${c.money(Math.abs(s.opportunity - avg), l)} ${s.opportunity >= avg ? "por encima" : "por debajo"} de tu promedio mensual de ${year}.`
        : `You ended ${c.money(Math.abs(s.opportunity - avg), l)} ${s.opportunity >= avg ? "above" : "below"} your ${year} monthly average.`),
      help: HELP.rank,
      points: ranked.slice(0, 6),
      facts: { average: avg, rank, month: monthKey, counted: counted.length },
    });
  }

  const prevKey = keyOf(year - 1, monthNo);
  if (hasData(c, prevKey)) {
    const p = summaryOf(c, prevKey);
    cards.push({
      id: "month-compare", kind: "month-compare",
      title: both((l) => `${monthLong(monthKey, l)} vs. ${monthLong(monthKey, l).toLowerCase()}`),
      figure: s.opportunity,
      label: tx("Te quedó en el mes", "Left in the month"),
      quiet: both((l) => l === "es"
        ? `Te quedó ${c.money(Math.abs(s.opportunity - p.opportunity), l)} ${s.opportunity >= p.opportunity ? "más" : "menos"} que en ${monthLong(monthKey, l).toLowerCase()} del año pasado.`
        : `You kept ${c.money(Math.abs(s.opportunity - p.opportunity), l)} ${s.opportunity >= p.opportunity ? "more" : "less"} than in ${monthLong(monthKey, l)} last year.`),
      help: HELP.compare,
      points: [
        { at: prevKey, minor: p.income, other: p.expense, label: same(String(year - 1)) },
        { at: monthKey, minor: s.income, other: s.expense, label: same(String(year)) },
      ],
      facts: { previousNet: p.opportunity, currentNet: s.opportunity, previousYear: year - 1, year },
    });
  }

  const top = topSpend(c, [monthKey])[0];
  cards.push({
    id: "month-summary", kind: "month-summary",
    title: both((l) => l === "es" ? `${monthLong(monthKey, l)} de ${year}` : `${monthLong(monthKey, l)} ${year}`),
    figure: s.opportunity,
    label: tx(s.opportunity >= 0 ? "Te quedó en el mes" : "Te faltó en el mes", s.opportunity >= 0 ? "Left in the month" : "Short in the month"),
    help: HELP.summary,
    rows: [
      { label: tx("Entró", "Came in"), minor: s.income, tone: "green" },
      { label: tx("Salió", "Went out"), minor: s.expense, tone: "salmon" },
      ...(top ? [{ label: tx("Gasto principal", "Biggest expense"), minor: top.minor, text: tx(top.es, top.en) } as LogV2Row] : []),
    ],
    points: keysOf(year).map((k) => ({ at: k, minor: hasData(c, k) && k <= monthKey ? 1 : 0 })),
    facts: { month: monthKey, monthNo, year },
  });

  return { version: 1, countedOn, currency: c.display, cards };
}

function yearStory(c: Ctx, year: number, net: number, saved: number, closed: number, bestKey: string, partial: boolean): LogText {
  return both((l) => {
    const parts: string[] = [];
    if (l === "es") {
      if (closed > 0) parts.push(`Saliste de ${closed} ${closed === 1 ? "préstamo" : "préstamos"}.`);
      if (saved > 0) parts.push(`Apartaste ${c.money(saved, l)} sin que nadie te lo cobrara.`);
      if (bestKey) parts.push(`${monthLong(bestKey, l)} fue tu mejor mes.`);
      parts.push(net >= 0 ? "Así, centavo a centavo, llegaste a puerto." : "El año pesó, y aun así quedó contado entero.");
      if (partial) parts.push("Tu libro nació en el camino; este es el año tal como se pudo contar.");
    } else {
      if (closed > 0) parts.push(`You closed ${closed} ${closed === 1 ? "loan" : "loans"}.`);
      if (saved > 0) parts.push(`You set aside ${c.money(saved, l)} with nobody charging you for it.`);
      if (bestKey) parts.push(`${monthLong(bestKey, l)} was your best month.`);
      parts.push(net >= 0 ? "Cent by cent, you made port." : "The year was heavy, and still it is told whole.");
      if (partial) parts.push("Your book was born along the way; this is the year as it could be counted.");
    }
    return parts.join(" ");
  });
}

export function composeYearV2(state: LedgerState, year: number, countedOn: string, partial = false): LogV2 {
  const c = ctxOf(state);
  const keys = keysOf(year);
  const rep = yearReport(state, year, "es", c.namesEs);
  const sums = new Map(keys.map((k) => [k, summaryOf(c, k)]));
  const counted = keys.filter((k) => hasData(c, k));
  const nets = counted.map((k) => ({ at: k, minor: sums.get(k)!.opportunity }));
  const best = [...nets].sort((a, b) => b.minor - a.minor)[0];
  const dec31 = `${year}-12-31`;
  const loanRows = loanItems(c, dec31);
  const closedLoans = loanRows.filter((x) => x.closed && loansOf(state).some((l) => l.lender === x.name.es && loanPays(state, l.id).some((p) => p.monthKey.startsWith(`${year}-`))));
  const cards: LogV2Card[] = [];

  cards.push({
    id: "year-cover", kind: "year-cover",
    title: tx("Tu año en Faro", "Your Year in Faro"),
    label: same(String(year)), help: HELP.cover,
    story: yearStory(c, year, rep.net, rep.savedFlow, closedLoans.length, best?.at ?? "", partial),
    points: keys.map((k) => ({ at: k, minor: hasData(c, k) ? 1 : 0 })),
    facts: { year, partial: partial ? 1 : 0, counted: counted.length },
  });

  const price = priceCard(c, keys, "year");
  if (price) cards.push(price);

  const owed = debtCard(c, "owed", keys, dec31, "year");
  if (owed) cards.push(owed);

  const loanPaysYear = loansOf(state).flatMap((l) => loanPays(state, l.id).map((p) => ({ p, loan: l }))).filter(({ p }) => !p.rest && keys.includes(p.monthKey));
  const paidYear = loanPaysYear.reduce((a, { p }) => a + c.view(p.amountMinor, p.currency), 0);
  if (loanRows.length && (paidYear > 0 || loanRows.some((x) => x.left! > 0))) {
    const start = loanItems(c, `${year - 1}-12-31`).reduce((a, x) => a + Math.max(0, x.left!), 0);
    const end = loanRows.reduce((a, x) => a + Math.max(0, x.left!), 0);
    cards.push({
      id: "year-loans", kind: "loans",
      title: tx("Tus préstamos", "Your Loans"),
      figure: paidYear,
      label: tx("Pagaste en préstamos este año", "You paid on loans this year"),
      quiet: both((l) => l === "es"
        ? `${closedLoans.length ? `Saliste de ${closedLoans.length} ${closedLoans.length === 1 ? "préstamo entero" : "préstamos enteros"}. ` : ""}${end > 0 ? `Te quedan ${c.money(end, l)} por pagar.` : "No te queda préstamo vivo."}`
        : `${closedLoans.length ? `You closed ${closedLoans.length} whole ${closedLoans.length === 1 ? "loan" : "loans"}. ` : ""}${end > 0 ? `${c.money(end, l)} remains to pay.` : "No live loan remains."}`),
      help: HELP.loans,
      items: loanRows.slice(0, 4),
      points: keys.map((k) => ({ at: k, minor: loanPaysYear.filter(({ p }) => p.monthKey === k).reduce((a, { p }) => a + c.view(p.amountMinor, p.currency), 0) })),
      facts: { start, end, closed: closedLoans.length },
    });
  }

  const savedPoints = keys.map((k) => ({ at: k, minor: Math.max(0, sums.get(k)!.savingsFlow) }));
  const savedTotal = savedPoints.reduce((a, p) => a + p.minor, 0);
  if (savedTotal > 0) {
    const positive = savedPoints.filter((p) => p.minor > 0);
    const most = [...positive].sort((a, b) => b.minor - a.minor)[0];
    const least = [...positive].sort((a, b) => a.minor - b.minor)[0];
    let bestRun = 0, run = 0, runStart = 0, bestStart = 0;
    savedPoints.forEach((p, i) => {
      if (p.minor > 0) { if (!run) runStart = i; run += 1; if (run > bestRun) { bestRun = run; bestStart = runStart; } }
      else run = 0;
    });
    cards.push({
      id: "year-saved", kind: "saved-year",
      title: tx("Lo que apartaste", "What You Set Aside"),
      figure: savedTotal,
      label: tx("Apartaste en el año", "You set aside in the year"),
      quiet: both((l) => l === "es"
        ? `${rep.income > 0 ? `El ${pct(savedTotal, rep.income)}% de lo que entró. ` : ""}Tu mejor racha: ${bestRun} ${bestRun === 1 ? "mes" : "meses"} seguidos apartando.`
        : `${rep.income > 0 ? `${pct(savedTotal, rep.income)}% of what came in. ` : ""}Your best streak: ${bestRun} straight ${bestRun === 1 ? "month" : "months"} setting aside.`),
      help: HELP.saved,
      rows: [
        { label: both((l) => l === "es" ? `El mes que más apartaste · ${monthLong(most.at, l)}` : `Your biggest set-aside month · ${monthLong(most.at, l)}`), minor: most.minor },
        { label: both((l) => l === "es" ? `El mes que menos · ${monthLong(least.at, l)}` : `Your smallest · ${monthLong(least.at, l)}`), minor: least.minor },
      ],
      points: savedPoints,
      facts: { months: positive.length, streak: bestRun, streakStart: bestStart, streakEnd: bestStart + bestRun - 1 },
    });
  }

  const spendRows = topSpend(c, keys);
  if (spendRows.length && rep.spend > 0) {
    const head = spendRows.slice(0, 4);
    const rest = Math.max(0, rep.spend - head.reduce((a, x) => a + x.minor, 0));
    cards.push({
      id: "year-top-spend", kind: "top-spend",
      title: tx("Gasto principal", "Biggest Expense"),
      figure: head[0].minor,
      label: both((l) => l === "es" ? `${head[0].es} se llevó en el año` : `${head[0].en} took in the year`),
      quiet: both((l) => l === "es" ? `El ${pct(head[0].minor, rep.spend)}% de todo lo que gastaste.` : `${pct(head[0].minor, rep.spend)}% of everything you spent.`),
      help: HELP.top,
      rows: [
        ...head.map((x) => ({ label: tx(x.es, x.en), minor: x.minor, share: x.minor / head[0].minor, tone: "celeste" as const })),
        ...(rest > 0 ? [{ label: tx("Todo lo demás", "Everything else"), minor: rest, share: rest / head[0].minor, tone: "gray" as const }] : []),
      ],
      facts: { spend: rep.spend },
    });
  }

  const subGroups = new Map<string, number>();
  const storeGroups = new Map<string, number>();
  for (const l of linesIn(c, keys)) {
    if (l.kind === "subscription") subGroups.set(l.concept || c.namesEs.catalog(l.providerId) || "Suscripción", (subGroups.get(l.concept || c.namesEs.catalog(l.providerId) || "Suscripción") ?? 0) + c.view(l.amountMinor, l.currency));
    if (l.kind === "purchase" && l.storeId) storeGroups.set(l.storeId, (storeGroups.get(l.storeId) ?? 0) + c.view(l.amountMinor, l.currency));
  }
  const subs = [...subGroups.entries()].map(([name, minor]) => ({ name, minor })).filter((x) => x.minor > 0).sort((a, b) => b.minor - a.minor).slice(0, 3);
  const store = [...storeGroups.entries()].map(([id, minor]) => ({ id, minor })).sort((a, b) => b.minor - a.minor)[0];
  if (subs.length || store) {
    const total = (store?.minor ?? 0) + subs.reduce((a, x) => a + x.minor, 0);
    const max = Math.max(store?.minor ?? 0, ...subs.map((x) => x.minor), 1);
    cards.push({
      id: "year-memberships", kind: "memberships",
      title: tx("Membresías y compras", "Memberships and Purchases"),
      figure: total,
      label: tx("Lo que pagaste en el año", "What you paid in the year"),
      quiet: tx("Una tienda y tus membresías encabezan la lista.", "One store and your memberships lead the list."),
      help: HELP.memberships,
      rows: [
        ...(store ? [{ label: same(c.namesEs.catalog(store.id) || store.id), minor: store.minor, share: store.minor / max, tone: "gold" as const, text: tx("La tienda donde más gastaste", "The store where you spent most") }] : []),
        ...subs.map((x) => ({ label: same(x.name), minor: x.minor, share: x.minor / max, tone: "celeste" as const })),
      ],
    });
  }

  const ya = yearAccount(state, year);
  const leftWishes = ya.pieces.filter((w) => w.status === "left" && w.amountMinor != null && w.amountMinor > 0)
    .map((w) => ({ name: same(w.concept), minor: c.view(w.amountMinor!, w.currency), at: w.closedAt.slice(0, 7) }))
    .sort((a, b) => b.minor - a.minor);
  if (leftWishes.length) {
    const total = leftWishes.reduce((a, x) => a + x.minor, 0);
    cards.push({
      id: "year-unspent", kind: "unspent",
      title: tx("Dinero no gastado", "Money Not Spent"),
      figure: total,
      label: tx("No gastaste en el año", "You did not spend in the year"),
      quiet: both((l) => l === "es" ? `Lo que quisiste y dejaste ir sumó ${c.money(total, l)}. Ese dinero sigue contigo.` : `What you wanted and let go added up to ${c.money(total, l)}. That money is still with you.`),
      help: HELP.unspent,
      items: leftWishes.slice(0, 3),
      facts: { count: leftWishes.length, rest: leftWishes.slice(3).reduce((a, x) => a + x.minor, 0), restCount: Math.max(0, leftWishes.length - 3) },
    });
  }

  const stockEnd = savingsStock(state, `${year}-12`);
  const stockStart = savingsStock(state, `${year - 1}-12`);
  const usual = median(counted.map((k) => sums.get(k)!.spend));
  const cushion = cushionOf(stockEnd).cushion;
  if (cushion > 0 && usual > 0) {
    const months = cushion / usual;
    const startMonths = cushionOf(stockStart).cushion / usual;
    cards.push({
      id: "year-cushion", kind: "cushion",
      title: tx("Tu colchón", "Your Cushion"),
      figureText: both((l) => `${months.toFixed(1)} ${l === "es" ? "meses" : "months"}`),
      label: tx("Tu colchón al cerrar el año", "Your cushion at the year's close"),
      quiet: both((l) => l === "es"
        ? `Tu ahorro cubre ${months >= 2 ? `más de ${Math.floor(months)} meses` : months >= 1 ? "más de un mes" : "parte de un mes"} de tu gasto usual, sin que entre un centavo más.`
        : `Your savings cover ${months >= 2 ? `more than ${Math.floor(months)} months` : months >= 1 ? "more than a month" : "part of a month"} of your usual spending, with nothing more coming in.`),
      help: HELP.cushion,
      rows: [
        { label: tx("Tu ahorro al cerrar", "Your savings at closing"), minor: cushion },
        { label: tx("Tu gasto usual, al mes", "Your usual spending, monthly"), minor: usual },
      ],
      facts: { months: Math.round(months * 10) / 10, startMonths: Math.round(startMonths * 10) / 10 },
    });
  }

  if (nets.length >= 3) {
    const avg = Math.round(nets.reduce((a, x) => a + x.minor, 0) / nets.length);
    const out = [...nets].sort((a, b) => Math.abs(b.minor - avg) - Math.abs(a.minor - avg))[0];
    cards.push({
      id: "year-outlier", kind: "outlier",
      title: both((l) => monthLong(out.at, l)),
      figure: out.minor,
      label: tx("El mes que se salió", "The month that broke away"),
      quiet: both((l) => l === "es"
        ? `Te quedó ${c.money(Math.abs(out.minor - avg), l)} ${out.minor >= avg ? "por encima" : "por debajo"} de tu promedio.`
        : `You ended ${c.money(Math.abs(out.minor - avg), l)} ${out.minor >= avg ? "above" : "below"} your average.`),
      help: HELP.outlier,
      rows: [
        ...(best ? [{ label: both((l) => l === "es" ? `Tu mejor mes · ${monthLong(best.at, l)}` : `Your best month · ${monthLong(best.at, l)}`), minor: best.minor }] : []),
        { label: tx("Tu promedio del año", "Your average for the year"), minor: avg },
      ],
      points: keys.map((k) => ({ at: k, minor: hasData(c, k) ? sums.get(k)!.opportunity : 0 })),
      facts: { average: avg, month: out.at },
    });
  }

  const kept = keptTotal(stockEnd);
  if (kept > 0) {
    const accountRows = new Map<string, number>();
    for (const row of stockEnd.series.values()) if (row.cls === "cuenta" && row.minor > 0) accountRows.set(row.subId, (accountRows.get(row.subId) ?? 0) + row.minor);
    const rows: LogV2Row[] = [...accountRows.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([id, minor], i) => ({ label: tx(c.namesEs.sub(id) || id, c.namesEn.sub(id) || id), minor, share: minor / kept, tone: (["green", "celeste", "gray"] as const)[i] ?? "gray" }));
    if (stockEnd.byClass.aparte > 0) rows.push({ label: tx("Apartado", "Set apart"), minor: stockEnd.byClass.aparte, share: stockEnd.byClass.aparte / kept, tone: "gold" });
    if (stockEnd.byClass.retiro > 0) rows.push({ label: tx("Retiro", "Retirement"), minor: stockEnd.byClass.retiro, share: stockEnd.byClass.retiro / kept, tone: "celeste" });
    const named = rows.reduce((a, r) => a + (r.minor ?? 0), 0);
    if (kept - named > 0) rows.push({ label: tx("Otros ahorros", "Other savings"), minor: kept - named, share: (kept - named) / kept, tone: "gray" });
    cards.push({
      id: "year-accounts", kind: "accounts",
      title: tx("Tus cuentas al cerrar", "Your Accounts at Closing"),
      figure: kept,
      label: tx("Tu dinero, al cerrar el año", "Your money, at the year's close"),
      quiet: tx("Contado una sola vez, donde de verdad está parado.", "Counted once, where it truly stands."),
      help: HELP.accounts, rows,
      facts: { growth: kept - keptTotal(stockStart) },
    });
  }

  const retirementPoints = keys.map((k) => ({ at: k, minor: savingsStock(state, k).retirement }));
  if (retirementPoints.some((p) => p.minor > 0)) {
    const start = stockStart.retirement;
    const end = stockEnd.retirement;
    cards.push({
      id: "year-retirement", kind: "retirement",
      title: tx("Tu retiro", "Your Retirement"),
      figure: end,
      label: tx("Con lo que cierras el año", "What you close the year with"),
      quiet: both((l) => l === "es"
        ? `Empezaste el año con ${c.money(start, l)}. ${end >= start ? "Creció" : "Bajó"} ${c.money(Math.abs(end - start), l)} en ${year}${start > 0 ? `, un ${Math.abs(pct(end - start, start))}% ${end >= start ? "más" : "menos"}` : ""}.`
        : `You started the year with ${c.money(start, l)}. It ${end >= start ? "grew" : "fell"} ${c.money(Math.abs(end - start), l)} in ${year}${start > 0 ? `, ${Math.abs(pct(end - start, start))}% ${end >= start ? "more" : "less"}` : ""}.`),
      help: HELP.retirement, points: retirementPoints,
      facts: { start, end },
    });
  }

  const prevKeys = keysOf(year - 1);
  if (prevKeys.some((k) => hasData(c, k))) {
    const prev = yearReport(state, year - 1, "es", c.namesEs);
    let runNow = 0, runPrev = 0;
    const points = keys.map((k, i) => {
      runNow += hasData(c, k) ? sums.get(k)!.opportunity : 0;
      runPrev += hasData(c, prevKeys[i]) ? summaryOf(c, prevKeys[i]).opportunity : 0;
      return { at: k, minor: runNow, other: runPrev };
    });
    cards.push({
      id: "year-compare", kind: "year-compare",
      title: tx("Hace un año", "A Year Ago"),
      figure: rep.net,
      label: tx("Te quedó en el año", "Left in the year"),
      quiet: both((l) => l === "es"
        ? `Dejaste ${c.money(Math.abs(rep.net - prev.net), l)} ${rep.net >= prev.net ? "más" : "menos"} que en ${year - 1}.`
        : `You kept ${c.money(Math.abs(rep.net - prev.net), l)} ${rep.net >= prev.net ? "more" : "less"} than in ${year - 1}.`),
      help: HELP.compare, points,
      facts: {
        year, previousYear: year - 1, income: rep.income, expense: rep.expense, net: rep.net,
        previousIncome: prev.income, previousExpense: prev.expense, previousNet: prev.net,
        average: Math.round(points.reduce((a, p) => a + p.minor, 0) / 12),
        previousAverage: Math.round(points.reduce((a, p) => a + (p.other ?? 0), 0) / 12),
      },
    });
  }

  let cumulative = 0;
  cards.push({
    id: "year-figure", kind: "year-figure",
    title: tx("El año en una cifra", "Your Year in One Figure"),
    figure: rep.net,
    label: tx(rep.net >= 0 ? "Te quedó en el año" : "Te faltó en el año", rep.net >= 0 ? "Left in the year" : "Short in the year"),
    quiet: tx(rep.net >= 0 ? "El año te dejó más de lo que te quitó." : "El año pesó más de lo que dejó, y queda dicho entero.", rep.net >= 0 ? "The year left you more than it took." : "The year took more than it left, told whole."),
    help: HELP.summary,
    rows: [
      { label: tx("Entró en el año", "Came in during the year"), minor: rep.income, tone: "green" },
      { label: tx("Salió en el año", "Went out during the year"), minor: rep.expense, tone: "salmon" },
    ],
    points: keys.map((k) => { cumulative += hasData(c, k) ? sums.get(k)!.opportunity : 0; return { at: k, minor: cumulative }; }),
  });

  const avg = nets.length ? nets.reduce((a, x) => a + x.minor, 0) / nets.length : 0;
  cards.push({
    id: "year-farewell", kind: "farewell",
    title: tx("Hasta pronto", "See You Soon"),
    label: tx(`Así quedó tu ${year}`, `This was your ${year}`),
    quiet: yearStory(c, year, rep.net, rep.savedFlow, closedLoans.length, "", partial),
    help: HELP.farewell,
    rows: [
      ...(closedLoans.length ? [{ label: tx("Préstamos cerrados", "Loans closed"), text: same(String(closedLoans.length)) }] : []),
      { label: tx("Meses por encima de tu promedio", "Months above your average"), text: tx(`${nets.filter((x) => x.minor > avg).length} de ${nets.length}`, `${nets.filter((x) => x.minor > avg).length} of ${nets.length}`) },
      ...(best ? [{ label: tx("Tu mejor mes", "Your best month"), minor: best.minor, text: both((l) => monthLong(best.at, l)) } as LogV2Row] : []),
    ],
    points: keys.map((k) => ({ at: k, minor: hasData(c, k) ? 1 : 0 })),
    facts: {
      year,
      absence: ya.pieces.length === 0 ? "waitlist" : loansOf(state).length === 0 ? "loans" : rep.savedFlow <= 0 ? "saved" : "",
    },
  });

  return { version: 1, countedOn, currency: c.display, cards };
}
