/**
 * La Bitácora (1.3.367) — la tercera pastilla de Folios y el conductor
 * hermano de «Tu año en Faro».
 *
 * La sección guarda dos cosas: las fotos de los meses, que se
 * presentan UNA VEZ en Central al cerrarse (1.3.618, fallo de Oscar
 * del 2026-12-05) y quedan preservadas como capítulos dentro de la
 * carpeta de su año, y las ediciones anuales, que abren cada carpeta
 * y se reabren IDÉNTICAS — la edición es un documento congelado, no
 * una consulta viva.
 *
 * El conductor toma la FORMA de la Presentación Guiada (una idea por
 * tarjeta, Interactivo ⇄ Automático en un reloj, hilo de progreso en el
 * acento del tema) sobre un guion compuesto del libro real. El escenario
 * sellado de Presentaciones no se toca: su ley lo prohíbe para datos
 * reales. Sin avance forzado: cada tarjeta espera a su lector, salir a
 * mitad no pide nada, y la serie recuerda la tarjeta en este aparato.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeftRight, BookOpen, CalendarRange, ChevronLeft, ChevronRight, Download, Pause, Play, RefreshCw, Sparkles, TrendingUp, Wallet, X } from "lucide-react";
import { logbookOf, logbookStale, markEditionSeen, markMonthSeen, monthName, pendingEdition, pendingMonthBrief, refreshLogbook } from "@/lib/faro/bitacora";
import { downloadLogCard } from "@/lib/faro/logcard-export";
import { todayIso } from "@/lib/faro/loans";
import { formatMoney } from "@/lib/faro/money";
import type { LogCard, LogEdition, LogMonth } from "@/lib/faro/types";
import { useLayer } from "@/lib/manual/back";
import { Mark } from "./icons";
import { Explain } from "./ui";
import { Note } from "./finish";
import { useFaro } from "./provider";
import { LogV2Series } from "./bitacora-v2";
import "./bitacora.css";

type Lg = "es" | "en";
const W = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

/* ============================================================ la serie */

function TrendChart({ card, big = false }: { card: LogCard; big?: boolean }) {
  const pts = card.points ?? [];
  if (pts.length < 2) return null;
  const w = big ? 560 : 320, h = big ? 180 : 120, pad = 10;
  const max = Math.max(...pts, 1);
  const step = (w - pad * 2) / (pts.length - 1);
  const xy = pts.map((v, i) => [pad + i * step, h - pad - (v / max) * (h - pad * 2)] as const);
  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const mark = card.mark ?? -1;
  return (
    <svg className="lg-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-hidden>
      <polyline points={line} fill="none" strokeWidth="2" className="lg-chart-line" />
      {mark >= 0 && xy[mark] ? <circle cx={xy[mark][0]} cy={xy[mark][1]} r={big ? 6 : 5} className="lg-chart-mark" /> : null}
    </svg>
  );
}

const MONTH_SHORT: Record<Lg, string[]> = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

/** La fecha del conteo en voz humana con año (superficie de registro):
 * el dato congelado es ISO; la cara lo formatea, no lo cambia. */
function footLabel(countedOn: string, updatedOn: string | undefined, lang: Lg): string {
  return updatedOn
    ? W(lang, `Contado el ${countedLabel(countedOn, lang)} · Actualizado el ${countedLabel(updatedOn, lang)} con tu libro de hoy.`,
        `Counted on ${countedLabel(countedOn, lang)} · Refreshed on ${countedLabel(updatedOn, lang)} with today's book.`)
    : W(lang, `Contado el ${countedLabel(countedOn, lang)} con los datos de ese día.`,
        `Counted on ${countedLabel(countedOn, lang)} with that day's data.`);
}

function countedLabel(iso: string, lang: Lg): string {
  const p = iso.split("-");
  if (p.length !== 3) return iso;
  const d = Number(p[2]);
  const mo = Number(p[1]) - 1;
  if (!Number.isInteger(d) || mo < 0 || mo > 11) return iso;
  return lang === "en" ? `${MONTH_SHORT.en[mo]} ${d}, ${p[0]}` : `${d} ${MONTH_SHORT.es[mo]} ${p[0]}`;
}

/** La ruta del año, con el lenguaje del viaje del Estudio: una franja
 * de mar con la ruta punteada, un puerto por mes, el barco en el mes
 * abierto y el faro al final del año. La gráfica como viaje, no como
 * tabla. */
function CoverSceneGrand() {
  // El faro reinventado (fallo de Oscar, 2026-12-08: el dibujo anterior no
  // convencía): torre con volumen y galería, luz con resplandor y haz
  // suave, su reflejo temblando en el agua, luna en creciente y el barco
  // con su farol. Composición vertical 320×270, como la portada escena.
  return (
    <div className="lg-scene is-tall" aria-hidden>
      <svg viewBox="0 0 320 270" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="lg-g-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a1526" /><stop offset="1" stopColor="#16334e" />
          </linearGradient>
          <linearGradient id="lg-g-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2c5069" /><stop offset="1" stopColor="#0d1c2b" />
          </linearGradient>
          <linearGradient id="lg-g-beam" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#ffdf9e" stopOpacity=".8" /><stop offset="1" stopColor="#ffdf9e" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="lg-g-glow">
            <stop offset="0" stopColor="#ffe6a8" stopOpacity=".85" /><stop offset="1" stopColor="#ffe6a8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lg-g-tower" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f4ecd9" /><stop offset=".62" stopColor="#ddd2b6" /><stop offset="1" stopColor="#b3a888" />
          </linearGradient>
          <linearGradient id="lg-g-band" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c65a45" /><stop offset="1" stopColor="#9c3d2a" />
          </linearGradient>
          <filter id="lg-g-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
          <filter id="lg-g-soft6" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4.5" /></filter>
        </defs>
        <rect width="320" height="270" fill="url(#lg-g-sky)" />
        <circle cx="52" cy="44" r="21" fill="url(#lg-g-glow)" opacity=".5" />
        <path d="M52 31 a13 13 0 1 0 10 22 a10.5 10.5 0 1 1 -10 -22 Z" fill="#f2ead6" opacity=".92" />
        <g fill="#e8eef4">
          <circle cx="104" cy="30" r="1.3" opacity=".7" /><circle cx="150" cy="58" r="1" opacity=".5" />
          <circle cx="196" cy="24" r="1.4" opacity=".75" /><circle cx="238" cy="46" r="1" opacity=".5" />
          <circle cx="128" cy="96" r="1.1" opacity=".45" /><circle cx="84" cy="128" r="1" opacity=".4" />
          <circle cx="288" cy="70" r="1.2" opacity=".55" /><circle cx="300" cy="130" r="1" opacity=".4" />
          <circle cx="176" cy="120" r=".9" opacity=".35" /><circle cx="30" cy="86" r="1" opacity=".45" />
        </g>
        <g filter="url(#lg-g-soft)">
          <polygon points="243,80 26,48 26,114" fill="url(#lg-g-beam)" />
          <polygon points="243,80 58,63 58,99" fill="#ffe9b0" opacity=".3" />
        </g>
        <rect y="182" width="320" height="88" fill="url(#lg-g-sea)" />
        <path d="M0 190 Q 40 184 80 190 T 160 190 T 240 190 T 320 190 V 270 H 0 Z" fill="#3a688a" opacity=".45" />
        <g filter="url(#lg-g-soft6)" fill="#ffd98a">
          <rect x="236" y="192" width="28" height="3" rx="1.5" opacity=".20" />
          <rect x="240" y="202" width="20" height="3" rx="1.5" opacity=".16" />
          <rect x="235" y="212" width="30" height="3" rx="1.5" opacity=".12" />
          <rect x="242" y="222" width="16" height="3" rx="1.5" opacity=".10" />
          <rect x="238" y="232" width="24" height="3" rx="1.5" opacity=".07" />
        </g>
        <path d="M212 228 Q 250 208 290 226 L 294 236 Q 250 244 208 236 Z" fill="#0a1018" />
        <path d="M222 226 Q 250 214 280 225" fill="none" stroke="#3a688a" strokeWidth="1.6" opacity=".5" />
        <g transform="translate(250 64)">
          <path d="M-7 2 A7 7 0 0 1 7 2 Z" fill="#b84a38" />
          <circle cx="0" cy="-6.5" r="1.7" fill="#b84a38" />
          <rect x="-6" y="2" width="12" height="11" rx="2" fill="#ffd98a" />
          <rect x="-2.5" y="4" width="5" height="7" rx="1" fill="#fff3cf" />
          <rect x="-13" y="13" width="26" height="3.6" rx="1.8" fill="#22364c" />
          <path d="M-13 148 L-7 17 L7 17 L13 148 Z" fill="url(#lg-g-tower)" />
          <path d="M-9.4 52 L9.4 52 L10.1 66 L-10.1 66 Z" fill="url(#lg-g-band)" />
          <path d="M-11 96 L11 96 L11.7 110 L-11.7 110 Z" fill="url(#lg-g-band)" />
          <rect x="-2.4" y="76" width="4.8" height="7" rx="2.2" fill="#ffd98a" opacity=".92" />
          <rect x="-3" y="128" width="6" height="12" rx="3" fill="#22364c" />
        </g>
        <circle cx="250" cy="80" r="30" fill="url(#lg-g-glow)" />
        <g transform="translate(64 196)">
          <path d="M-26 12 L26 12 L17 24 L-18 24 Z" fill="#10161f" />
          <rect x="-26" y="10" width="52" height="2.6" rx="1.3" fill="#6e4525" />
          <rect x="-1" y="-32" width="2" height="44" fill="#10161f" />
          <path d="M2 -30 L2 8 L-19 8 Z" fill="#ece2c8" />
          <path d="M5 -24 L5 8 L21 8 Z" fill="#d9cdae" />
          <circle cx="0" cy="-35" r="1.9" fill="#ffd98a" />
        </g>
      </svg>
    </div>
  );
}

function VoyageStrip({ months, current, lang }: { months: LogMonth[]; current: string; lang: Lg }) {
  // La franja llena el ancho de la tarjeta y los puertos se reparten
  // por ella (fallo de Oscar, 2026-12-08: la compacta quedó «demasiado
  // estrecha comparada al ancho de la tarjeta»); cada nombre sigue
  // sentado en la x exacta de su puerto y el faro cierra el viaje.
  const x0 = 26, x1 = 246;
  const px = (i: number) => x0 + (i * (x1 - x0)) / Math.max(months.length - 1, 1);
  const here = months.findIndex((x) => x.month === current);
  const bx = here >= 0 ? px(here) : x0;
  return (
    <div className="lg-rio-wrap">
      <p className="lg-rio-title">{W(lang, "Tu año, puerto a puerto", "Your year, port to port")}</p>
      <svg className="lg-ruta" viewBox="0 0 320 84" aria-hidden>
        <defs>
          <linearGradient id="lg-sea-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a4b63" /><stop offset="1" stopColor="#0f1d2a" /></linearGradient>
          <linearGradient id="lg-beam-r" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#ffd98a" stopOpacity=".5" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></linearGradient>
          <linearGradient id="lg-v-tower" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f4ecd9" /><stop offset="1" stopColor="#b3a888" /></linearGradient>
          <linearGradient id="lg-v-band" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c65a45" /><stop offset="1" stopColor="#9c3d2a" /></linearGradient>
          <radialGradient id="lg-v-glow"><stop offset="0" stopColor="#ffe6a8" stopOpacity=".85" /><stop offset="1" stopColor="#ffe6a8" stopOpacity="0" /></radialGradient>
          <filter id="lg-v-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4" /></filter>
        </defs>
        <rect x="0" y="4" width="320" height="56" rx="14" fill="url(#lg-sea-r)" />
        {[[40, 15], [102, 11], [164, 19], [224, 12], [278, 21]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 ? 0.8 : 1.2} fill="#e8eef2" opacity=".55" />
        ))}
        <polygon points="296,10 226,15 226,34" fill="url(#lg-beam-r)" filter="url(#lg-v-soft)" />
        <line x1={x0} y1="40" x2="278" y2="40" stroke="#e8eef2" strokeWidth="1.4" strokeDasharray="1 5" strokeLinecap="round" opacity=".45" />
        <line x1={x0} y1="40" x2={bx} y2="40" stroke="#ffd98a" strokeWidth="1.8" opacity=".9" />
        {months.map((x, i) => (
          <circle key={x.month} cx={px(i)} cy="40" r={i === here ? 3.4 : 2.2} fill={i === here ? "#ffd98a" : "#e8eef2"} opacity={i === here ? 1 : 0.75} />
        ))}
        <g transform={`translate(${bx} -16) scale(0.5)`}>
          <path d="M-15 108 L15 108 L9 117 L-10 117 Z" fill="#6e4525" />
          <path d="M1.5 106 L1.5 84 L13 104 Z" fill="#f4efe4" />
          <path d="M-1.5 106 L-1.5 88 L-11 104 Z" fill="#d9cdae" />
          <circle cx="0" cy="81" r="2.1" fill="#ffd98a" />
        </g>
        <g transform="translate(292 6) scale(0.62)">
          <circle cx="0" cy="5" r="13" fill="url(#lg-v-glow)" />
          <path d="M-5 0 A5 5 0 0 1 5 0 Z" fill="#b84a38" />
          <rect x="-4.4" y="0" width="8.8" height="7.5" rx="1.4" fill="#ffd98a" />
          <rect x="-9" y="7.5" width="18" height="2.6" rx="1.3" fill="#22364c" />
          <path d="M-8.5 50 L-4.8 10 L4.8 10 L8.5 50 Z" fill="url(#lg-v-tower)" />
          <path d="M-6.4 24 L6.4 24 L7 31 L-7 31 Z" fill="url(#lg-v-band)" />
          <path d="M-7.4 38 L7.4 38 L8 45 L-8 45 Z" fill="url(#lg-v-band)" />
          <rect x="-8" y="49" width="16" height="3.4" rx="1.7" fill="#22364c" />
        </g>
      </svg>
      <div className="lg-rio-labels is-placed" aria-hidden>
        {months.map((x, i) => (
          <span key={x.month} className={x.month === current ? "is-here" : ""} style={{ left: `${(px(i) / 320) * 100}%` }}>{MONTH_SHORT[lang][Number(x.month.slice(5, 7)) - 1]}</span>
        ))}
      </div>
    </div>
  );
}

/* La ley de envoltorio en la Bitácora (fallo de Oscar, 2026-12-07, con
 * su foto: la tarjeta del mes se veía pobre, texto suelto sobre el
 * fondo): cada tarjeta de reporte vive en su bandeja hundida, con el
 * icono de su clase junto al título en la misma línea, la ayuda pegada
 * a esa línea, los datos en renglones y el pie del conteo dentro de la
 * bandeja. El contenido no cambia: son los mismos datos congelados. */
function CardBody({ card, lang, wide, foot }: { card: LogCard; lang: Lg; wide: boolean; foot?: string }) {
  const t = (x: { es: string; en: string }) => x[lang];
  const explain = (
    <Explain
      title={t(card.title)}
      meaning={t(card.explain.what)}
      formula={t(card.explain.how)}
      implication={t(card.explain.so)}
      label={W(lang, "Qué significa esta cifra", "What this figure means")}
    />
  );
  const footEl = foot ? <p className="lg-report-foot">{foot}</p> : null;
  if (card.kind === "cover") {
    // La portada asentada (dirección «luz», fallos de Oscar 2026-12-07/08):
    // la escena del faro reinventado llena la tarjeta, el título vive
    // sobre el mar y la ayuda viste el cristal de la escena.
    return (
      <div className="lg-report is-escena is-luz">
        <div className="lg-escena-wrap">
          <CoverSceneGrand />
          <span className="lg-escena-help">{explain}</span>
          <p className="lg-escena-title">{t(card.title)}</p>
        </div>
        <div className="lg-escena-body">
          <p className="lg-card-context">{t(card.context)}</p>
          {footEl}
        </div>
      </div>
    );
  }
  const Icon = card.kind === "trend" ? TrendingUp : card.kind === "compare" ? ArrowLeftRight : card.kind === "close" ? BookOpen : Wallet;
  return (
    <div className="lg-report">
      <div className="lg-report-head">
        <span className="lg-report-seal" aria-hidden><Icon /></span>
        <p className="lg-report-title">{t(card.title)}</p>
        <span className="lg-report-help">{explain}</span>
      </div>
      {card.kind === "trend" && !wide ? <TrendChart card={card} /> : null}
      {card.kind === "compare" ? (
        <div className="lg-compare">
          {card.before ? <span className="lg-compare-from">{formatMoney(card.before.minor, card.before.currency, lang)}</span> : null}
          <span className="lg-compare-arrow" aria-hidden>→</span>
          {card.figure ? <span className="lg-compare-to">{formatMoney(card.figure.minor, card.figure.currency, lang)}</span> : null}
        </div>
      ) : card.figure ? (
        <p className="lg-figure">{formatMoney(card.figure.minor, card.figure.currency, lang)}</p>
      ) : null}
      {card.figureLabel ? <p className="lg-figure-label">{t(card.figureLabel)}</p> : null}
      {card.kind === "close"
        ? <p className="lg-close-prose">{t(card.context)}</p>
        : <p className="lg-card-context">{t(card.context)}</p>}
      {footEl}
    </div>
  );
}

export function YearSeries({ edition, onClose }: { edition: LogEdition; onClose: () => void }) {
  const { session, lang, commit } = useFaro();
  const lg: Lg = lang === "en" ? "en" : "es";
  const seenRef = useRef(false);
  const close = () => {
    if (!seenRef.current && !edition.seenAt && session?.ledger) {
      seenRef.current = true;
      commit((s) => markEditionSeen(s, edition.year, todayIso()), W(lg, "Bitácora vista", "Logbook seen"));
    }
    onClose();
  };
  useLayer(!!edition.v2, close);
  if (edition.v2) return <LogV2Series book={edition.v2} lang={lg} label={String(edition.year)} fileStem={`faro-bitacora-${edition.year}`} onClose={close} />;
  return <YearSeriesLegacy edition={edition} onClose={onClose} />;
}

function YearSeriesLegacy({ edition, onClose }: { edition: LogEdition; onClose: () => void }) {
  const { session, lang, commit } = useFaro();
  const lg: Lg = lang === "en" ? "en" : "es";
  const cards = edition.cards;
  const posKey = `faro-log-pos-${edition.year}`;
  const [idx, setIdx] = useState<number>(() => {
    try {
      const raw = Number(localStorage.getItem(posKey));
      return Number.isInteger(raw) && raw > 0 && raw < cards.length ? raw : 0;
    } catch { return 0; }
  });
  const [auto, setAuto] = useState(false);
  const [wide, setWide] = useState<boolean>(() => typeof window !== "undefined" && window.matchMedia("(min-width: 900px)").matches);
  const seenRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(posKey, String(idx)); } catch { /* el aparato no guarda: la serie empieza de nuevo */ }
  }, [idx, posKey]);

  const card = cards[idx];
  const words = useMemo(() => (card ? `${card.title[lg]} ${card.context[lg]}`.split(/\s+/).length : 0), [card, lg]);
  useEffect(() => {
    if (!auto) return;
    if (idx >= cards.length - 1) { setAuto(false); return; }
    const dwell = Math.min(12000, Math.max(3500, 2400 + words * 300));
    const id = window.setTimeout(() => setIdx((i) => Math.min(cards.length - 1, i + 1)), dwell);
    return () => window.clearTimeout(id);
  }, [auto, idx, words, cards.length]);

  const close = () => {
    if (!seenRef.current && !edition.seenAt && session?.ledger) {
      seenRef.current = true;
      commit((s) => markEditionSeen(s, edition.year, todayIso()), W(lg, "Bitácora vista", "Logbook seen"));
    }
    onClose();
  };
  useLayer(true, close);
  if (!card) return null;
  const last = idx >= cards.length - 1;

  return createPortal(
    <div className="lg-scrim" data-anchor="log-series" role="dialog" aria-modal="true" aria-label={`${edition.year}`}>
      <div className="lg-frame">
        <header className="lg-head">
          <div className="lg-segments" aria-hidden>
            {cards.map((c, i) => <span key={i} className={`lg-seg${i <= idx ? " is-done" : ""}`} />)}
          </div>
          <div className="lg-head-row">
            <span className="lg-count">{idx + 1} / {cards.length}</span>
            <span className="lg-year">{edition.year}</span>
            <span className="lg-head-actions">
              <button type="button" className="icon-btn" aria-label={W(lg, "Descargar esta tarjeta", "Download this card")} onClick={() => downloadLogCard({
                title: card.title[lg],
                figure: card.kind !== "compare" && card.figure ? formatMoney(card.figure.minor, card.figure.currency, lg) : undefined,
                compare: card.kind === "compare" ? {
                  from: card.before ? formatMoney(card.before.minor, card.before.currency, lg) : undefined,
                  to: card.figure ? formatMoney(card.figure.minor, card.figure.currency, lg) : undefined,
                } : undefined,
                figureLabel: card.figureLabel ? card.figureLabel[lg] : undefined,
                context: card.context[lg],
                foot: card.kind === "close"
                  ? footLabel(edition.countedOn, edition.updatedOn, lg)
                  : undefined,
                fileName: `faro-bitacora-${edition.year}-${idx + 1}.png`,
              })}>
                <Download className="size-4" aria-hidden />
              </button>
              <button type="button" className="icon-btn" aria-label={auto ? W(lg, "Pausar", "Pause") : W(lg, "Automático", "Automatic")} onClick={() => setAuto((a) => !a)}>
                {auto ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
              </button>
              <button type="button" className="icon-btn" aria-label={W(lg, "Salir", "Exit")} onClick={close}>
                <X className="size-4" aria-hidden />
              </button>
            </span>
          </div>
        </header>

        <div className={`lg-stage${wide ? " is-wide" : ""}`}>
          <div className="lg-main">
            <CardBody
              card={card}
              lang={lg}
              wide={wide}
              foot={card.kind === "close"
                ? footLabel(edition.countedOn, edition.updatedOn, lg)
                : undefined}
            />
            <div className="lg-nav">
              <button type="button" className="lg-nav-btn" disabled={idx === 0} onClick={() => setIdx((i) => Math.max(0, i - 1))} aria-label={W(lg, "Anterior", "Previous")}>
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <span />
              {last ? (
                <button type="button" className="lg-nav-done" onClick={close}>{W(lg, "Verla otro día", "See it another day")}</button>
              ) : (
                <button type="button" className="lg-nav-btn" onClick={() => setIdx((i) => Math.min(cards.length - 1, i + 1))} aria-label={W(lg, "Siguiente", "Next")}>
                  <ChevronRight className="size-4" aria-hidden />
                </button>
              )}
            </div>
          </div>
          {wide ? (
            <aside className="lg-side">
              {card.kind === "trend" ? (
                <>
                  <p className="lg-side-title">{W(lg, "El año entero", "The whole year")}</p>
                  <TrendChart card={card} big />
                  <p className="lg-side-note">{card.title[lg]}</p>
                </>
              ) : (
                <>
                  <p className="lg-side-title">{W(lg, "La serie", "The series")}</p>
                  <ol className="lg-index">
                    {cards.map((c, i) => (
                      <li key={i}>
                        <button type="button" className={`lg-index-row${i === idx ? " is-active" : ""}`} onClick={() => setIdx(i)}>
                          <span className="lg-index-n">{i + 1}</span>
                          <span className="lg-index-t">{c.title[lg]}</span>
                          {c.figure ? <span className="lg-index-f">{formatMoney(c.figure.minor, c.figure.currency, lg)}</span> : null}
                        </button>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </aside>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ================================================== la tarjeta de Central */

const OPEN_KEY = "faro-log-open";
const OPEN_MONTH_KEY = "faro-log-open-month";

/** La tarjeta del brief de un mes, compuesta SOLO desde su foto
 * congelada (contar una sola vez: la cara formatea, no calcula). */
function monthBriefCard(m: LogMonth, lang: Lg): LogCard {
  const money = (minor: number) => formatMoney(minor, m.currency, lang);
  const year = m.month.slice(0, 4);
  const flow = m.savedFlow > 0
    ? { es: ` Apartaste ${money(m.savedFlow)}.`, en: ` You set aside ${money(m.savedFlow)}.` }
    : m.savedFlow < 0
      ? { es: ` Sacaste ${money(-m.savedFlow)} de tus ahorros.`, en: ` You took ${money(-m.savedFlow)} out of your savings.` }
      : { es: "", en: "" };
  const top = m.topName
    ? { es: ` Donde más se fue: ${m.topName.es} · ${money(m.topMinor)}.`, en: ` Where most of it went: ${m.topName.en} · ${money(m.topMinor)}.` }
    : { es: "", en: "" };
  return {
    kind: "big",
    title: { es: `${monthName(m.month, "es")} de ${year}`, en: `${monthName(m.month, "en")} ${year}` },
    figure: { minor: m.net, currency: m.currency },
    figureLabel: m.net >= 0
      ? { es: "Te quedó en el mes", en: "Left over in the month" }
      : { es: "Saliste por debajo en el mes", en: "You ended the month short" },
    context: {
      es: `Entraron ${money(m.income)} y salieron ${money(m.expense)}.${flow.es}${top.es}`,
      en: `${money(m.income)} came in and ${money(m.expense)} went out.${flow.en}${top.en}`,
    },
    explain: {
      what: { es: "La foto de tu mes, contada una sola vez al cerrarlo y guardada tal como se contó.", en: "Your month's photo, counted once when it closed and kept exactly as counted." },
      how: { es: "Lo que entró, lo que salió y lo apartado salen de las líneas de ese mes; el neto es lo que entró menos lo que salió, y el apartado cuenta como salida porque salió de tus cuentas.", en: "What came in, what went out and what was set aside come from that month's lines; the net is what came in minus what went out, and set-asides count as money out because they left your accounts." },
      so: { es: "Queda como capítulo de la carpeta de su año: corregir el libro después no la reescribe.", en: "It stays as a chapter in its year's folder: correcting the book later does not rewrite it." },
    },
  };
}

/** El brief de un mes: una sola tarjeta, la foto entera. Al cerrarla,
 * el mes queda visto y el anuncio de Central se retira. */
export function MonthBrief({ m, onClose, siblings }: { m: LogMonth; onClose: () => void; siblings?: LogMonth[] }) {
  const { session, lang, commit } = useFaro();
  const lg: Lg = lang === "en" ? "en" : "es";
  const seenRef = useRef(false);
  const close = () => {
    if (!seenRef.current && !m.seenAt && session?.ledger) {
      seenRef.current = true;
      commit((s) => markMonthSeen(s, m.month, todayIso()), W(lg, "Bitácora vista", "Logbook seen"));
    }
    onClose();
  };
  useLayer(!!m.v2, close);
  if (m.v2) return <LogV2Series book={m.v2} lang={lg} label={m.month} fileStem={`faro-bitacora-${m.month}`} onClose={close} />;
  return <MonthBriefLegacy m={m} onClose={onClose} siblings={siblings} />;
}

function MonthBriefLegacy({ m, onClose, siblings }: { m: LogMonth; onClose: () => void; siblings?: LogMonth[] }) {
  const { session, lang, commit } = useFaro();
  const lg: Lg = lang === "en" ? "en" : "es";
  const seenRef = useRef(false);
  const card = monthBriefCard(m, lg);
  const close = () => {
    if (!seenRef.current && !m.seenAt && session?.ledger) {
      seenRef.current = true;
      commit((s) => markMonthSeen(s, m.month, todayIso()), W(lg, "Bitácora vista", "Logbook seen"));
    }
    onClose();
  };
  useLayer(true, close);
  const money = (minor: number) => formatMoney(minor, m.currency, lg);
  // La ruta del año (dirección asentada): con tres o más meses hermanos,
  // la tarjeta del mes trae su año puerto a puerto.
  const rutaMonths = siblings && siblings.length >= 3 ? [...siblings].sort((a, b) => (a.month < b.month ? -1 : 1)) : null;
  return createPortal(
    <div className="lg-scrim" data-anchor="log-month-brief" role="dialog" aria-modal="true" aria-label={card.title[lg]}>
      <div className="lg-frame">
        <header className="lg-head">
          <div className="lg-head-row">
            <span className="lg-count">1 / 1</span>
            <span className="lg-head-actions">
              <button type="button" className="icon-btn" aria-label={W(lg, "Salir", "Exit")} onClick={close}>
                <X className="size-4" aria-hidden />
              </button>
            </span>
          </div>
        </header>
        <div className="lg-stage">
          <div className="lg-main">
            {/* La tarjeta del mes en su bandeja (ley de envoltorio,
             * 2026-12-07): el título vive una sola vez, junto a su
             * icono; los hechos del mes van en renglones, no en una
             * frase; el pie del conteo cierra la bandeja. Los datos
             * son los de la foto congelada: la cara formatea. */}
            <div className="lg-report">
              <div className="lg-report-head">
                <span className="lg-report-seal" aria-hidden><CalendarRange /></span>
                <p className="lg-report-title">{card.title[lg]}</p>
                <span className="lg-report-help">
                  <Explain
                    title={card.title[lg]}
                    meaning={card.explain.what[lg]}
                    formula={card.explain.how[lg]}
                    implication={card.explain.so[lg]}
                    label={W(lg, "Qué significa esta cifra", "What this figure means")}
                  />
                </span>
              </div>
              {card.figure ? <p className="lg-figure">{money(card.figure.minor)}</p> : null}
              {card.figureLabel ? <p className="lg-figure-label">{card.figureLabel[lg]}</p> : null}
              <div className="lg-rows">
                <div className="lg-row">
                  <span className="lg-row-k">{W(lg, "Entraron", "Came in")}</span>
                  <span className="lg-row-v">{money(m.income)}</span>
                </div>
                <div className="lg-row">
                  <span className="lg-row-k">{W(lg, "Salieron", "Went out")}</span>
                  <span className="lg-row-v">{money(m.expense)}</span>
                </div>
                {m.savedFlow > 0 ? (
                  <div className="lg-row">
                    <span className="lg-row-k">{W(lg, "Apartaste", "You set aside")}</span>
                    <span className="lg-row-v">{money(m.savedFlow)}</span>
                  </div>
                ) : m.savedFlow < 0 ? (
                  <div className="lg-row">
                    <span className="lg-row-k">{W(lg, "Sacaste de tus ahorros", "You took out of savings")}</span>
                    <span className="lg-row-v">{money(-m.savedFlow)}</span>
                  </div>
                ) : null}
                {m.topName ? (
                  <div className="lg-row">
                    <span className="lg-row-k">{W(lg, "Donde más se fue", "Where most of it went")}</span>
                    <span className="lg-row-v is-stack">
                      <span className="lg-row-name">{m.topName[lg]}</span>
                      <span>{money(m.topMinor)}</span>
                    </span>
                  </div>
                ) : null}
              </div>
              {rutaMonths ? <VoyageStrip months={rutaMonths} current={m.month} lang={lg} /> : null}
              <p className="lg-report-foot">
                {footLabel(m.countedOn, m.updatedOn, lg)}
              </p>
            </div>
            <div className="lg-nav">
              <button type="button" className="lg-nav-dl" onClick={() => downloadLogCard({
                title: card.title[lg],
                figure: card.figure ? money(card.figure.minor) : undefined,
                figureLabel: card.figureLabel ? card.figureLabel[lg] : undefined,
                rows: [
                  { k: W(lg, "Entraron", "Came in"), v: money(m.income) },
                  { k: W(lg, "Salieron", "Went out"), v: money(m.expense) },
                  ...(m.savedFlow > 0
                    ? [{ k: W(lg, "Apartaste", "You set aside"), v: money(m.savedFlow) }]
                    : m.savedFlow < 0
                      ? [{ k: W(lg, "Sacaste de tus ahorros", "You took out of savings"), v: money(-m.savedFlow) }]
                      : []),
                  ...(m.topName ? [{ k: W(lg, "Donde más se fue", "Where most of it went"), name: m.topName[lg], v: money(m.topMinor) }] : []),
                ],
                foot: footLabel(m.countedOn, m.updatedOn, lg),
                fileName: `faro-bitacora-${m.month}.png`,
              })}>
                <Download className="size-4" aria-hidden /> {W(lg, "Descargar", "Download")}
              </button>
              <button type="button" className="lg-nav-done" onClick={close}>{W(lg, "Verla otro día", "See it another day")}</button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** El anuncio de Central (fallo 2026-12-05, recomendación C): UNA
 * tarjeta a la vez — el hecho más reciente primero entre el brief del
 * mes y la edición del año; al verse uno, el otro aparece si sigue
 * pendiente. El empate (el mes de diciembre y su año) lo gana la
 * edición, que contiene al mes. */
export function LogbookAnnouncementCard() {
  const { session, lang, setUi } = useFaro();
  const lg: Lg = lang === "en" ? "en" : "es";
  const edition = session?.ledger ? pendingEdition(session.ledger) : null;
  const month = session?.ledger ? pendingMonthBrief(session.ledger) : null;
  const monthWins = !!month && (!edition || `${month.month}-31` > `${edition.year}-12-31`);
  if (monthWins && month) {
    const name = monthName(month.month, lg);
    const open = () => {
      try { sessionStorage.setItem(OPEN_MONTH_KEY, month.month); } catch { /* sin sesión: la sección la ofrece igual */ }
      setUi({ section: "bitacora" });
    };
    return (
      <section className="lg-announce" data-anchor="log-announce">
        <span className="lg-announce-star" aria-hidden><Sparkles /></span>
        <div className="lg-announce-body">
          <p className="lg-announce-title">{W(lg, `Tu bitácora de ${name.charAt(0).toLowerCase() + name.slice(1)}, lista`, `Your ${name} logbook is ready`)}</p>
          <p className="lg-announce-sub">{W(lg, `Con tus propios números, sin prisa.`, `Your own numbers, in no hurry.`)}</p>
        </div>
        <button type="button" className="lg-announce-btn" onClick={open}>{W(lg, "Verla", "See it")}</button>
      </section>
    );
  }
  if (!edition) return null;
  const open = () => {
    try { sessionStorage.setItem(OPEN_KEY, String(edition.year)); } catch { /* sin sesión: la sección la ofrece igual */ }
    setUi({ section: "bitacora" });
  };
  return (
    <section className="lg-announce" data-anchor="log-announce">
      <span className="lg-announce-star" aria-hidden><Sparkles /></span>
      <div className="lg-announce-body">
        <p className="lg-announce-title">{W(lg, `Tu año en Faro está listo`, `Your year in Faro is ready`)}</p>
        <p className="lg-announce-sub">{W(lg, `La edición de ${edition.year}, sin prisa.`, `The ${edition.year} edition, in no hurry.`)}</p>
      </div>
      <button type="button" className="lg-announce-btn" onClick={open}>{W(lg, "Verlo", "See it")}</button>
    </section>
  );
}

/* ============================================================ la sección */

function MonthRow({ m, lang, onOpen }: { m: LogMonth; lang: Lg; onOpen: () => void }) {
  /* LA VITRINA DEL MES (Oscar, 2026-12-10: «they lack their
     Exhibition box»): cada mes es una placa del mar M1, con su
     puerto, su cifra en oro y lo que lo cuenta. La fila plana
     transparente sobre la cuadricula de Tron murio. */
  const n = Number(m.month.slice(5, 7));
  const cards = m.v2?.cards.length;
  return (
    <li>
      <button type="button" className="lg-month" data-anchor="log-month" onClick={onOpen}>
        <span className="lg-month-sea" aria-hidden>
          <svg viewBox="0 0 64 64"><circle cx="50" cy="12" r="1.3" fill="#cfe6f5" opacity=".8"/><circle cx="14" cy="8" r="1" fill="#cfe6f5" opacity=".6"/><circle cx="32" cy="16" r="1" fill="#cfe6f5" opacity=".5"/><path d="M6 44 Q32 36 58 44" fill="none" stroke="#8fd0f2" strokeWidth="1.4" opacity=".55"/><path d="M6 52 Q32 44 58 52" fill="none" stroke="#8fd0f2" strokeWidth="1.4" opacity=".3"/><g transform={`translate(${8 + (n - 1) * 4.3} 30)`}><path d="M0 12 L3 2 L3 12 Z" fill="#ffd98a"/><path d="M-4 13 H8 L5 17 H-1 Z" fill="#f4ead2"/></g></svg>
        </span>
        <span className="lg-month-body">
          <span className="lg-month-name">{monthName(m.month, lang)}<small>{W(lang, `Puerto ${n}`, `Port ${n}`)}{cards ? ` · ${cards} ${W(lang, cards === 1 ? "tarjeta" : "tarjetas", cards === 1 ? "card" : "cards")}` : ""}</small></span>
          {/* La categoria mayor NO va en la vitrina (Oscar, 2026-12-11): le robaba el alto parejo a la tarjeta; vive dentro del mes. */}
          {m.updatedOn ? <span className="lg-month-upd">{W(lang, "Actualizado", "Refreshed")}</span> : null}
        </span>
        <span className="lg-month-net">{formatMoney(m.net, m.currency, lang)}</span>
        <ChevronRight className="size-4" aria-hidden />
      </button>
    </li>
  );
}


/* EL BOTÓN DE ACTUALIZACIÓN (Oscar, 2026-12-11): un toque recompone
   las tarjetas desde el libro vivo. Su ayuda dice qué hace y qué no
   toca; el resultado se lee en su propia línea, con su fecha. */
function LogRefresh() {
  const { session, lang, commit } = useFaro();
  const lg: Lg = lang === "en" ? "en" : "es";
  const [note, setNote] = useState("");
  const run = () => {
    if (!session) return;
    const r = refreshLogbook(session.ledger, todayIso());
    if (!r.months && !r.editions && !r.removed) {
      setNote(W(lg, "Ya estaban al día con tu libro.", "They were already up to date with your book."));
      return;
    }
    commit(() => r.state, W(lg, "Bitácora actualizada", "Logbook refreshed"));
    const parts: string[] = [];
    if (r.months) parts.push(W(lg, `${r.months} ${r.months === 1 ? "mes" : "meses"}`, `${r.months} ${r.months === 1 ? "month" : "months"}`));
    if (r.editions) parts.push(W(lg, `${r.editions} ${r.editions === 1 ? "año" : "años"}`, `${r.editions} ${r.editions === 1 ? "year" : "years"}`));
    if (r.removed) parts.push(W(lg, `${r.removed} retiradas`, `${r.removed} retired`));
    setNote(W(lg, `Actualizado: ${parts.join(" · ")}.`, `Refreshed: ${parts.join(" · ")}.`));
  };
  return (
    <span className="lg-refresh">
      <button type="button" className="lg-refresh-btn" data-anchor="log-refresh" onClick={run}>
        <RefreshCw className="size-4" aria-hidden /> {W(lg, "Actualizar", "Refresh")}
      </button>
      <Explain
        title={W(lg, "Actualizar tus tarjetas", "Refresh your cards")}
        meaning={W(lg, "Rehace las tarjetas de tus meses y años cerrados con los datos que tu libro tiene hoy. Si importaste movimientos o corregiste un mes pasado, sus tarjetas lo reflejan al tocar este botón.", "It rebuilds the cards of your closed months and years with the data your book holds today. If you imported movements or fixed a past month, its cards show it when you tap this button.")}
        formula={W(lg, "Las mismas tarjetas, compuestas otra vez desde tu libro.", "The same cards, composed again from your book.")}
        implication={W(lg, "La fecha de conteo original se conserva y la tarjeta marca cuándo se actualizó. Lo que ya descargaste no cambia: esa imagen es tuya.", "The original count date stays, and the card marks when it was refreshed. What you already downloaded does not change: that image is yours.")}
        label={W(lg, "Qué hace Actualizar", "What Refresh does")}
      />
      {note ? <span className="lg-refresh-note" role="status">{note}</span> : null}
    </span>
  );
}

export function BitacoraScreen() {
  const { session, lang, has, commit } = useFaro();
  const lg: Lg = lang === "en" ? "en" : "es";
  const state = session?.ledger ?? null;
  const book = useMemo(() => (state ? logbookOf(state) : { months: {}, editions: {} }), [state]);
  const [openYear, setOpenYear] = useState<number | null>(() => {
    try {
      const y = Number(sessionStorage.getItem(OPEN_KEY));
      sessionStorage.removeItem(OPEN_KEY);
      return Number.isInteger(y) && y > 0 ? y : null;
    } catch { return null; }
  });
  const [folders, setFolders] = useState<Record<string, boolean>>({});
  const [openMonth, setOpenMonth] = useState<string | null>(() => {
    try {
      const k = sessionStorage.getItem(OPEN_MONTH_KEY);
      sessionStorage.removeItem(OPEN_MONTH_KEY);
      return k && /^\d{4}-\d{2}$/.test(k) ? k : null;
    } catch { return null; }
  });
  if (!state || !has("folios.logbook")) return null;
  const editions = Object.values(book.editions).sort((a, b) => b.year - a.year);
  const months = Object.values(book.months).sort((a, b) => (a.month < b.month ? 1 : -1));
  const byYear = new Map<string, LogMonth[]>();
  for (const m of months) {
    const y = m.month.slice(0, 4);
    byYear.set(y, [...(byYear.get(y) ?? []), m]);
  }
  // La carpeta del año (fallo de Oscar, 2026-12-05): cada año abre con
  // su edición delante y debajo quedan sus meses, preservados y
  // separados por mes; el año en curso, sin edición todavía, abre con
  // su título y sus meses.
  const yearKeys = [...new Set([...editions.map((e) => String(e.year)), ...byYear.keys()])].sort().reverse();
  const openEdition = openYear != null ? book.editions[String(openYear)] ?? null : null;
  const openBrief = openMonth ? book.months[openMonth] ?? null : null;
  const empty = editions.length === 0 && months.length === 0;
  return (
    <div className="lg-screen" data-anchor="logbook">
      <header className="lg-screen-head">
        <span className="lg-screen-ico" aria-hidden><BookOpen /></span>
        <div>
          <h2 className="lg-screen-title">{W(lg, "Bitácora", "Logbook")}</h2>
          <p className="lg-screen-sub">{W(lg, "Tus meses y tus años, contados una sola vez.", "Your months and years, counted once.")}</p>
        </div>
      </header>

      {/* El acabado de la casa (Oscar, 2026-11-21: «¿Dónde está el acabado
          de envoltorio? Sigues creando textos sueltos»): el aviso de
          encuadernación y el estado vacío visten la Note de la casa —
          icono, marco y tinte del tema — como sus hermanas Historial y
          Archivo, nunca párrafos sueltos ni cajas a medio hacer. */}
      {/* LA CURA DEL TEXTO (Oscar, 2026-12-06, con su foto: «Too much
          text! I'm not reading all that»): la superficie dice solo lo
          esencial en una línea; el resto ya vive en el tema del Manual
          «La Bitácora y Tu año en Faro», que es donde se lee. */}
      <Note kind="tip">
        {W(lg, "Al cerrar el año, su edición abre la carpeta y tus meses quedan debajo, como capítulos.",
          "When the year closes, its edition opens the folder and your months stay below, as chapters.")}
      </Note>

      {empty ? (
        <div data-anchor="log-empty">
          <Note kind="empty">
            {W(lg, "Tu primera bitácora llega al cerrar tu primer mes con registro.", "Your first logbook entry arrives when your first recorded month closes.")}
          </Note>
        </div>
      ) : null}

      {yearKeys.map((y) => {
        const ed = book.editions[y] ?? null;
        const ms = byYear.get(y) ?? [];
        return (
          <section key={y} className="lg-year-folder">
            {ed ? (
              /* LA CARPETA DEL ANO (Oscar, 2026-12-10): el ano presente
                 vive abierto, mes a mes; el ano cerrado se guarda en
                 su carpeta, unica frente a los meses, y dentro manda
                 el orden: primero las tarjetas del ano, despues sus
                 meses como capitulos. */
              <button type="button" className="lg-edition" data-anchor="log-edition" aria-expanded={!!folders[y]}
                onClick={() => setFolders((f) => ({ ...f, [y]: !f[y] }))}>
                <span className="lg-galaxy" aria-hidden><svg viewBox="0 0 320 64" preserveAspectRatio="xMidYMin slice">
                    <defs><filter id="lg-mw" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter></defs>
                    <path d="M132 30 Q196 4 268 2 L322 8 Q258 24 198 34 Q156 41 132 30 Z" fill="#bcd9ee" opacity=".09" filter="url(#lg-mw)"/>
                    <path d="M158 26 Q218 8 282 7 Q232 22 188 30 Q170 33 158 26 Z" fill="#eef6fd" opacity=".08" filter="url(#lg-mw)"/>
                    {[[150,26],[172,20],[194,15],[216,12],[240,10],[264,9],[288,10],[182,26],[228,18],[272,16],[204,22],[252,14]].map(([x,z],i)=><circle key={i} cx={x} cy={z} r={i%3?0.5:0.8} fill="#eaf5fc" opacity={i%3?0.5:0.9}/>)}
                  </svg></span>
                <span className="lg-edition-scene" aria-hidden>
                  <svg viewBox="0 0 320 92" preserveAspectRatio="xMidYMid slice">
                    {[[24,14],[70,8],[120,18],[180,10],[230,16],[292,8],[150,26],[46,28],[96,6],[205,24],[258,7],[18,34],[140,9],[310,22],[84,24],[196,5]].map(([x,z],i)=><circle key={i} cx={x} cy={z} r={i%3?0.5:0.8} fill="#cfe6f5" opacity={i%3?0.4:0.75}/>)}
                    {[[222,8],[240,16],[258,6],[232,24]].map(([x,z],i)=> i%2
                      ? <path key={i} className="lg-star" style={{animationDelay:`${i*0.55}s`}} transform={`translate(${x} ${z})`} d="M0 -1.5 Q.25 -.25 1.5 0 Q.25 .25 0 1.5 Q-.25 .25 -1.5 0 Q-.25 -.25 0 -1.5 Z" fill="#eaf5fc"/>
                      : <circle key={i} cx={x} cy={z} r=".55" fill="#dcecF8" opacity=".65"/>)}
                    <path d="M0 74 Q80 66 160 74 T320 74 V92 H0 Z" fill="#10283c"/>
                    <path d="M0 74 Q80 66 160 74 T320 74" fill="none" stroke="#8fd0f2" strokeWidth="1.4" opacity=".5"/>
                    <path d="M0 84 Q80 77 160 84 T320 84" fill="none" stroke="#8fd0f2" strokeWidth="1.2" opacity=".28"/>
                    <path d="M238 92 Q244 70 268 64 Q296 58 320 66 V92 Z" fill="#0a1a29"/><path d="M244 78 Q252 68 270 64" fill="none" stroke="#3d6079" strokeWidth="1.6" opacity=".7"/>
                    <defs><linearGradient id="lg-beam" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe3a3" stopOpacity=".95"/><stop offset=".45" stopColor="#ffd98a" stopOpacity=".34"/><stop offset="1" stopColor="#ffd98a" stopOpacity="0"/></linearGradient><linearGradient id="lg-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f8efdb"/><stop offset=".62" stopColor="#eadbbd"/><stop offset="1" stopColor="#cdbb98"/></linearGradient><linearGradient id="lg-red" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d45c43"/><stop offset=".62" stopColor="#c94f38"/><stop offset="1" stopColor="#9e3a28"/></linearGradient><radialGradient id="lg-halo"><stop offset="0" stopColor="#ffe3a3" stopOpacity=".9"/><stop offset="1" stopColor="#ffd98a" stopOpacity="0"/></radialGradient><linearGradient id="lg-track" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9b8" stopOpacity=".62"/><stop offset=".45" stopColor="#ffd98a" stopOpacity=".16"/><stop offset="1" stopColor="#ffd98a" stopOpacity="0"/></linearGradient><filter id="lg-track-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.8"/></filter><filter id="lg-soft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.4"/></filter><filter id="lg-soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter></defs>
                    <polygon points="283,18.6 138,40 96,92" fill="url(#lg-beam)" filter="url(#lg-soft)"/>
                    <polygon points="283,18.6 190,42 182,72" fill="url(#lg-beam)" filter="url(#lg-soft2)" opacity=".86"/>
                    <polygon points="284,15.8 284,21.4 168,66 196,34" fill="url(#lg-track)" filter="url(#lg-track-soft)"/>
                    <ellipse cx="196" cy="50" rx="42" ry="15" fill="url(#lg-halo)" opacity=".5" filter="url(#lg-soft)"/>
                    <ellipse cx="184" cy="80" rx="72" ry="9" fill="url(#lg-halo)" opacity=".55" filter="url(#lg-soft)"/>
                    <g transform="translate(274 10)">
                      <circle cx="12" cy="9" r="17" fill="url(#lg-halo)"/>
                      <path d="M0.7 61 L5 18 H19 L23.3 61 Z" fill="url(#lg-body)"/>
                      <path d="M4.1 26.6 H19.9 L20.8 35.2 H3.2 Z" fill="url(#lg-red)"/>
                      <path d="M2.4 43.8 H21.6 L22.4 52.4 H1.6 Z" fill="url(#lg-red)"/>
                      
                      <path d="M10.4 24.6 V21 Q12 19.4 13.6 21 V24.6 Z" fill="#1d334d"/><path d="M12 20.2 V24.6 M10.4 22.4 H13.6" stroke="#49657f" strokeWidth=".6"/><rect x="9.8" y="24.6" width="4.4" height=".9" rx=".55" fill="#e8dcc0"/>
                      <path d="M10.4 42 V38.4 Q12 36.8 13.6 38.4 V42 Z" fill="#1d334d"/><path d="M12 37.6 V42 M10.4 39.8 H13.6" stroke="#49657f" strokeWidth=".6"/><rect x="9.8" y="42" width="4.4" height=".9" rx=".55" fill="#e8dcc0"/>
                      <path d="M8.4 61 V56 Q12 52.6 15.6 56 V61 Z" fill="#e8dcc0"/>
                      <path d="M9.3 61 V56.2 Q12 53.6 14.7 56.2 V61 Z" fill="#1d334d"/><path d="M12 54.6 V61" stroke="#49657f" strokeWidth=".6"/><circle cx="10.8" cy="58.4" r=".32" fill="#ffd98a"/>
                      <path d="M5 19 Q4.6 16 2.8 15.2 H21.2 Q19.4 16 19 19 Z" fill="url(#lg-body)"/>
                      <path d="M2.8 15.2 Q4.6 16 5 19 L0.7 61 H23.3 L19 19 Q19.4 16 21.2 15.2" fill="none" stroke="#0d2236" strokeWidth=".7" opacity=".45" strokeLinejoin="round"/>
                      <rect x="2.5" y="13.4" width="19" height="2" rx="1" fill="#1d334d"/>
                      <path d="M3.2 10.6 H20.8" stroke="#1d334d" strokeWidth="1" strokeLinecap="round"/>
                      <path d="M3.6 10.6 V13.6 M7 10.6 V13.6 M12 10.6 V13.6 M17 10.6 V13.6 M20.4 10.6 V13.6" stroke="#1d334d" strokeWidth=".8"/>
                      <rect x="5" y="3.5" width="14" height="10" rx="1.2" fill="#ffdf9e"/>
                      <path d="M12 3.5 H17.8 Q19 3.5 19 4.7 V13.5 H12 Z" fill="#f2c879"/>
                      <path d="M6.2 13.5 L10 3.5 H12.4 L8.8 13.5 Z" fill="#ffffff" opacity=".28"/>
                      <circle cx="12" cy="8.6" r="3.3" fill="#fff3d0"/><circle cx="12" cy="8.6" r="1.8" fill="#ffffff"/>
                      <rect x="10.6" y="11.6" width="2.8" height="1.6" rx=".5" fill="#c99a4a"/>
                      <path d="M5 3.5 V13.5 M8.5 3.5 V13.5 M15.5 3.5 V13.5 M19 3.5 V13.5" stroke="#1d334d" strokeWidth=".9"/>
                      <path d="M2.6 4 L12 -4.6 L21.4 4 Q12 1.6 2.6 4 Z" fill="#c94f38"/>
                      <path d="M12 -4.6 L21.4 4 Q16.8 2.6 12 2.2 Z" fill="#a83e2b"/>
                      <path d="M6.5 .2 Q12 -1 17.5 .2 M8.8 -2 Q12 -2.8 15.2 -2" fill="none" stroke="#8f3524" strokeWidth=".6" opacity=".75"/>
                      <rect x="3.4" y="3" width="17.2" height="1.5" rx=".75" fill="#8f3524"/>
                      <path d="M11.5 -4.2 L12 -7.8 L12.5 -4.2 Z" fill="#a83e2b"/>
                    </g>
                    <g transform="translate(192 54)"><path d="M7 14 V1" stroke="#d8c9a3" strokeWidth="1.4"/><path d="M8 2 Q17 7 8 13 Z" fill="#ffd98a"/><path d="M6 4 Q0 8 6 13 Z" fill="#f4ead2"/><path d="M-3 15 H19 L14 21 H2 Z" fill="#e8dcc0"/><path d="M-3 15 H19 L17.5 17.4 H-1.5 Z" fill="#c94f38"/></g>
                  </svg>
                </span>
                <span className="lg-edition-body">
                  <span className="lg-edition-kicker">{W(lg, "Tu año en Faro", "Your year in Faro")}</span>
                  <span className="lg-edition-year">{ed.year}</span>
                  <span className="lg-edition-meta">
                    {W(lg, `${(ed.v2?.cards ?? ed.cards).length} tarjetas · ${ms.length} meses`, `${(ed.v2?.cards ?? ed.cards).length} cards · ${ms.length} months`)}
                    {ed.partial ? W(lg, " · año parcial", " · partial year") : ""}
                  </span>
                </span>
                <ChevronRight className={`size-4 lg-edition-chev${folders[y] ? " is-open" : ""}`} aria-hidden />
              </button>
            ) : (
              <h3 className="lg-h"><span>{W(lg, `Los meses de ${y}`, `The months of ${y}`)}</span><Explain
                    title={W(lg, "Las cifras de cada mes", "Each month's figures")}
                    meaning={W(lg, "La cifra en oro es lo que te quedó ese mes: lo que entró menos lo que salió, con lo apartado ya dentro de la cuenta. El puerto es el lugar del mes en el año, y las tarjetas son las que ese mes guardó para ti.", "The gold figure is what was left that month: money in minus money out, with set-asides already counted. The port is the month's place in the year, and the cards are the ones that month kept for you.")}
                    formula={W(lg, "Entró menos salió, mes a mes.", "In minus out, month by month.")}

                    implication={W(lg, "Un mes en oro dejó algo; uno apretado se lee en sus tarjetas.", "A gold month left something; a tight one reads in its cards.")}

                    label={W(lg, "Qué significan estas cifras", "What these figures mean")} />{logbookStale(session!.ledger, todayIso()) ? <LogRefresh /> : null}</h3>
            )}
            {ed && folders[y] ? (
              <button type="button" className="lg-year-door" data-anchor="log-year-cards" onClick={() => setOpenYear(ed.year)}>
                <span className="lg-year-door-stack" aria-hidden><i /><i /><i><svg viewBox="0 0 24 24"><path d="M9 21 L10 8 H14 L15 21 Z" fill="#f4ead2"/><path d="M9.7 12 H14.3 L14.6 15 H9.4 Z" fill="#c94f38"/><circle cx="12" cy="6" r="2.4" fill="#ffd98a"/></svg></i></span>
                <span><b>{W(lg, "Bitácora del capitán", "The Captain's Logbook")}</b><small>{W(lg, "El resumen del año, contado una sola vez", "The year in summary, counted once")}</small></span>
                <span className="lg-year-door-n">{(ed.v2?.cards ?? ed.cards).length}</span>
                <ChevronRight className="size-4" aria-hidden />
              </button>
            ) : null}
            {ms.length > 0 && (!ed || folders[y]) ? (
              <>
                {ed ? <h3 className="lg-h">{W(lg, `Los meses de ${y}`, `The months of ${y}`)}<Explain
                    title={W(lg, "Las cifras de cada mes", "Each month's figures")}
                    meaning={W(lg, "La cifra en oro es lo que te quedó ese mes: lo que entró menos lo que salió, con lo apartado ya dentro de la cuenta. El puerto es el lugar del mes en el año, y las tarjetas son las que ese mes guardó para ti.", "The gold figure is what was left that month: money in minus money out, with set-asides already counted. The port is the month's place in the year, and the cards are the ones that month kept for you.")}
                    formula={W(lg, "Entró menos salió, mes a mes.", "In minus out, month by month.")}

                    implication={W(lg, "Un mes en oro dejó algo; uno apretado se lee en sus tarjetas.", "A gold month left something; a tight one reads in its cards.")}

                    label={W(lg, "Qué significan estas cifras", "What these figures mean")} />{logbookStale(session!.ledger, todayIso()) ? <LogRefresh /> : null}</h3> : null}
                <ul className="lg-month-list">
                  {ms.map((m) => <MonthRow key={m.month} m={m} lang={lg} onOpen={() => setOpenMonth(m.month)} />)}
                </ul>
              </>
            ) : null}
          </section>
        );
      })}

      {openEdition ? <YearSeries edition={openEdition} onClose={() => setOpenYear(null)} /> : null}
      {openBrief ? (
        <MonthBrief
          m={openBrief}
          siblings={months.filter((x) => x.month.slice(0, 4) === openBrief.month.slice(0, 4))}
          onClose={() => setOpenMonth(null)}
        />
      ) : null}
    </div>
  );
}
