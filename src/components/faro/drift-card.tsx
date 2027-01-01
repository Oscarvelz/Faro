import { once } from "@/lib/faro/live-book";
import { useRef, useState } from "react";
import { CalendarPlus, ChevronDown, ChevronRight, ShieldCheck, X } from "lucide-react";
import { useFaro } from "./provider";
import { PiecePlate } from "./fit-pick";
import { Hint } from "./hint";
import { driftCandidates, type AskAlert } from "@/lib/faro/ask2";
import { vigilancia, type VigilCandidate } from "@/lib/faro/relato";
import { settleProgramaDrafts } from "@/lib/faro/programa-settle";
import { todayIso } from "@/lib/faro/loans";
import { formatMoney, uid } from "@/lib/faro/money";
import type { Lang, Line } from "@/lib/faro/types";
import "./drift-card.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

/* La placa de la pieza y los tramos del texto, la forma de la
 * casa para toda bandeja de la guardia (fallo de Oscar,
 * 2026-12-09). */
const plateEl = (icon?: string, color?: string) => (
  <PiecePlate small color={color ?? "var(--faint)"} icon={icon ?? "Package"} />
);
const detailSegsEl = (text: string) => (
  <span className="drift-detail">{text.split("\n").filter(Boolean).map((s, i) => (
    <span key={i} className="drift-seg">{s}</span>
  ))}</span>
);

/* EL DESLIZAMIENTO TAMBIÉN DESCARTA AQUÍ (fallo de Oscar,
 * 2026-12-09, sobre su teléfono vivo): la ventana promete arriba
 * «Desliza un aviso a la derecha para descartarlo» y las bandejas
 * de la guardia no cumplían — una promesa que la superficie no
 * cumple es intolerable (clase 6). El gesto es el de las filas de
 * la ventana (el mismo mecanismo de AvisoRow): deslizar a la
 * derecha más allá del umbral pide lo que la ✕ de la bandeja
 * pide — la confirmación de GuardRows, desde el fallo de Oscar
 * del 2026-12-10: deslizó una bandeja y se fue sin ningún
 * mensaje, y el descarte por error no tiene vuelta en el mes.
 * La consecuencia sigue siendo la de su propia equis (callar el
 * episodio por este mes), no la del área de descarte, que es de
 * los avisos de la ventana. */
export function useSwipeDismiss(onDismiss: () => void) {
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const dragEnd = useRef(0);
  const dxNow = useRef(0);
  const [dx, setDx] = useState(0);
  const [snap, setSnap] = useState(false);
  const handlers = {
    onPointerDown: (e: React.PointerEvent) => { if (e.button !== 0) return; drag.current = { x: e.clientX, moved: false }; dxNow.current = 0; setSnap(false); },
    onPointerMove: (e: React.PointerEvent) => {
      if (!drag.current) return;
      const d = e.clientX - drag.current.x;
      if (d > 6) drag.current.moved = true;
      dxNow.current = Math.max(0, Math.min(d, 150));
      setDx(dxNow.current);
    },
    onPointerUp: () => {
      if (!drag.current) return;
      const wasDx = dxNow.current;
      drag.current = null;
      dxNow.current = 0;
      setSnap(true);
      /* LA GUARDA SOLO MUERDE TRAS EL DESLIZAMIENTO ENTERO
       * (fallo de Oscar, 2026-12-31, con sus fotos, reproducido
       * en banco): la guarda nació para comerse el clic que
       * sigue a un deslizamiento de descarte, pero se armaba
       * con cualquier deriva del dedo mayor de 6 px, y un toque
       * de teléfono casi siempre deriva eso. El clic se moría
       * en la captura antes de llegar al botón: «Programarlo»,
       * «Anotarlo hoy» y la ✕ no hacían nada. Medido: el clic
       * directo asienta; la secuencia de dedo con +9 px, nada.
       * Ahora la guarda se arma solo cuando el gesto cruzó el
       * umbral del descarte (88 px): la deriva corta es un
       * toque con el dedo temblando, y su clic es el toque de
       * la persona, no un resto del gesto. */
      if (wasDx > 88) { onDismiss(); dragEnd.current = Date.now(); }
      setDx(0);
      window.setTimeout(() => setSnap(false), 280);
    },
    onPointerCancel: () => { drag.current = null; setSnap(true); setDx(0); },
    onClickCapture: (e: React.MouseEvent) => { if (Date.now() - dragEnd.current < 350 && dragEnd.current > 0) { e.preventDefault(); e.stopPropagation(); dragEnd.current = 0; } },
  };
  const style = dx > 0 || snap ? { transform: dx ? `translateX(${dx}px)` : undefined, transition: snap ? "transform .25s ease" : undefined } : undefined;
  return { handlers, style, swiping: dx > 0 };
}

function DriftRow({ a, lang, display, onMute }: { a: AskAlert; lang: Lang; display: Parameters<typeof formatMoney>[1]; onMute: (a: AskAlert) => void }) {
  const { handlers, style, swiping } = useSwipeDismiss(() => onMute(a));
  return (
    <div className={`drift-row${swiping ? " is-swiping" : ""}`} data-anchor="drift-row" {...handlers} style={style}>
      <span className="drift-top"><span className="drift-bullet" aria-hidden>•</span><span className="drift-head">{plateEl(a.icon, a.color)}<span className="drift-titles"><span className="drift-concept">{a.concept}</span>{a.parent ? <span className="drift-parent">• {a.parent}</span> : null}</span></span>{a.amountMinor ? <b className="num">{formatMoney(a.amountMinor, display, lang)}</b> : null}<button type="button" className="drift-x" data-anchor="drift-dismiss" aria-label={L(lang, "No avisar de este episodio", "Do not flag this episode")} onClick={() => onMute(a)}>
        <X aria-hidden />
      </button></span>
      {a.facts ? (
        <span className="drift-facts">{a.facts.map(([k, v]) => (
          <span key={k} className="drift-fact"><em>{k}</em><b className="num">{v}</b></span>
        ))}</span>
      ) : (
        detailSegsEl(a.detail)
      )}
    </div>
  );
}

function VigilRow({ c, lang, onMute, onProgram, onBook, onOpen }: { c: VigilCandidate; lang: Lang; onMute: (c: VigilCandidate) => void; onProgram: (c: VigilCandidate) => void; onBook: (c: VigilCandidate) => void; onOpen?: (c: VigilCandidate) => void }) {
  const { handlers, style, swiping } = useSwipeDismiss(() => onMute(c));
  return (
    <div className={`drift-row${swiping ? " is-swiping" : ""}${onOpen ? " is-open-door" : ""}`} data-anchor="drift-row" {...handlers} style={style} onClick={onOpen ? () => onOpen(c) : undefined}>
      <span className="drift-top"><span className="drift-bullet" aria-hidden>•</span><span className="drift-head">{plateEl(c.icon, c.color)}<span className="drift-titles"><span className="drift-concept">{c.concept}</span>{c.parent ? <span className="drift-parent">• {c.parent}</span> : null}</span></span>{c.amountMinor ? <b className="num">{formatMoney(c.amountMinor, c.currency, lang)}</b> : null}<button type="button" className="drift-x" data-anchor="drift-dismiss" aria-label={L(lang, "No avisar de este episodio", "Do not flag this episode")} onClick={(e) => { e.stopPropagation(); onMute(c); }}>
        <X aria-hidden />
      </button></span>
      {detailSegsEl(c.text)}
      {c.kind === "sin-programar" ? <button type="button" className="drift-act" data-anchor="drift-schedule" onClick={(e) => { e.stopPropagation(); onProgram(c); }}><CalendarPlus aria-hidden />{L(lang, "Programarlo", "Schedule it")}</button> : null}
      {c.kind === "no-llego" ? <button type="button" className="drift-act" data-anchor="drift-book" onClick={(e) => { e.stopPropagation(); onBook(c); }}>{L(lang, "Anotarlo hoy", "Book it today")}</button> : null}
    </div>
  );
}


/** La llave de supresión de una candidata de vigilancia(): su clase,
 * su concepto y su mes — el episodio del mes próximo vuelve solo. */
export function vigilKey(c: VigilCandidate): string {
  return `${c.kind}|${c.concept}|${c.date.slice(0, 7)}`;
}

/** Las candidatas de En guardia, contadas una sola vez por los dos
 * motores con las supresiones del libro aplicadas: la tarjeta de
 * Central y la sección de la ventana de Avisos leen de aquí, y el
 * contador de la campana cuenta lo mismo que la ventana muestra. */
export function guardCandidates(ledger: Parameters<typeof driftCandidates>[0], lang: Lang, names: Parameters<typeof driftCandidates>[3]): { drift: AskAlert[]; vigilAll: VigilCandidate[] } {
  const today = todayIso();
  const key = today.slice(0, 7);
  const driftMuted = new Set(ledger.settings.driftMuted ?? []);
  const vigilMuted = new Set(ledger.settings.vigilMuted ?? []);
  // Central y la ventana de Avisos preguntan lo mismo: se cuenta una vez por libro. El tema entra porque tiñe sus colores.
  return once(ledger, `guardia|${lang}|${today}|${document.documentElement.dataset.theme}`, () => ({
    drift: driftCandidates(ledger, key, lang, names, today, driftMuted),
    vigilAll: vigilancia(ledger, key, lang, today).filter((c) => c.kind !== "llega" && !vigilMuted.has(vigilKey(c))),
  }));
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
 * repite aquí: ya vive en «Pagos por atender», y la casa no dice
 * dos veces lo mismo.
 *
 * Cada aviso lleva su ✕: quitarlo guarda su episodio en los ajustes
 * del libro (driftMuted / vigilMuted, como dueAlertsDismissed) y el
 * episodio del mes próximo vuelve solo — el id de la deriva lleva el
 * mes y la llave de vigilancia se corta al mes. Preguntar al Asesor
 * no se suprime nunca: la supresión manda sobre la tarjeta, no sobre
 * la respuesta.
 */
export function GuardRows({ drift, vigilAll, expanded, onDoor }: { drift: AskAlert[]; vigilAll: VigilCandidate[]; expanded: boolean; onDoor?: () => void }) {
  const { session, lang, commit, setUi } = useFaro();
  /* EL DESCARTE PIDE SU CONFIRMACIÓN (fallo de Oscar,
   * 2026-12-10, con su foto de la bandeja):
   * deslizó una tarjeta a la derecha y se descartó sin
   * ningún mensaje confirmatorio, y un descarte por error
   * no tiene vuelta en el mes. Los avisos de la ventana
   * piden la suya desde el 2026-12-06; las bandejas de la
   * guardia piden la misma, con su consecuencia dicha en
   * la ventana: el episodio se calla por este mes y vuelve
   * solo el que viene. La ✕ y el deslizamiento comparten
   * la puerta, como comparten la consecuencia. */
  const [pending, setPending] = useState<{ concept: string; run: () => void } | null>(null);
  if (!session) return null;
  const ledger = session.ledger;
  const today = todayIso();
  const key = today.slice(0, 7);
  const vigil = vigilAll;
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
  const askDrift = (a: AskAlert) => setPending({ concept: a.concept, run: () => muteDrift(a.id) });
  const askVigil = (c: VigilCandidate) => setPending({ concept: c.concept, run: () => muteVigil(c) });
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
  /* LA BANDEJA TAMBIÉN ABRE SU GASTO (fallo de Oscar, 2026-12-31):
   * «Si toco Google One o cualquier otro gasto, me gustaría que
   * se abra. Como en el segundo screenshot». Las filas de «Pagos
   * por atender» abren su pago desde la 1.3.1147; las bandejas de
   * la guardia no abrían nada. Tocar la bandeja abre el editor de
   * su línea, por el mismo camino de la casa: la del no-llegó
   * abre su línea de origen (srcId); la del sin-programar, su
   * asiento más reciente con su concepto. Los botones de la
   * bandeja no abren: quedan para sus verbos. Quien monta las
   * filas en el panel pasa su cierre (onDoor), como la tarjeta
   * de pagos. */
  const openVigil = (c: VigilCandidate) => {
    if (!session) return;
    let line: Line | undefined;
    if (c.srcId) {
      for (const m of Object.values(session.ledger.months)) { line = m.lines.find((l) => l.id === c.srcId); if (line) break; }
    }
    if (!line && c.kind === "sin-programar") {
      const keys = Object.keys(session.ledger.months).sort().reverse();
      for (const k of keys) {
        const ls = session.ledger.months[k].lines.filter((l) => l.concept === c.concept && !l.kind.startsWith("income"));
        if (ls.length) { line = ls[ls.length - 1]; break; }
      }
    }
    if (!line) return;
    const k = line.kind;
    const section: "income" | "fixed" | "variable" | "shops" | "subs" = k.startsWith("income") ? "income" : k === "expense-fixed" ? "fixed" : k === "expense-variable" ? "variable" : k === "purchase" ? "shops" : "subs";
    const y = Number((line.monthKey ?? "").slice(0, 4));
    const m = Number((line.monthKey ?? "").slice(5, 7));
    onDoor?.();
    setUi({ section, vault: null, manual: null, editing: line.id, highlight: line.id, ...(y > 0 && m > 0 ? { year: y, month: m } : {}) });
  };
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
  /* 2026-12-09 (fallo de Oscar): cada bandeja lleva la placa de su
   * pieza (su icono en su color, la forma de la casa) y los textos
   * largos se separan en latidos por una línea, como el Manual:
   * el dato trae los tramos con «\n» y aquí se presentan. Las
   * bandejas son componentes (DriftRow / VigilRow, arriba) porque
   * cada una guarda su propio gesto de deslizamiento. */

  /* 2026-12-09 (fallo de Oscar): la píldora de clase no existe.
   * Primero salió de la cabecera porque le quitaba el paso al
   * nombre («Remes…»); después cayó entera: el texto ya dice lo
   * que la píldora decía — «cobró dos veces», «no llegó», «viene
   * subiendo» — y decirlo dos veces es espacio perdido, la misma
   * razón por la que el sin-programar perdió la suya. La cabecera
   * queda para la pieza, su nombre entero, su cifra y la equis, y
   * las puertas (Programarlo, Anotarlo hoy) se quedan: una puerta
   * no dice, hace. */
  /* 2026-12-09 (fallo de Oscar): la guardia tiene su propia
   * tarjeta desplegable — plegada deja ver por encima lo más
   * valioso (el primer aviso del orden fijo, entero, sin cortar)
   * y la tira de la tarjeta anuncia los demás; desplegada los
   * muestra todos. El pliegue vive en la casa que la monta. */
  const ordered = [
    ...driftDesc.map((a) => <DriftRow key={a.id} a={a} lang={lang} display={ledger.settings.display} onMute={askDrift} />),
    ...vigilOrdered.map((c) => <VigilRow key={vigilKey(c)} c={c} lang={lang} onMute={askVigil} onProgram={programVigil} onBook={bookVigil} onOpen={openVigil} />),
    ...driftRest.map((a) => <DriftRow key={a.id} a={a} lang={lang} display={ledger.settings.display} onMute={askDrift} />),
  ];
  return (
    <div className="drift-rows">
      {expanded ? ordered : ordered.slice(0, 1)}
      {pending ? (
        <div className="drift-confirm-scrim" role="presentation" onClick={() => setPending(null)}>
          <div className="drift-confirm" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            {/* El escudo de la guardia junto a la pregunta, en
                su misma línea, como manda la ley de envoltorio
                para toda ventana. */}
            <div className="drift-confirm-head">
              <span className="drift-confirm-ic"><ShieldCheck aria-hidden /></span>
              <p>{L(lang, "¿Descartar este aviso?", "Dismiss this notice?")}</p>
            </div>
            <p className="drift-confirm-where">{L(lang, `«${pending.concept}» se calla por este mes y vuelve solo el mes que viene: no se borra nada de tu libro.`, `"${pending.concept}" stays quiet for this month and comes back on its own next month: nothing is deleted from your book.`)}</p>
            <div className="drift-confirm-row">
              <button type="button" className="panel-act is-quiet" onClick={() => setPending(null)}>{L(lang, "Cancelar", "Cancel")}</button>
              <button type="button" className="panel-act" data-anchor="drift-confirm-yes" onClick={() => { pending.run(); setPending(null); }}>{L(lang, "Descartar", "Dismiss")}</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** La tarjeta de Central: el cascarón con su pliegue. Desde el
 * fallo de Oscar del 2026-12-09 la casa de En guardia es la
 * ventana de Avisos (la sección vive en panel.tsx); esta tarjeta
 * queda en el archivo por si la casa vuelve a querer las dos
 * vitrinas, y Central ya no la monta. */
export function DriftCard() {
  const { session, lang, names, has } = useFaro();
  /* 1.3.526 (fallo de Oscar): la tarjeta vive al final de Central y
   * se puede plegar; nace desplegada y queda como la persona la
   * deje — el pliegue se guarda en el aparato, no en el libro. */
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem("faro-drift-open") !== "0"; } catch { return true; }
  });
  if (!session || !has("central.drift")) return null;
  const { drift, vigilAll } = guardCandidates(session.ledger, lang, names);
  if (!drift.length && !vigilAll.length) return null;
  const toggle = () => {
    setOpen((v) => {
      try { localStorage.setItem("faro-drift-open", v ? "0" : "1"); } catch { /* ignore */ }
      return !v;
    });
  };
  return (
    <section className="card drift-card" data-anchor="drift-card">
      <div className="drift-head">
        <ShieldCheck aria-hidden />
        <h2 className="serif">{L(lang, "En guardia", "On guard")}</h2>
        <Hint topic="vigilancia" />
        <button type="button" className="drift-pill" data-anchor="drift-fold" aria-label={L(lang, open ? "Plegar" : "Desplegar", open ? "Fold" : "Unfold")} onClick={toggle}>
          {open ? <ChevronDown aria-hidden /> : <ChevronRight aria-hidden />}
        </button>
      </div>
      {open ? <GuardRows drift={drift} vigilAll={vigilAll} expanded /> : null}
    </section>
  );
}
