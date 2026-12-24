import { useMemo } from "react";
import { SCORE_WEIGHTS, type Coach } from "@/lib/faro/coach";
import { formatMoney } from "@/lib/faro/money";
import { envelopesOf } from "@/lib/faro/sobre";
import { useCoach } from "./panorama";
import { useFaro } from "./provider";

/**
 * 1.3.420 — LAS FIGURAS DEL MANUAL (fallo de Oscar, 2026-11-22 13:53):
 * el Manual tiene la habitación entera, así que donde el caso lo amerita
 * DICE MÁS Y MUESTRA MÁS: la explicación también se dibuja, con los
 * números reales del libro de quien lee — nunca una ilustración genérica.
 * El banco no dibuja: declara; este es el registro de qué tema lleva qué
 * figura. La primera: la salud, con el mismo motor (coach) y la misma
 * escala que la tarjeta de ayuda de Estudio — una sola verdad, dos casas.
 */
const FIGURE_FOR: Record<string, "health" | "plan"> = { salud: "health", sobres: "plan" };

export function ManualFigure({ topicId, lang }: { topicId: string; lang: "es" | "en" }) {
  const kind = FIGURE_FOR[topicId];
  if (kind === "health") return <HealthFigure lang={lang} />;
  if (kind === "plan") return <PlanFigure lang={lang} />;
  return null;
}

/**
 * El plan, dibujado (orden de Oscar, 2026-12-23): la explicación de
 * qué es cada piso se entiende mejor en un diagrama que en párrafos.
 * Con un plan vivo en el libro, la figura dibuja ESE plan, con sus
 * nombres y sus montos; sin plan vivo, dibuja el ejemplo del propio
 * tema («Vacaciones»), declarado en su rótulo.
 */
function PlanFigure({ lang }: { lang: "es" | "en" }) {
  const { session, names } = useFaro();
  const state = session?.ledger ?? null;
  const en = lang === "en";
  const live = state ? envelopesOf(state).find((e) => e.state === "live") : undefined;
  const data = live
    ? {
        real: true,
        name: live.name,
        total: formatMoney(live.totalMinor, live.currency, lang),
        cat: live.categoryId ? names.cat(live.categoryId) : null,
        parts: live.parts.slice(0, 3).map((p) => ({
          name: p.name,
          amount: formatMoney(p.amountMinor, live.currency, lang),
          subs: p.subs.slice(0, 3).map((s) => ({ name: s.name, amount: formatMoney(s.amountMinor, live.currency, lang) })),
        })),
      }
    : {
        real: false,
        name: en ? "Vacation" : "Vacaciones",
        total: "$1,000",
        cat: en ? "Travel" : "Viajes",
        parts: [
          {
            name: en ? "Food" : "Comida",
            amount: "$400",
            subs: [
              { name: en ? "Restaurant" : "Restaurante", amount: "$150" },
              { name: en ? "Home" : "Casa", amount: "$250" },
            ],
          },
          { name: en ? "Treats" : "Gustos", amount: "$300", subs: [] },
          { name: "Hotel", amount: "$300", subs: [] },
        ],
      };
  return (
    <figure className="mn-fig" aria-label={en ? "A plan, drawn" : "Un plan, dibujado"}>
      <figcaption className="mn-fig-cap">{data.real ? (en ? "Your plan, from inside" : "Tu plan, por dentro") : en ? "A plan, from inside" : "Un plan, por dentro"}</figcaption>
      <div className="mn-plan">
        <div className="mn-plan-head">
          <span className="mn-plan-k">Plan</span>
          <b>{data.name}</b>
          <span className="mn-plan-amt">{data.total}</span>
        </div>
        {data.cat ? (
          <div className="mn-plan-cat">
            <span className="mn-plan-k">{en ? "Category" : "Categoría"}</span>
            <span>{data.cat}</span>
          </div>
        ) : null}
        {data.parts.map((p) => (
          <div key={p.name} className="mn-plan-part">
            <div className="mn-plan-row">
              <span className="mn-plan-k">{en ? "Type" : "Tipo"}</span>
              <span>{p.name}</span>
              <span className="mn-plan-amt">{p.amount}</span>
            </div>
            {p.subs.map((s) => (
              <div key={s.name} className="mn-plan-sub">
                <span className="mn-plan-k">{en ? "Class" : "Clase"}</span>
                <span>{s.name}</span>
                <span className="mn-plan-amt">{s.amount}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="mn-fig-note">
        {data.real
          ? en
            ? "Two floors and no more: types inside the plan, classes inside a type. A class's spending already lives inside its type's: it is never counted twice."
            : "Dos pisos y no más: tipos dentro del plan y clases dentro de un tipo. El gasto de una clase ya vive dentro del de su tipo: nunca se cuenta dos veces."
          : en
            ? "Count it this way: the types add up to the plan, $400 + $300 + $300 = $1,000. The classes already live inside their type: $150 + $250 are Food's $400, not added on top."
            : "Cuéntalo así: los tipos suman el plan, $400 + $300 + $300 = $1,000. Las clases ya viven dentro de su tipo: $150 + $250 son los $400 de Comida, no se suman encima."}
      </p>
    </figure>
  );
}

const BANDS = [
  { from: 0, to: 44, es: "Frágil", en: "Fragile", tone: "bad" },
  { from: 45, to: 64, es: "Por ajustar", en: "Needs tuning", tone: "warn" },
  { from: 65, to: 79, es: "Bien encaminada", en: "On track", tone: "good" },
  { from: 80, to: 100, es: "Sólida", en: "Solid", tone: "good" },
] as const;

/** La misma colocación que la ayuda de Estudio: cuatro bandas iguales y
 * la nota dentro de la suya. */
function markAt(s: number, bands: readonly { from: number; to: number }[]) {
  const i = Math.max(0, bands.findIndex((b) => s >= b.from && s <= b.to));
  const b = bands[i]!;
  const within = (s - b.from + 0.5) / (b.to - b.from + 1);
  return Math.min(96, Math.max(4, ((i + within) / bands.length) * 100));
}

function HealthFigure({ lang }: { lang: "es" | "en" }) {
  const coach: Coach | null = useCoach();
  const en = lang === "en";
  const rows = useMemo(() => {
    if (!coach) return [];
    const raw = coach.pillars.map((p) => {
      const max = Math.round((SCORE_WEIGHTS[p.id] ?? 0) * 100);
      return { id: p.id, label: p.label, max, exact: (p.score * max) / 100, tone: p.tone };
    });
    // Los mismos redondeos que la ayuda de Estudio: las partes suman la nota exacta.
    const pts = raw.map((r) => Math.floor(r.exact));
    let left = coach.score - pts.reduce((a, b) => a + b, 0);
    raw.map((r, i) => ({ i, rem: r.exact - Math.floor(r.exact) })).sort((a, b) => b.rem - a.rem).forEach(({ i }) => {
      if (left > 0 && pts[i]! < raw[i]!.max) { pts[i] += 1; left -= 1; }
    });
    return raw.map((r, i) => ({ ...r, pts: pts[i]! }));
  }, [coach]);
  if (!coach || !rows.length) return null;
  const s = Math.max(0, Math.min(100, coach.score));
  const gaps = rows.map((r) => ({ ...r, miss: r.max - r.pts })).filter((r) => r.miss > 0).sort((a, b) => b.miss - a.miss);
  const top = gaps.filter((g) => g.miss === gaps[0]?.miss).slice(0, 2);
  const join = (xs: string[]) => xs.join(en ? " and " : " y ");
  return (
    <figure className="mn-fig" aria-label={en ? "Your grade, drawn" : "Tu nota, dibujada"}>
      <figcaption className="mn-fig-cap">{en ? "Your grade, on its scale" : "Tu nota, en su escala"}</figcaption>
      <div className="mn-fig-scale" aria-hidden>
        {BANDS.map((b) => (
          <span key={b.from} className={`mn-fig-band is-${b.tone}${s >= b.from && s <= b.to ? " is-here" : ""}`}>
            <i />
            <em>{en ? b.en : b.es}</em>
            <small>{b.from}–{b.to}</small>
          </span>
        ))}
        <b style={{ left: `${markAt(s, BANDS)}%` }}>{coach.score}</b>
      </div>
      <ul className="mn-fig-bars">
        {rows.map((r) => (
          <li key={r.id}>
            <span className="mn-fig-nm">{r.label}</span>
            <span className="mn-fig-track"><i style={{ width: `${r.max ? (r.pts / r.max) * 100 : 0}%` }} className={`is-${r.tone}`} /></span>
            <span className="mn-fig-pt">{en ? `${r.pts} of ${r.max}` : `${r.pts} de ${r.max}`}</span>
          </li>
        ))}
      </ul>
      <p className="mn-fig-note">
        {en ? <>The parts add up to your <b>{coach.score}</b>. </> : <>Las partes suman tu <b>{coach.score}</b>. </>}
        {top.length
          ? en
            ? <>Where you have most to gain is <b>{join(top.map((t) => t.label))}</b>: {top[0]!.miss} points to win{top.length > 1 ? " in each" : ""}.</>
            : <>Donde más te falta es en <b>{join(top.map((t) => t.label))}</b>: {top[0]!.miss} puntos por ganar{top.length > 1 ? " en cada una" : ""}.</>
          : en
            ? "No part is missing points: the grade is complete."
            : "A ninguna parte le faltan puntos: la nota está completa."}
      </p>
    </figure>
  );
}
