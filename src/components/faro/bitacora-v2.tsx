/** La cara M1 de la Bitácora: pinta solo la foto congelada. */
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeftRight, BedDouble, BookOpen, Calendar, CalendarRange, ChartLine, ChevronLeft, ChevronRight, Coins, Compass, CreditCard, Download, HandCoins, Landmark, PiggyBank, Receipt, ShoppingCart, Sprout, TrendingUp, Wallet, WalletCards, X } from "lucide-react";
import { downloadVisibleLogCard } from "@/lib/faro/logcard-download-v2";
import { formatMoney } from "@/lib/faro/money";
import type { Currency, LogV2, LogV2Card, LogV2Kind, LogV2Point } from "@/lib/faro/types";
import { Explain } from "./ui";
import "./bitacora-v2.css";

export type Lg2 = "es" | "en";
const SHORT: Record<Lg2, string[]> = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
const LONG: Record<Lg2, string[]> = {
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
const ICONS: Record<LogV2Kind, typeof Compass> = {
  "month-cover": Compass, price: TrendingUp, "saved-month": PiggyBank, owes: CreditCard,
  owed: HandCoins, rank: ChartLine, "month-compare": ArrowLeftRight, "month-summary": Calendar,
  "year-cover": BookOpen, loans: CreditCard, "saved-year": PiggyBank, "top-spend": WalletCards,
  memberships: Receipt, unspent: ShoppingCart, cushion: BedDouble, outlier: ChartLine,
  accounts: Landmark, retirement: Sprout, "year-compare": ArrowLeftRight,
  "year-figure": Calendar, farewell: Compass,
};
const monthNo = (at: string) => Math.min(11, Math.max(0, Number(at.slice(5, 7)) - 1));
const num = (card: LogV2Card, key: string) => typeof card.facts?.[key] === "number" ? card.facts[key] as number : 0;
const str = (card: LogV2Card, key: string) => typeof card.facts?.[key] === "string" ? card.facts[key] as string : "";

function Stars() {
  return <svg className="lg2-stars" viewBox="0 0 340 180" preserveAspectRatio="none" aria-hidden>
    <g fill="#dceefb">{[[36,18],[96,10],[150,24],[204,12],[292,28],[64,54],[248,58],[180,44],[120,70],[316,78]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3?1:1.3} opacity={.22+(i%4)*.07}/>)}</g>
    <g fill="#8fd0f2" opacity=".75"><path transform="translate(278 42) scale(.65)" d="M0-6 L1.5-1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5-1.5 Z"/></g>
  </svg>;
}

function Foot({ countedOn, lang }: { countedOn: string; lang: Lg2 }) {
  const [y, m, d] = countedOn.split("-").map(Number);
  const date = lang === "en" ? `${LONG.en[m - 1]} ${d}, ${y}` : `${d} de ${LONG.es[m - 1]} de ${y}`;
  return <div className="lg2-foot">
    <div className="lg2-sign">
      <svg width="13" height="15" viewBox="0 0 24 24" fill="none" stroke="#c9b47c" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M9.2 21 10.6 10.5h2.8L14.8 21"/><path d="M7.5 21h9"/><path d="M10.1 15h3.8"/><path d="M12 10.5V7.8"/><circle cx="12" cy="6" r="1.7"/><path d="M8.2 4.6 6.8 3.4M15.8 4.6l1.4-1.2"/></svg>
      <span>FARO</span><em>{lang === "en" ? "Every cent in its place." : "Cada centavo en su lugar."}</em>
    </div>
    <p className="lg2-delivered">{lang === "en" ? `Logbook received on ${date}.` : `Bitácora recibida el ${date}.`}</p>
  </div>;
}

function Lighthouse({ x, y, scale = .55 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-7.5 66 L-4.8 6 L4.8 6 L7.5 66 Z" fill="#f2ede3"/>
    <path d="M-6.3 46 L6.3 46 L5.5 32 L-5.5 32 Z" fill="#c8452c"/>
    <path d="M-5.2 20 L5.2 20 L4.8 6 L-4.8 6 Z" fill="#c8452c"/>
    <rect x="-6.5" y="-2" width="13" height="8" rx="1.5" fill="#2b2b26"/>
    <circle cx="0" cy="2" r="3" fill="#ffd98a"/><rect x="-1" y="-8" width="2" height="6" fill="#2b2b26"/>
  </g>;
}

function RouteScene({ points, current, lang, clean = false }: { points: LogV2Point[]; current?: string; lang: Lg2; clean?: boolean }) {
  const xs = points.map((_, i) => 18 + i * 20);
  const currentIdx = current ? points.findIndex((p) => p.at === current) : points.length - 1;
  const boatX = clean ? 238 : xs[Math.max(0, currentIdx)] ?? 238;
  return <svg viewBox="0 0 296 148" aria-hidden>
    <defs>
      <linearGradient id="lg2-beam" gradientUnits="userSpaceOnUse" x1="274" y1="63" x2="240" y2="86"><stop offset="0" stopColor="#ffe6a8" stopOpacity=".6"/><stop offset="1" stopColor="#ffe6a8" stopOpacity=".02"/></linearGradient>
      <radialGradient id="lg2-halo"><stop offset="0" stopColor="#ffe6a8" stopOpacity=".45"/><stop offset="1" stopColor="#ffe6a8" stopOpacity="0"/></radialGradient>
    </defs>
    <g fill="#dceefb">{[[36,18],[96,10],[150,24],[204,12],[64,44],[180,52],[120,58],[228,34]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="1.1" opacity=".35"/>)}</g>
    {!clean && <><line x1="14" y1="82" x2={boatX} y2="82" stroke="#e8eef2" strokeWidth="1.6"/><line x1={boatX} y1="82" x2="252" y2="82" stroke="#8fa5b3" strokeWidth="1.6" strokeDasharray="1 5" strokeLinecap="round"/></>}
    <path d="M244 148 Q246 102 264 94 Q282 86 296 95 L296 148 Z" fill="#0d1c2b"/>
    <path d="M244 148 Q246 102 264 94 Q282 86 296 95" fill="none" stroke="#3d6076" strokeWidth="1.3"/>
    <polygon points="271,59 277,66 254,87 230,79" fill="url(#lg2-beam)"/>
    <ellipse cx="242" cy="82" rx="11" ry="2.4" fill="#ffe6a8" opacity=".18"/>
    {!clean && points.map((p, i) => p.minor
      ? <circle key={p.at} cx={xs[i]} cy="82" r={i === currentIdx ? 3 : 2.2} fill={i === currentIdx ? "#ffd98a" : "#e8eef2"}/>
      : <circle key={p.at} cx={xs[i]} cy="82" r="2.4" fill="none" stroke="#8fa5b3" strokeWidth="1.5"/>)}
    <g transform={`translate(${boatX} 82)`}><path d="M-8 1 L8 1 L4.5 6.5 L-4.5 6.5 Z" fill="#e8eef2"/><line x1="0" y1="1" x2="0" y2="-8" stroke="#e8eef2" strokeWidth="1.3"/><path d="M0 -8 L6 0 L0 0 Z" fill="#ffd98a"/></g>
    {!clean && points.map((p, i) => <text key={p.at} x={xs[i]} y="102" textAnchor="middle" fontSize="7.5" fontWeight={i === currentIdx ? 700 : 400} fill={i === currentIdx ? "#ffd98a" : "#8fa5b3"}>{SHORT[lang][monthNo(p.at)]}</text>)}
    <Lighthouse x={274} y={62}/><circle cx="274" cy="63" r="10" fill="url(#lg2-halo)"/><g stroke="#ffe6a8" strokeLinecap="round"><line x1="233" y1="88" x2="251" y2="88" strokeWidth="1.6" opacity=".35"/><line x1="237" y1="93" x2="247" y2="93" strokeWidth="1.4" opacity=".22"/></g>
    <rect x="0" y="112" width="296" height="36" fill="#1d4258" opacity=".55"/>
    <path d="M0 124 Q24 120 48 124 T96 124 T144 124 T192 124 T240 124 T288 124" fill="none" stroke="#7fb2d9" strokeWidth="1.4" opacity=".38"/>
    <path d="M0 136 Q24 132 48 136 T96 136 T144 136 T192 136 T240 136 T288 136" fill="none" stroke="#7fb2d9" strokeWidth="1.4" opacity=".24"/>
  </svg>;
}

function YearScene({ points, lang }: { points: LogV2Point[]; lang: Lg2 }) {
  const xs = points.map((_, i) => 24 + i * 21.45);
  return <svg className="lg2-year-scene" viewBox="0 0 340 330" aria-hidden>
    <defs><linearGradient id="lg2-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c5474"/><stop offset="1" stopColor="#12283e"/></linearGradient>
    <linearGradient id="lg2-ybeam" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe6a8" stopOpacity=".5"/><stop offset="1" stopColor="#ffe6a8" stopOpacity=".03"/></linearGradient></defs>
    <rect width="340" height="330" fill="url(#lg2-sky)"/><ellipse cx="150" cy="238" rx="190" ry="46" fill="#8fd0f2" opacity=".07"/>
    <g fill="#cfe0ec">{[[36,42],[88,24],[150,52],[205,28],[255,60],[60,92],[180,96],[120,130],[230,118],[30,160],[90,180]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3?1:1.5}/>)}</g>
    <g fill="#8fd0f2"><path transform="translate(64 66)" d="M0-6 L1.5-1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5-1.5 Z"/><path transform="translate(238 84) scale(.7)" d="M0-6 L1.5-1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5-1.5 Z"/></g>
    <polygon points="314,166 322,174 268,252 214,240" fill="url(#lg2-ybeam)"/><ellipse cx="242" cy="248" rx="30" ry="4.5" fill="#ffe6a8" opacity=".15"/>
    <path d="M0 252 Q30 244 60 252 T120 252 T180 252 T240 252 T300 252 T360 252 V330 H0 Z" fill="#0d1f31"/>
    <path d="M0 252 Q30 244 60 252 T120 252 T180 252 T240 252 T300 252 T360 252" fill="none" stroke="#3d6076" strokeWidth="1.6"/><path d="M282 254 Q302 224 340 230 L340 254 Z" fill="#081523"/><path d="M282 254 Q302 224 340 230" fill="none" stroke="#274b63" strokeWidth="1.6"/><line x1="24" y1="240" x2="282" y2="240" stroke="#ffd98a" strokeWidth="1.8"/>
    {points.map((p,i)=><circle key={p.at} cx={xs[i]} cy="240" r="2" fill={p.minor?"#e8eef2":"none"} stroke="#8fa5b3"/>)}
    <g transform="translate(272 240)"><path d="M-8 0 L8 0 L5.5 5 L-5.5 5 Z" fill="#8a5a2b"/><line x1="0" y1="0" x2="0" y2="-15" stroke="#f4ecd9" strokeWidth="1.8"/><path d="M1.2 -15 L1.2 -2.5 L10.5 -2.5 Z" fill="#f4ecd9"/><path d="M-1.2 -12.5 L-1.2 -2.5 L-8 -2.5 Z" fill="#ffd98a"/></g>
    <g transform="translate(318 169)"><circle cx="0" cy="6" r="15" fill="#ffe6a8" opacity=".3"/><rect x="-3.6" y="0" width="7.2" height="6.4" rx="1.2" fill="#ffd98a"/><path d="M-7.6 56 L-4.2 7 L4.2 7 L7.6 56 Z" fill="#f4ecd9"/><path d="M-6 21 L6 21 L6.6 29.5 L-6.6 29.5 Z" fill="#c65a45"/><path d="M-6.9 37 L6.9 37 L7.4 45.5 L-7.4 45.5 Z" fill="#c65a45"/><rect x="-8.6" y="55" width="17.2" height="4" rx="1.8" fill="#1d3049"/></g>
    {points.map((p,i)=>i%2===0||i===11?<text key={p.at} x={xs[i]} y="278" textAnchor="middle" fontSize="9.5" fontWeight={i===11?700:400} fill={i===11?"#ffd98a":"#8fa5b3"}>{SHORT[lang][monthNo(p.at)]}</text>:null)}
  </svg>;
}

type Money = (minor: number) => string;
const scale = (values: number[], top = 18, bottom = 82, includeZero = true) => {
  const rawMin = Math.min(...values), rawMax = Math.max(...values, 1);
  const pad = Math.max(1, (rawMax - rawMin) * .16);
  const min = includeZero ? Math.min(rawMin, 0) : rawMin - pad;
  const max = includeZero ? rawMax : rawMax + pad * .35;
  return (v: number) => bottom - ((v - min) / Math.max(1, max - min)) * (bottom - top);
};

function Stair({ points, money, lang, scope }: { points: LogV2Point[]; money: Money; lang: Lg2; scope: string }) {
  /* La escalera del mockup: oro en el mes, coral en el ano, sin
   * relleno que la convierta en caja. Cada escalon nombra su precio. */
  const y = scale(points.map((p) => p.minor), 30, 82, false);
  const step = 252 / Math.max(1, points.length);
  const color = scope === "month" ? "#e8c476" : "#ff9d7a";
  const path = points.map((p, i) => {
    const x = 18 + i * step;
    return i === 0 ? `M${x} ${y(p.minor)}` : `H${x} V${y(p.minor)}`;
  }).join(" ") + ` H278`;
  const date = (at: string) => at.length > 7 ? `${Number(at.slice(8,10))} ${SHORT[lang][monthNo(at)]}` : SHORT[lang][monthNo(at)];
  return <svg viewBox="0 0 296 118" aria-hidden>
    <line x1="10" y1="92" x2="288" y2="92" stroke="#3d6076" strokeWidth="1" opacity=".55"/>
    <path d={path} fill="none" stroke={color} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round"/>
    {points.map((p,i)=><g key={`${p.at}-${i}`}>
      <circle cx={18+i*step} cy={y(p.minor)} r="3.2" fill={i===0?"#e8eef2":color}/>
      {(scope==="month" || (i>0 && i<points.length-1)) && <text x={Math.min(272,Math.max(28,18+i*step+step/2))} y={y(p.minor)-8} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={i===points.length-1?color:"#d7dee2"}>{money(p.minor)}</text>}
      {scope==="month" && <text x={18+i*step} y="110" textAnchor="middle" fontSize="8.5" fill="#8fa5b3">{date(p.at)}</text>}
    </g>)}
    <circle cx="278" cy={y(points[points.length-1]?.minor ?? 0)} r="3.6" fill={color}/>
  </svg>;
}

function MonthLine({ points, money, lang, average, color = "#8fd0f2", labels = false, seed = "x" }: { points: LogV2Point[]; money: Money; lang: Lg2; average?: number; color?: string; labels?: boolean; seed?: string }) {
  const y = scale([...points.map((p) => p.minor), ...(average != null ? [average] : [])], 24, 80, false);
  const x = (i: number) => points.length === 1 ? 148 : 16 + i * (264 / (points.length - 1));
  const line = points.map((p,i)=>`${x(i)},${y(p.minor)}`).join(" ");
  const gid = `lg2-fade-${seed}`;
  return <svg viewBox="0 0 296 116" aria-hidden>
    <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".24"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs>
    {points.length>1&&<polygon points={`${x(0)},90 ${line} ${x(points.length-1)},90`} fill={`url(#${gid})`}/>}
    {average!=null&&<><line x1="10" y1={y(average)} x2="286" y2={y(average)} stroke="#c9b47c" strokeDasharray="4 4" opacity=".8"/><text x="286" y={y(average)-6} textAnchor="end" fontSize="9" fill="#d8bd82">x̄ · {money(average)}</text></>}
    {points.length>1&&<polyline points={line} fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"/>}
    {points.map((p,i)=>{const last=i===points.length-1;return <g key={p.at}><circle cx={x(i)} cy={y(p.minor)} r={last?3.6:2.8} fill={last?"#ffd98a":"#e8eef2"}/>{labels&&(i===0||last)&&<text x={x(i)} y={Math.max(10,y(p.minor)-9)} textAnchor={i===0?"start":"end"} fontSize="9.5" fontWeight="700" fill={last?color:"#d7dee2"}>{money(p.minor)}</text>}<text x={x(i)} y="108" textAnchor="middle" fontSize="7.5" fontWeight={last?700:400} fill={last?"#ffd98a":"#8fa5b3"}>{SHORT[lang][monthNo(p.at)]}</text></g>})}
  </svg>;
}

/* El mes que se salio, como el mockup 10B: puntos sueltos, sin linea
 * que los una; el coral es el mes, con su nombre y su cifra debajo. */
function DotPlot({ points, money, lang, average, month }: { points: LogV2Point[]; money: Money; lang: Lg2; average: number; month: string }) {
  const y = scale([...points.map((p)=>p.minor), average], 20, 78, false);
  const x = (i:number) => 16 + i * (264 / Math.max(1, points.length-1));
  const out = points.find((p)=>p.at===month);
  return <svg viewBox="0 0 296 128" aria-hidden>
    <line x1="8" y1={y(average)} x2="288" y2={y(average)} stroke="#c9b47c" strokeDasharray="4 4" opacity=".85"/>
    <text x="288" y={Math.max(10,y(average)-11)} textAnchor="end" fontSize="9" fontWeight="700" fill="#d8bd82">x̄ {money(average)}</text>
    {points.map((p,i)=>{const me=p.at===month;return <g key={p.at}>
      <circle cx={x(i)} cy={y(p.minor)} r={me?5:3.2} fill={me?"#ff9d7a":"#d7dee2"}/>
      <text x={x(i)} y="104" textAnchor="middle" fontSize="7.5" fontWeight={me?700:400} fill={me?"#ff9d7a":"#8fa5b3"}>{SHORT[lang][monthNo(p.at)]}</text>
    </g>})}
    {out && <text x={x(points.indexOf(out))} y="122" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ff9d7a">{SHORT[lang][monthNo(out.at)]} · {money(out.minor)}</text>}
  </svg>;
}

/* Las dos ventanas del mockup, trasplantadas con sus medidas:
 * el resumen (296x92, el haz cae delante del barco, tres puertos
 * nombrados) y la despedida (296x96, el barco amarrado junto a la
 * isla, sin mes ni ano debajo). Nada nuevo: lo asentado. */
function CloseScene({ lang, current, arrived = false }: { lang: Lg2; current?: string; arrived?: boolean }) {
  if (arrived) return <svg viewBox="0 0 296 96" className="lg2-close-scene" aria-hidden>
    <defs><linearGradient id="lg2-sk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c5474"/><stop offset="1" stopColor="#12283e"/></linearGradient>
    <linearGradient id="lg2-bm2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe6a8" stopOpacity=".5"/><stop offset="1" stopColor="#ffe6a8" stopOpacity=".03"/></linearGradient></defs>
    <rect width="296" height="96" fill="url(#lg2-sk2)"/>
    <g fill="#cfe0ec"><circle cx="30" cy="16" r="1.2"/><circle cx="80" cy="10" r=".9"/><circle cx="140" cy="20" r="1"/><circle cx="200" cy="12" r=".8"/><circle cx="52" cy="34" r=".8"/><circle cx="170" cy="36" r=".8"/></g>
    <path transform="translate(110 26) scale(.6)" fill="#8fd0f2" d="M0-6 L1.5-1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5-1.5 Z"/>
    <polygon points="272,13 282,20 254,74 226,68" fill="url(#lg2-bm2)"/>
    <ellipse cx="240" cy="71" rx="17" ry="2.6" fill="#ffe6a8" opacity=".16"/>
    <path d="M0 72 Q20 67 40 72 T80 72 T120 72 T160 72 T200 72 T240 72 T280 72 T320 72 V96 H0 Z" fill="#0d1f31"/>
    <path d="M238 74 Q254 52 296 56 L296 74 Z" fill="#081523"/>
    <path d="M238 74 Q254 52 296 56" fill="none" stroke="#274b63" strokeWidth="1.4"/>
    <line x1="12" y1="66" x2="238" y2="66" stroke="#ffd98a" strokeWidth="1.6"/>
    <g fill="#e8eef2">{[12,32,53,73,94,114,134,155,175,196,216,236].map((x)=><circle key={x} cx={x} cy="66" r="1.8"/>)}</g>
    <g transform="translate(230 66)"><path d="M-7 0 L7 0 L4.8 4.4 L-4.8 4.4 Z" fill="#8a5a2b"/><line x1="0" y1="0" x2="0" y2="-13" stroke="#f4ecd9" strokeWidth="1.6"/><path d="M1 -13 L1 -2.2 L9 -2.2 Z" fill="#f4ecd9"/><path d="M-1 -11 L-1 -2.2 L-7 -2.2 Z" fill="#ffd98a"/></g>
    <g transform="translate(277 14) scale(.62)"><circle cx="0" cy="6" r="15" fill="#ffe6a8" opacity=".3"/><rect x="-3.6" y="0" width="7.2" height="6.4" rx="1.2" fill="#ffd98a"/><path d="M-7.6 56 L-4.2 7 L4.2 7 L7.6 56 Z" fill="#f4ecd9"/><path d="M-6 21 L6 21 L6.6 29.5 L-6.6 29.5 Z" fill="#c65a45"/><path d="M-6.9 37 L6.9 37 L7.4 45.5 L-7.4 45.5 Z" fill="#c65a45"/><rect x="-8.6" y="55" width="17.2" height="4" rx="1.8" fill="#1d3049"/></g>
  </svg>;
  const idx = current ? monthNo(current) : 9;
  return <svg viewBox="0 0 296 92" className="lg2-close-scene" aria-hidden>
    <defs><linearGradient id="lg2-seak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a4b63"/><stop offset="1" stopColor="#0f1d2a"/></linearGradient>
    <linearGradient id="lg2-beamk" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe6a8" stopOpacity=".55"/><stop offset="1" stopColor="#ffe6a8" stopOpacity=".04"/></linearGradient></defs>
    <rect width="296" height="92" fill="url(#lg2-seak)"/>
    <circle cx="40" cy="14" r="1.3" fill="#cfe0ec"/><circle cx="120" cy="9" r="1" fill="#cfe0ec"/><circle cx="205" cy="16" r="1.2" fill="#cfe0ec"/><circle cx="88" cy="22" r=".9" fill="#cfe0ec"/>
    <polygon points="282,7 287,15 232,56 172,50" fill="url(#lg2-beamk)"/>
    <ellipse cx="202" cy="53" rx="32" ry="4" fill="#ffe6a8" opacity=".16"/>
    <line x1="18" y1="46" x2="130" y2="46" stroke="#ffd98a" strokeWidth="2"/>
    <line x1="138" y1="46" x2="272" y2="46" stroke="#e8eef2" strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round"/>
    {idx>0&&<circle cx="26" cy="46" r="3" fill="#e8eef2"/>}<circle cx="150" cy="46" r="3" fill="#ffd98a"/>{idx<11&&<circle cx="238" cy="46" r="3" fill="#e8eef2"/>}
    <g transform="translate(150 46)"><path d="M-7 0 L7 0 L4.5 4 L-4.5 4 Z" fill="#8a5a2b"/><line x1="0" y1="0" x2="0" y2="-13" stroke="#f4ecd9" strokeWidth="1.4"/><path d="M1 -13 L1 -2 L9 -2 Z" fill="#f4ecd9"/><path d="M-1 -11 L-1 -2 L-7 -2 Z" fill="#ffd98a"/></g>
    <g transform="translate(284 8)"><circle cx="0" cy="4" r="11" fill="#ffe6a8" opacity=".35"/><rect x="-2.6" y="0" width="5.2" height="4.4" rx="1" fill="#ffd98a"/><path d="M-5.4 40 L-3 4.4 L3 4.4 L5.4 40 Z" fill="#f4ecd9"/><path d="M-4.2 15 L4.2 15 L4.7 21 L-4.7 21 Z" fill="#c65a45"/><path d="M-4.9 27 L4.9 27 L5.3 33 L-5.3 33 Z" fill="#c65a45"/><rect x="-6" y="39" width="12" height="3" rx="1.5" fill="#22364c"/></g>
    {idx>0&&<text x="26" y="86" textAnchor="middle" fontSize="11.5" fill="#8fa5b3">{SHORT[lang][idx-1]}</text>}
    <text x="150" y="86" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#ffd98a">{SHORT[lang][idx]}</text>
    {idx<11&&<text x="238" y="86" textAnchor="middle" fontSize="11.5" fill="#8fa5b3">{SHORT[lang][idx+1]}</text>}
  </svg>;
}

function Bars({ points, money, lang, current }: { points: LogV2Point[]; money: Money; lang: Lg2; current?: string }) {
  const max = Math.max(...points.map((p) => p.minor), 1);
  const w = 268 / Math.max(1, points.length);
  return <svg viewBox="0 0 296 122" aria-hidden>
    <line x1="8" y1="92" x2="288" y2="92" stroke="#3d6076" opacity=".55"/>
    {points.map((p,i)=>{const h=p.minor>0?Math.max(4,(p.minor/max)*66):0;const x=14+i*w;const bw=Math.min(15,w-9);return <g key={p.at}>
      {p.minor>0?<><text x={x+w/2} y={92-h-5} textAnchor="middle" fontSize="7" fontWeight={p.at===current?800:400} fill={p.at===current?"#ffd98a":"#a9bcc7"}>{money(p.minor)}</text><rect x={x+(w-bw)/2} y={92-h} width={bw} height={h} rx="3" fill={p.at===current?"#ffd98a":"#6f8fa8"}/></>:<circle cx={x+w/2} cy="88" r="3.5" fill="none" stroke="#6d8698"/>}
      <text x={x+w/2} y="110" textAnchor="middle" fontSize="7.5" fontWeight={p.at===current?800:400} fill={p.at===current?"#ffd98a":"#8fa5b3"}>{SHORT[lang][monthNo(p.at)]}</text></g>})}
  </svg>;
}

function RuledDots({ points, lang, zeroWord, streak }: { points: LogV2Point[]; lang: Lg2; zeroWord?: string; streak?: { start: number; end: number; label: string } }) {
  const max = Math.max(...points.map((p) => p.minor), 1);
  const x = (i: number) => 16 + i * (264 / Math.max(1, points.length - 1));
  return <svg viewBox={`0 0 296 ${streak ? 118 : 106}`} aria-hidden>
    <line x1="8" y1="62" x2="288" y2="62" stroke="#3d6076"/>
    {points.map((p,i)=>{const r=p.minor>0?2.6+5.4*Math.sqrt(p.minor/max):3.4;return <g key={p.at}>
      <line x1={x(i)} y1="62" x2={x(i)} y2="68" stroke="#6d8698"/>
      {p.minor>0?<circle cx={x(i)} cy="42" r={r} fill="#ffd98a"/>:<circle cx={x(i)} cy="42" r={r} fill="none" stroke="#8fa5b3" strokeWidth="1.4"/>}
      <text x={x(i)} y="84" textAnchor="middle" fontSize="7.5" fill="#8fa5b3">{SHORT[lang][monthNo(p.at)]}</text>
      {p.minor<=0&&zeroWord&&<text x={x(i)} y="99" textAnchor="middle" fontSize="7.5" fill="#8fa5b3">{zeroWord}</text>}
    </g>})}
    {streak&&streak.end>streak.start&&<g>
      <path d={`M${x(streak.start)} 90 V96 H${x(streak.end)} V90`} fill="none" stroke="#8fd0f2" strokeWidth="1.4"/>
      <text x={(x(streak.start)+x(streak.end))/2} y="112" textAnchor="middle" fontSize="8.5" fontWeight="800" letterSpacing="1.2" fill="#8fd0f2">{streak.label}</text>
    </g>}
  </svg>;
}

function PairedColumns({ card, money, lang }: { card: LogV2Card; money: Money; lang: Lg2 }) {
  const points = card.points ?? [];
  const values = points.flatMap((p) => [p.minor, p.other ?? 0]);
  const y = scale(values, 24, 96);
  const zero = y(0);
  return <svg viewBox="0 0 296 132" aria-hidden>
    <g fontSize="9"><rect x="12" y="2" width="9" height="9" rx="2" fill="#84a9c9"/><text x="26" y="10" fill="#b9c6cf">{num(card,"previousYear")}</text><rect x="72" y="2" width="9" height="9" rx="2" fill="#ffd98a"/><text x="86" y="10" fill="#f2ecdc">{num(card,"year")}</text></g>
    {[["previousAverage","#84a9c9"],["average","#ffd98a"]].map(([k,color])=><g key={k}><line x1="8" y1={y(num(card,k))} x2="288" y2={y(num(card,k))} stroke={color} strokeDasharray="4 4" opacity=".7"/><text x="8" y={y(num(card,k))+(k==="previousAverage"?12:-4)} fontSize="8.5" fontWeight="700" fill={color}>x̄ · {money(num(card,k))}</text></g>)}
    {points.map((p,i)=>{const x=12+i*23;const bar=(v:number,dx:number,fill:string)=><rect x={x+dx} y={Math.min(zero,y(v))} width="8" height={Math.max(2,Math.abs(zero-y(v)))} rx="2" fill={fill}/>;return <g key={p.at}>{bar(p.other??0,0,"#84a9c9")}{bar(p.minor,9,"#ffd98a")}<text x={x+8} y="122" textAnchor="middle" fontSize="7" fill="#8fa5b3">{SHORT[lang][monthNo(p.at)]}</text></g>})}
  </svg>;
}

function RetirementBars({ points, lang }: { points: LogV2Point[]; lang: Lg2 }) {
  const max = Math.max(...points.map((p) => p.minor), 1);
  return <svg viewBox="0 0 296 118" aria-hidden>
    {points.map((p,i)=>{const h=Math.max(3,(p.minor/max)*88);const x=10+i*23.5;return <g key={p.at}><rect x={x} y={96-h} width="15" height={h} rx="3" fill={i===points.length-1?"#ffd98a":i===0?"#d3dbe0":"#8fd0f2"} opacity={i===0||i===points.length-1?1:.35+i*.05}/><text x={x+7.5} y="110" textAnchor="middle" fontSize="7" fill="#8fa5b3">{SHORT[lang][monthNo(p.at)]}</text></g>})}
  </svg>;
}

function Rows({ card, money, lang }: { card: LogV2Card; money: Money; lang: Lg2 }) {
  if (!card.rows?.length) return null;
  return <div className="lg2-rows">{card.rows.map((r,i)=>{
    const pctText = r.text?.[lang]?.includes("%") ? r.text[lang].replace(/^\+/,"") : "";
    const value = r.minor == null ? r.text?.[lang]
      : pctText ? `+ ${money(r.minor)} · ${pctText}`
      : r.text ? `${r.text[lang]} · ${money(r.minor)}`
      : money(r.minor);
    return <div className="lg2-row" key={i}><span>{r.label[lang]}</span><b className={r.tone ?? ""}>{value}</b></div>;
  })}</div>;
}

function ShareBars({ card, money, lang }: { card: LogV2Card; money: Money; lang: Lg2 }) {
  /* El gasto principal del mockup: nombre, barra en su misma linea
   * y cifra. Nada de barras gordas de lado a lado. */
  return <div className="lg2-inline-bars">{(card.rows ?? []).map((r,i)=><div className="lg2-inline-bar" key={i}>
    <span>{r.label[lang]}</span>
    <span className="lg2-track"><i className={r.tone ?? ""} style={{ width: `${Math.min(100, Math.max(3, (r.share ?? 0) * 100))}%` }}/></span>
    <b>{r.minor != null ? money(r.minor) : ""}</b>
  </div>)}</div>;
}

function MembershipBars({ card, money, lang }: { card: LogV2Card; money: Money; lang: Lg2 }) {
  const rows = card.rows ?? [];
  const store = rows.find((r)=>r.text); const subs = rows.filter((r)=>r!==store);
  const line = (r: NonNullable<LogV2Card["rows"]>[number], i: number) => <div className="lg2-member" key={i}>
    <div><span>{r.label[lang]}</span><b>{r.minor != null ? money(r.minor) : ""}</b></div>
    <span className="lg2-thin"><i className={r.tone ?? ""} style={{width:`${Math.min(100,Math.max(3,(r.share??0)*100))}%`}}/></span>
  </div>;
  return <div className="lg2-members">
    {store&&<><p className="lg2-cap">{lang==="en"?"The store where you spent most":"La tienda donde más gastaste"}</p>{line(store,0)}</>}
    {subs.length>0&&<><p className="lg2-cap lg2-cap-gap">{lang==="en"?"The memberships you paid most":"Las membresías que más pagaste"}</p>{subs.map(line)}</>}
  </div>;
}

function CompareTable({ card, money, lang }: { card: LogV2Card; money: Money; lang: Lg2 }) {
  const oldYear = num(card, "previousYear"), year = num(card, "year");
  const rows = card.kind === "year-compare"
    ? [[lang === "en" ? "Came in" : "Entró", num(card,"previousIncome"), num(card,"income")],[lang === "en" ? "Went out" : "Salió", num(card,"previousExpense"), num(card,"expense")],[lang === "en" ? "Was left" : "Quedó", num(card,"previousNet"), num(card,"net")]]
    : [[lang === "en" ? "Came in" : "Entró", card.points?.[0]?.minor ?? 0, card.points?.[1]?.minor ?? 0],[lang === "en" ? "Went out" : "Salió", card.points?.[0]?.other ?? 0, card.points?.[1]?.other ?? 0]];
  return <div className="lg2-pairs">
    <div className="lg2-pair"><span/><b className="old">{oldYear}</b><b className="now">{year}</b></div>
    {rows.map(([label, old, now])=><div className="lg2-pair" key={String(label)}><span>{label}</span><b className="old">{money(Number(old))}</b><b className="now">{money(Number(now))}</b></div>)}
  </div>;
}

/* Las pilas de oro, trasplantadas del mockup elegido por Oscar
 * (z7e, 2026-12-10): cada moneda tiene costado, cara, filo y brillo;
 * la de arriba lleva su $; la altura es el precio, en línea recta. */
function GoldStack({ coins, seed }: { coins: number; seed: number }) {
  const top = `lg2CoinTop${seed}`, side = `lg2CoinSide${seed}`;
  const lean = [0, 1, -1, 0, 1, 0, -1, 1];
  const topY = 142 - (coins - 1) * 8;
  return <svg viewBox="0 0 92 154" className="lg2-gold-stack" aria-hidden>
    <defs>
      <linearGradient id={top} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe9b0"/><stop offset=".48" stopColor="#e7c46f"/><stop offset="1" stopColor="#b98a3e"/></linearGradient>
      <linearGradient id={side} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a652c"/><stop offset=".28" stopColor="#d9b45f"/><stop offset=".58" stopColor="#a87e35"/><stop offset="1" stopColor="#6f511f"/></linearGradient>
    </defs>
    <ellipse cx="46" cy="149" rx="38" ry="5" fill="rgb(0 0 0 / .42)"/>
    {Array.from({ length: coins }, (_, j) => {
      const y = 142 - j * 8;
      return <g key={j} transform={`translate(${lean[j % lean.length]} 0)`}>
        <path d={`M12 ${y}v6a34 8 0 0 0 68 0v-6z`} fill={`url(#${side})`}/>
        <ellipse cx="46" cy={y} rx="34" ry="8" fill={`url(#${top})`} stroke="#7d5c24" strokeWidth=".7"/>
      </g>;
    })}
    <ellipse cx="46" cy={topY} rx="26" ry="5.6" fill="none" stroke="rgb(125 92 36 / .62)"/>
    <text x="46" y={topY + 3} textAnchor="middle" fontSize="9" fontWeight="800" fill="#7d5c24">$</text>
    <ellipse cx="31" cy={topY - 2} rx="13" ry="2.4" fill="rgb(255 255 255 / .34)" transform={`rotate(-7 31 ${topY - 2})`}/>
  </svg>;
}

function Visual({ card, money, lang }: { card: LogV2Card; money: Money; lang: Lg2 }) {
  const points = card.points ?? [];
  const cap = (es: string, en: string) => <p className="lg2-cap">{lang === "en" ? en : es}</p>;
  switch (card.kind) {
    case "month-cover":
      return <div className="lg2-chart">{cap("Tu año, un puerto a la vez", "Your year, one port at a time")}<RouteScene points={points} current={str(card,"month")} lang={lang}/></div>;
    case "price": {
      const scope = str(card,"scope");
      const first = points[0], last = points[points.length-1];
      return <div className="lg2-chart">{cap(scope==="month"?"Sus pagos en el mes":"Lo que pagaste, mes a mes", scope==="month"?"Its payments in the month":"What you paid, month by month")}
        <Stair points={points} money={money} lang={lang} scope={scope}/>
        {scope!=="month"&&first&&last&&<div className="lg2-stair-foot">
          <span>{SHORT[lang][monthNo(first.at)]} · {money(first.minor)}<small>{lang==="en"?`It rose ${money(last.minor-first.minor)} in the year.`:`Subió ${money(last.minor-first.minor)} en el año.`}</small></span>
          <b>{SHORT[lang][monthNo(last.at)]} · {money(last.minor)}</b>
        </div>}
      </div>;
    }
    case "saved-month":
      return <div className="lg2-chart">{cap("Lo apartado, mes a mes", "Set aside, month by month")}<Bars points={points} money={money} lang={lang} current={str(card,"month")}/></div>;
    case "owes": case "owed": {
      const owes = card.kind === "owes";
      return <div className="lg2-chart">{cap(owes?"Lo que debes, mes a mes":"Lo que te debían, mes a mes", owes?"What you owe, month by month":"What they owed you, month by month")}
        <MonthLine points={points} money={money} lang={lang} labels color={owes?"#ff9d7a":"#7fc97f"} seed={card.kind}/></div>;
    }
    case "rank": {
      const avg = num(card,"average");
      return <div className="lg2-rank">{points.map((p,i)=><div key={p.at}>
        {i>0 && points[i-1].minor>=avg && p.minor<avg ? <div className="lg2-avg"><span/><b>{lang==="en"?"YOUR AVERAGE":"TU PROMEDIO"} · {money(avg)}</b><span/></div> : null}
        <div className={`lg2-rank-row${p.at===str(card,"month")?" is-me":""}`}><span>{i+1}.º</span><span>{LONG[lang][monthNo(p.at)].replace(/^./,(ch)=>ch.toUpperCase())}</span><b>{money(p.minor)}</b></div>
      </div>)}{points.every((p)=>p.minor>=avg) ? <div className="lg2-avg"><span/><b>{lang==="en"?"YOUR AVERAGE":"TU PROMEDIO"} · {money(avg)}</b><span/></div> : null}</div>;
    }
    case "month-compare": {
      const old = num(card,"previousNet"), now = num(card,"currentNet"), max = Math.max(Math.abs(old), Math.abs(now), 1);
      return <><CompareTable card={card} money={money} lang={lang}/><div className="lg2-chart">{cap("Lo que quedó, año contra año", "What was left, year against year")}
        <svg viewBox="0 0 296 126" aria-hidden><line x1="70" y1="88" x2="226" y2="88" stroke="#3d6076" opacity=".55"/>
        {[[old,96,"#c3ced6",num(card,"previousYear")],[now,168,"#ffd98a",num(card,"year")]].map(([v,x,fill,year],i)=>{const h=Math.max(4,Math.abs(Number(v))/max*72);return <g key={String(year)}><rect x={Number(x)} y={88-h} width="30" height={h} rx="4" fill={String(fill)}/><text x={Number(x)+15} y="104" textAnchor="middle" fontSize="10" fontWeight={i?800:400} fill={i?"#ffd98a":"#8fa5b3"}>{year}</text><text x={Number(x)+15} y="119" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={i?"#ffd98a":"#a9bcc7"}>{money(Number(v))}</text></g>})}</svg></div></>;
    }
    case "month-summary":
      return <div className="lg2-chart">{cap("Tu año, un puerto a la vez", "Your year, one port at a time")}<CloseScene lang={lang} current={str(card,"month")}/></div>;
    case "loans": {
      const paidMonths = points.filter((p)=>p.minor>0).length;
      return <><div className="lg2-loans">{(card.items ?? []).map((x,i)=>{const total=Math.max(1,(x.paid??0)+(x.left??0));const pctPaid=Math.round((x.paid??0)/total*100);return <div className="lg2-loan" key={i}>
        <span>{x.name[lang]}</span>
        <b className={x.closed?"green":""}>{x.closed ? (lang==="en"?"Closed":"Cerrado") : `${lang==="en"?"Left":"Quedan"} ${money(x.left??0)}`}</b>
        <span className="lg2-track"><i className={x.closed?"green":"gold"} style={{width:`${Math.min(100,Math.max(3,pctPaid))}%`}}/></span>
        {!x.closed&&<small>{lang==="en"?`${pctPaid}% paid.`:`Pagado el ${pctPaid}%.`}</small>}
      </div>})}</div>
        <div className="lg2-chart">{cap(`Pagaste en ${paidMonths} de ${points.length} meses`, `You paid in ${paidMonths} of ${points.length} months`)}
        <RuledDots points={points} lang={lang} zeroWord={lang==="en"?"no payment":"sin pago"}/>
        <p className="lg2-close-line">{lang==="en"?`Your debt went from ${money(num(card,"start"))} to ${money(num(card,"end"))} in the year.`:`Tu deuda bajó de ${money(num(card,"start"))} a ${money(num(card,"end"))} en el año.`}</p></div></>;
    }
    case "saved-year": {
      const start = num(card,"streakStart"), end = num(card,"streakEnd");
      return <div className="lg2-chart">{cap(`Apartaste en ${num(card,"months")} de ${points.length} meses`, `You set aside in ${num(card,"months")} of ${points.length} months`)}
        <RuledDots points={points} lang={lang} streak={num(card,"streak")>1?{start,end,label:`${lang==="en"?"YOUR STREAK":"TU RACHA"} · ${SHORT[lang][start]?.toUpperCase()}-${SHORT[lang][end]?.toUpperCase()}`}:undefined}/></div>;
    }
    case "top-spend":
      return <ShareBars card={card} money={money} lang={lang}/>;
    case "memberships":
      return <MembershipBars card={card} money={money} lang={lang}/>;
    case "unspent": {
      /* El orden del mockup: la pila chica primero, la grande cierra. */
      const items = [...(card.items ?? [])].sort((a,b)=>a.minor-b.minor);
      const max = Math.max(...items.map((x)=>x.minor),1);
      return <><div className="lg2-stacks">
        <div className="lg2-stacks-head"><span/><i/><p>{lang==="en"?"THE MONEY THAT STAYED":"EL DINERO QUE SE QUEDÓ"}</p><i/><span/></div>
        <div className={`lg2-stack-grid count-${items.length}`}>{items.map((x,i)=>{
          const coins = Math.max(2, Math.min(16, Math.round(16 * x.minor / max)));
          return <div className="lg2-stack" key={i}><b>{money(x.minor)}</b><div className="lg2-coins"><GoldStack coins={coins} seed={i}/></div><p>{x.name[lang]}</p><small>{x.at ? LONG[lang][monthNo(x.at)] : ""}</small></div>;
        })}</div>
        {num(card,"restCount")>0&&<><div className="lg2-stacks-rule"/><div className="lg2-rest"><span className="lg2-rest-coins">{Array.from({length:Math.min(8,num(card,"restCount"))},(_,i)=><i key={i}/>)}</span><span>{lang==="en"?`AND ${num(card,"restCount")} MORE ${num(card,"restCount")===1?"THING":"THINGS"}`:`Y ${num(card,"restCount")} ${num(card,"restCount")===1?"COSA":"COSAS"} MÁS`}</span><b>{money(num(card,"rest"))}</b></div></>}
      </div><p className="lg2-stacks-close">{lang==="en" ? `Each stack measures what did not go out. ${num(card,"count")} things you looked at; the money stayed home.` : `Cada pila mide lo que no salió. ${num(card,"count")} cosas miraste; el dinero se quedó en casa.`}</p></>;
    }
    case "cushion": {
      const months = num(card,"months"), start = num(card,"startMonths");
      return <div className="lg2-ruler">{cap("Meses que cubre tu ahorro", "Months your savings cover")}
        <div className="lg2-ruler-bar"><i style={{width:`${Math.min(100,months/6*100)}%`}}/>{[1,2,3,4,5].map((n)=><span key={n} style={{left:`${n/6*100}%`}}/>)}</div>
        <div className="lg2-ruler-ticks">{[1,2,3,4,5,6].map((n)=>n===Math.ceil(months)?<b key={n}>{n}</b>:<span key={n}>{n}</span>)}</div>
        <p className="lg2-close-line">{lang==="en" ? `In January it covered ${start.toFixed(1)} months.${months>start?" It grew with you.":""}` : `En enero cubría ${start.toFixed(1)} meses.${months>start?" Creció contigo.":""}`}</p></div>;
    }
    case "outlier":
      return <div className="lg2-chart">{cap("Lo que quedó, mes a mes", "What was left, month by month")}<DotPlot points={points} money={money} lang={lang} average={num(card,"average")} month={str(card,"month")}/></div>;
    case "accounts": {
      const rows = [...(card.rows ?? [])].sort((a,b)=>(b.minor??0)-(a.minor??0)), growth = num(card,"growth");
      let acc = 0;
      return <div className="lg2-accounts">
        <Rows card={{...card, rows}} money={money} lang={lang}/>
        <div className="lg2-row lg2-growth"><span>{lang==="en"?(growth>=0?"It grew in the year":"It fell in the year"):(growth>=0?"Creció en el año":"Bajó en el año")}</span><b className="gold">{growth>=0?"+":"-"}{money(Math.abs(growth))}</b></div>
        <div className="lg2-chart">{cap("Dónde está, en proporción", "Where it stands, in proportion")}
          <div className="lg2-share-labels">{rows.map((r,i)=>{const left=acc;acc+=(r.share??0)*100;return (r.share??0)>=.04?<span key={i} className={r.tone??"gray"} style={{left:`${left+(r.share??0)*100}%`}}>{Math.round((r.share??0)*100)}%</span>:null})}</div>
          <div className="lg2-stackbar">{rows.map((r,i)=><i key={i} className={r.tone??"gray"} style={{width:`${(r.share??0)*100}%`}}/>)}</div>
        </div>
      </div>;
    }
    case "retirement":
      return <div className="lg2-chart">{cap("Cómo fue creciendo", "How it grew")}<RetirementBars points={points} lang={lang}/></div>;
    case "year-compare":
      return <><CompareTable card={card} money={money} lang={lang}/><div className="lg2-chart">{cap("Lo que fue quedando, los dos años", "What kept being left, both years")}<PairedColumns card={card} money={money} lang={lang}/></div></>;
    case "year-figure":
      return <div className="lg2-chart">{cap("Lo que fue quedando, acumulado", "What kept being left, running")}<MonthLine points={points} money={money} lang={lang} seed="figure"/></div>;
    case "farewell": {
      const absence = str(card,"absence");
      const absenceText = absence === "waitlist" ? (lang==="en"?"Still no waiting list: next year may have gold stacks to show.":"Todavía sin lista de espera: el año que viene puede traer pilas de oro.")
        : absence === "loans" ? (lang==="en"?"No loans on record, and that too is the fact.":"Sin préstamos registrados, y eso también es el dato.")
        : absence === "saved" ? (lang==="en"?"No set-asides to tell of yet.":"Sin apartado que contar todavía.") : "";
      return <><div className="lg2-chart"><CloseScene lang={lang} arrived/></div>{absenceText&&<p className="lg2-quiet">{absenceText}</p>}</>;
    }
    default: return null;
  }
}

export function LogV2CardView({ card, currency, countedOn, lang }: { card: LogV2Card; currency: Currency; countedOn: string; lang: Lg2 }) {
  const money: Money = (minor) => formatMoney(minor, currency, lang);
  const Icon = ICONS[card.kind];
  const help = <span className="lg2-help" data-log-download-hide><Explain
    title={card.title[lang]} meaning={card.kind==="rank" ? card.help[lang].replace(/\s*x̄ (es el promedio|is the average)[^.]*\./,"") : card.help[lang]}
    formula={lang === "en" ? "Counted once from your book on the day this logbook was received." : "Contado una sola vez desde tu libro el día en que se recibió esta Bitácora."}
    implication={lang === "en" ? "If you correct the book later, this card does not rewrite itself." : "Si corriges el libro después, esta tarjeta no se reescribe."}
    label={lang === "en" ? "What this card means" : "Qué significa esta tarjeta"}
  /></span>;

  if (card.kind === "year-cover") return <article className="lg2-card lg2-year-cover" data-log-card={card.id}>
    <i className="lg2-frame" aria-hidden/>
    <YearScene points={card.points ?? []} lang={lang}/>
    <div className="lg2-year-body"><h3>{card.title[lang]}</h3><p className="lg2-year-no">{card.label?.[lang]}</p>
      {card.story&&<div className="lg2-story"><i/><p>{card.story[lang]}</p></div>}<p className="lg2-colophon">{lang==="en"?"Twelve months, counted only once.":"Doce meses, contados una sola vez."}</p>
      <div style={{marginTop:"auto"}}><Foot countedOn={countedOn} lang={lang}/></div>
    </div>
  </article>;

  const figure = card.figureText?.[lang] ?? (card.figure != null ? money(card.figure) : "");
  const noRows = (card.kind==="price" && card.facts?.scope!=="month") || ["top-spend","memberships","accounts","rank","month-compare","year-compare","unspent","loans"].includes(card.kind);
  return <article className="lg2-card" data-log-card={card.id}>
    <i className="lg2-frame" aria-hidden/>
    <Stars/>
    <div className="lg2-head"><span className="lg2-seal"><Icon aria-hidden/></span><h3 className={card.title[lang].length > 21 ? "is-huge" : card.title[lang].length > 17 ? "is-long" : ""}>{card.title[lang]}</h3>{help}</div>
    {card.kind === "month-cover" ? <>
      <p className="lg2-eyebrow">{card.label?.[lang]}</p><p className="lg2-quiet">{card.quiet?.[lang]}</p>
      {card.story&&<div className="lg2-story"><i/><p>{card.story[lang]}</p></div>}
    </> : <>
      {figure&&<p className={`lg2-figure${figure.length>13?" is-huge":figure.length>10?" is-long":""}`}>{figure}</p>}
      {card.label&&<p className="lg2-label">{card.label[lang]}</p>}
      {card.quiet&&<p className="lg2-quiet">{card.quiet[lang]}</p>}
      {!noRows&&<Rows card={card} money={money} lang={lang}/>}
    </>}
    <Visual card={card} money={money} lang={lang}/>
    <Foot countedOn={countedOn} lang={lang}/>
  </article>;
}

export function LogV2Series({ book, lang, label, fileStem, onClose }: {
  book: LogV2; lang: Lg2; label: string; fileStem: string; onClose: () => void;
}) {
  const [idx, setIdx] = useState(0);
  /* EL GESTO (Oscar, 2026-12-10): la tarjeta se desliza con el dedo,
     sigue la mano con una leve inclinacion, y al soltar vuela o
     vuelve con resorte. Los botones se quedan: el gesto suma. */
  const [drag, setDrag] = useState<{ x: number; live: boolean }>({ x: 0, live: false });
  const [enter, setEnter] = useState(0);
  const from = useRef<{ x: number; y: number; t: number } | null>(null);
  const go = (d: number) => setIdx((i) => { const n = Math.max(0, Math.min(book.cards.length - 1, i + d)); if (n !== i) setEnter(d); return n; });
  const swipe = {
    onPointerDown: (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest("button, a")) return; from.current = { x: e.clientX, y: e.clientY, t: Date.now() }; },
    onPointerMove: (e: React.PointerEvent) => { const f = from.current; if (!f) return; const dx = e.clientX - f.x;
      if (!drag.live && Math.abs(dx) < 8) return;
      if (Math.abs(e.clientY - f.y) > Math.abs(dx) * 1.4 && !drag.live) { from.current = null; return; }
      const edge = (idx === 0 && dx > 0) || (idx >= book.cards.length - 1 && dx < 0);
      setDrag({ x: edge ? dx * 0.32 : dx, live: true }); },
    onPointerUp: () => { const f = from.current; from.current = null; if (!f || !drag.live) { setDrag({ x: 0, live: false }); return; }
      const v = drag.x / Math.max(1, Date.now() - f.t);
      if (drag.x < -64 || v < -0.45) go(1); else if (drag.x > 64 || v > 0.45) go(-1);
      setDrag({ x: 0, live: false }); },
    onPointerCancel: () => { from.current = null; setDrag({ x: 0, live: false }); },
  };
  const stageRef = useRef<HTMLDivElement>(null);
  const card = book.cards[Math.min(idx, book.cards.length - 1)];
  if (!card) return null;
  const last = idx >= book.cards.length - 1;
  const download = () => {
    const node = stageRef.current?.querySelector<HTMLElement>("[data-log-card]");
    if (node) void downloadVisibleLogCard(node, `${fileStem}-${idx + 1}-${card.id}.png`).catch((error) => {
      console.error("Bitácora: no se pudo descargar la tarjeta", error);
      (window as unknown as Record<string, unknown>).__logDownloadError = String(error);
    });
  };
  return createPortal(
    <div className="lg-scrim" data-anchor="log-series-v2" role="dialog" aria-modal="true" aria-label={label}>
      <div className="lg-frame">
        <header className="lg-head">
          <div className="lg-segments" aria-hidden>
            {book.cards.map((c, i) => <span key={c.id} className={`lg-seg${i <= idx ? " is-done" : ""}`} />)}
          </div>
          <div className="lg-head-row">
            <span className="lg-count">{idx + 1} / {book.cards.length}</span>
            <span className="lg-year">{label}</span>
            <span className="lg-head-actions">
              <button type="button" className="icon-btn" aria-label={lang === "en" ? "Download this card" : "Descargar esta tarjeta"} onClick={download}>
                <Download className="size-4" aria-hidden />
              </button>
              <button type="button" className="icon-btn" aria-label={lang === "en" ? "Exit" : "Salir"} onClick={onClose}>
                <X className="size-4" aria-hidden />
              </button>
            </span>
          </div>
        </header>
        <div className="lg-stage">
          <div className="lg-main" ref={stageRef} {...swipe} style={{ touchAction: "pan-y" }}>
            <div key={card.id} className={`lg-swipe${enter > 0 ? " from-right" : enter < 0 ? " from-left" : ""}${drag.live ? " is-drag" : ""}`}
              style={{ transform: drag.x ? `translateX(${drag.x}px) rotate(${drag.x / 46}deg)` : undefined }}>
              <LogV2CardView card={card} currency={book.currency} countedOn={book.countedOn} lang={lang} />
            </div>
            <div className="lg-nav">
              <button type="button" className="lg-nav-btn" disabled={idx === 0} onClick={() => go(-1)} aria-label={lang === "en" ? "Previous" : "Anterior"}>
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <span />
              {last
                ? <button type="button" className="lg-nav-done" onClick={onClose}>{lang === "en" ? "See it another day" : "Verla otro día"}</button>
                : <button type="button" className="lg-nav-btn" onClick={() => go(1)} aria-label={lang === "en" ? "Next" : "Siguiente"}>
                    <ChevronRight className="size-4" aria-hidden />
                  </button>}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
