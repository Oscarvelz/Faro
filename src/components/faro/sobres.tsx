import { useEffect, useMemo, useRef, useState } from "react";
import {
  Archive, ArrowLeftRight, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, History, Lightbulb, Pencil, Plus, RotateCcw, Split, Trash2, X,
} from "lucide-react";
import { useFaro } from "./provider";
import { useLayer } from "@/lib/manual/back";
import { dateFmt } from "@/lib/faro/datefmt";
import { Hint } from "./hint";
import { ListPick, PiecePlate, PickSheet } from "./fit-pick";
import { movePartToCategory, moveSubToPart } from "@/lib/faro/mover";
import { categoryColor, subColorFor } from "@/lib/faro/colors";
import { namedIconFor, subIconFor } from "@/lib/faro/faces";
import { roleOf } from "@/lib/faro/engine";
import { formatMoney, parseAmount } from "@/lib/faro/money";
import { todayIso } from "@/lib/faro/loans";
import {
  archivedEnvelopesOf, closedEnvelopesOf, copyAsBase, envelopeEventsOf, envelopeFigure, envelopesOf,
  eventPhrase, liveEnvelopesOf, makeEvent, newEnvelopeId, originSpentByPart, sealClose, sealDueEnvelopes,
  suggestedAmount, tieConflict, untieDead,
  type EnvelopeFigure, type PartFigure,
} from "@/lib/faro/sobre";
import type { Currency, Envelope, EnvelopeEvent, EnvelopePart, EnvelopeSub, EnvelopeTie, Lang, LedgerState } from "@/lib/faro/types";
import "./budgets.css";
import "./sobres.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

/* LOS SOBRES (1.3.948) — las superficies de la pieza. Diseño de
 * registro: ~/workspace/faro-sobres/diseno.md. Todas leen LA MISMA
 * cuenta (sobre.ts, envelopeFigure) y escriben con el mismo gesto:
 * tocar la cifra, escribir y salir, con su evento en el registro.
 * Ninguna superficie nace si la pieza no tiene nada que decir en ella,
 * salvo la puerta de crear, que vive en la chip de Presupuestos. */

export const envelopeColor = (id: string): string => {
  const palette = ["#c98a4b", "#7aa2c4", "#8fb9a6", "#b48ec7", "#d08a7a", "#7fb3b0"];
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return palette[h % palette.length];
};

/** El nombre acortado por texto, nunca con puntos (clase 10): corta
 * en la última palabra que cabe; sin hueco, corta la palabra. */
export const shortName = (name: string, max = 20): string => {
  if (name.length <= max) return name;
  const cut = name.slice(0, max);
  const sp = cut.lastIndexOf(" ");
  return (sp >= 8 ? cut.slice(0, sp) : cut).trim();
};

const pad2 = (n: number) => String(n).padStart(2, "0");
export const monthRangeOf = (iso: string): { from: string; to: string } => {
  const y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7));
  const last = new Date(y, m, 0).getDate();
  return { from: `${y}-${pad2(m)}-01`, to: `${y}-${pad2(m)}-${pad2(last)}` };
};
const addDays = (iso: string, n: number): string => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};
const daysBetween = (a: string, b: string): number =>
  Math.round((Date.parse(`${b}T12:00:00`) - Date.parse(`${a}T12:00:00`)) / 86400000);
const fmtDay = (lang: string, iso: string): string =>
  dateFmt(lang === "en" ? "en-US" : "es-NI", { day: "numeric", month: "short" }).format(new Date(`${iso.slice(0, 10)}T12:00:00`)).replace(".", "");
const fmtRange = (lang: string, from: string, to: string): string =>
  from === to ? fmtDay(lang, from) : `${fmtDay(lang, from)} – ${fmtDay(lang, to)}`;
/* ---------- el calendario de la casa ----------
 * El selector gris del sistema queda vetado (Oscar, 1.3.958):
 * las fechas de los sobres se eligen en un calendario con el
 * vestido de Faro, en ventana centrada como manda la casa. */
export function SobDateField({ value, onChange, anchor, marks }: { value: string; onChange: (iso: string) => void; anchor?: string; marks?: Map<string, string[]> }) {
  const { lang } = useFaro();
  const [open, setOpen] = useState(false);
  const [peeked, setPeeked] = useState<string | null>(null);
  const [cursor, setCursor] = useState(value.slice(0, 7));
  const today = todayIso();
  const cy = Number(cursor.slice(0, 4)), cm = Number(cursor.slice(5, 7));
  const firstDow = new Date(`${cursor}-01T12:00:00`).getDay();
  const lead = lang === "es" ? (firstDow + 6) % 7 : firstDow;
  const daysInMonth = new Date(cy, cm, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${cursor}-${pad2(i + 1)}`),
  ];
  const monthName = dateFmt(lang === "en" ? "en-US" : "es-NI", { month: "long", year: "numeric" }).format(new Date(`${cursor}-01T12:00:00`));
  const move = (d: number) => {
    const dt = new Date(cy, cm - 1 + d, 1);
    setCursor(`${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}`);
    setPeeked(null);
  };
  /* EL TOQUE EN UN DÍA MARCADO (Oscar, 2026-12-24): el primer
   * toque no fija el día: dice qué categoría se mide ahí, para
   * que la coincidencia se elija sabiendo. El segundo toque en el
   * mismo día lo fija. Sin marcas, el toque fija como siempre. */
  const pickDay = (iso: string) => {
    if (marks && marks.has(iso) && peeked !== iso) { setPeeked(iso); return; }
    onChange(iso);
    setOpen(false);
    setPeeked(null);
  };
  /* SALIR DEL CALENDARIO SIN ELEGIR (Oscar, 2026-12-24): «se
   * siente como una prisión: si toco afuera me debería dejar
   * afuera, pero me obliga a tocar una fecha». La causa, medida
   * en el banco: el campo vive dentro de un <label> y el click
   * sobre el scrim se reenviaba por defecto al botón del campo,
   * que reabría el calendario en el mismo toque; el scrim ya
   * lleva su preventDefault. Y el cierre además va por la vía
   * probada de la casa, la misma de la nota de la luciérnaga:
   * pointerdown en captura, fuera del calendario y de mi botón.
   * El botón de atrás del teléfono cierra el calendario
   * primero, como capa que es. */
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const el = e.target as Element;
      /* Dentro del calendario o de MI botón no se cierra; el
       * botón de la OTRA fecha sí cierra este (el suyo abre el
       * propio con su click): dos calendarios nunca conviven. */
      if (el.closest(".sob-cal") || (btnRef.current && btnRef.current.contains(el))) return;
      setOpen(false);
      setPeeked(null);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [open ]);
  useLayer(open, () => { setOpen(false); setPeeked(null); });
  const week = lang === "es" ? ["L", "M", "X", "J", "V", "S", "D"] : ["S", "M", "T", "W", "T", "F", "S"];
  return (
    <>
      <button ref={btnRef} type="button" className="field sob-date-btn" data-anchor={anchor} onClick={() => { setCursor(value.slice(0, 7)); setPeeked(null); setOpen(true); }}>
        <span>{fmtDay(lang, value)} {value.slice(0, 4)}</span>
        <CalendarDays aria-hidden />
      </button>
      {open ? (
        <div className="sob-scrim" role="presentation" onClick={(e) => { /* El preventDefault importa: el campo vive dentro de un <label> y el click sobre el scrim, al ser su acción por defecto, se reenviaba al botón del campo y REABRÍA el calendario en el mismo toque (la prisión de Oscar, 2026-12-24). */ e.preventDefault(); setOpen(false); setPeeked(null); }}>
          <div className="sob-cal" role="dialog" aria-modal="true" data-anchor="sobre-cal" onClick={(e) => e.stopPropagation()}>
            <div className="sob-cal-head">
              <button type="button" className="sob-x" aria-label={L(lang, "Mes anterior", "Previous month")} onClick={() => move(-1)}><ChevronLeft aria-hidden /></button>
              <strong className="sob-cal-title">{monthName}</strong>
              <button type="button" className="sob-x" aria-label={L(lang, "Mes siguiente", "Next month")} onClick={() => move(1)}><ChevronRight aria-hidden /></button>
            </div>
            <div className="sob-cal-week">{week.map((d, i) => <span key={i}>{d}</span>)}</div>
            <div className="sob-cal-grid">
              {cells.map((iso, i) => (iso === null
                ? <span key={i} />
                : <button key={i} type="button" className={`sob-cal-day num${iso === value ? " is-sel" : ""}${iso === today ? " is-today" : ""}${iso === peeked ? " is-peek" : ""}`} onClick={() => pickDay(iso)}>{Number(iso.slice(8))}{marks && marks.has(iso) ? <span className="sob-cal-dot" aria-hidden /> : null}</button>))}
            </div>
            {(() => {
              // LA CUENTA DEL MES Y EL DÍA TOCADO (Oscar,
              // 2026-12-24): sin toque, la línea cuenta cuántas
              // categorías se miden en el mes abierto; con un día
              // marcado tocado, la línea nombra la categoría de
              // ese día y avisa que otro toque lo fija.
              if (!marks) return null;
              if (peeked && marks.has(peeked)) {
                const ns = marks.get(peeked) ?? [];
                const d = Number(peeked.slice(8));
                const ord = d % 100 >= 11 && d % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][d % 10] ?? "th");
                // EL NOMBRE PROPIO VA SUBRAYADO (Oscar, 2026-12-24):
                // la categoría nombrada se subraya en la línea.
                const nameNodes = ns.flatMap((n, i) => [
                  i > 0 ? (i === ns.length - 1 ? L(lang, " y ", " and ") : ", ") : "",
                  <u key={`${n}-${i}`}>{n}</u>,
                ]);
                return lang === "en"
                  ? <p className="sob-cal-marks">{nameNodes} also reset{ns.length > 1 ? "" : "s"} on the {d}{ord}. Tap the day again to set it.</p>
                  : <p className="sob-cal-marks">El {d} también se {ns.length > 1 ? "reinician" : "reinicia"} {nameNodes}. Toca el día otra vez para fijarlo.</p>;
              }
              const names = new Set<string>();
              for (const [iso, ns] of marks) { if (iso.startsWith(cursor)) for (const n of ns) names.add(n); }
              if (names.size === 0) return null;
              return <p className="sob-cal-marks">{names.size === 1 ? L(lang, "1 categoría se mide en este mes", "1 category is measured this month") : L(lang, `${names.size} categorías se miden en este mes`, `${names.size} categories are measured this month`)}</p>;
            })()}
          </div>
        </div>
      ) : null}
    </>
  );
}

/* ---------- la atadura: codificación para el ListPick ---------- */

export const tieToKey = (tie: EnvelopeTie | undefined): string =>
  !tie ? "" : tie.kind === "cat" ? `cat:${tie.categoryId}` : `sub:${tie.subId}`;

export function keyToTie(state: LedgerState, key: string): EnvelopeTie | undefined {
  if (!key) return undefined;
  if (key.startsWith("cat:")) return { kind: "cat", categoryId: key.slice(4) };
  const subId = key.slice(4);
  const cat = state.structure.categories.find((c) => c.subs.some((s) => s.id === subId));
  return cat ? { kind: "sub", categoryId: cat.id, subId } : undefined;
}

/** Las opciones de atar: toda categoría que puede llevar cuenta de
 * gasto (el ahorro nunca, y la puerta lo dice) y sus subcategorías.
 * Las ocupadas se NOMBRAN con su sobre, nunca se esconden (regla 6):
 * elegir una ocupada no ata nada y la cerca lo dice en el sitio. */
export function TiePick({ state, lang, names, value, onChange, range, selfEnvelopeId, selfPartId, selfSubId, envCurrency, onSuggest, scopeCatId }: {
  state: LedgerState;
  lang: Lang;
  names: { cat: (id: string) => string; sub: (id: string) => string };
  value: EnvelopeTie | undefined;
  onChange: (tie: EnvelopeTie | undefined) => void;
  range: { from: string; to: string; envelopeId: string };
  selfEnvelopeId: string;
  selfPartId: string;
  selfSubId?: string;
  envCurrency: Currency;
  onSuggest?: (minor: number) => void;
  /** EL ALCANCE BAJO SU CATEGORÍA (1.3.962): cuando el sobre ya
   * vive bajo una categoría, sus partes se atan solo a las
   * subcategorías de ESA categoría (o quedan a mano): las partes
   * son el desglose de su categoría, no de cualquier otra. */
  scopeCatId?: string;
}) {
  const [warn, setWarn] = useState("");
  const options = useMemo(() => {
    const out: { id: string; label: string; mark?: React.ReactNode; group?: string }[] = [];
    for (const c of state.structure.categories) {
      if (roleOf(state.structure, c.id) === "savings") continue;
      if (!scopeCatId) {
        const catTie: EnvelopeTie = { kind: "cat", categoryId: c.id };
        const hit = tieConflict(state, range, catTie, { partId: selfPartId, subId: selfSubId });
        out.push({
          id: tieToKey(catTie),
          label: hit ? `${names.cat(c.id)} · ${L(lang, "en", "in")} «${hit.envelopeName}»` : names.cat(c.id),
          mark: <PiecePlate small color={categoryColor(c.id, c.color)} icon={namedIconFor(c)} />,
          group: c.group,
        });
      }
      if (scopeCatId && c.id !== scopeCatId) continue;
      for (const s of c.subs) {
        const subTie: EnvelopeTie = { kind: "sub", categoryId: c.id, subId: s.id };
        const hitSub = tieConflict(state, range, subTie, { partId: selfPartId, subId: selfSubId });
        out.push({
          id: tieToKey(subTie),
          label: hitSub ? `${names.cat(c.id)} · ${names.sub(s.id)} · ${L(lang, "en", "in")} «${hitSub.envelopeName}»` : `${names.cat(c.id)} · ${names.sub(s.id)}`,
          mark: <PiecePlate small color={subColorFor(state.structure, c.id, s.id)} icon={subIconFor(state.structure, c.id, s.id)} />,
          group: c.group,
        });
      }
    }
    return out;
  }, [state, lang, names, range, selfPartId, selfSubId]);
  const suggestion = value ? suggestedAmount(state, value, envCurrency, range.from, range.to) : null;
  return (
    <div className="sob-tie">
      <ListPick
        test="sobre-tie"
        sheetTest="sobre-tie-sheet"
        title={L(lang, "Atar a", "Tie to")}
        value={tieToKey(value)}
        none={L(lang, "A mano", "By hand")}
        placeholder={L(lang, "A mano", "By hand")}
        groups={[{ id: "fixed", label: L(lang, "Fijos", "Fixed") }, { id: "variable", label: L(lang, "Variables", "Variable") }]}
        options={options}
        onChange={(key) => {
          const tie = keyToTie(state, key);
          if (tie) {
            const hit = tieConflict(state, range, tie, { partId: selfPartId, subId: selfSubId });
            if (hit) {
              setWarn(L(lang, `Ya vive en «${hit.envelopeName}», en el tipo «${hit.partName}».`, `It already lives in "${hit.envelopeName}", in the type "${hit.partName}".`));
              return;
            }
          }
          setWarn("");
          onChange(tie);
        }}
      />
      {warn ? <p className="sob-warn">{warn}</p> : null}
      {suggestion !== null && onSuggest ? (
        <button type="button" className="sob-suggest" data-anchor="sobre-suggest" onClick={() => onSuggest(suggestion)}>
          {L(lang, "Sugerido", "Suggested")}: {formatMoney(suggestion, envCurrency, lang)}
        </button>
      ) : null}
    </div>
  );
}

/* Las frases del registro viven en el motor (sobre.ts, eventPhrase):
 * el hecho se compone al leer, con las mismas palabras en la tarjeta
 * y en la boca del Asesor. */

/** El pliegue «Cambios»: burbujas de dos líneas con oficio — fecha y
 * hecho arriba, las cifras juntas abajo. Sin gráficos (regla 9). */
export function CambiosFold({ state, env, lang }: { state: LedgerState; env: Envelope; lang: Lang }) {
  const [all, setAll] = useState(false);
  const events = envelopeEventsOf(state).filter((e) => e.envelopeId === env.id).slice().reverse();
  if (!events.length && !env.close) return null;
  const shown = all ? events : events.slice(0, 5);
  return (
    <div className="sob-changes">
      <div className="sob-changes-head">
        <History aria-hidden />
        <span>{L(lang, "Cambios", "Changes")}</span>
      </div>
      {shown.map((ev) => {
        const p = eventPhrase(ev, lang);
        return (
          <div key={ev.id} className="sob-change">
            <p className="sob-change-fact"><span className="sob-change-date">{fmtDay(lang, ev.at)}</span>{p.fact}</p>
            {p.figures ? <p className="sob-change-figs num">{p.figures}</p> : null}
          </div>
        );
      })}
      {!all && events.length > 5 ? (
        <button type="button" className="sob-more" onClick={() => setAll(true)}>{L(lang, `Ver todos (${events.length})`, `See all (${events.length})`)}</button>
      ) : null}
      {env.close ? (
        <div className="sob-change is-seal">
          <p className="sob-change-fact"><span className="sob-change-date">{fmtDay(lang, env.close.closedAt)}</span>{L(lang, "Resumen del cierre", "Closing summary")}</p>
          <p className="sob-change-figs num">
            {L(lang, "Gastado", "Spent")} {formatMoney(env.close.spentMinor, env.currency, lang)} {L(lang, "de", "of")} {formatMoney(env.close.totalMinor, env.currency, lang)}
          </p>
        </div>
      ) : null}
    </div>
  );
}

/* EL TOPE DEL PLAN (Oscar, 2026-12-23): 10 tipos por plan y
 * 10 clases por tipo. No es una jaula: es el punto donde el
 * desglose deja de leerse. Al llegar, la puerta de añadir se
 * retira y en su lugar la recomendación: al tope de tipos,
 * desglosar con clases; al tope de clases, un plan nuevo. El
 * Manual lo dice en voz alta, junto a «Dos pisos y no más». */
export const MAX_PARTS = 10;
export const MAX_SUBS = 10;

/* ---------- la pantalla de crear: una sola visita ---------- */

type PartDraft = { id: string; name: string; amount: string; tie?: EnvelopeTie; originSpent?: number | null; subs?: EnvelopeSub[] };

export function SobreCreateSheet({ origin, birthKind, onClose, editing, onCreated }: {
  origin?: Envelope;
  birthKind: "created" | "restored";
  onClose: () => void;
  /** El modo de editar (1.3.958): la misma hoja abre sobre un
   * sobre vivo y guarda sus cambios con sus eventos. */
  editing?: Envelope;
  /** Aviso de guardado (Oscar, 2026-12-24): la hoja llama esto
   * solo cuando cierra PORQUE guardó (crear o editar), nunca al
   * cancelar; quien la abrió decide así a dónde cae cada salida:
   * cancelar vuelve a donde estaba, guardar cae en la vista. */
  onCreated?: () => void;
}) {
  const { session, lang, names, commit, confirm, openManual } = useFaro();
  /* La hoja es una capa: el botón de atrás del teléfono la
   * cierra un paso, como las demás hojas de la casa (Oscar,
   * 2026-12-24: «ir para atrás debería naturalmente cerrarla»). */
  useLayer(true, onClose);
  const state = session?.ledger ?? null;
  const today = todayIso();
  const base = useMemo(() => {
    if (!origin) return null;
    const dur = Math.max(0, daysBetween(origin.from, origin.to));
    return copyAsBase(origin, today, addDays(today, dur));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin]);
  const [name, setName] = useState(editing?.name ?? base?.name ?? "");
  const [total, setTotal] = useState(editing ? String(editing.totalMinor / 100) : base ? String(base.totalMinor / 100) : "");
  const [currency, setCurrency] = useState<Currency>(editing?.currency ?? base?.currency ?? (state?.settings.display ?? "USD"));
  const [from, setFrom] = useState(editing?.from ?? base?.from ?? monthRangeOf(today).from);
  const [to, setTo] = useState(editing?.to ?? base?.to ?? monthRangeOf(today).to);
  const [parts, setParts] = useState<PartDraft[]>(() => {
    if (editing) return editing.parts.map((p) => ({ id: p.id, name: p.name, amount: String(p.amountMinor / 100), tie: p.tie, subs: p.subs }));
    if (base && state) {
      const spent = originSpentByPart(state, origin!);
      return base.parts.map((p, i) => ({ id: p.id, name: p.name, amount: String(p.amountMinor / 100), tie: p.tie, originSpent: spent.get(origin!.parts[i].id) ?? null }));
    }
    return [{ id: newEnvelopeId(), name: "", amount: "" }];
  });
  const [fenceMsg, setFenceMsg] = useState("");
  /* LA CATEGORÍA DEL SOBRE (1.3.962, orden de Oscar): el sobre
   * nace bajo una categoría elegida o creada en esta misma hoja, y
   * la sigue de dos maneras: su TOTAL (una sola parte atada a la
   * categoría, con la cuenta de siempre) o POR PARTES (el desglose
   * en las subcategorías de esa categoría, en dos pisos). */
  const esTotalDe = (e: Envelope | null | undefined): boolean =>
    !!e?.categoryId && e.parts.length === 1 && e.parts[0].tie?.kind === "cat" && e.parts[0].tie.categoryId === e.categoryId;
  const [catId, setCatId] = useState(editing?.categoryId ?? base?.categoryId ?? "");
  const [mode, setMode] = useState<"total" | "partes">(esTotalDe(editing ?? base) || (!editing && !base) ? "total" : "partes");
  /* EL DIAGRAMA DE LOS DOS MODOS, TRAS EL ICONO DE AYUDA
   * (Oscar, 2026-12-24, su forma final de esa noche): el icono
   * pequeño tras el rótulo «Cómo cuenta el plan» abre la
   * ventana del dibujo — los dos modos explicados en figura,
   * SIN selección marcada: solo dice qué significa cada
   * selección de abajo — y la ventana lleva su puerta al
   * Manual. Su primera forma (salir sola una vez al día al
   * elegir un modo) quedó sustituida por esta la misma noche. */
  const [modesOpen, setModesOpen] = useState(false);
  const [newCatOpen, setNewCatOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatGroup, setNewCatGroup] = useState<"fixed" | "variable">("variable");
  if (!state) return null;
  const totalMinor = parseAmount(total) ?? 0;
  const catOptions = state.structure.categories
    .filter((c) => roleOf(state.structure, c.id) !== "savings")
    .map((c) => ({ id: c.id, label: names.cat(c.id), group: c.group, mark: <PiecePlate small color={categoryColor(c.id, c.color)} icon={namedIconFor(c)} /> }));
  const addCategory = () => {
    const nm = newCatName.trim();
    if (!nm) return;
    const id = `c-${newEnvelopeId().slice(0, 8)}`;
    commit((s) => ({ ...s, structure: { ...s.structure, categories: [...s.structure.categories, { id, nameKey: "", customName: nm, icon: "Circle", hidden: false, order: 99, group: newCatGroup, role: "", subs: [] }] } }), nm);
    setCatId(id);
    setNewCatName("");
    setNewCatOpen(false);
  };
  const allocated = mode === "total" && catId ? totalMinor : parts.reduce((acc, p) => acc + (parseAmount(p.amount) ?? 0), 0);
  const unassigned = totalMinor - allocated;
  const setPart = (id: string, patch: Partial<PartDraft>) => setParts((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const save = () => {
    const cleanName = name.trim();
    if (!cleanName || totalMinor <= 0 || from > to) return;
    if (!editing && !catId) return;
    // Seguir el TOTAL: el sobre nace con una sola parte atada a su
    // categoría por el total entero — la cuenta de siempre la sigue
    // sin código nuevo. Seguir POR PARTES: el desglose de la hoja.
    const envParts: EnvelopePart[] = mode === "total" && catId
      ? [{
          id: (editing ?? base)?.parts.find((p) => p.tie?.kind === "cat" && p.tie.categoryId === catId)?.id ?? newEnvelopeId(),
          name: names.cat(catId),
          amountMinor: totalMinor,
          tie: { kind: "cat", categoryId: catId },
          subs: [],
        }]
      : parts
        .filter((p) => p.name.trim() || (parseAmount(p.amount) ?? 0) > 0 || p.tie)
        .map((p) => ({
          id: p.id,
          name: p.name.trim() || (p.tie ? (p.tie.kind === "cat" ? names.cat(p.tie.categoryId) : names.sub(p.tie.subId)) : ""),
          amountMinor: Math.max(0, parseAmount(p.amount) ?? 0),
          tie: p.tie,
          subs: p.subs ?? [],
        }));
    // La cerca de solapes corre sobre el candidato entero antes de
    // crear nada: cada atadura contra el libro y contra sus hermanas.
    const candidate: Envelope = { id: editing?.id ?? base?.id ?? newEnvelopeId(), name: cleanName, categoryId: catId || undefined, totalMinor, currency: editing?.currency ?? currency, from, to, state: "live", bornFrom: editing?.bornFrom ?? origin?.id, parts: envParts };
    let sim: LedgerState = { ...state, envelopes: editing ? envelopesOf(state).map((e) => (e.id === editing.id ? candidate : e)) : [...envelopesOf(state), candidate] };
    for (const p of envParts) {
      if (!p.tie) continue;
      const hit = tieConflict(sim, { from, to, envelopeId: candidate.id }, p.tie, { partId: p.id });
      if (hit) { setFenceMsg(L(lang, `«${p.name}» no puede atarse: ya vive en «${hit.envelopeName}», en la parte «${hit.partName}».`, `"${p.name}" cannot be tied: it already lives in "${hit.envelopeName}", in the part "${hit.partName}".`)); return; }
    }
    sim = sim; // (la simulación solo sirvió a la cerca)
    if (editing) {
      // El guardado de la edición: cada cambio con su evento, en un
      // solo commit; sin cambios, la hoja se cierra sin tocar el libro.
      const evs: EnvelopeEvent[] = [];
      if (candidate.name !== editing.name) evs.push(makeEvent(candidate, "renamed", { at: today, fromName: editing.name, toName: candidate.name }));
      if (candidate.categoryId && candidate.categoryId !== editing.categoryId) evs.push(makeEvent(candidate, "category", { at: today, toName: names.cat(candidate.categoryId) }));
      if (candidate.totalMinor !== editing.totalMinor) evs.push(makeEvent(candidate, "total", { at: today, fromMinor: editing.totalMinor, toMinor: candidate.totalMinor }));
      if (candidate.from !== editing.from || candidate.to !== editing.to) evs.push(makeEvent(candidate, "dates", { at: today, toName: `${candidate.from}/${candidate.to}` }));
      const before = new Map(editing.parts.map((p) => [p.id, p]));
      const after = new Map(candidate.parts.map((p) => [p.id, p]));
      for (const p of candidate.parts) if (!before.has(p.id)) evs.push(makeEvent(candidate, "part-added", { at: today, partId: p.id, partName: p.name }));
      for (const p of editing.parts) if (!after.has(p.id)) evs.push(makeEvent(candidate, "part-removed", { at: today, partId: p.id, partName: p.name }));
      for (const p of candidate.parts) {
        const old = before.get(p.id);
        if (!old) continue;
        if (p.name !== old.name) evs.push(makeEvent(candidate, "renamed", { at: today, partId: p.id, partName: p.name, fromName: old.name, toName: p.name }));
        if (p.amountMinor !== old.amountMinor) evs.push(makeEvent(candidate, "amount", { at: today, partId: p.id, partName: p.name, fromMinor: old.amountMinor, toMinor: p.amountMinor }));
        if (tieToKey(p.tie) !== tieToKey(old.tie)) evs.push(makeEvent(candidate, "tie", { at: today, partId: p.id, partName: p.name }));
      }
      if (evs.length) {
        commit((s) => ({
          ...s,
          envelopes: envelopesOf(s).map((e) => (e.id === editing.id ? candidate : e)),
          envelopeEvents: [...envelopeEventsOf(s), ...evs],
        }), cleanName);
      }
      onCreated?.();
      onClose();
      return;
    }
    commit((s) => ({
      ...s,
      envelopes: [...envelopesOf(s), candidate],
      envelopeEvents: [...envelopeEventsOf(s), makeEvent(candidate, birthKind, { at: today })],
    }), cleanName);
    onCreated?.();
    onClose();
  };
  return (
    <div className="sob-scrim" role="presentation" onClick={onClose}>
      <div className="sob-sheet" role="dialog" aria-modal="true" data-anchor="sobre-create" onClick={(e) => e.stopPropagation()}>
        <div className="sob-sheet-head is-create">
          <h2 className="serif">{editing ? L(lang, "Editar el plan", "Edit the plan") : origin ? L(lang, "Usar como base", "Use as a base") : L(lang, "Crear un plan", "Create a plan")}</h2>
          {/* La ayuda junto a la cabecera, no en la esquina: en la
           * esquina la tapan los botones flotantes (Oscar, 1.3.958). */}
          <Hint topic="sobres" />
          <button type="button" className="sob-x" aria-label={L(lang, "Cerrar", "Close")} onClick={onClose}><X aria-hidden /></button>
        </div>
        <div className="sob-sheet-body">
          <label className="label">
            <span className="lab-head">{L(lang, "Nombre", "Name")}</span>
            <input className="field" data-anchor="sobre-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={L(lang, "Vacaciones", "Vacation")} />
          </label>
          {/* LA CATEGORÍA (1.3.962): el sobre vive bajo ella; se
           * elige de la lista o se crea en esta misma hoja. */}
          <div className="label">
            <span className="lab-head">{L(lang, "Categoría", "Category")}</span>
            <ListPick
              test="sobre-cat"
              sheetTest="sobre-cat-sheet"
              title={L(lang, "Categoría", "Category")}
              value={catId}
              onChange={setCatId}
              groups={[{ id: "fixed", label: L(lang, "Fijos", "Fixed") }, { id: "variable", label: L(lang, "Variables", "Variable") }]}
              options={catOptions}
            />
            {newCatOpen ? (
              <div className="sob-newcat">
                <span className="bud-add-line">
                  <input className="field" data-anchor="sobre-newcat-name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder={L(lang, "Nombre de la categoría", "Category name")} />
                  <span className="bud-add-curs" role="group" aria-label={L(lang, "Grupo", "Group")}>
                    <button type="button" className={newCatGroup === "fixed" ? "is-on" : ""} onClick={() => setNewCatGroup("fixed")}>{L(lang, "Fija", "Fixed")}</button>
                    <button type="button" className={newCatGroup === "variable" ? "is-on" : ""} onClick={() => setNewCatGroup("variable")}>{L(lang, "Variable", "Variable")}</button>
                  </span>
                </span>
                <span className="bud-add-actions">
                  <button type="button" className="bud-quiet-btn" onClick={() => setNewCatOpen(false)}>{L(lang, "Cancelar", "Cancel")}</button>
                  <button type="button" className="bud-chip-cta" data-anchor="sobre-newcat-add" disabled={!newCatName.trim()} onClick={addCategory}>{L(lang, "Añadir", "Add")}</button>
                </span>
              </div>
            ) : (
              <button type="button" className="sob-add-line" data-anchor="sobre-newcat-door" onClick={() => setNewCatOpen(true)}>
                <Plus aria-hidden />{L(lang, "Crear una categoría", "Create a category")}
              </button>
            )}
          </div>
          <div className="label">
            <span className="sob-mode-head">
              <span className="lab-head">{L(lang, "Cómo cuenta el plan", "How the plan counts it")}</span>
              <button type="button" className="ftip-btn sob-modes-btn" data-anchor="sobre-modos-door" aria-label={L(lang, "Qué significa cada modo, en un dibujo", "What each mode means, in a drawing")} onClick={() => setModesOpen(true)}><CircleHelp aria-hidden /></button>
            </span>
            <span className="sob-mode" role="group" aria-label={L(lang, "Cómo cuenta el plan", "How the plan counts it")}>
              <button type="button" data-anchor="sobre-mode-total" className={mode === "total" ? "is-on" : ""} onClick={() => setMode("total")}>{L(lang, "El total", "The total")}</button>
              <button type="button" data-anchor="sobre-mode-partes" className={mode === "partes" ? "is-on" : ""} onClick={() => setMode("partes")}>{L(lang, "Por tipos", "By types")}</button>
            </span>
          </div>
          <div className="sob-two">
            <label className="label">
              <span className="lab-head">{L(lang, "Total", "Total")}</span>
              <span className="bud-add-line">
                <input className="field num" data-anchor="sobre-total" inputMode="decimal" value={total} onChange={(e) => setTotal(e.target.value)} placeholder="0.00" />
                <span className="bud-add-curs" role="group" aria-label={L(lang, "Moneda", "Currency")}>
                  <button type="button" className={currency === "USD" ? "is-on" : ""} disabled={!!editing} onClick={() => setCurrency("USD")}>$</button>
                  <button type="button" className={currency === "NIO" ? "is-on" : ""} disabled={!!editing} onClick={() => setCurrency("NIO")}>C$</button>
                </span>
              </span>
            </label>
            <label className="label">
              <span className="lab-head">{L(lang, "Fechas", "Dates")}</span>
              <span className="sob-dates">
                <SobDateField value={from} onChange={setFrom} anchor="sobre-from" />
                <SobDateField value={to} onChange={setTo} anchor="sobre-to" />
              </span>
            </label>
          </div>
          {editing ? <p className="sob-note">{L(lang, "La moneda es la del nacimiento del plan y no cambia.", "The currency is the plan's birth currency and does not change.")}</p> : null}
          {mode === "total" ? (
            <div className="bud-context">
              <span className="bud-context-ico" aria-hidden><Lightbulb /></span>
              <p>{catId
                ? L(lang, `El plan sigue el gasto entero de «${names.cat(catId)}» entre sus fechas.`, `The plan follows all the spending of "${names.cat(catId)}" between its dates.`)
                : L(lang, "Elige primero la categoría: el plan sigue su gasto entero entre sus fechas.", "Pick the category first: the plan follows all its spending between its dates.")}</p>
            </div>
          ) : null}
          {mode === "partes" ? (
          <div className="sob-parts">
            {parts.map((p) => (
              <div key={p.id} className="sob-part-row">
                <div className="sob-part-line">
                  <input className="field sob-part-name" value={p.name} onChange={(e) => setPart(p.id, { name: e.target.value })} placeholder={L(lang, "Nombre del tipo", "Type name")} />
                  <input className="field num sob-part-amt" inputMode="decimal" value={p.amount} onChange={(e) => setPart(p.id, { amount: e.target.value })} placeholder="0.00" />
                  <button type="button" className="sob-x" aria-label={L(lang, "Quitar el tipo", "Remove the type")} onClick={() => {
                    /* Quitar un tipo pasa por la ventanita en TODAS
                     * partes (orden de Oscar, 2026-12-20), también en
                     * esta hoja: al editar un plan vivo, esta X borra
                     * de verdad al guardar. */
                    const nm = p.name.trim();
                    confirm({
                      title: nm ? L(lang, `Quitar el tipo «${nm}»`, `Remove the type "${nm}"`) : L(lang, "Quitar el tipo", "Remove the type"),
                      body: L(lang, "El tipo sale del plan con sus clases.", "The type leaves the plan with its classes."),
                      yes: L(lang, "Quitar el tipo", "Remove the type"),
                      run: () => setParts((ps) => ps.filter((x) => x.id !== p.id)),
                    });
                  }}><X aria-hidden /></button>
                </div>
                <TiePick
                  state={state} lang={lang} names={names} value={p.tie}
                  onChange={(tie) => setPart(p.id, { tie })}
                  range={{ from, to, envelopeId: base?.id ?? "__nuevo__" }}
                  selfEnvelopeId={base?.id ?? "__nuevo__"} selfPartId={p.id}
                  envCurrency={currency}
                  scopeCatId={catId || undefined}
                  onSuggest={(minor) => setPart(p.id, { amount: String(minor / 100) })}
                />
                {p.originSpent !== undefined && p.originSpent !== null ? (
                  <button type="button" className="sob-suggest" onClick={() => setPart(p.id, { amount: String((p.originSpent ?? 0) / 100) })}>
                    {L(lang, "En el plan de origen se gastó", "The origin plan spent")} {formatMoney(p.originSpent, currency, lang)}
                  </button>
                ) : p.originSpent === null && origin ? (
                  <p className="sob-note">{L(lang, "En el origen era a mano: sin conteo.", "In the origin it was by hand: no count.")}</p>
                ) : null}
              </div>
            ))}
            {parts.length >= MAX_PARTS ? (
              <span className="sob-cap-note" data-anchor="sobre-cap-types-sheet"><Lightbulb aria-hidden />{L(lang, "Ya son 10 tipos, el máximo de un plan. Para desglosar más, crea clases dentro de un tipo.", "That is 10 types, a plan's most. To break down further, create classes inside a type.")}</span>
            ) : (
            <button type="button" className="sob-add-line" data-anchor="sobre-add-part" onClick={() => setParts((ps) => [...ps, { id: newEnvelopeId(), name: "", amount: "" }])}>
              <Plus aria-hidden />{L(lang, "Añadir otro tipo", "Add another type")}
            </button>
            )}
          </div>
          ) : null}
          {fenceMsg ? <p className="sob-warn">{fenceMsg}</p> : null}
        </div>
        <div className="sob-sumrow num">
          <span className="sob-sum-cell"><span className="sob-sum-lab">{L(lang, "Total", "Total")}</span><b>{formatMoney(totalMinor, currency, lang)}</b></span>
          <span className="sob-sum-cell"><span className="sob-sum-lab">{L(lang, "Repartido", "Allocated")}</span><b>{formatMoney(allocated, currency, lang)}</b></span>
          {unassigned >= 0
            ? <span className="sob-sum-cell"><span className="sob-sum-lab">{L(lang, "Sin repartir", "Unassigned")}</span><b>{formatMoney(unassigned, currency, lang)}</b></span>
            : <span className="sob-sum-cell is-over"><span className="sob-sum-lab">{L(lang, "Repartido de más por", "Over-allocated by")}</span><b>{formatMoney(-unassigned, currency, lang)}</b></span>}
        </div>
        <div className="sob-sheet-actions">
          <button type="button" className="bud-quiet-btn" onClick={onClose}>{L(lang, "Cancelar", "Cancel")}</button>
          <button type="button" className="bud-chip-cta" data-anchor="sobre-save" disabled={!name.trim() || totalMinor <= 0 || from > to || (!editing && !catId)} onClick={save}>
            {editing ? L(lang, "Guardar los cambios", "Save the changes") : origin ? L(lang, "Crear la copia", "Create the copy") : L(lang, "Crear el plan", "Create the plan")}
          </button>
        </div>
      </div>
      {modesOpen ? (
        <div className="sob-scrim" role="presentation" onClick={() => setModesOpen(false)}>
          <div className="sob-modes" role="dialog" aria-modal="true" data-anchor="sobre-modos" onClick={(e) => e.stopPropagation()}>
            <div className="sob-modes-head">
              <span className="sob-modes-ico"><Split aria-hidden /></span>
              <strong>{L(lang, "Dos maneras de contar", "Two ways to count")}</strong>
              <button type="button" className="sob-x" aria-label={L(lang, "Cerrar", "Close")} onClick={() => setModesOpen(false)}><X aria-hidden /></button>
            </div>
            <p className="sob-modes-plan">{L(lang, "Un plan «Vacaciones» de $1,000 sobre la categoría Viajes, de las dos maneras:", "A $1,000 “Vacation” plan on the Travel category, both ways:")}</p>
            <div className="sob-modes-panel">
              <span className="sob-modes-t">{L(lang, "Por su total", "By its total")}</span>
              <span className="sob-modes-bar"><i style={{ width: "72%" }} /></span>
              <p>{L(lang, "Cuenta todo el gasto de la categoría entre las fechas, sin desglose.", "It counts all of the category's spending between the dates, with no breakdown.")}</p>
            </div>
            <div className="sob-modes-panel">
              <span className="sob-modes-t">{L(lang, "Por tipos", "By types")}</span>
              <span className="sob-modes-row"><span>{L(lang, "Comida", "Food")} · $400</span><span className="sob-modes-bar"><i style={{ width: "40%" }} /></span></span>
              <span className="sob-modes-row"><span>{L(lang, "Hotel", "Hotel")} · $300</span><span className="sob-modes-bar"><i style={{ width: "30%" }} /></span></span>
              <span className="sob-modes-row"><span>{L(lang, "Gustos", "Treats")} · $300</span><span className="sob-modes-bar"><i style={{ width: "30%" }} /></span></span>
              <p>{L(lang, "Cada tipo cuenta su parte, y el plan suma sus tipos.", "Each type counts its share, and the plan adds up its types.")}</p>
            </div>
            <div className="sob-modes-acts">
              <button type="button" className="hint-more" data-anchor="sobre-modos-manual" onClick={() => { setModesOpen(false); openManual("sobres"); }}>{L(lang, "Más en el manual →", "More in the manual →")}</button>
              <button type="button" className="bud-chip-cta" data-anchor="sobre-modos-ok" onClick={() => setModesOpen(false)}>{L(lang, "Entendido", "Got it")}</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- la tarjeta de los dos caminos para borrar (§9) ---------- */

export function SobreDeleteCard({ env, onClose }: { env: Envelope; onClose: () => void }) {
  const { session, lang, commit } = useFaro();
  const state = session?.ledger ?? null;
  if (!state) return null;
  const fig = env.close ? null : envelopeFigure(state, env);
  const spent = env.close ? env.close.spentMinor : (fig?.spentMinor ?? 0);
  const today = todayIso();
  const archive = () => {
    commit((s) => {
      const cur = envelopesOf(s).find((e) => e.id === env.id);
      if (!cur) return s;
      const sealed = cur.state === "live" ? { ...cur, state: "archived" as const, close: sealClose(s, cur, today) } : { ...cur, state: "archived" as const };
      return {
        ...s,
        envelopes: envelopesOf(s).map((e) => (e.id === env.id ? sealed : e)),
        envelopeEvents: [...envelopeEventsOf(s), makeEvent(cur, "archived", { at: today })],
      };
    }, env.name);
    onClose();
  };
  const destroy = () => {
    commit((s) => ({
      ...s,
      envelopes: envelopesOf(s).filter((e) => e.id !== env.id),
      envelopeEvents: [...envelopeEventsOf(s), makeEvent(env, "deleted", { at: today })],
    }), env.name);
    onClose();
  };
  return (
    <div className="sob-scrim" role="presentation" onClick={onClose}>
      <div className="sob-sheet sob-fork" role="dialog" aria-modal="true" data-anchor="sobre-delete" onClick={(e) => e.stopPropagation()}>
        <div className="sob-sheet-head">
          <PiecePlate small color={envelopeColor(env.id)} icon="Split" />
          <h2 className="serif">{L(lang, `¿Qué quieres hacer con «${env.name}»?`, `What do you want to do with "${env.name}"?`)}</h2>
          <button type="button" className="sob-x" aria-label={L(lang, "Cerrar", "Close")} onClick={onClose}><X aria-hidden /></button>
        </div>
        <div className="sob-fork-tray">
          <div className="sob-fork-tray-head"><Archive aria-hidden /><h3>{L(lang, "Archivarlo", "Archive it")}</h3></div>
          <p>{L(lang, "Deja de contar y se guarda en el Archivo con su resumen. Vuelve como base de un plan nuevo cuando quieras.", "It stops counting and is kept in the Archive with its summary. It comes back as the base of a new plan whenever you want.")}</p>
          <button type="button" className="bud-quiet-btn" data-anchor="sobre-archive" onClick={archive}>{L(lang, "Archivar el plan", "Archive the plan")}</button>
        </div>
        <div className="sob-fork-center">
          <span className="sob-fork-center-name">{env.name}</span>
          <span className="sob-fork-center-figs num">
            {fmtRange(lang, env.from, env.to)} · {L(lang, "gastado", "spent")} {formatMoney(spent, env.currency, lang)} {L(lang, "de", "of")} {formatMoney(env.totalMinor, env.currency, lang)}
          </span>
        </div>
        <div className="sob-fork-tray">
          <div className="sob-fork-tray-head"><Trash2 aria-hidden /><h3>{L(lang, "Eliminarlo para siempre", "Delete it for good")}</h3></div>
          <p>{L(lang, "Se borra con sus tipos y sus montos, sin vuelta atrás; queda solo el registro de que existió.", "It is deleted with its types and amounts, with no way back; only the record that it existed remains.")}</p>
          <button type="button" className="bud-quiet-btn" data-anchor="sobre-destroy" onClick={destroy}>{L(lang, "Eliminar para siempre", "Delete for good")}</button>
        </div>
        <div className="sob-sheet-actions">
          <button type="button" className="bud-quiet-btn" onClick={onClose}>{L(lang, "Cancelar", "Cancel")}</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- el gesto de la casa: tocar la cifra, escribir y salir ---------- */

function TapAmount({ minor, currency, lang, onSave, anchor }: {
  minor: number; currency: Currency; lang: Lang; onSave: (minor: number) => void; anchor?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  if (!editing) {
    return (
      <button type="button" className="sob-amt num" data-anchor={anchor} onClick={() => { setText(String(minor / 100)); setEditing(true); }}>
        {formatMoney(minor, currency, lang)}
      </button>
    );
  }
  const done = (saveIt: boolean) => {
    const v = parseAmount(text);
    if (saveIt && v !== null && v >= 0 && v !== minor) onSave(v);
    setEditing(false);
  };
  return (
    <input
      className="field num sob-amt-in" autoFocus inputMode="decimal" value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => done(true)}
      onKeyDown={(e) => { if (e.key === "Enter") done(true); if (e.key === "Escape") done(false); }}
    />
  );
}

/* ---------- una parte, con su desglose ---------- */

function PartRow({ state, env, pf, lang, names, expanded, onToggle }: {
  state: LedgerState; env: Envelope; pf: PartFigure; lang: Lang;
  names: { cat: (id: string) => string; sub: (id: string) => string };
  expanded: boolean; onToggle: () => void;
}) {
  const { commit, confirm } = useFaro();
  const part = pf.part;
  const today = todayIso();
  const cat = part.tie ? state.structure.categories.find((c) => c.id === part.tie!.categoryId) : undefined;
  const color = part.tie
    ? part.tie.kind === "cat" ? categoryColor(part.tie.categoryId, cat?.color) : subColorFor(state.structure, part.tie.categoryId, part.tie.subId)
    : envelopeColor(env.id);
  const icon = part.tie ? (part.tie.kind === "cat" ? namedIconFor(cat!) : subIconFor(state.structure, part.tie.categoryId, part.tie.subId)) : "Split";
  const tieLabel = part.tie
    ? part.tie.kind === "cat" ? names.cat(part.tie.categoryId) : `${names.cat(part.tie.categoryId)} · ${names.sub(part.tie.subId)}`
    : L(lang, "A mano", "By hand");
  const pct = pf.spentMinor !== null && part.amountMinor > 0 ? Math.min(100, (pf.spentMinor / part.amountMinor) * 100) : 0;
  const [subName, setSubName] = useState("");
  const [subAmt, setSubAmt] = useState("");
  const [subTie, setSubTie] = useState<EnvelopeTie | undefined>(undefined);
  /* EL HILO DE LA CLASE (Oscar, 2026-12-23): el formulario de la
   * clase nueva cuelga del tipo por su hilo, fuera del cuerpo de
   * edición; y el nombre del tipo se edita en su cuerpo, con su
   * borrador sincronizado al nombre guardado. */
  const [addingSub, setAddingSub] = useState(false);
  const [nameDraft, setNameDraft] = useState(part.name);
  const [nameSeen, setNameSeen] = useState(part.name);
  if (part.name !== nameSeen) { setNameSeen(part.name); setNameDraft(part.name); }
  const savePartName = () => {
    const nm = nameDraft.trim();
    if (!nm) { setNameDraft(part.name); return; }
    if (nm === part.name) return;
    patchEnv(
      (e) => ({ ...e, parts: e.parts.map((p) => (p.id === part.id ? { ...p, name: nm } : p)) }),
      makeEvent(env, "renamed", { at: today, partId: part.id, partName: nm, fromName: part.name, toName: nm }),
      nm,
    );
  };
  const patchEnv = (fn: (e: Envelope) => Envelope, ev: EnvelopeEvent | null, label: string) =>
    commit((s) => ({
      ...s,
      envelopes: envelopesOf(s).map((e) => (e.id === env.id ? fn(e) : e)),
      envelopeEvents: ev ? [...envelopeEventsOf(s), ev] : envelopeEventsOf(s),
    }), label);
  const savePartAmount = (minor: number) => {
    if (minor === part.amountMinor) return;
    patchEnv(
      (e) => ({ ...e, parts: e.parts.map((p) => (p.id === part.id ? { ...p, amountMinor: minor } : p)) }),
      makeEvent(env, "amount", { at: today, partId: part.id, partName: part.name, fromMinor: part.amountMinor, toMinor: minor }),
      part.name,
    );
  };
  const saveSubAmount = (subId: string, subNameStr: string, old: number, minor: number) => {
    patchEnv(
      (e) => ({ ...e, parts: e.parts.map((p) => (p.id === part.id ? { ...p, subs: p.subs.map((x) => (x.id === subId ? { ...x, amountMinor: minor } : x)) } : p)) }),
      makeEvent(env, "sub-amount", { at: today, partId: part.id, partName: part.name, subId, subName: subNameStr, fromMinor: old, toMinor: minor }),
      subNameStr,
    );
  };
  const addSub = () => {
    const nm = subName.trim() || (subTie ? (subTie.kind === "cat" ? names.cat(subTie.categoryId) : names.sub(subTie.subId)) : "");
    const minor = parseAmount(subAmt) ?? 0;
    if (!nm || minor <= 0) return;
    if (part.subs.length >= MAX_SUBS) return;
    const sub = { id: newEnvelopeId(), name: nm, amountMinor: minor, tie: subTie };
    patchEnv(
      (e) => ({ ...e, parts: e.parts.map((p) => (p.id === part.id ? { ...p, subs: [...p.subs, sub] } : p)) }),
      makeEvent(env, "part-added", { at: today, partId: part.id, partName: nm, subId: sub.id, subName: nm, toMinor: minor }),
      nm,
    );
    setSubName(""); setSubAmt(""); setSubTie(undefined);
  };
  const removePart = () => {
    confirm({
      title: L(lang, `Quitar el tipo «${part.name}»`, `Remove the type "${part.name}"`),
      body: L(lang, "El tipo sale del plan con sus clases. El cambio queda en el registro.", "The type leaves the plan with its classes. The change stays in the record."),
      yes: L(lang, "Quitar el tipo", "Remove the type"),
      run: () => patchEnv(
        (e) => ({ ...e, parts: e.parts.filter((p) => p.id !== part.id) }),
        makeEvent(env, "part-removed", { at: today, partId: part.id, partName: part.name }),
        part.name,
      ),
    });
  };
  /* MOVER (orden de Oscar, 2026-12-20): el tipo o la clase se van a
   * otra categoría sin recrearlos; mover no pide ventana porque se
   * deshace moviendo de vuelta — la ventana es solo para el
   * nacimiento de un plan, que sí crea algo. */
  const [movePick, setMovePick] = useState(false);
  const [flyPop, setFlyPop] = useState(false);
  const [moveSubPick, setMoveSubPick] = useState<
    | { sub: EnvelopeSub; stage: "cat" }
    | { sub: EnvelopeSub; stage: "part"; destEnv: Envelope }
    | null
  >(null);
  const planOfCat = (catId: string) => liveEnvelopesOf(state).find((e) => e.categoryId === catId);
  const catMark = (c: (typeof state.structure.categories)[number]) => (
    <PiecePlate small color={categoryColor(c.id, c.color)} icon={namedIconFor(c)} />
  );
  const moveCatItems = state.structure.categories
    .filter((c) => {
      if (c.hidden || c.id === env.categoryId) return false;
      const p = planOfCat(c.id);
      return !p || p.currency === env.currency;
    })
    .map((c) => ({
      id: c.id,
      label: planOfCat(c.id) ? names.cat(c.id) : `${names.cat(c.id)} · ${L(lang, "sin plan", "no plan")}`,
      mark: catMark(c),
      color: categoryColor(c.id, c.color),
      group: c.group,
    }));
  const catGroups = [
    { id: "fixed", label: L(lang, "Fijos", "Fixed") },
    { id: "variable", label: L(lang, "Variables", "Variable") },
  ];
  const doMovePart = (catId: string) => {
    const go = () => {
      commit((s) => movePartToCategory(s, env.id, part.id, catId, names.cat(catId), today), part.name);
      setMovePick(false);
    };
    if (planOfCat(catId)) { go(); return; }
    confirm({
      title: L(lang, `Mover «${part.name}» a ${names.cat(catId)}`, `Move "${part.name}" to ${names.cat(catId)}`),
      body: L(lang, `${names.cat(catId)} no tiene plan: nace uno con las fechas de este plan, y el tipo llega con sus clases.`, `${names.cat(catId)} has no plan: one is born with this plan's dates, and the type arrives with its classes.`),
      yes: L(lang, "Mover", "Move"),
      run: go,
    });
  };
  const subDestCats = state.structure.categories.filter((c) => {
    if (c.hidden) return false;
    const p = planOfCat(c.id);
    if (!p || p.currency !== env.currency || p.parts.length === 0) return false;
    return p.id === env.id ? p.parts.length > 1 : true;
  });
  const removeSub = (subId: string, subNameStr: string) => {
    confirm({
      title: L(lang, `Quitar la clase «${subNameStr}»`, `Remove the class "${subNameStr}"`),
      body: L(lang, "La clase sale de su tipo. El cambio queda en el registro.", "The class leaves its type. The change stays in the record."),
      yes: L(lang, "Quitar la clase", "Remove the class"),
      run: () => patchEnv(
        (e) => ({ ...e, parts: e.parts.map((p) => (p.id === part.id ? { ...p, subs: p.subs.filter((x) => x.id !== subId) } : p)) }),
        makeEvent(env, "part-removed", { at: today, partId: part.id, partName: part.name, subId, subName: subNameStr }),
        subNameStr,
      ),
    });
  };
  return (
    <div className="sob-part" data-anchor="sobre-part">
      <div className="sob-part-top">
        <PiecePlate small color={color} icon={icon} />
        <button type="button" className="sob-part-name" onClick={onToggle} aria-expanded={expanded}>
          <span className="sob-part-title">{part.name}</span>
          {/* La parte a mano no repite «A mano» aquí: su línea de
           * cifras ya lo dice entero («a mano: guarda su monto, sin
           * conteo») — apreciación ciega de la 948, clase 15. */}
          {part.tie ? <span className="sob-part-tie">{tieLabel}</span> : null}
        </button>
        {/* La luciérnaga del tope (Oscar, 2026-12-20): el monto
            de arriba a la derecha no se explica solo — es el
            único número de la fila sin nombre — así que lleva
            su luciérnaga, mucho más pequeña que la de Central,
            y al tocarla dice qué es. El número sigue siendo el
            toque que edita; la luciérnaga es su propio botón. */}
        <span className="sob-amt-fly">
          <TapAmount minor={part.amountMinor} currency={env.currency} lang={lang} onSave={savePartAmount} />
          <button type="button" className="sob-fly-btn" aria-label={L(lang, "Qué es este monto", "What this amount is")} aria-expanded={flyPop} onClick={() => setFlyPop((v) => !v)}><i className="sob-fly" aria-hidden /></button>
        </span>
        {expanded ? <ChevronDown aria-hidden className="sob-chev" /> : <ChevronRight aria-hidden className="sob-chev" />}
      </div>
      {flyPop ? (
        <span className="sob-fly-pop" role="note">
          <span className="sob-fly-ico"><Lightbulb aria-hidden /></span>
          <span>{L(lang, `El tope de ${part.name} en este plan: su monto asignado. Toca el número para cambiarlo.`, `The cap for ${part.name} in this plan: its assigned amount. Tap the number to change it.`)}</span>
        </span>
      ) : null}
      {pf.spentMinor !== null ? (
        /* El tipo en Estudio se presenta a su manera (Oscar,
           2026-12-20): no la tarjeta de Central repetida — su
           proporción vive en un ANILLO con su porcentaje, y la
           banda lleva solo dos celdas, llevas y te quedan: el
           tope ya se declara arriba a la derecha de la fila,
           donde a Oscar le gusta, y no se repite en el centro. */
        <div className="sob-tipo-row">
          <span className="sob-ring" aria-hidden>
            <svg viewBox="0 0 44 44">
              <circle className="sob-ring-track" cx="22" cy="22" r="18" />
              <circle className="sob-ring-arc" cx="22" cy="22" r="18" stroke={color} strokeDasharray={`${(pct / 100) * 113.1} 113.1`} />
            </svg>
            <i>{Math.round(pct)}%</i>
          </span>
          <div className="sob-figs">
            <span className="sob-cell"><b className="num">{formatMoney(pf.spentMinor, env.currency, lang)}</b><i>{L(lang, "llevas", "spent")}</i></span>
            <span className="sob-cell"><b className="num">{formatMoney(pf.overMinor > 0 ? -pf.overMinor : pf.leftMinor, env.currency, lang)}</b><i>{L(lang, "te quedan", "you have left")}</i></span>
          </div>
        </div>
      ) : (
        <p className="bud-figs"><span className="bud-fig">{L(lang, "A mano: guarda su monto, sin conteo.", "By hand: it keeps its amount, no count.")}</span></p>
      )}
      {expanded ? (
        <div className="sob-part-body">
          {/* EL TIPO ABIERTO ES SU EDICIÓN (Oscar, 2026-12-23):
              tocar un tipo abre la edición de ese tipo — su nombre,
              su atadura y sus acciones — y no el menú de clases.
              Debajo va su desglose en UNA bandeja (el resto es el
              pie de la lista, no una caja suelta). La clase nueva
              ya no nace dentro del tipo como una muñeca rusa: nace
              en el hilo que cuelga del tipo, fuera de este cuerpo.
              (El envoltorio por zonas es de Oscar, 2026-12-20.) */}
          <label className="label sob-part-name-edit">
            <span className="lab-head">{L(lang, "Nombre del tipo", "Type name")}</span>
            <input
              className="field" value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={savePartName}
              onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
            />
          </label>
          <div className="sob-part-tie-edit">
            <span className="lab-head">{L(lang, "Atadura del tipo", "The type's tie")}</span>
            <TiePick
              state={state} lang={lang} names={names} value={part.tie}
              onChange={(tie) => patchEnv(
                (e) => ({ ...e, parts: e.parts.map((p) => (p.id === part.id ? { ...p, tie } : p)) }),
                makeEvent(env, "tie", { at: today, partId: part.id, partName: part.name }),
                part.name,
              )}
              range={{ from: env.from, to: env.to, envelopeId: env.id }}
              selfEnvelopeId={env.id} selfPartId={part.id}
              envCurrency={env.currency}
            />
          </div>
          <div className="sob-part-actions">
            {/* SOLO EL VERBO (Oscar, 2026-12-23): «Mover» y «Quitar»
                a secas — las ventanas de cada acción ya dicen que
                es el tipo lo que se mueve o se quita; repetirlo
                aquí sobra. */}
            <button type="button" className="sob-move" onClick={() => setMovePick(true)}><ArrowLeftRight aria-hidden />{L(lang, "Mover", "Move")}</button>
            <button type="button" className="sob-remove" onClick={removePart}><Trash2 aria-hidden />{L(lang, "Quitar", "Remove")}</button>
          </div>
          <div className="sob-subs">
          {pf.subs.map((sf) => (
            <div key={sf.sub.id} className="sob-sub-row">
              <span className="sob-sub-name">{sf.sub.name}{(() => {
                const tieName = sf.sub.tie ? (sf.sub.tie.kind === "cat" ? names.cat(sf.sub.tie.categoryId) : names.sub(sf.sub.tie.subId)) : L(lang, "A mano", "By hand");
                /* Si la subparte se llama como su atadura, la segunda
                 * línea repite el nombre: se calla (apreciación
                 * ciega de la 948, clase 15). */
                return tieName.trim().toLowerCase() === sf.sub.name.trim().toLowerCase() ? null : <span className="sob-part-tie">{tieName}</span>;
              })()}</span>
              {sf.spentMinor !== null ? (
                <span className="sob-sub-figs num">
                  {formatMoney(sf.spentMinor, env.currency, lang)} / <TapAmount minor={sf.sub.amountMinor} currency={env.currency} lang={lang} onSave={(m) => saveSubAmount(sf.sub.id, sf.sub.name, sf.sub.amountMinor, m)} />
                  {sf.overMinor > 0 ? <span className="sob-over">+{formatMoney(sf.overMinor, env.currency, lang)}</span> : null}
                </span>
              ) : (
                <span className="sob-sub-figs num"><TapAmount minor={sf.sub.amountMinor} currency={env.currency} lang={lang} onSave={(m) => saveSubAmount(sf.sub.id, sf.sub.name, sf.sub.amountMinor, m)} /></span>
              )}
              <button type="button" className="sob-x" aria-label={L(lang, "Mover la clase", "Move the class")} onClick={() => setMoveSubPick({ sub: sf.sub, stage: "cat" })}><ArrowLeftRight aria-hidden /></button>
              <button type="button" className="sob-x" aria-label={L(lang, "Quitar la clase", "Remove the class")} onClick={() => removeSub(sf.sub.id, sf.sub.name)}><X aria-hidden /></button>
            </div>
          ))}
          <div className="sob-unassigned is-inner">
            <span>{L(lang, "Sin repartir dentro del tipo", "Unassigned inside the type")}</span>
            <b className="num">{pf.unassignedMinor >= 0 ? formatMoney(pf.unassignedMinor, env.currency, lang) : `${L(lang, "de más por", "over by")} ${formatMoney(-pf.unassignedMinor, env.currency, lang)}`}</b>
          </div>
          </div>
        </div>
      ) : null}
      {/* EL HILO DE LA CLASE (Oscar, 2026-12-23): del tipo cuelga
          un hilito y debajo, separado, vive la puerta «Añadir
          clase» con su formulario. La clase ya no nace escondida
          dentro de la edición del tipo. Al abrir el formulario con
          el tipo cerrado, el tipo se abre: la clase nueva cae en
          su bandeja, a la vista. */}
      <div className="sob-thread">
        {addingSub ? (
          <div className="sob-add-sub">
            <input className="field sob-add-name" value={subName} onChange={(e) => setSubName(e.target.value)} placeholder={L(lang, "Nueva clase", "New class")} />
            <input className="field num sob-add-amt" inputMode="decimal" value={subAmt} onChange={(e) => setSubAmt(e.target.value)} placeholder="0.00" />
            <TiePick
              state={state} lang={lang} names={names} value={subTie}
              onChange={setSubTie}
              range={{ from: env.from, to: env.to, envelopeId: env.id }}
              selfEnvelopeId={env.id} selfPartId={part.id} selfSubId="__nueva__"
              envCurrency={env.currency}
              onSuggest={(minor) => setSubAmt(String(minor / 100))}
            />
            <span className="sob-thread-acts">
              <button type="button" className="bud-quiet-btn" onClick={() => setAddingSub(false)}>{L(lang, "Cancelar", "Cancel")}</button>
              <button type="button" className="bud-chip-cta" data-anchor="sobre-add-sub" onClick={addSub}>{L(lang, "Añadir", "Add")}</button>
            </span>
          </div>
        ) : part.subs.length >= MAX_SUBS ? (
          <span className="sob-cap-note" data-anchor="sobre-cap-classes"><Lightbulb aria-hidden />{L(lang, "Ya son 10 clases, el máximo de un tipo. Para seguir desglosando, crea un plan nuevo.", "That is 10 classes, a type's most. To keep breaking down, create a new plan.")}</span>
        ) : (
          <button type="button" className="sob-thread-door" data-anchor="sobre-add-sub-door" onClick={() => { setAddingSub(true); if (!expanded) onToggle(); }}>
            <Plus aria-hidden />{L(lang, "Añadir clase", "Add a class")}
          </button>
        )}
      </div>
      {movePick ? (
        <PickSheet
          test="sobre-move-cat"
          icon={<ArrowLeftRight aria-hidden />}
          title={L(lang, "Mover el tipo a…", "Move the type to…")}
          value=""
          items={moveCatItems}
          groups={catGroups}
          onClose={() => setMovePick(false)}
          onPick={(id) => doMovePart(id)}
        />
      ) : null}
      {moveSubPick?.stage === "cat" ? (
        <PickSheet
          test="sobre-move-sub-cat"
          icon={<ArrowLeftRight aria-hidden />}
          title={L(lang, "Mover la clase a…", "Move the class to…")}
          value=""
          items={subDestCats.map((c) => ({ id: c.id, label: names.cat(c.id), mark: catMark(c), color: categoryColor(c.id, c.color), group: c.group }))}
          groups={catGroups}
          onClose={() => setMoveSubPick(null)}
          onPick={(id) => {
            const p = planOfCat(id);
            if (p) setMoveSubPick({ sub: moveSubPick.sub, stage: "part", destEnv: p });
          }}
        />
      ) : null}
      {moveSubPick?.stage === "part" ? (
        <PickSheet
          test="sobre-move-sub-part"
          icon={<ArrowLeftRight aria-hidden />}
          title={L(lang, "¿A qué tipo?", "To which type?")}
          value=""
          items={moveSubPick.destEnv.parts
            .filter((p) => !(moveSubPick.destEnv.id === env.id && p.id === part.id))
            .map((p) => ({ id: p.id, label: p.name, mark: <PiecePlate small color={envelopeColor(moveSubPick.destEnv.id)} icon="Split" />, color: envelopeColor(moveSubPick.destEnv.id) }))}
          onClose={() => setMoveSubPick(null)}
          onPick={(id) => {
            commit((s) => moveSubToPart(s, env.id, part.id, moveSubPick.sub.id, moveSubPick.destEnv.id, id, today), moveSubPick.sub.name);
            setMoveSubPick(null);
          }}
        />
      ) : null}
    </div>
  );
}

/* ---------- la tarjeta del sobre en Estudio ---------- */

export function SobreCard({ env }: { env: Envelope }) {
  const { session, lang, names, commit, confirm } = useFaro();
  const state = session?.ledger ?? null;
  const [openPart, setOpenPart] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [basing, setBasing] = useState(false);
  const [editingEnv, setEditingEnv] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [addingPart, setAddingPart] = useState(false);
  const [npName, setNpName] = useState("");
  const [npAmt, setNpAmt] = useState("");
  const [npTie, setNpTie] = useState<EnvelopeTie | undefined>(undefined);
  const [editName, setEditName] = useState<string | null>(null);
  const [editDates, setEditDates] = useState<{ from: string; to: string } | null>(null);
  const [dateWarn, setDateWarn] = useState("");
  const today = todayIso();
  if (!state) return null;
  const color = envelopeColor(env.id);
  const patchEnv = (fn: (e: Envelope) => Envelope, ev: EnvelopeEvent | null, label: string) =>
    commit((s) => ({
      ...s,
      envelopes: envelopesOf(s).map((e) => (e.id === env.id ? fn(e) : e)),
      envelopeEvents: ev ? [...envelopeEventsOf(s), ev] : envelopeEventsOf(s),
    }), label);
  const doors = (
    <div className="sob-doors">
      {env.state === "live" ? (
        <button type="button" className="bud-quiet-btn" data-anchor="sobre-edit-door" onClick={() => setEditingEnv(true)}><Pencil aria-hidden />{L(lang, "Editar", "Edit")}</button>
      ) : null}
      {env.state === "live" ? (
        <button type="button" className="bud-quiet-btn" data-anchor="sobre-close-now" onClick={() => confirm({
          title: L(lang, `Cerrar «${env.name}» ahora`, `Close "${env.name}" now`),
          body: L(lang, "El plan se cierra con su resumen sellado: lo planeado contra lo gastado, tipo por tipo. Un plan cerrado no se reabre; para seguir, úsalo como base.", "The plan closes with its sealed summary: planned against spent, type by type. A closed plan does not reopen; to go on, use it as a base."),
          yes: L(lang, "Cerrar el plan", "Close the plan"),
          run: () => patchEnv(
            (e) => ({ ...e, state: "closed", close: sealClose(state, e, today) }),
            makeEvent(env, "closed", { at: today }),
            env.name,
          ),
        })}>{L(lang, "Cerrar ahora", "Close now")}</button>
      ) : null}
      <button type="button" className="bud-quiet-btn" data-anchor="sobre-use-base" onClick={() => setBasing(true)}><RotateCcw aria-hidden />{L(lang, "Usar como base", "Use as a base")}</button>
      <button type="button" className="bud-quiet-btn" data-anchor="sobre-delete-door" onClick={() => setDeleting(true)}><Trash2 aria-hidden />{L(lang, "Borrar", "Delete")}</button>
      {basing ? <SobreCreateSheet origin={env} birthKind="created" onClose={() => setBasing(false)} /> : null}
      {editingEnv ? <SobreCreateSheet editing={env} birthKind="created" onClose={() => setEditingEnv(false)} /> : null}
      {deleting ? <SobreDeleteCard env={env} onClose={() => setDeleting(false)} /> : null}
    </div>
  );

  if (env.state === "closed" && env.close) {
    const close = env.close;
    return (
      <div className="sob-env is-closed" data-anchor={`sobre-card-${env.id}`}>
        <div className="sob-env-head">
          <PiecePlate small color={color} icon="Split" />
          <span className="sob-env-title">{env.name}</span>
          <span className="sob-env-range">{fmtRange(lang, env.from, env.to)} · {L(lang, "cerrado", "closed")}</span>
        </div>
        <div className="sob-seal-rows">
          {close.parts.map((p) => (
            <div key={p.partId} className="sob-seal-row">
              <span>{p.name}</span>
              {p.spentMinor === null
                ? <span className="num">{L(lang, "A mano", "By hand")} · {formatMoney(p.amountMinor, env.currency, lang)}</span>
                : <span className="num">{formatMoney(p.spentMinor, env.currency, lang)} / {formatMoney(p.amountMinor, env.currency, lang)}{p.spentMinor > p.amountMinor ? ` · +${formatMoney(p.spentMinor - p.amountMinor, env.currency, lang)}` : ""}</span>}
            </div>
          ))}
          <div className="sob-seal-row is-total">
            <span>{L(lang, "Total", "Total")}</span>
            <span className="num">{formatMoney(close.spentMinor, env.currency, lang)} / {formatMoney(close.totalMinor, env.currency, lang)}</span>
          </div>
          {close.uncounted.map((u) => (
            <p key={u.currency} className="bud-note">{L(lang, `Sin contar: ${formatMoney(u.minor, u.currency, lang)} — tu libro no traía una tasa anotada para convertirlos.`, `Not counted: ${formatMoney(u.minor, u.currency, lang)} — your book held no recorded rate to convert them.`)}</p>
          ))}
        </div>
        <CambiosFold state={state} env={env} lang={lang} />
        {doors}
      </div>
    );
  }

  const fig: EnvelopeFigure = envelopeFigure(state, env);
  const allocPct = env.totalMinor > 0 ? Math.min(100, (fig.allocatedMinor / env.totalMinor) * 100) : 0;
  const repartoCompleto = fig.unassignedMinor === 0 && fig.allocatedMinor > 0;

  const shownParts = showAll ? fig.parts : fig.parts.slice(0, 4);
  const saveDates = () => {
    if (!editDates || editDates.from > editDates.to) return;
    // Al corregir las fechas, la cerca de solapes corre de nuevo sobre
    // todas las ataduras del sobre con el rango nuevo.
    const sim: LedgerState = { ...state, envelopes: envelopesOf(state).map((e) => (e.id === env.id ? { ...e, from: editDates.from, to: editDates.to } : e)) };
    for (const p of env.parts) {
      for (const t of [p.tie, ...p.subs.map((x) => x.tie)]) {
        if (!t) continue;
        const hit = tieConflict(sim, { from: editDates.from, to: editDates.to, envelopeId: env.id }, t, { partId: p.id });
        if (hit) { setDateWarn(L(lang, `Con esas fechas, «${p.name}» choca con «${hit.envelopeName}».`, `With those dates, "${p.name}" clashes with "${hit.envelopeName}".`)); return; }
      }
    }
    patchEnv(
      (e) => ({ ...e, from: editDates.from, to: editDates.to }),
      makeEvent(env, "dates", { at: today, fromName: `${env.from}/${env.to}`, toName: `${editDates.from}/${editDates.to}` }),
      env.name,
    );
    setEditDates(null);
    setDateWarn("");
  };
  const addPart = () => {
    const nm = npName.trim() || (npTie ? (npTie.kind === "cat" ? names.cat(npTie.categoryId) : names.sub(npTie.subId)) : "");
    const minor = parseAmount(npAmt) ?? 0;
    if (!nm || minor <= 0) return;
    if (env.parts.length >= MAX_PARTS) return;
    const part: EnvelopePart = { id: newEnvelopeId(), name: nm, amountMinor: minor, tie: npTie, subs: [] };
    patchEnv(
      (e) => ({ ...e, parts: [...e.parts, part] }),
      makeEvent(env, "part-added", { at: today, partId: part.id, partName: nm, toMinor: minor }),
      nm,
    );
    setNpName(""); setNpAmt(""); setNpTie(undefined); setAddingPart(false);
  };
  return (
    <div className="sob-env" data-anchor={`sobre-card-${env.id}`}>
      <div className="sob-env-head">
        <PiecePlate small color={color} icon="Split" />
        {editName !== null ? (
          <input
            className="field sob-env-name-in" autoFocus value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={() => { const nm = editName.trim(); if (nm && nm !== env.name) patchEnv((e) => ({ ...e, name: nm }), makeEvent(env, "renamed", { at: today, fromName: env.name, toName: nm }), nm); setEditName(null); }}
            onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setEditName(null); }}
          />
        ) : (
          <button type="button" className="sob-env-title" onClick={() => setEditName(env.name)}>{env.name}</button>
        )}
        {editDates ? (
          <span className="sob-dates">
            <SobDateField value={editDates.from} onChange={(iso) => setEditDates({ ...editDates, from: iso })} />
            <SobDateField value={editDates.to} onChange={(iso) => setEditDates({ ...editDates, to: iso })} />
            <button type="button" className="bud-quiet-btn" onClick={saveDates}>{L(lang, "Guardar", "Save")}</button>
          </span>
        ) : (
          <button type="button" className="sob-env-range" onClick={() => setEditDates({ from: env.from, to: env.to })}>{fmtRange(lang, env.from, env.to)}</button>
        )}
      </div>
      {dateWarn ? <p className="sob-warn">{dateWarn}</p> : null}
      {/* LA CABEZA DEL PLAN, rehecha (Oscar, 2026-12-20: «esta
          parte es la que mas necesita ayuda»). La cabeza habla
          ahora el idioma gráfico de sus tipos: un ANILLO con la
          parte gastada del total, y a su lado las cifras en
          orden — el Total primero (se toca y se edita, como
          siempre) y debajo, en una línea quieta, llevas y te
          quedan. La barra del reparto queda solo para su propio
          hecho, lo repartido: vive mientras falte repartir y
          muere cuando el reparto se completa, como la bandeja
          (regla 6). Su historia: la barra rayada murió en dos
          pasadas ciegas por vestir lo completo con la forma de
          lo inacabado (clase 18); la línea «Repartido…» murió
          por repetir el total y desplazar a «Llevas» (clases
          15 y 9); la barra sólida plena de aquella forma cede
          hoy su sitio al anillo por la palabra de Oscar. */}
      {/* LA CABEZA ASENTADA (Oscar, 2026-12-20): su anillo
          grande y su banda de dos celdas bajo el Total. Pasó
          por el rectángulo, la barra segmentada y la vista
          tipográfica, y Oscar volvió a ESTA con su captura en
          la mano: «decidí que se quedara así porque se lee
          mejor en vertical». No se reabre sin su palabra. */}
      <div className="sob-head-row">
        {fig.spentMinor !== null ? (
          <span className="sob-ring is-plan" aria-hidden>
            <svg viewBox="0 0 52 52">
              <circle className="sob-ring-track" cx="26" cy="26" r="21" />
              <circle className="sob-ring-arc" cx="26" cy="26" r="21" stroke={color} strokeDasharray={`${((fig.spentMinor / env.totalMinor) * 100 / 100) * 131.9} 131.9`} />
            </svg>
            <i>{Math.round(Math.min(100, env.totalMinor > 0 ? (fig.spentMinor / env.totalMinor) * 100 : 0))}%</i>
          </span>
        ) : null}
        <div className="sob-head-figs">
          <span className="sob-env-total">{L(lang, "Total", "Total")} <TapAmount minor={env.totalMinor} currency={env.currency} lang={lang} onSave={(minor) => patchEnv((e) => ({ ...e, totalMinor: minor }), makeEvent(env, "total", { at: today, fromMinor: env.totalMinor, toMinor: minor }), env.name)} /></span>
          {fig.spentMinor !== null ? (
            <div className="sob-figs is-head">
              <span className="sob-cell"><b className="num">{formatMoney(fig.spentMinor, env.currency, lang)}</b><i>{L(lang, "llevas", "spent")}</i></span>
              <span className="sob-cell"><b className="num">{formatMoney(env.totalMinor - fig.spentMinor, env.currency, lang)}</b><i>{L(lang, "te quedan", "you have left")}</i></span>
            </div>
          ) : null}
        </div>
      </div>
      {!repartoCompleto ? (
        <div className="sob-alloc" aria-hidden style={{ background: `color-mix(in oklab, ${color} 13%, rgba(127, 127, 127, .18))` }}>
          <div className="sob-alloc-fill" style={{ width: `${allocPct}%`, background: color }} />
        </div>
      ) : null}
      {fig.unassignedMinor !== 0 ? (
        <div className="sob-unassigned">
          <span>{fig.unassignedMinor > 0 ? L(lang, "Sin repartir", "Unassigned") : L(lang, "Repartido de más", "Over-allocated")}</span>
          <b className="num">{formatMoney(Math.abs(fig.unassignedMinor), env.currency, lang)}</b>
        </div>
      ) : null}
      <div className="sob-parts-list">
        {shownParts.map((pf) => (
          <PartRow key={pf.part.id} state={state} env={env} pf={pf} lang={lang} names={names} expanded={openPart === pf.part.id} onToggle={() => setOpenPart((cur) => (cur === pf.part.id ? null : pf.part.id))} />
        ))}
      </div>
      {!showAll && fig.parts.length > 4 ? (
        <button type="button" className="sob-more" data-anchor="sobre-more-parts" onClick={() => setShowAll(true)}>{L(lang, `Ver ${fig.parts.length - 4} más`, `See ${fig.parts.length - 4} more`)}</button>
      ) : null}
      {fig.converted ? <p className="bud-note">{L(lang, `Convertido con la tasa anotada en tu libro: ${(fig.rateE4 / 10000).toFixed(4).replace(/\.?0+$/, "")} córdobas por dólar.`, `Converted at the rate recorded in your book: ${(fig.rateE4 / 10000).toFixed(4).replace(/\.?0+$/, "")} córdobas per dollar.`)}</p> : null}
      {fig.uncounted.map((u) => (
        <p key={u.currency} className="bud-note">{L(lang, `Sin contar: ${formatMoney(u.minor, u.currency, lang)} en ${u.currency === "NIO" ? "córdobas" : "dólares"} — tu libro no trae una tasa anotada para convertirlos.`, `Not counted: ${formatMoney(u.minor, u.currency, lang)} in ${u.currency === "NIO" ? "córdobas" : "dollars"} — your book holds no recorded rate to convert them.`)}</p>
      ))}
      {addingPart ? (
        <div className="sob-add-part">
          <div className="sob-part-line">
            <input className="field sob-part-name" value={npName} onChange={(e) => setNpName(e.target.value)} placeholder={L(lang, "Nombre del tipo", "Type name")} />
            <input className="field num sob-part-amt" inputMode="decimal" value={npAmt} onChange={(e) => setNpAmt(e.target.value)} placeholder="0.00" />
          </div>
          <TiePick
            state={state} lang={lang} names={names} value={npTie}
            onChange={setNpTie}
            range={{ from: env.from, to: env.to, envelopeId: env.id }}
            selfEnvelopeId={env.id} selfPartId="__nueva__"
            envCurrency={env.currency}
            onSuggest={(minor) => setNpAmt(String(minor / 100))}
          />
          <div className="bud-add-actions">
            <button type="button" className="bud-quiet-btn" onClick={() => setAddingPart(false)}>{L(lang, "Cancelar", "Cancel")}</button>
            <button type="button" className="bud-chip-cta" data-anchor="sobre-add-part-save" onClick={addPart}>{L(lang, "Añadir", "Add")}</button>
          </div>
        </div>
      ) : env.parts.length >= MAX_PARTS ? (
        <span className="sob-cap-note" data-anchor="sobre-cap-types"><Lightbulb aria-hidden />{L(lang, "Ya son 10 tipos, el máximo de un plan. Para desglosar más, crea clases dentro de un tipo.", "That is 10 types, a plan's most. To break down further, create classes inside a type.")}</span>
      ) : (
        <button type="button" className="sob-add-line" data-anchor="sobre-add-part-door" onClick={() => setAddingPart(true)}>
          <Plus aria-hidden />{L(lang, "Añadir un tipo", "Add a type")}
        </button>
      )}
      <CambiosFold state={state} env={env} lang={lang} />
      {doors}
    </div>
  );
}

/* ---------- el mantenimiento silencioso: sellar y desatar ---------- */

let sobreMaintained = false;
export function useSobreMaintenance() {
  const { session, commit } = useFaro();
  const ledger = session?.ledger ?? null;
  useEffect(() => {
    if (!ledger || sobreMaintained) return;
    const today = todayIso();
    const next = untieDead(sealDueEnvelopes(ledger, today), today);
    sobreMaintained = true;
    if (next !== ledger) commit(() => next, L(ledger.settings.lang ?? "es", "Sobres al día", "Envelopes up to date"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ledger === null]);
}

/* ---------- el pliegue de Estudio ---------- */

export function SobresFold() {
  const { session, lang, names } = useFaro();
  useSobreMaintenance();
  const [creating, setCreating] = useState(false);
  if (!session) return null;
  const state = session.ledger;
  const live = liveEnvelopesOf(state);
  const closed = closedEnvelopesOf(state);
  const all = [...live, ...closed];
  /* LOS SOBRES BAJO SU CATEGORÍA (1.3.962): el pliegue los enseña
   * agrupados bajo la categoría de cada uno, en el orden del
   * libro; los nacidos antes de la categoría van al final, como
   * están. */
  const catOrder = state.structure.categories.map((c) => c.id);
  const grouped = catOrder
    .map((cid) => ({ cid, envs: all.filter((e) => e.categoryId === cid) }))
    .filter((g) => g.envs.length);
  const sueltos = all.filter((e) => !e.categoryId || !catOrder.includes(e.categoryId));
  /* La banda de trabajo del pliegue (Oscar, 2026-12-20): bajo
   * la línea de «Planes» vive algo DIFERENTE a la tarjeta, y
   * la banda TRABAJA — lleva el conteo de los planes vivos,
   * su agregado cuando suma información nueva (con dos o más
   * planes de una moneda: lo llevado contra el total junto,
   * con su barra; con uno solo, esas cifras ya viven en su
   * tarjeta y no se repiten) y la puerta de crear el plan.
   * La puerta vivía al pie del pliegue desde la apreciación
   * ciega de la 948, que la bajó de la CABEZA porque allí se
   * encaramaba sobre la ayuda; la banda no es la cabeza, y la
   * orden de hoy la asienta aquí: una sola puerta, en la banda. */
  const aggCur = live.length > 1 && live.every((e) => e.currency === live[0].currency) ? live[0].currency : null;
  const aggSpent = aggCur ? live.reduce((a, e) => a + (envelopeFigure(state, e).spentMinor ?? 0), 0) : null;
  const aggTotal = aggCur ? live.reduce((a, e) => a + e.totalMinor, 0) : null;
  return (
    <section className="card bud-card is-study sob-fold" data-anchor="sobres-fold">
      <div className="bud-head band-head">
        <span className="pano-mark"><Split aria-hidden /></span>
        <h2 className="serif">{L(lang, "Planes", "Plans")}</h2>
        <span className="bud-head-actions">
          <Hint topic="sobres" />
        </span>
      </div>
      <div className="sob-fold-sum">
        <div className="sob-fold-row">
          {all.length ? (
            <span className="sob-fold-count">
              {live.length === 1 ? L(lang, "1 plan vivo", "1 live plan") : live.length > 1 ? `${live.length} ${L(lang, "planes vivos", "live plans")}` : L(lang, "Sin planes vivos", "No live plans")}
              {aggSpent !== null && aggTotal !== null && aggCur ? (<> · {L(lang, "llevas", "spent")} <b className="num">{formatMoney(aggSpent, aggCur, lang)}</b> {L(lang, "de", "of")} <b className="num">{formatMoney(aggTotal, aggCur, lang)}</b></>) : null}
            </span>
          ) : <span className="sob-fold-count" />}
          <button type="button" className="sob-fold-new" data-anchor="sobre-create-door" onClick={() => setCreating(true)}>
            <Plus aria-hidden />{L(lang, "Crear un plan", "Create a plan")}
          </button>
        </div>
        {aggSpent !== null && aggTotal !== null && aggTotal > 0 ? (
          <div className="sob-fold-bar" aria-hidden><b style={{ width: `${Math.min(100, Math.max(2, Math.round((aggSpent / aggTotal) * 100)))}%` }} /></div>
        ) : null}
      </div>
      {!all.length ? (
        <div className="pano-lead-row">
          <span className="pano-lead-ico" aria-hidden><Lightbulb /></span>
          <p className="bud-empty">
          {L(lang,
            "Todavía no tienes planes. Un plan vive bajo una categoría y sigue su total o sus tipos, con sus fechas.",
            "You have no plans yet. A plan lives under a category and follows its total or its types, with its dates.")}
          </p>
        </div>
      ) : null}
      {grouped.map((g) => {
        const cat = state.structure.categories.find((c) => c.id === g.cid);
        /* La cabecera de la categoría lleva su descriptor (Oscar,
         * 2026-12-20): el nombre solo dejaba la banda vacía antes
         * de la información; de qué va la categoría lo dicen sus
         * propias subcategorías, con los datos del libro. Sin
         * subcategorías no hay descriptor que dar y no se nombra
         * ninguno (regla 6). */
        const subNames = cat?.subs?.length ? cat.subs.map((s) => names.sub(s.id)) : [];
        return (
        <div key={g.cid} className="sob-cat-group">
          <div className="sob-cat-head">
            {/* El formato de la casa (Oscar, 2026-12-20): la
                placa ENMARCA al título y a su descriptor juntos
                — se estira a la altura del par y el glifo queda
                centrado dentro del marco. Mis dos formas
                anteriores (la placa centrada en el bloque, la
                placa en la línea del título con el descriptor a
                todo el ancho) quedaron fuera por su palabra.
                El descriptor no es texto suelto: cada nombre de
                la categoría lleva su pastilla (Oscar, 2026-12-20:
                «se ve suelto el texto») — la fila de pastillas
                es un conjunto diseñado, no un párrafo colgando. */}
            <PiecePlate color={categoryColor(g.cid, cat?.color)} icon={cat ? namedIconFor(cat) : "Split"} />
            <div className="sob-cat-text">
              <span className="sob-cat-name">{names.cat(g.cid)}</span>
              {subNames.length ? (
                <span className="sob-cat-tags">{subNames.map((n) => <span key={n} className="sob-cat-tag">{n}</span>)}</span>
              ) : null}
            </div>
          </div>
          {/* El tallo (Oscar, 2026-12-20): entre la categoría
              y su plan había una brecha — la cabeza flotaba y
              la tarjeta empezaba huérfana. Una línea fina en el
              color de la categoría baja desde su placa hasta el
              borde de la tarjeta: la conexión se muestra, y es
              sutil. */}
          {g.envs.length ? <span className="sob-stem" style={{ background: categoryColor(g.cid, cat?.color) }} aria-hidden /> : null}
          {g.envs.map((env) => <SobreCard key={env.id} env={env} />)}
        </div>
        );
      })}
      {sueltos.map((env) => <SobreCard key={env.id} env={env} />)}
      {/* La puerta de crear vive en la banda de trabajo del
       * pliegue (Oscar, 2026-12-20); la línea del pie se retiró
       * — una sola puerta. */}
      {creating ? <SobreCreateSheet birthKind="created" onClose={() => setCreating(false)} /> : null}
    </section>
  );
}

/* ---------- la sección de la chip de Central (§7 y §8) ---------- */

export function SobresChipSection() {
  const { session, lang, goTopic, names } = useFaro();
  useSobreMaintenance();
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Envelope | null>(null);
  if (!session) return null;
  const state = session.ledger;
  const live = liveEnvelopesOf(state);
  /* LA MISMA CURA QUE LA FICHA DE PRESUPUESTOS (Oscar,
   * 2026-12-25): la línea de un plan salta a la tarjeta de ESE
   * plan en Estudio, centrada y marcada; la puerta del montón
   * (más de 2 planes) va al pliegue de Planes y aterriza en su
   * cabeza, no en lo alto de Estudio. */
  const goPlan = (env: Envelope) => goTopic("sobres", { screen: "stats", fold: "sobres", anchor: `sobre-card-${env.id}` }, "sobres");
  const goStudy = () => goTopic("sobres", { screen: "stats", fold: "sobres", anchor: "sobres-fold" }, "sobres");
  return (
    <div className="sob-chip" data-anchor="sobres-chip">
      <div className="sob-chip-head">
        <Split aria-hidden />
        <span>{L(lang, "Sobres", "Envelopes")}</span>
        <Hint topic="sobres" />
      </div>
      {live.length <= 2 ? live.map((env) => {
        const fig = envelopeFigure(state, env);
        return (
          <div key={env.id} className="sob-chip-line">
            {/* Tocar la línea lleva a la tarjeta del sobre en
             * Estudio, donde se edita: la ✕ era la única puerta
             * y borrar no es editar (Oscar, 1.3.958). */}
            <button type="button" className="sob-chip-go" data-anchor="sobre-chip-go" onClick={() => goPlan(env)}>
              <PiecePlate small color={envelopeColor(env.id)} icon="Split" />
              <span className="sob-chip-name">{shortName(env.name)}{env.categoryId ? <span className="sob-chip-cat"> · {names.cat(env.categoryId)}</span> : null}</span>
              <span className="sob-chip-left num">{L(lang, "Te quedan", "Left")} {formatMoney(fig.leftMinor, env.currency, lang)}</span>
            </button>
            <button type="button" className="sob-x" aria-label={L(lang, `Borrar «${env.name}»`, `Delete "${env.name}"`)} onClick={() => setDeleting(env)}><X aria-hidden /></button>
          </div>
        );
      }) : (
        <button type="button" className="sob-chip-door" data-anchor="sobres-chip-gostudy" onClick={goStudy}>
          <span>{live.length} {L(lang, "planes", "plans")}</span>
          <ChevronRight aria-hidden />
        </button>
      )}
      <button type="button" className="bud-chip-cta bud-add-door" data-anchor="sobre-create-door-chip" onClick={() => setCreating(true)}>
        {live.length ? L(lang, "Crear otro plan", "Create another plan") : L(lang, "Crear un plan", "Create a plan")}
      </button>
      {creating ? <SobreCreateSheet birthKind="created" onClose={() => setCreating(false)} /> : null}
      {deleting ? <SobreDeleteCard env={deleting} onClose={() => setDeleting(null)} /> : null}
    </div>
  );
}

/* ---------- la carpeta «Presupuestos» del Archivo (§9) ---------- */

function SobreArchivedCard({ env }: { env: Envelope }) {
  const { session, lang, commit } = useFaro();
  const state = session?.ledger ?? null;
  const [restoring, setRestoring] = useState(false);
  const today = todayIso();
  const dur = Math.max(0, daysBetween(env.from, env.to));
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(addDays(today, dur));
  const [msg, setMsg] = useState("");
  if (!state || !env.close) return null;
  const close = env.close;
  const restore = () => {
    if (from > to) return;
    const copy = copyAsBase(env, from, to);
    const sim: LedgerState = { ...state, envelopes: [...envelopesOf(state), copy] };
    for (const p of copy.parts) {
      if (!p.tie) continue;
      const hit = tieConflict(sim, { from, to, envelopeId: copy.id }, p.tie, { partId: p.id });
      if (hit) { setMsg(L(lang, `No puede volver todavía: «${p.name}» ya vive en «${hit.envelopeName}».`, `It cannot come back yet: "${p.name}" already lives in "${hit.envelopeName}".`)); return; }
    }
    commit((s) => ({
      ...s,
      envelopes: [...envelopesOf(s), copy],
      envelopeEvents: [...envelopeEventsOf(s), makeEvent(copy, "restored", { at: today })],
    }), copy.name);
    setRestoring(false);
    setMsg(L(lang, `Listo: «${copy.name}» volvió a Estudio con fechas nuevas.`, `Done: "${copy.name}" is back in Study with new dates.`));
  };
  return (
    <article className="arch-card" data-anchor="arch-sobre-card">
      <div className="arch-card-top">
        <PiecePlate small color={envelopeColor(env.id)} icon="Split" />
        <strong className="arch-name">{env.name}</strong>
        <span className="arch-origin">{L(lang, "Sobres", "Envelopes")}</span>
      </div>
      <p className="arch-meta">
        {fmtRange(lang, env.from, env.to)} · {L(lang, "archivado el", "archived on")} {fmtDay(lang, close.closedAt)}
      </p>
      <div className="arch-band">
        <div className="arch-band-cell"><b>{formatMoney(close.totalMinor, env.currency, lang)}</b><span>{L(lang, "Total", "Total")}</span></div>
        <div className="arch-band-cell"><b>{formatMoney(close.spentMinor, env.currency, lang)}</b><span>{L(lang, "Gastado", "Spent")}</span></div>
        <div className="arch-band-cell"><b>{formatMoney(Math.abs(close.totalMinor - close.spentMinor), env.currency, lang)}</b><span>{close.spentMinor > close.totalMinor ? L(lang, "Pasado", "Over") : L(lang, "Quedó", "Left")}</span></div>
      </div>
      {msg ? <p className="arch-meta">{msg}</p> : null}
      {restoring ? (
        <div className="sob-restore">
          <span className="sob-dates">
            <SobDateField value={from} onChange={(iso) => { setFrom(iso); setTo(addDays(iso, dur)); }} />
            <SobDateField value={to} onChange={setTo} />
          </span>
          <div className="arch-acts">
            <button type="button" className="btn secondary" data-anchor="arch-sobre-restore-go" onClick={restore}><RotateCcw aria-hidden />{L(lang, "Crear la copia", "Create the copy")}</button>
            <button type="button" className="bud-quiet-btn" onClick={() => setRestoring(false)}>{L(lang, "Cancelar", "Cancel")}</button>
          </div>
        </div>
      ) : (
        <div className="arch-acts">
          <button type="button" className="btn secondary" data-anchor="arch-sobre-restore" onClick={() => setRestoring(true)}><RotateCcw aria-hidden />{L(lang, "Usar como base", "Use as a base")}</button>
        </div>
      )}
    </article>
  );
}

export function SobresArchivoGroup({ anyOther }: { anyOther: boolean }) {
  void anyOther;
  const { session, lang } = useFaro();
  if (!session) return null;
  const archived = archivedEnvelopesOf(session.ledger);
  /* EL ESPACIO VACÍO NO NACE (Oscar, 1.3.962): la carpeta de
   * Presupuestos no se enseña hasta que el primer sobre archivado
   * llega a ella; vacía, se mantiene en silencio. */
  if (!archived.length) return null;
  return (
    <section className="arch-group" data-anchor="arch-sobres">
      <div className="arch-group-head"><h3>{L(lang, "Presupuestos", "Budgets")}</h3><b>{archived.length}</b></div>
      <p className="arch-meta arch-meta-sub">
        <Lightbulb className="arch-meta-ico" aria-hidden />
        <span>{L(lang, "Los planes que archivas viven aquí, con su resumen de cierre.", "The plans you archive live here, with their closing summary.")}</span>
      </p>
      {archived.map((env) => <SobreArchivedCard key={env.id} env={env} />)}
    </section>
  );
}
