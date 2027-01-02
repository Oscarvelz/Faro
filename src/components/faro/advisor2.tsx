// Asesor 2: each advice card leads with a picture; words come second.
import { restOffscreen } from "./rest-offscreen";
import "./advisor2.css";
import { Calculator, ChevronDown, ChevronRight, Eye, Hand, House, Lightbulb, ListX, NotebookPen, Pause, PiggyBank, Repeat, Scale, Scissors, ShoppingBag, Tags, Target, Undo2, Wallet } from "lucide-react";
import { Fragment, useId, useMemo, useState } from "react";
import type React from "react";
import { useFaro } from "@/components/faro/provider";
import { Hint } from "./hint";
import { Explain } from "./ui";
import type { AdviceCard, SectionId } from "@/lib/faro/types";
import type { readAdvisor } from "@/lib/faro/advisor";
import { isTron, tronize } from "@/lib/faro/colors";
import { dateFmt } from "@/lib/faro/datefmt";
import { cardFigures, cardTotals, cardsOf, utilLevel } from "@/lib/faro/cards";
import { adviceRules, rateLine, type Rule, type RuleTone } from "@/lib/faro/rules";
import { pacePattern, paceReading } from "@/lib/faro/patron";
import { readStoredGoals } from "@/lib/faro/awake";
const tc = (c: string) => (isTron() ? tronize(c) : c);

type Reading = ReturnType<typeof readAdvisor>;
const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);
const CLS: Record<string, { es: string; en: string; c: string }> = {
  "essential-fixed": { es: "Cada mes", en: "Monthly", c: "#7fb2a0" },
  "essential-variable": { es: "Cada mes", en: "Monthly", c: "#9cc3a8" },
  discretionary: { es: "Gusto", en: "Want", c: "#e0a35c" },
  unique: { es: "Una vez", en: "One-time", c: "#d0837a" },
  credit: { es: "Crédito", en: "Credit", c: "#b49bd6" },
  transfer: { es: "Ahorro", en: "Saved", c: "#7fa6cf" },
};
function sectionFor(kind: string): SectionId {
  if (kind.startsWith("income")) return "income";
  if (kind === "expense-fixed") return "fixed";
  if (kind === "expense-variable") return "variable";
  if (kind === "purchase") return "shops";
  return "subs";
}
function useDays() {
  const { ui } = useFaro();
  return new Date(ui.year, ui.month, 0).getDate() || 30;
}

type FaroHas = ReturnType<typeof useFaro>["has"];

/** One-line preview shown on a closed card so it is worth opening. A-2: the
 *  teaser is face — it is computed only from what the mode may show. */
export function adviceTeaser(card: AdviceCard, reading: Reading, fmt: (n: number) => string, lang: string, days: number, has: FaroHas) {
  if (card.horizon === "short") return has("advisor.what-happened-day")
    ? { big: fmt(Math.round(reading.recurrentMinor / days)), small: L(lang, "al día en lo de cada mes", "a day on the usual") }
    : { big: fmt(reading.recurrentMinor), small: L(lang, "en lo de cada mes", "on the usual") };
  if (card.horizon === "medium") {
    const n = card.nums;
    if (!has("advisor.credit-meter")) {
      if (n && n.debt <= 0 && (n.cardBal ?? 0) > 0) return { big: fmt(n.cardBal ?? 0), small: L(lang, "en tarjetas", "on cards") };
      if (!n || n.debt <= 0) return { big: L(lang, "Sin cuotas", "No payments"), small: L(lang, "este mes", "this month") };
      return { big: fmt(n.debt), small: L(lang, "en cuotas este mes", "in payments this month") };
    }
    if (n && n.debt <= 0 && (n.cardBal ?? 0) > 0) return (n.cardUtil ?? -1) >= 0
      ? { big: `${Math.round((n.cardUtil ?? 0) * 100)}%`, small: L(lang, "de uso en tarjetas", "card use") }
      : { big: fmt(n.cardBal ?? 0), small: L(lang, "en tarjetas", "on cards") };
    if (!n || n.debt <= 0) return { big: L(lang, "Sin cuotas", "No payments"), small: L(lang, "este mes", "this month") };
    if (n.income <= 0) return { big: fmt(n.debt), small: L(lang, "en cuotas este mes", "in payments this month") };
    return { big: `${n.pct.toFixed(1)}%`, small: L(lang, `de lo que entra · cómodo hasta ${n.green}%`, `of income · easy up to ${n.green}%`) };
  }
  const n = card.nums;
  if (!n) return null;
  return n.year >= 0
    ? { big: fmt(Math.abs(n.year)), small: L(lang, "en un año si nada cambia", "in a year if nothing changes") }
    : { big: `−${fmt(Math.abs(n.year))}`, small: L(lang, "de hueco en un año", "short in a year") };
}

/* ── Qué pasó ───────────────────────────────────────────────────────── */
export function ShortVisual({ reading }: { reading: Reading }) {
  const { fmt, lang, setUi, session, ui, has } = useFaro();
  const days = useDays();
  const perDay = Math.round(reading.recurrentMinor / days);
  const total = Math.max(reading.outTotal, 1);
  const parts = [
    { id: "base", name: L(lang, "De cada mes", "Every month"), minor: reading.recurrentMinor, c: "#7fb2a0" },
    { id: "unique", name: L(lang, "De una vez", "One-time"), minor: reading.uniqueMinor, c: "#d0837a" },
    { id: "transfer", name: L(lang, "Al ahorro", "To savings"), minor: reading.transferMinor, c: "#7fa6cf" },
  ].filter((p) => p.minor > 0);
  // Ola 11 (BR11-1): la lista es «los gastos que más pesaron» — las líneas
  // transfer (el apartado) no son gastos y no entran en ella, ni
  // encabezando ni en el resto; el apartado ya va nombrado en la barra y
  // en las fichas como «Al ahorro».
  const sorted = [...reading.lines].filter((l) => l.cls !== "transfer").sort((a, b) => b.minor - a.minor);
  const rows = sorted.slice(0, 7);
  // 1.3.148: the heaviest-lines list says what its top-7 cut leaves out, like Panorama's LineList.
  const restCount = sorted.length - rows.length;
  const restMinor = sorted.slice(7).reduce((a, l) => a + l.minor, 0);
  // 1.3.125: the biggest one-time line is still unconfirmed — invite marking it fixed if it repeats.
  const bigUniqueUnconfirmed = [...reading.lines].filter((l) => l.cls === "unique").sort((a, b) => b.minor - a.minor)[0]?.unconfirmed ?? false;
  const peak = Math.max(...rows.map((r) => r.minor), 1);
  const kindOf = (id: string) => session?.ledger.months[`${ui.year}-${String(ui.month).padStart(2, "0")}`]?.lines.find((l) => l.id === id)?.kind ?? "expense-variable";
  const now = new Date();
  const today = now.getFullYear() === ui.year && now.getMonth() + 1 === ui.month ? now.getDate() : 0;
  return (
    <div className="a2">
      {has("advisor.what-happened-day") ? (
      <div className="a2-day">
        <div>
          <em>{L(lang, "Lo de cada mes te cuesta", "The usual costs you")}</em>
          <strong className="num serif">{fmt(perDay)}</strong>
          <span>{L(lang, "por día", "a day")}</span>
        </div>
        <div className="a2-cal" aria-hidden>
          {Array.from({ length: days }, (_, i) => <i key={i} className={i + 1 === today ? "is-today" : i + 1 < today ? "is-past" : ""} style={{ animationDelay: `${i * 12}ms` }} />)}
        </div>
      </div>
      ) : null}
      {parts.length && has("advisor.what-happened-river") ? (
        <div className="a2-river">
          <p className="a2-kick">{L(lang, "Todo lo que se movió", "Everything that moved")} · <span className="num">{fmt(reading.outTotal)}</span></p>
          <div className="a2-river-bar">
            {parts.map((p) => <i key={p.id} style={{ flexGrow: p.minor, background: tc(p.c) }}><b className="num">{Math.round((p.minor / total) * 100)}%</b></i>)}
          </div>
          <div className="a2-chips">
            {parts.map((p) => <span key={p.id}><i style={{ background: tc(p.c) }} />{p.name}<strong className="num">{fmt(p.minor)}</strong></span>)}
          </div>
        </div>
      ) : null}
      {rows.length ? (
        <div className="a2-lines" data-anchor="advice-heaviest">
          <p className="a2-kick">{L(lang, "Los gastos que más pesaron", "The heaviest lines")}</p>
          {rows.map((r, i) => {
            const k = CLS[r.cls] ?? CLS.discretionary;
            return (
              <button key={r.id} type="button" className="a2-line" style={{ ["--c" as string]: tc(k.c), animationDelay: `${i * 50}ms` }} onClick={() => setUi({ section: sectionFor(kindOf(r.id)), highlight: r.id })}>
                <span className="a2-line-name">{r.name}{has("advisor.heaviest-class") ? <em style={{ color: tc(k.c) }}>{lang === "en" ? k.en : k.es}</em> : null}</span>
                <span className="a2-line-amt"><strong className="num">{fmt(r.minor)}</strong><ChevronRight aria-hidden /></span>
                <span className="a2-line-bar"><b style={{ width: `${Math.max(4, (r.minor / peak) * 100)}%` }} /></span>
              </button>
            );
          })}
          {restCount > 0 ? <p className="a2-more">{lang === "en" ? `+${restCount} more · ${fmt(restMinor)}` : `+${restCount} más · ${fmt(restMinor)}`}</p> : null}
          {has("advisor.heaviest-class") ? (
          <p className="a2-foot">
            <b style={{ color: tc(CLS.unique.c) }}>{L(lang, "Una vez", "One-time")}</b>{L(lang, ": ya salió; se puede devolver, vender o compensar. ", ": already gone; return, sell or offset it. ")}
            {bigUniqueUnconfirmed ? <>{L(lang, "Si alguna se repite cada mes, márcala fija y la cuento como de cada mes. ", "If one of these actually repeats every month, mark it fixed and I will count it as monthly. ")}</> : null}
            <b style={{ color: tc(CLS["essential-fixed"].c) }}>{L(lang, "Cada mes", "Monthly")}</b>{L(lang, ": aquí está el ahorro que dura.", ": this is where lasting savings live.")}
          </p>
          ) : bigUniqueUnconfirmed ? (
          <p className="a2-foot">{L(lang, "Si alguna se repite cada mes, márcala fija y la cuento como de cada mes.", "If one of these actually repeats every month, mark it fixed and I will count it as monthly.")}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* ── Cómo va mi crédito ─────────────────────────────────────────────── */
export function MediumVisual({ card, reading }: { card: AdviceCard; reading: Reading }) {
  const { fmt, lang, has } = useFaro();
  const n = card.nums ?? { debt: 0, pct: 0, green: 30, yellow: 40, allowance: 0, income: 0 };
  const max = Math.max(n.yellow * 1.5, n.pct * 1.15, 50);
  const ang = (v: number) => Math.PI * (1 - Math.min(v, max) / max);
  const pt = (v: number, r: number) => [100 + r * Math.cos(ang(v)), 100 - r * Math.sin(ang(v))];
  const arc = (a: number, b: number, r: number) => {
    const [x1, y1] = pt(a, r);
    const [x2, y2] = pt(b, r);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const [nx, ny] = pt(n.pct, 62);
  const zone = n.pct <= n.green ? "good" : n.pct <= n.yellow ? "warn" : "bad";
  const room = Math.max(0, n.allowance - n.debt);
  const debts = reading.lines.filter((l) => l.cls === "credit").sort((a, b) => b.minor - a.minor);
  const cards = <CardsCredit />;
  if (n.debt <= 0) return (
    <div className="a2">
      {(n.cardBal ?? 0) > 0 ? cards : <p className="a2-empty">{L(lang, "Este mes no hay cuotas de crédito. Buena noticia: todo lo que entra trabaja para ti.", "No credit payments this month. Everything that comes in works for you.")}</p>}
    </div>
  );
  return (
    <div className="a2">
      {cards}
      {has("advisor.credit-meter") ? (
      <div className={`a2-gauge is-${zone}`}>
        <svg viewBox="0 0 200 116" role="img" aria-label={`${n.pct.toFixed(1)}%`}>
          <path d={arc(0, n.green, 80)} className="z-good" />
          <path d={arc(n.green, n.yellow, 80)} className="z-warn" />
          <path d={arc(n.yellow, max, 80)} className="z-bad" />
          {[0, n.green, n.yellow].map((v) => {
            const [x, y] = pt(v, 96);
            return <text key={v} x={x} y={y + 3} textAnchor="middle">{Math.round(v)}%</text>;
          })}
          <line x1="100" y1="100" x2={nx} y2={ny} className="a2-needle" />
          <circle cx="100" cy="100" r="6" className="a2-hub" />
        </svg>
        <div className="a2-gauge-read">
          <strong className="num serif">{n.pct.toFixed(1)}%</strong>
          <span>{L(lang, "de lo que entra va a cuotas", "of income goes to payments")}</span>
        </div>
      </div>
      ) : null}
      <div className="a2-load">
        <div className="a2-load-pair">
          <div><em>{L(lang, "Pagas al mes", "Monthly pay")}</em><strong className="num is-pay">{fmt(n.debt)}</strong></div>
          <i aria-hidden />
          <div><em>{L(lang, "Zona cómoda", "Comfort zone")}</em><strong className="num">{fmt(n.allowance)}</strong></div>
        </div>
        <div className={`a2-load-room ${room > 0 ? "is-good" : "is-bad"}`}>
          <em>{L(lang, "Margen en zona", "Room in zone")}</em>
          <strong className="num">{fmt(room)}</strong>
          <span className="a2-load-bar" aria-hidden><b style={{ width: `${n.allowance > 0 ? Math.min(100, (n.debt / n.allowance) * 100) : 100}%` }} /></span>
        </div>
      </div>
      {debts.length && has("advisor.credit-list") ? (
        <div className="a2-lines">
          {debts.map((d) => (
            <div key={d.id} className="a2-line is-static" style={{ ["--c" as string]: tc(CLS.credit.c) }}>
              <span className="a2-line-name">{d.name}<em style={{ color: tc(CLS.credit.c) }}>{L(lang, "Cuota del mes", "This month's payment")}</em></span>
              <span className="a2-line-amt"><strong className="num">{fmt(d.minor)}</strong></span>
              <span className="a2-line-bar"><b style={{ width: `${n.allowance > 0 ? Math.min(100, (d.minor / n.allowance) * 100) : 0}%` }} /></span>
            </div>
          ))}
        </div>
      ) : null}
      {!reading.debtTermKnown && has("advisor.debt-data-ask") ? <p className="a2-foot">{L(lang, "Anota cuánto debes, la tasa y el pago mínimo, y te digo en cuántos meses terminas.", "Add what you owe, the rate and the minimum payment and I'll tell you when you finish.")}</p> : null}
    </div>
  );
}

/* 1.3.110: the cards (1.3.107) in "Cómo va mi crédito": owed, use of the limit, minimums and the next due date. */
function CardsCredit() {
  const { session, fmt, lang, has } = useFaro();
  const ledger = session?.ledger;
  const ct = cardTotals(ledger);
  if (!ledger || !ct.known || ct.balance <= 0) return null;
  const due = cardsOf(ledger).map((c) => cardFigures(ledger, c)).filter((f) => f.known && f.balance > 0 && f.dueOn).map((f) => f.dueOn).sort()[0] ?? "";
  const lvl = utilLevel(ct.util);
  const dueTxt = due ? dateFmt(lang === "en" ? "en-US" : "es-NI", { day: "numeric", month: "short" }).format(new Date(`${due}T12:00:00`)).replace(".", "") : "—";
  return (
    <div className="a2-cards" data-anchor="advice-medium-cards">
      <p className="a2-cards-say">{L(lang, `Tus tarjetas deben ${fmt(ct.balance)}${ct.min > 0 ? `; el pago mínimo suma ${fmt(ct.min)}` : ""}${due ? ` y el próximo vence el ${dueTxt}` : ""}.`, `Your cards owe ${fmt(ct.balance)}${ct.min > 0 ? `; minimums add up to ${fmt(ct.min)}` : ""}${due ? ` and the next is due ${dueTxt}` : ""}.`)}</p>
      <div className="a2-cards-facts">
        <span><em>{L(lang, "Tarjetas", "Cards")}<Hint topic="tc-total" /></em><strong className="num">{fmt(ct.balance)}</strong></span>
        {has("advisor.cards-usage") ? <span><em>{L(lang, "Uso", "Use")}<Hint topic="tc-uso" /></em><strong className="num" data-lvl={lvl}>{ct.util != null ? `${Math.round(ct.util * 100)}%` : "—"}</strong></span> : null}
        <span><em>{L(lang, "Mínimos", "Minimums")}<Hint topic="tc-minimo" /></em><strong className="num">{ct.min > 0 ? fmt(ct.min) : "—"}</strong></span>
        <span><em>{L(lang, "Vence", "Due")}<Hint topic="tc-fecha" /></em><strong className="num">{dueTxt}</strong></span>
      </div>
    </div>
  );
}

/* ── Si cada mes fuera así ──────────────────────────────────────────── */
export function LongVisual({ card }: { card: AdviceCard }) {
  const { fmt, lang } = useFaro();
  // 1.3.203: a tap on the chart replays its bars' entrance (paint only; only Cyberpunk gives the replay a motion).
  const [pw, setPw] = useState(0);
  const n = card.nums;
  if (!n) return null;
  const save = n.pace > 0 ? n.pace : Math.max(0, n.monthly);
  const months = Array.from({ length: 12 }, (_, i) => n.stock + save * (i + 1));
  const hole = n.monthly < 0;
  const series = hole ? Array.from({ length: 12 }, (_, i) => n.monthly * (i + 1)) : months;
  const top = Math.max(...series.map(Math.abs), n.target, 1);
  const hit = !hole && n.target > 0 ? series.findIndex((v) => v >= n.target) : -1;
  const now = new Date();
  const mo = (i: number) => dateFmt(lang === "en" ? "en-US" : "es-NI", { month: "short" }).format(new Date(now.getFullYear(), now.getMonth() + i + 1, 1)).replace(".", "");
  const have = n.target > 0 ? Math.min(100, (n.stock / n.target) * 100) : 0;
  return (
    <div className="a2">
      <div className="a2-year">
        <em>{hole ? L(lang, "Hueco en un año", "Short in a year") : L(lang, "En un año juntarías", "In a year you'd gather")}</em>
        <strong className={`num serif ${hole ? "bad" : ""}`}>{fmt(Math.abs(n.year))}</strong>
        <span>{L(lang, `${fmt(Math.abs(n.monthly))} al mes × 12, sin compras de una vez`, `${fmt(Math.abs(n.monthly))} a month × 12, no one-offs`)}</span>
      </div>
      <div className={`a2-stack${hole ? " is-hole" : ""}`} data-pw={pw ? pw % 2 : undefined} onClick={() => setPw((k) => k + 1)}>
        {n.target > 0 && !hole ? <div className="a2-goal" style={{ bottom: `${(n.target / top) * 100}%` }}><span>{L(lang, "Colchón", "Cushion")} · {fmt(n.target)}</span></div> : null}
        {series.map((v, i) => (
          <div key={i} className={`a2-col${i === hit ? " is-hit" : ""}${hit >= 0 && i >= hit ? " is-full" : ""}`}>
            <i style={{ height: `${Math.max(2, (Math.abs(v) / top) * 100)}%`, animationDelay: `${i * 45}ms` }} />
            <b>{mo(i)}</b>
          </div>
        ))}
      </div>
      <p className="a2-say">
        {hole
          ? L(lang, "Así, cada mes el hueco crece. Primero hay que cerrar el mes en verde.", "Like this, the hole grows every month. Close the month in the green first.")
          : hit >= 0
            ? L(lang, `Si guardas lo que sobra, tu colchón se llena en ${mo(hit)} (mes ${hit + 1}). Todo lo demás es tuyo para metas.`, `Saving what's left fills your cushion by ${mo(hit)} (month ${hit + 1}). The rest is yours for goals.`)
            : L(lang, "A este ritmo el colchón no se llena en un año. Sube un poco lo que apartas.", "At this pace the cushion isn't full within a year. Set aside a little more.")}
      </p>
      <div className="a2-tiles">
        <div><em>{L(lang, "Meta de colchón", "Cushion goal")}</em><strong className="num">{n.target > 0 ? fmt(n.target) : "—"}</strong></div>
        <div><em>{L(lang, "Ya tienes", "You have")}</em><strong className="num">{n.stock > 0 ? fmt(n.stock) : L(lang, "Nada aún", "Nothing yet")}</strong></div>
        <div className="is-wide">
          <em>{L(lang, "Te falta", "To go")}</em>
          <strong className="num">{n.gap > 0 ? fmt(n.gap) : L(lang, "Listo", "Done")}</strong>
          <span className="a2-mini"><b style={{ width: `${Math.max(have, 2)}%` }} /></span>
        </div>
      </div>
      {n.stock <= 0 ? <p className="a2-foot">{L(lang, "Anota el saldo de tu ahorro en su línea y la cuenta se vuelve real.", "Enter your savings balance on its line and this becomes real.")}</p> : null}
      <p className="a2-foot">{L(lang, "No es una predicción: es la cuenta si nada cambia.", "Not a forecast: just the math if nothing changes.")}</p>
    </div>
  );
}

/* ── Por dónde empezar ──────────────────────────────────────────────── */
export function PlanRoute({ steps, sum }: { steps: { chip: string; text: string }[]; sum: { title: string; body: string; left: string } | null }) {
  const { lang } = useFaro();
  const split = (t: string) => {
    const m = t.match(/^(.+?[.:])\s+(.*)$/);
    return m ? [m[1], m[2]] : [t, ""];
  };
  return (
    <div className="a2">
      {sum ? (
        <div className="a2-plan-sum">
          <div>
            <em>{sum.title}</em>
            <p>{sum.body}</p>
          </div>
          <strong className="num serif">{sum.left.replace(/^-/, "")}<small>{sum.left.startsWith("-") ? L(lang, "falta", "short") : L(lang, "queda", "left")}</small></strong>
        </div>
      ) : null}
      <ol className="a2-route">
        {steps.map((s, i) => {
          const [head, rest] = split(s.text);
          return (
            <li key={s.chip} style={{ animationDelay: `${i * 80}ms` }}>
              <span className="a2-stop"><b>{s.chip}</b></span>
              <div>
                <p className="a2-stop-head">{head}</p>
                {rest ? <p className="a2-stop-rest">{rest}</p> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ── Este mes, hecho: a calm lighthouse, then a plain subtraction ── */
export function MonthTower({ reading, income, left, queda, openPart, onPart, more, onMore, children }: {
  reading: Reading; income: number; left: number;
  /** 1.3.1066: el desglose de la Queda (queda.ts), para que la cifra
   * nombre contra qué falta y su fila total abra la cuenta. Sin
   * sesión no hay desglose y la fila queda como estaba: sin puerta. */
  queda?: { base: number; duesRest: number; reserve: number; sumaCuotas: number } | null;
  openPart: string | null; onPart: (id: "base" | "unique" | "transfer" | "total") => void;
  more: boolean; onMore: () => void; children?: React.ReactNode;
}) {
  const { fmt, lang, has } = useFaro();
  const uid = useId().replace(/:/g, "");
  const short = left < 0;
  const hundred = fmt(10000).replace(/[.,]00$/, "");
  const pctLeft = income > 0 ? Math.round((Math.max(0, left) / income) * 100) : 0;
  const rows = [
    { id: "base" as const, Icon: House, name: L(lang, "Cuentas de cada mes", "Monthly bills"), hint: L(lang, "casa, comida, cuotas", "home, food, payments"), minor: reading.recurrentMinor },
    { id: "unique" as const, Icon: ShoppingBag, name: L(lang, "Compras de una vez", "One-time buys"), hint: L(lang, "no se repiten", "won't repeat"), minor: reading.uniqueMinor },
    { id: "transfer" as const, Icon: PiggyBank, name: L(lang, "Lo que guardaste", "What you saved"), hint: L(lang, "sigue siendo tuyo", "still yours"), minor: reading.transferMinor },
  ].filter((r) => r.minor > 0);
  const scale = Math.max(income, reading.outTotal, 1);
  const DoIcon = { note: NotebookPen, cut: Scissors, decide: Scale, undo: Undo2, tag: Tags, watch: Eye, habit: Repeat, subs: ListX, save: PiggyBank, calm: Hand, big: Target }[reading.actionIcon] ?? NotebookPen;
  const action = reading.action.replace(/^(Qué hacer|What to do):\s*/, "");
  const cap = action.charAt(0).toUpperCase() + action.slice(1);
  const m = cap.match(/^(.+?\.)\s+(.*)$/);
  const [doHead, doRest] = m ? [m[1], m[2]] : [cap, ""];
  const glow = short ? 0.35 : 0.55 + Math.min(0.45, pctLeft / 60);
  return (
    <div ref={restOffscreen} className={`a2-tower${short ? " is-short" : ""}`}>
      <div className="a2-tower-top">
        <svg viewBox="0 0 120 210" className="a2-tower-art" aria-hidden style={{ ["--glow" as string]: glow }}>
          <defs>
            <linearGradient id={`${uid}-wall`} x1="0" x2="1">
              <stop offset="0" stopColor="#c9d1da" /><stop offset=".35" stopColor="#f6f8fa" /><stop offset=".7" stopColor="#e3e8ee" /><stop offset="1" stopColor="#9aa6b3" />
            </linearGradient>
            <linearGradient id={`${uid}-band`} x1="0" x2="1">
              <stop offset="0" stopColor="#8f3a33" /><stop offset=".35" stopColor="#c9584d" /><stop offset=".7" stopColor="#b44a40" /><stop offset="1" stopColor="#6e2b25" />
            </linearGradient>
            <radialGradient id={`${uid}-glow`}><stop offset="0" stopColor={short ? "#ff9a8a" : "#fff1c4"} /><stop offset="1" stopColor={short ? "#ff9a8a" : "#ffd98a"} stopOpacity="0" /></radialGradient>
            <linearGradient id={`${uid}-beam`} gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="400" y2="0"><stop offset="0" stopColor="#fff4d0" stopOpacity=".62" /><stop offset=".12" stopColor="#ffe7a8" stopOpacity=".34" /><stop offset=".35" stopColor="#ffd98a" stopOpacity=".14" /><stop offset=".65" stopColor="#ffd98a" stopOpacity=".05" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></linearGradient>
            <linearGradient id={`${uid}-core`} gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="250" y2="0"><stop offset="0" stopColor="#fffaf0" stopOpacity=".55" /><stop offset="1" stopColor="#fffaf0" stopOpacity="0" /></linearGradient>
            <linearGradient id={`${uid}-beamred`} gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="400" y2="0"><stop offset="0" stopColor="#ffc9b8" stopOpacity=".62" /><stop offset=".12" stopColor="#ffa07e" stopOpacity=".34" /><stop offset=".35" stopColor="#ff7a5c" stopOpacity=".14" /><stop offset=".65" stopColor="#ff7a5c" stopOpacity=".05" /><stop offset="1" stopColor="#ff7a5c" stopOpacity="0" /></linearGradient>
            <linearGradient id={`${uid}-corered`} gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="250" y2="0"><stop offset="0" stopColor="#fff2ec" stopOpacity=".55" /><stop offset="1" stopColor="#fff2ec" stopOpacity="0" /></linearGradient>
            <filter id={`${uid}-soft`} x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="2.4" /></filter>
            <clipPath id={`${uid}-body`}><path d="M40 66 L80 66 L90 192 L30 192 Z" /></clipPath>
          </defs>
          {/* El haz vive también en el estado corto, y ahí es ROJO
              (Oscar, 2026-12-20, sobre su captura viva): el estado
              corto lo apagaba entero y él pidió la luz presente,
              del color de sus números rojos. Su palabra revoca el
              vínculo de ausencia asentado en la 1.3.215. La
              geometría no se toca: el haz nace en la bombilla en
              los dos estados, quieto como quedó en la 1.3.931. */}
          <g className="a2-beam" filter={`url(#${uid}-soft)`}><path d="M60 41 L400 -24 L400 124 L60 49 Z" fill={`url(#${uid}-${short ? "beamred" : "beam"})`} /><path d="M60 43.5 L250 36 L250 56 L60 46.5 Z" fill={`url(#${uid}-${short ? "corered" : "core"})`} /></g>
          {/* 1.3.939: el cuerpo de la torre viaja en un solo grupo para
              que el resplandor de Tron se pinte UNA vez sobre el grupo
              y no pieza por pieza (cada pieza llevaba dos sombras y el
              scroll de la cara lo pagaba). El haz queda fuera, como
              siempre: su luz no se tiñe. */}
          <g className="a2-tower-body">
          <circle cx="60" cy="46" r="32" fill={`url(#${uid}-glow)`} className="a2-halo" />
          <path d="M43 34 Q60 16 77 34 Z" fill={`url(#${uid}-band)`} />
          <circle cx="60" cy="19" r="2.2" fill="#c9584d" />
          <rect x="45" y="34" width="30" height="22" rx="2.5" className="a2-lantern" />
          <path d="M52 34 V56 M60 34 V56 M68 34 V56" className="a2-mullion" />
          <circle cx="60" cy="45" r="5.5" className="a2-lamp" fill={short ? "#ff9a8a" : "#fff1c4"} />
          <rect x="38" y="56" width="44" height="5" rx="1.5" className="a2-gallery" />
          <path d="M38 61 H82 M40 61 V66 M47 61 V66 M54 61 V66 M61 61 V66 M68 61 V66 M75 61 V66 M80 61 V66" className="a2-rail" />
          <path d="M40 66 L80 66 L90 192 L30 192 Z" fill={`url(#${uid}-wall)`} />
          <g clipPath={`url(#${uid}-body)`}>
            <rect x="20" y="96" width="80" height="22" fill={`url(#${uid}-band)`} />
            <rect x="20" y="146" width="80" height="22" fill={`url(#${uid}-band)`} />
          </g>
          <rect x="56.5" y="78" width="7" height="11" rx="3.5" className="a2-window" />
          <rect x="56.5" y="128" width="7" height="11" rx="3.5" className="a2-window" />
          <path d="M54 192 V178 Q60 171 66 178 V192 Z" className="a2-door" />
          <path d="M14 194 Q36 186 60 189 Q86 186 106 194 L106 206 L14 206 Z" className="a2-rock" />
          </g>
        </svg>
        <div className="a2-tower-say">
          <em className="lab-head">{short ? L(lang, "Este mes te faltan", "Short this month") : L(lang, "Este mes te quedan", "Left this month")}<Hint topic="faro-del-mes" avoid=".a2-tower-say" /></em>
          <strong className={`num serif ${short ? "bad" : ""}`}>{fmt(Math.abs(left))}</strong>
          {/* Ola 1 (BR-2): en Esencial la insignia habla en DINERO, no en
              proporción — el «de cada 100» deletreado salía igual que el
              glifo %. La proporción vive tras el asiento pano.hundred. */}
          {!short && income > 0 ? <span className="a2-badge">{has("pano.hundred") ? L(lang, `${pctLeft} de cada ${hundred}`, `${pctLeft} of every ${hundred}`) : L(lang, `Entraron ${fmt(income)}`, `${fmt(income)} came in`)}</span> : null}
          {/* 1.3.1066 (fallo de Oscar): cuando falta, la cifra nombra
              contra qué falta — la reserva de sus presupuestos y los
              pagos que faltan, cada uno con su cifra; si ninguno pesa,
              la referencia es lo que entró. Sin desglose no se nombra
              nada que no se pueda mostrar. */}
          {short && queda ? <span className="a2-badge">{[
            queda.reserve > 0 ? L(lang, `Tus presupuestos apartan ${fmt(queda.reserve)}`, `Your budgets set aside ${fmt(queda.reserve)}`) : null,
            queda.duesRest + queda.sumaCuotas > 0 ? L(lang, `Pagos que faltan: ${fmt(queda.duesRest + queda.sumaCuotas)}`, `Payments still due: ${fmt(queda.duesRest + queda.sumaCuotas)}`) : null,
          ].filter(Boolean).join(" · ") || L(lang, `Entraron ${fmt(income)}`, `${fmt(income)} came in`)}</span> : null}
        </div>
      </div>
      <div className="a2-sum" role="list">
        <div className="a2-sum-row is-in" role="listitem">
          <span className="a2-op"><Wallet aria-hidden /></span>
          <span className="a2-sum-name"><b className="a2-sum-label">{L(lang, "Entró", "Came in")}</b><em>{L(lang, "tu punto de partida", "where you start")}</em></span>
          <strong className="num">{fmt(income)}</strong>
        </div>
        {rows.map((r) => (
          <button key={r.id} type="button" role="listitem" className={`a2-sum-row${openPart === r.id ? " is-open" : ""}`} aria-expanded={openPart === r.id} onClick={() => onPart(r.id)}>
            <span className="a2-op"><r.Icon aria-hidden /></span>
            <span className="a2-sum-name"><b className="a2-sum-label">{r.name}</b><em>{r.hint}</em></span>
            <strong className="num"><i className="a2-sign">−</i>{fmt(r.minor)}</strong>
            <span className="a2-sum-bar" aria-hidden><b style={{ width: `${Math.max(2, (r.minor / scale) * 100)}%` }} /></span>
            {openPart === r.id ? <p className="a2-sum-rule">{reading.parts[r.id].rule}</p> : null}
          </button>
        ))}
        {/* 1.3.1066 (fallo de Oscar): la fila total ya no es adorno.
            Su punto ámbar era la única «luciérnaga» de la tarjeta sin
            puerta; ahora la fila entera es botón, como sus hermanas, y
            abre la cuenta de la Queda con sus cifras. Sin desglose
            (sin sesión) la fila queda en su forma de siempre. */}
        {queda ? (
          <button type="button" role="listitem" className={`a2-sum-row is-total${short ? " is-short" : ""}`} aria-expanded={openPart === "total"} onClick={() => onPart("total")}>
            <span className="a2-op a2-lampdot" aria-hidden />
            <span className="a2-sum-name">{short ? L(lang, "Te faltan", "Short") : L(lang, "Te quedan", "Left")}</span>
            <strong className="num">{fmt(Math.abs(left))}</strong>
            {openPart === "total" ? <p className="a2-sum-rule">{L(lang,
              `La cuenta: entró menos salió, sin restar lo que guardaste, quedan ${fmt(queda.base)}${queda.duesRest + queda.sumaCuotas > 0 ? `; de ahí salen los pagos que faltan, ${fmt(queda.duesRest + queda.sumaCuotas)}` : ""}${queda.reserve > 0 ? `; y lo apartado en tus presupuestos, ${fmt(queda.reserve)}` : ""}.`,
              `The account: what came in less what went out, without subtracting what you saved, leaves ${fmt(queda.base)}${queda.duesRest + queda.sumaCuotas > 0 ? `; from there come the payments still due, ${fmt(queda.duesRest + queda.sumaCuotas)}` : ""}${queda.reserve > 0 ? `; and what your budgets set aside, ${fmt(queda.reserve)}` : ""}.`)}</p> : null}
          </button>
        ) : (
          <div className={`a2-sum-row is-total${short ? " is-short" : ""}`} role="listitem">
            <span className="a2-op a2-lampdot" aria-hidden />
            <span className="a2-sum-name">{short ? L(lang, "Te faltan", "Short") : L(lang, "Te quedan", "Left")}</span>
            <strong className="num">{fmt(Math.abs(left))}</strong>
          </div>
        )}
      </div>
      {reading.actionFork ? (
        /* La acción-bifurcación en filas (maqueta A de Oscar, 2026-12-19;
           de sus tres variantes construidas eligió la A3: cada camino en
           su bandeja). La cobertura cierra en su propia bandeja, con el
           chanchito en su pastilla y su cifra con su frase entera: la
           primera A3 dejaba la frase colgando («por unos» sin su cifra
           al lado) y sin el chanchito; Oscar lo corrigió el mismo día. */
        <div className="a2-do a2-fork">
          <div className="a2-fork-row">
            <span className="a2-do-ico" aria-hidden><NotebookPen /></span>
            <div className="a2-fork-txt"><b>{reading.actionFork.aHead}</b><span>{reading.actionFork.aRest}</span></div>
          </div>
          {/* La tarjeta de en medio, asentada por Oscar (2026-12-19)
              entre tres presentaciones: sin caja. Los dos puntos de su
              frase anuncian el dato y el dato cierra la frase misma, en
              negrita de acento. El envoltorio en caja es solo del
              chanchito. */}
          <div className="a2-fork-row is-mid">
            <div className="a2-fork-midhead">
              <span className="a2-do-ico" aria-hidden><Pause /></span>
              <b>{reading.actionFork.bHead}</b>
            </div>
            <p className="a2-fork-midrest">{reading.actionFork.bRest} <b className="a2-fork-inlinefig">{reading.actionFork.bFig} {reading.actionFork.bFigSub}</b></p>
          </div>
          {reading.actionFork.coverFig ? (
            /* La bandeja del chanchito, asentada por Oscar (2026-12-19):
               su emblema a la derecha con el chanchito y sus meses. No
               se toca. */
            <div className="a2-fork-cover">
              <div className="a2-fork-txt"><b>{reading.actionFork.coverHead}</b><span>{reading.actionFork.coverRest}</span></div>
              <div className="a2-fork-emblem" aria-hidden><PiggyBank /><b>{reading.actionFork.coverFig}</b></div>
            </div>
          ) : null}
        </div>
      ) : (
      <div className="a2-do">
        {/* Icono pequeño de la familia de las notas, no el círculo grande
            con glifo de texto (Oscar, 2026-12-19: «dale un icono pequeño
            al texto, para que se vea mejor ahí»). Va EN LÍNEA con el
            titular, no en su propia columna: la columna dejaba un hueco
            vacío a la izquierda en toda la altura de la tarjeta (Oscar,
            2026-12-19: «es un hueco»). */}
        <div>
          <p className="a2-do-head"><span className="a2-do-ico" aria-hidden><DoIcon /></span><span>{doHead}</span></p>
          {doRest ? (
            <div className="a2-do-restrow">
              <span className="a2-do-bulb" aria-hidden><Lightbulb /></span>
              <p className="a2-do-rest">{doRest}</p>
            </div>
          ) : null}
        </div>
      </div>
      )}
      {has("advisor.month-detail") ? (
      <div className="a2-more-row">
        <button type="button" className="a2-more" aria-expanded={more} onClick={onMore}><span>{more ? L(lang, "Ocultar detalle", "Hide detail") : L(lang, "Ver el detalle", "See the detail")}</span><ChevronRight aria-hidden className="a2-more-chev" /></button>
        {more ? <Hint topic="cifras-asesor" className="is-detail" /> : null}
      </div>
      ) : null}
      {more && has("advisor.month-detail") ? <div className="a2-detail">{children}</div> : null}
    </div>
  );
}

/* ── Lo que dicen tus números (1.3.117) ──────────────────────────────────
 * Exact rules on the user's own books, in the Asesor's own row style (a2-line): the number that backs each one with
 * its (?), one sentence with the figures (money also in the other currency, at Cambio's rate) and one tap to the exact
 * place to act. Computed only when the Asesor shows, memoized per ledger/month/language. */
const RULE_C: Record<RuleTone, string> = { good: "#7fb2a0", calm: "#7fa6cf", warn: "#e0a35c", bad: "#d0837a" };
export function useRules(): Rule[] {
  const { session, key, lang, names } = useFaro();
  const ledger = session?.ledger;
  return useMemo(() => {
    if (!ledger) return [];
    const g = readStoredGoals(ledger.settings.display, ledger.settings.rateE4).find((x) => x.id === "meta");
    const goal = g && g.totalMinor > 0 ? { totalMinor: g.totalMinor, years: g.years, monthlyMinor: Math.round(g.totalMinor / (12 * g.years)) } : null;
    return adviceRules(ledger, key, lang, names, { goal });
  }, [ledger, key, lang, names]);
}
/* ── Tu patrón de mes (1.3.248) ───────────────────────────────────────
 * The learned curve itself, drawn under its rule: the pattern the user can
 * see is the pattern the user can trust (brief: pace-learning). Anchors from
 * patron.pacePattern; the dot marks what the pattern usually has out by
 * today. While the pattern is still learning (one closed month so far), the
 * block says so honestly instead of drawing a curve it does not have. */
export function PatternBlock({ tone }: { tone: RuleTone }) {
  const { session, key, lang } = useFaro();
  const ledger = session?.ledger;
  const data = useMemo(() => {
    if (!ledger) return null;
    return { pattern: pacePattern(ledger, key), reading: paceReading(ledger, key, new Date()) };
  }, [ledger, key]);
  if (!data) return null;
  const { pattern, reading } = data;
  if (!pattern && reading.monthsUsed < 1) return null;
  const dim = new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)), 0).getDate();
  const X = (day: number) => 8 + (Math.min(Math.max(day, 0), dim) / dim) * 284;
  const Y = (pct: number) => 78 - (Math.max(0, Math.min(100, pct)) / 100) * 66;
  const todayDay = Math.min(new Date().getDate(), dim);
  const pts = pattern ? [{ day: 0, sharePct: 0 }, ...pattern.anchors].map((a) => `${X(a.day).toFixed(1)},${Y(a.sharePct).toFixed(1)}`).join(" ") : "";
  return (
    <div className="a2-pattern" style={{ ["--c" as string]: tc(RULE_C[tone]) }}>
      <p className="a2-pattern-title">{L(lang, "Tu patrón de mes", "Your month's pattern")}</p>
      {pattern ? (
        <>
          <svg viewBox="0 0 300 88" role="img" aria-label={L(lang, "Tu patrón de mes", "Your month's pattern")}>
            <line x1="8" y1="78" x2="292" y2="78" className="a2-pattern-axis" />
            <line x1={X(todayDay)} y1="8" x2={X(todayDay)} y2="78" className="a2-pattern-today" />
            <polyline points={pts} className="a2-pattern-line" fill="none" />
            <circle cx={X(todayDay)} cy={Y(reading.expectedSharePct)} r="3.5" className="a2-pattern-dot" />
          </svg>
          <p className="a2-pattern-cap">{L(lang, `Para hoy, tu patrón suele llevar el ${reading.expectedSharePct}% fuera · aprendido de ${pattern.monthsUsed} meses`, `By today, your pattern usually has ${reading.expectedSharePct}% out · learned from ${pattern.monthsUsed} months`)}</p>
        </>
      ) : (
        <p className="a2-pattern-cap">{L(lang, "Todavía estoy aprendiendo tu patrón: con dos meses cerrados, aquí verás tu curva.", "I'm still learning your pattern: once two months have closed, your curve will show here.")}</p>
      )}
    </div>
  );
}

export function RulesCard({ rules, open, onToggle, enter }: { rules: Rule[]; open: boolean; onToggle: () => void; enter: number }) {
  const { session, lang, setUi, goTopic, t, has } = useFaro();
  if (!rules.length || !session) return null;
  const go = (r: Rule) => {
    const g = r.go;
    if (g.kind === "line") setUi({ section: g.section, vault: null, highlight: g.lineId });
    else if (g.kind === "book") setUi({ section: g.section, vault: null });
    else goTopic(g.topic, { screen: g.screen, anchor: g.anchor, fold: g.fold });
  };
  const first = rules[0]!;
  const worst = rules.some((r) => r.tone === "bad") ? "bad" : rules.some((r) => r.tone === "warn") ? "warn" : "good";
  return (
    <article data-anchor="advice-rules" className={`advice-card is-rules is-${worst}`} style={{ ["--enter" as string]: `${enter}` }}>
      <div role="button" tabIndex={0} className="advice-head" aria-expanded={open} onClick={onToggle} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); } }}>
        <span className="advice-mark" aria-hidden><Calculator className="size-4" /></span>
        <div>
          <p className="advice-kicker"><span className="lab-head">{L(lang, "Tus números", "Your numbers")}<Hint topic="numeros-asesor" /></span></p>
          <h2 className="serif">{L(lang, "Lo que dicen tus números", "What your numbers say")}</h2>
          {!open ? <p className="advice-teaser"><strong className="num">{first.num}</strong><span>{first.title}</span></p> : null}
        </div>
        <ChevronDown className={open ? "size-4 fold-chev is-open" : "size-4 fold-chev"} />
      </div>
      {open ? (
        <div className="a2">
          <div className="a2-lines">
            {rules.map((r, i) => (
              <Fragment key={r.id}>
                <div role="button" tabIndex={0} data-rule={r.id} className="a2-line a2-rule" style={{ ["--c" as string]: tc(RULE_C[r.tone]), animationDelay: `${i * 50}ms` }} aria-label={`${r.title}: ${r.num}. ${t("advice.rule.go")}`}
                  onClick={() => go(r)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(r); } }}>
                  <span className="a2-line-name">{r.title}<em style={{ color: tc(RULE_C[r.tone]) }}>{r.kicker}</em></span>
                  <span className="a2-line-amt"><strong className="num">{r.num}</strong>{r.explain ? <Explain topic={r.topic} title={r.title} meaning={r.explain.meaning} formula={r.explain.formula} implication={r.explain.implication} label={r.title} /> : <Hint topic={r.topic} />}<ChevronRight aria-hidden /></span>
                  <span className="a2-line-bar" aria-hidden><b style={{ width: `${Math.max(4, Math.round(r.fill * 100))}%` }} /></span>
                  {r.cells?.length ? (
                    <span className="a2-rule-band">{r.cells.map((c, ci) => (
                      <span className="a2-rule-cell" key={ci}><b>{c.v}</b><i>{c.l}</i></span>
                    ))}</span>
                  ) : <p className="a2-rule-say">{r.say}</p>}
                </div>
                {r.id === "pace" && has("patron.verdict") ? <PatternBlock tone={r.tone} /> : null}
              </Fragment>
            ))}
          </div>
          <p className="a2-foot">{rateLine(session.ledger, lang)}<Hint topic="tasa" /></p>
        </div>
      ) : null}
    </article>
  );
}
