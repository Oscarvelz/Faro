/**
 * Estudio → "De dónde viene tu dinero" (1.3.109): the year's earnings by source, with card rewards (cash back) as their
 * own source, per card and month by month from the rewards readings. Money in is teal. Numbers live in lib/faro/earnings.ts.
 */
import { fontsSettled } from "./measure-lane";
import { Hint } from "./hint";
import "./earnings.css";
import { useLayoutEffect, useRef } from "react";
import { Briefcase, CircleDollarSign, Coins, Gift, HandCoins, House, Inbox, Landmark, Star, Store, TrendingUp } from "lucide-react";
import { shortName } from "./cards";
import { useFaro } from "./provider";
import { Head } from "./panorama";
import { CardArt } from "./card-art";
import { earningsBySource } from "@/lib/faro/earnings";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

// Cada fuente con su identidad (Oscar, 2026-12-23): su icono y su
// color según de dónde viene el dinero, para que una lista con
// entradas de muchos lados no se vea repetida ni genérica. Las
// clases conocidas calzan por el nombre de la fuente, en las dos
// lenguas; lo que no calza rota por colores de reserva con la
// moneda por cara, así dos fuentes distintas nunca comparten cara
// ni color dentro de la misma lista.
type SrcKind = { kind: string; Icon: typeof Briefcase; acc: string };
const KIND_RULES: { re: RegExp; kind: string; Icon: typeof Briefcase; acc: string }[] = [
  { re: /salario|sueldo|nomina|trabajo|empleo|salary|payroll|wage/, kind: "work", Icon: Briefcase, acc: "var(--ea)" },
  { re: /pension|jubil|retiro|seguro social|social security/, kind: "pension", Icon: Landmark, acc: "#43b581" },
  { re: /renta|alquiler|arrend|rent/, kind: "rent", Icon: House, acc: "#e07840" },
  { re: /venta|negocio|tienda|puesto|sales|business|store|shop/, kind: "sales", Icon: Store, acc: "#e06c9f" },
  { re: /interes|interest|dividendo|dividend|rendimiento/, kind: "yield", Icon: TrendingUp, acc: "#5b9bd5" },
  { re: /regalo|gift|donac/, kind: "gift", Icon: Gift, acc: "#e35d6a" },
];
const SPARE_ACCS = ["#4ac2c2", "#a8c256", "#d9734f", "#6f7bd8"];
function kindOf(s: { id: string; rewards?: boolean }, spare: number): SrcKind {
  if (s.rewards) return { kind: "rewards", Icon: Star, acc: "#8b6fd8" };
  if (s.id === "lent") return { kind: "abonos", Icon: Inbox, acc: "var(--ea-gold)" };
  if (s.id === "otros") return { kind: "other", Icon: CircleDollarSign, acc: "#8fa3b8" };
  for (const r of KIND_RULES) if (r.re.test(s.id)) return { kind: r.kind, Icon: r.Icon, acc: r.acc };
  return { kind: "misc", Icon: Coins, acc: SPARE_ACCS[spare % SPARE_ACCS.length] };
}

export function hasEarnings(state: Parameters<typeof earningsBySource>[0], year: number) {
  return earningsBySource(state, year).total > 0;
}

export function EarningsStudy() {
  const { session, lang, fmt, ui } = useFaro();
  const box = useRef<HTMLElement>(null);
  // Card names never get cut: the full name, else the short one (no network word); re-checked on resize.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => el.querySelectorAll<HTMLElement>(".ea-rw-card span").forEach((n) => { n.textContent = n.dataset.full ?? ""; if (n.scrollWidth > n.clientWidth + 1 && n.dataset.short) n.textContent = n.dataset.short; });
    fit();
    let w = el.clientWidth, raf = 0;
    const ro = new ResizeObserver(() => { if (el.clientWidth === w) return; w = el.clientWidth; cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });
    ro.observe(el);
    const offFonts = fontsSettled(() => requestAnimationFrame(fit));
    return () => { offFonts(); ro.disconnect(); cancelAnimationFrame(raf); };
  });
  if (!session) return null;
  const e = earningsBySource(session.ledger, ui.year, lang === "en" ? "en" : "es");
  if (e.total <= 0) return null;
  const top = Math.max(1, ...e.sources.map((s) => s.minor));
  const peak = Math.max(1, ...e.rewards.months);
  const pct = (n: number) => `${Math.round((n / e.total) * 1000) / 10}%`;
  const monthAbbr = (i: number) => new Date(ui.year, i, 1).toLocaleDateString(lang === "en" ? "en-US" : "es-NI", { month: "narrow" });
  return (
    <section ref={box} className="card pano-card ea-study" data-section="time" data-anchor="study-earnings">
      <Head icon={<HandCoins />} kicker={L(lang, `Ganancias\u00a0·\u00a0${ui.year}`, `Earnings\u00a0·\u00a0${ui.year}`)} title={L(lang, "De dónde viene tu dinero", "Where your money comes from")} topic="estudio-ganancias" />
      <div className="pp-hero is-study ea-hero">
        {/* El icono vive en la cabecera, junto a su título, y el
            héroe queda limpio: la vida de la tarjeta está en las
            filas de las fuentes (mockup que Oscar trajo,
            2026-12-23). */}
        <div className="pp-hero-text">
          <em>{L(lang, "Entró en el año", "Came in this year")}</em>
          <strong className="num">{fmt(e.total)}</strong>
          {e.rewards.minor > 0 ? <span>{L(lang, `${pct(e.rewards.minor)} vino de tus tarjetas`, `${pct(e.rewards.minor)} came from your cards`)}</span> : null}
        </div>
      </div>
      <ul className="ea-srcs">
        {(() => {
          let spare = 0;
          return e.sources.map((s) => {
            const k = kindOf(s, spare);
            if (k.kind === "misc") spare += 1;
            return (
              <li key={s.id} className="ea-src" data-kind={k.kind} style={{ ["--w" as string]: String(Math.max(0.04, s.minor / top)), ["--acc" as string]: k.acc }}>
                <span className="ea-src-pic" aria-hidden><k.Icon /></span>
                <span className="ea-src-main"><span className="ea-src-name">{s.name}</span><span className="ea-src-pct num">{pct(s.minor)}</span></span>
                <b className="num ea-src-amt">{fmt(s.minor)}</b>
                <i className="ea-src-bar" aria-hidden><u /></i>
              </li>
            );
          });
        })()}
      </ul>
      {e.rewards.minor > 0 ? (
        <div className="ea-rw" data-anchor="study-earnings-rewards">
          <p className="ea-rw-head"><Star aria-hidden /><span className="lab-head">{L(lang, "Recompensas de tarjetas", "Card rewards")}<Hint topic="recompensas-tarjetas" /></span><b className="num">{fmt(e.rewards.minor)}</b></p>
          {e.rewards.cards.map((c) => (
            <p key={c.id} className="ea-rw-card"><CardArt card={c.card} /><span data-full={c.name} data-short={shortName(c.name)}>{c.name}</span><b className="num">{fmt(c.minor)}</b></p>
          ))}
          <div className="ea-months" aria-label={L(lang, "Recompensas ganadas por mes", "Rewards earned by month")}>
            {e.rewards.months.map((v, i) => (
              <span key={i} className={v > 0 ? "is-on" : undefined}><i style={{ height: `${v > 0 ? Math.max(8, (v / peak) * 100) : 4}%` }} /><em>{monthAbbr(i)}</em></span>
            ))}
          </div>
          <p className="ea-note">{L(lang, "Cuentan cuando las ganas (cada lectura que sube). Si las depositas a tu banco no se suman otra vez.", "They count when you earn them (each reading that goes up). Depositing them to your bank does not add them again.")}</p>
        </div>
      ) : null}
    </section>
  );
}
