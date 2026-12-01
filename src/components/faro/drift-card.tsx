import { useState } from "react";
import { ChevronDown, ChevronRight, Eye, X } from "lucide-react";
import { useFaro } from "./provider";
import { Hint } from "./hint";
import { driftCandidates, type AskAlert } from "@/lib/faro/ask2";
import { vigilancia, type VigilCandidate } from "@/lib/faro/relato";
import { settleProgramaDrafts } from "@/lib/faro/programa-settle";
import { todayIso } from "@/lib/faro/loans";
import { formatMoney, uid } from "@/lib/faro/money";
import type { Line } from "@/lib/faro/types";
import "./drift-card.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

const KIND_WORD: Record<AskAlert["kind"], [string, string]> = {
  deriva: ["Deriva", "Drift"],
  salto: ["Salto", "Jump"],
  ausencia: ["Ausencia", "Absence"],
  duplicado: ["Duplicado", "Duplicate"],
  primero: ["Primero", "First time"],
  descubierto: ["Descubierto", "Uncovered"],
};

/** La llave de supresión de una candidata de vigilancia(): su clase,
 * su concepto y su mes — el episodio del mes próximo vuelve solo. */
export function vigilKey(c: VigilCandidate): string {
  return `${c.kind}|${c.concept}|${c.date.slice(0, 7)}`;
}

/**
 * Ola 33 (1.3.496) — LA VIGILANCIA SE PRESENTA SOLA. Las candidatas
 * de la deriva (Ola 33) y de la vigilancia de programas (Ola 446)
 * vivían como DATOS: solo se decían cuando alguien preguntaba al
 * Asesor («¿algo cambió?»). Esta tarjeta de Central las presenta sin
 * pregunta, con el presupuesto de la casa: la deriva trae hasta tres,
 * ordenadas por peso; de la vigilancia se muestran hasta tres de las
 * clases que no tenían superficie — lo que NO llegó y lo que se
 * repite sin estar programado. Lo que llega (vence en ≤7 días) NO se
 * repite aquí: ya vive en «Pagos que se acercan», y la casa no dice
 * dos veces lo mismo.
 *
 * Cada aviso lleva su ✕: quitarlo guarda su episodio en los ajustes
 * del libro (driftMuted / vigilMuted, como dueAlertsDismissed) y el
 * episodio del mes próximo vuelve solo — el id de la deriva lleva el
 * mes y la llave de vigilancia se corta al mes. Preguntar al Asesor
 * no se suprime nunca: la supresión manda sobre la tarjeta, no sobre
 * la respuesta.
 */
export function DriftCard() {
  const { session, lang, names, has, commit } = useFaro();
  /* 1.3.526 (fallo de Oscar): la tarjeta vive al final de Central y
   * se puede plegar; nace desplegada y queda como la persona la
   * deje — el pliegue se guarda en el aparato, no en el libro. */
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem("faro-drift-open") !== "0"; } catch { return true; }
  });
  if (!session || !has("central.drift")) return null;
  const ledger = session.ledger;
  const today = todayIso();
  const key = today.slice(0, 7);
  const driftMuted = new Set(ledger.settings.driftMuted ?? []);
  const vigilMuted = new Set(ledger.settings.vigilMuted ?? []);
  const drift = driftCandidates(ledger, key, lang, names, today, driftMuted);
  const vigilAll = vigilancia(ledger, key, lang, today).filter((c) => c.kind !== "llega" && !vigilMuted.has(vigilKey(c)));
  const vigil = vigilAll.slice(0, 3);
  const vigilMore = vigilAll.length - vigil.length;
  if (!drift.length && !vigil.length) return null;

  const muteDrift = (id: string) => commit(
    (s) => ({ ...s, settings: { ...s.settings, driftMuted: [...(s.settings.driftMuted ?? []).filter((x) => x !== id), id] } }),
    L(lang, "Aviso quitado por este mes", "Flag removed for this month"));
  const muteVigil = (c: VigilCandidate) => {
    const k = vigilKey(c);
    commit(
      (s) => ({ ...s, settings: { ...s.settings, vigilMuted: [...(s.settings.vigilMuted ?? []).filter((x) => x !== k), k] } }),
      L(lang, "Aviso quitado por este mes", "Flag removed for this month"));
  };
  /* LA VIGILANCIA PROPONE Y CUMPLE (1.3.501, fallo de Oscar):
   * la tarjeta ya no promete — hace. El sin-programar gana su
   * botón «Programarlo»: el programa mensual nace por la costura
   * de la casa (settleProgramaDrafts) con la mediana, la
   * categoría y la próxima fecha usual que la candidata trae.
   * El no-llegó gana «Anotarlo hoy»: la línea esperada se asienta
   * hoy con la identidad de su línea de origen (misma serie: la
   * vigilancia deja de avisar porque ya llegó), sin marcas de
   * recurrencia — fue un asiento, no un programa. */
  const programVigil = (c: VigilCandidate) => commit(
    (s) => {
      const settled = settleProgramaDrafts(s, [{ op: "gasto", clase: "fijo", amountMinor: c.amountMinor, currency: c.currency, concept: c.concept, categoryId: c.catId ?? "", subId: c.subId ?? "", cadence: "monthly", firstDate: c.date, clause: "", duplicate: null }]);
      /* El programa nace en su primera fecha (puede caer el mes
       * próximo, fuera de las cubetas que la vigilancia de este
       * mes mira): el episodio se suprime con la misma
       * confirmación, o la tarjeta seguiría proponiendo lo que
       * ya se programó. La llave es la de la candidata rendida. */
      const k = vigilKey(c);
      return { ...settled, settings: { ...settled.settings, vigilMuted: [...(settled.settings.vigilMuted ?? []).filter((x) => x !== k), k] } };
    },
    L(lang, "Quedó programado", "Scheduled"));
  const bookVigil = (c: VigilCandidate) => commit(
    (s) => {
      if (!c.srcId) return s;
      let src: Line | undefined;
      for (const m of Object.values(s.months)) { src = m.lines.find((l) => l.id === c.srcId); if (src) break; }
      if (!src) return s;
      const { nextDue: _nd, srcMinor: _sm, srcCurrency: _sc, split: _sp, ...rest } = src;
      const line: Line = { ...rest, id: uid(), monthKey: key, bookedOn: today, startedOn: today, recurring: false, cadence: "", nextDue: "", history: [] };
      const month = s.months[key] ?? { lines: [] };
      return { ...s, months: { ...s.months, [key]: { ...month, lines: [...month.lines, line] } } };
    },
    L(lang, "Ingreso anotado", "Income recorded"));

  const toggle = () => {
    setOpen((v) => {
      try { localStorage.setItem("faro-drift-open", v ? "0" : "1"); } catch { /* ignore */ }
      return !v;
    });
  };

  /* 1.3.543 (Oscar, con foto): LA TARJETA TIENE UN ORDEN. Antes los
   * dos bloques se pegaban en el orden en que cada motor los traía
   * y la vista no sabía qué iba primero ni por qué. Ahora la lista
   * es una sola y su orden es fijo: primero lo que hay que cubrir
   * (el descubierto), después lo que no llegó, después lo que se
   * repite sin programar, y al final los cambios medidos de la
   * deriva, en su orden de peso. Y el descubierto no se cuenta en
   * un párrafo suelto: trae sus cifras como renglones con nombre
   * (facts), cada una en su sitio, como manda la ley de envoltorio. */
  const driftDesc = drift.filter((a) => a.kind === "descubierto");
  const driftRest = drift.filter((a) => a.kind !== "descubierto");
  const vigilOrdered = [...vigil.filter((c) => c.kind === "no-llego"), ...vigil.filter((c) => c.kind !== "no-llego")];
  const driftRow = (a: AskAlert) => (
    <div key={a.id} className="drift-row" data-anchor="drift-row">
      <span className="drift-top"><span className="drift-bullet" aria-hidden>•</span><span className="drift-concept">{a.concept}</span><span className="drift-kind">- {L(lang, ...KIND_WORD[a.kind])}</span>{a.amountMinor ? <b className="num">{formatMoney(a.amountMinor, ledger.settings.display, lang)}</b> : null}<button type="button" className="drift-x" data-anchor="drift-dismiss" aria-label={L(lang, "No avisar de este episodio", "Do not flag this episode")} onClick={() => muteDrift(a.id)}>
        <X aria-hidden />
      </button></span>
      {a.facts ? (
        <span className="drift-facts">{a.facts.map(([k, v]) => (
          <span key={k} className="drift-fact"><em>{k}</em><b className="num">{v}</b></span>
        ))}</span>
      ) : (
        <span className="drift-detail">{a.detail}</span>
      )}
    </div>
  );
  const vigilRow = (c: VigilCandidate) => (
    <div key={vigilKey(c)} className="drift-row" data-anchor="drift-row">
      <span className="drift-top"><span className="drift-bullet" aria-hidden>•</span><span className="drift-concept">{c.concept}</span><span className="drift-kind">- {c.kind === "no-llego" ? L(lang, "No llegó", "Did not arrive") : L(lang, "Sin programar", "Not scheduled")}</span>{c.amountMinor ? <b className="num">{formatMoney(c.amountMinor, c.currency, lang)}</b> : null}<button type="button" className="drift-x" data-anchor="drift-dismiss" aria-label={L(lang, "No avisar de este episodio", "Do not flag this episode")} onClick={() => muteVigil(c)}>
        <X aria-hidden />
      </button></span>
      <span className="drift-detail">{c.text}</span>
      {c.kind === "sin-programar" ? <button type="button" className="drift-act" data-anchor="drift-schedule" onClick={() => programVigil(c)}>{L(lang, "Programarlo", "Schedule it")}</button> : null}
      {c.kind === "no-llego" ? <button type="button" className="drift-act" data-anchor="drift-book" onClick={() => bookVigil(c)}>{L(lang, "Anotarlo hoy", "Book it today")}</button> : null}
    </div>
  );

  return (
    <section className="card drift-card" data-anchor="drift-card">
      <div className="drift-head">
        <Eye aria-hidden />
        <h2 className="serif">{L(lang, "La vigilancia", "The watch")}</h2>
        <Hint topic="vigilancia" />
        <button type="button" className="drift-pill" data-anchor="drift-fold" aria-label={L(lang, open ? "Plegar" : "Desplegar", open ? "Fold" : "Unfold")} onClick={toggle}>
          {open ? <ChevronDown aria-hidden /> : <ChevronRight aria-hidden />}
        </button>
      </div>
      {open ? (
      <div className="drift-rows">
        {driftDesc.map(driftRow)}
        {vigilOrdered.map(vigilRow)}
        {driftRest.map(driftRow)}
      </div>
      ) : null}
      {open && vigilMore > 0 ? <p className="drift-more">{L(lang, `y ${vigilMore} más en la vigilancia de tus programas`, `and ${vigilMore} more in the watch over your schedules`)}</p> : null}
    </section>
  );
}
