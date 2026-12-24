// Remesas (1.3.86): the Cambio "Enviar a…" panel (a normal ledger line) and the Estudio Remesas card.
import "./remesas.css";
import { useMemo, useState } from "react";
import { useFaro } from "./provider";
import { Head } from "./panorama";
import { FieldTip } from "./ui";
import { PickButton, PickSheet, PiecePlate } from "./fit-pick";
import { categoryColor } from "@/lib/faro/colors";
import { namedIconFor } from "@/lib/faro/faces";
import { plainLine } from "./people";
import { importToast } from "./bank-dock";
import { useLayer } from "@/lib/manual/back";
import { dateFmt } from "@/lib/faro/datefmt";
import { convertMinor, formatMoney, formatRate } from "@/lib/faro/money";
import { deleteLine, upsertLine } from "@/lib/faro/reducer";
import { remitTrend } from "@/lib/faro/remesas";
import { remitPeopleOf } from "@/lib/faro/remit-people";
import { RemitFace, RemitPeople, RemitToField } from "./remit-people";
import { Lock, Send, UserRound, Waves } from "lucide-react";
import type { Currency, Group } from "@/lib/faro/types";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
const todayIso = () => { const d = new Date(); return `${todayKey()}-${String(d.getDate()).padStart(2, "0")}`; };

/** Cambio → "Enviar a": the converted amount (or the typed one) becomes one expense line in the chosen book and category, this month. */
export function SendPanel({ fromMinor, from, toMinor, to, onDone }: { fromMinor: number; from: Currency; toMinor: number; to: Currency; onDone: () => void }) {
  const { session, lang, names, commit, commitGuarded } = useFaro();
  useLayer(true, onDone);
  const state = session!.ledger;
  const rate = state.settings.rateE4;
  const [group, setGroup] = useState<Group>(() => (localStorage.getItem("faro-send-group") === "fixed" ? "fixed" : "variable"));
  const [money, setMoney] = useState<Currency>(to);
  const cats = useMemo(() => state.structure.categories.filter((c) => !c.hidden && c.group === group).sort((a, b) => a.order - b.order), [state.structure, group]);
  const pick = (g: Group) => {
    const list = state.structure.categories.filter((c) => !c.hidden && c.group === g);
    const saved = localStorage.getItem(`faro-send-cat-${g}`);
    return (list.find((c) => c.id === saved) ?? list.find((c) => c.role === "remittance") ?? list[0])?.id ?? "";
  };
  const [cat, setCat] = useState(() => pick(group));
  const [catOpen, setCatOpen] = useState(false);
  const catObj = cats.find((c) => c.id === cat);
  // 1.3.118: Remesas → Para: who the money goes to (optional). Starts on the last person used here, if they still exist.
  const [toWho, setToWho] = useState(() => { const last = localStorage.getItem("faro-send-to") ?? ""; return remitPeopleOf(state).some((p) => p.id === last) ? last : ""; });
  // LA PERSONA, SIEMPRE EN ESTA VENTANA (Oscar, 2026-12-24, sobre su
  // foto: «no tiene la opción de añadir aquí el nombre de la persona a
  // la que envió»): esta ventana ES el envío, y nombrar a quién va es
  // su punto. Las dos cercas viejas (solo categoría de remesa, y la
  // puerta remit.for de Ritmo) la dejaban sin campo en su uso diario;
  // su palabra las retira de ESTE panel. El editor de líneas conserva
  // las suyas. Y el selector es el directorio unido: la persona del
  // Registro y la de Remesas son la misma (el puente, remit-people.ts).
  const toPerson = toWho ? remitPeopleOf(state).find((p) => p.id === toWho) ?? null : null;
  const toName = toPerson?.name ?? "";
  const amount = money === from ? fromMinor : toMinor;
  const other = money === from ? toMinor : fromMinor;
  const otherCur: Currency = money === "USD" ? "NIO" : "USD";
  const ok = amount > 0 && !!cat && cats.some((c) => c.id === cat);
  const save = () => {
    if (!ok) return;
    const monthKey = todayKey();
    localStorage.setItem("faro-send-group", group);
    localStorage.setItem(`faro-send-cat-${group}`, cat);
    localStorage.setItem("faro-send-to", toName ? toWho : "");
    const usd = money === "USD" ? amount : convertMinor(amount, "NIO", "USD", rate);
    const nio = money === "NIO" ? amount : convertMinor(amount, "USD", "NIO", rate);
    const note = L(lang, `Desde Cambio: ${formatMoney(usd, "USD", lang)} = ${formatMoney(nio, "NIO", lang)} a C$${formatRate(rate)} por US$`, `From Exchange: ${formatMoney(usd, "USD", lang)} = ${formatMoney(nio, "NIO", lang)} at C$${formatRate(rate)} per US$`);
    const line = plainLine({ kind: group === "fixed" ? "expense-fixed" : "expense-variable", categoryId: cat, concept: names.cat(cat), amountMinor: amount, currency: money, monthKey, bookedOn: todayIso(), note });
    const sent = toName ? { ...line, to: toWho } : line;
    commit((s) => upsertLine(s, sent), L(lang, `Enviar a ${names.cat(cat)}`, `Send to ${names.cat(cat)}`));
    const book = group === "fixed" ? L(lang, "Fijos", "Fixed") : L(lang, "Variables", "Variable");
    importToast({ text: toName ? L(lang, `Guardado en ${names.cat(cat)} · ${toName}`, `Saved to ${names.cat(cat)} · ${toName}`) : L(lang, `Guardado en ${names.cat(cat)} · ${book}`, `Saved to ${names.cat(cat)} · ${book}`), undo: () => commitGuarded((s) => deleteLine(s, monthKey, line.id), L(lang, "Deshacer envío", "Undo send")) });
    onDone();
  };
  return (
    <div className="ah-form sc-form slip-apply cv-send" data-test="cv-send">
      {/* LA CABECERA DE VERDAD (Oscar, 2026-12-24: «está pobre en su
          cabecera. Y está demasiado pequeño»): placa con el avión de
          enviar, el título como título, la persona elegida con su
          cara a la derecha, y la cifra como héroe debajo. */}
      <div className="cv-send-head">
        <span className="cv-send-plate"><Send aria-hidden /></span>
        <span className="cv-send-title">{L(lang, "Enviar a", "Send to")}<FieldTip topic="cambio-enviar" /></span>
        {toPerson ? <span className="cv-send-who"><RemitFace person={toPerson} size="sm" /><span>{toPerson.name}</span></span> : null}
      </div>
      <div className="cv-send-sum">
        <strong className="num cv-send-amt" data-test="cv-send-amt">{formatMoney(amount, money, lang)}</strong>
        {/* SIN LA TASA (Oscar, 2026-12-24): esta ventana solo existe
            dentro del centro de conversiones — su única puerta es el
            Cambio, y la calculadora llega a ella por el mismo Cambio —
            así que la tasa ya está en pantalla arriba y repetirla aquí
            sobra. Lo que se queda es la equivalencia del monto («=
            $100»), que sí dice algo nuevo. Si un día nace otra puerta
            de envío fuera del Cambio, la tasa vuelve en esa puerta,
            que es donde haría falta. */}
        <span className="cv-send-eq">
          <b className="num">= {formatMoney(other, otherCur, lang)}</b>
        </span>
      </div>
      <div className="ah-grid">
        <RemitToField unified value={toWho} onChange={setToWho} />
        <div className="label is-wide">
          <span className="lab-head">{L(lang, "Libro", "Book")}<FieldTip topic="libros" /></span>
          <div className="ah-sign cv-book" role="radiogroup" aria-label={L(lang, "Libro", "Book")}>
            {(["fixed", "variable"] as const).map((g) => (
              <button key={g} type="button" role="radio" data-test={`cv-send-${g}`} aria-checked={group === g} aria-pressed={group === g} onClick={() => { setGroup(g); setCat(pick(g)); }}>{g === "fixed" ? <Lock aria-hidden /> : <Waves aria-hidden />}{g === "fixed" ? L(lang, "Fijo", "Fixed") : "Variable"}</button>
            ))}
          </div>
        </div>
        {/* LA TABLETA AL LADO DE LA CATEGORÍA (Oscar, 2026-12-24, sobre
            sus dos recortes: «es innecesario ese espacio para categorías
            y para hacer la selección de moneda»): la categoría deja su
            fila entera por un botón compacto que abre su hoja, y la
            moneda deja sus dos botones de palabra por la tableta de
            signos ($ | C$) en un solo marco, su celda elegida teñida
            del color de Remesas. Una fila hace el trabajo de dos. */}
        <div className="cv-send-pair">
          <div className="label">
            <span className="lab-head">{L(lang, "Categoría", "Category")}<FieldTip topic="f-categoria" /></span>
            <PickButton test="cv-cat-pick" open={catOpen} onOpen={() => setCatOpen(true)} mark={catObj ? <PiecePlate small color={categoryColor(catObj.id, catObj.color)} icon={namedIconFor(catObj)} /> : <UserRound />} text={cat ? names.cat(cat) : ""} placeholder={L(lang, "Categoría", "Category")} />
            {catOpen ? (
              <PickSheet
                test="cv-cat-sheet"
                title={L(lang, "Categoría", "Category")}
                value={cat}
                items={cats.map((c) => ({ id: c.id, label: names.cat(c.id), mark: <PiecePlate small color={categoryColor(c.id, c.color)} icon={namedIconFor(c)} />, color: categoryColor(c.id, c.color) }))}
                onClose={() => setCatOpen(false)}
                onPick={(id) => { setCat(id); setCatOpen(false); }}
              />
            ) : null}
          </div>
          <div className="label">
            <span className="lab-head">{L(lang, "Moneda", "Currency")}<FieldTip topic="f-moneda" /></span>
            <div className="cv-cur-tab" role="radiogroup" aria-label={L(lang, "Moneda", "Currency")}>
              <button type="button" role="radio" aria-checked={money === "USD"} className={money === "USD" ? "is-on" : undefined} onClick={() => setMoney("USD")}>$</button>
              <button type="button" role="radio" aria-checked={money === "NIO"} className={money === "NIO" ? "is-on" : undefined} onClick={() => setMoney("NIO")}>C$</button>
            </div>
          </div>
        </div>
      </div>
      <div className="ah-actions">
        <button type="button" className="btn secondary" onClick={onDone}>{L(lang, "Cancelar", "Cancel")}</button>
        <button type="button" className="btn" data-test="cv-send-save" disabled={!ok} onClick={save}>{L(lang, "Guardar", "Save")}</button>
      </div>
    </div>
  );
}

/** Estudio → Remesas: this month vs last, six months of bars (this one lit), the average as a dashed line. */
export function RemitCard({ monthKey }: { monthKey: string }) {
  const { session, lang } = useFaro();
  const tr = useMemo(() => (session ? remitTrend(session.ledger, monthKey, 6) : null), [session, monthKey]);
  if (!tr || !tr.any) return null;
  const usd = (m: number) => formatMoney(m, "USD", lang);
  const nio = (m: number) => formatMoney(m, "NIO", lang);
  const max = Math.max(...tr.months.map((m) => m.usd), 1);
  const avgPct = (tr.avgUsd / max) * 100;
  const mon = (key: string) => {
    const [y, m] = key.split("-").map(Number);
    return dateFmt(lang === "en" ? "en-US" : "es-NI", { month: "short" }).format(new Date(y!, m! - 1, 1)).replace(".", "");
  };
  const d = tr.deltaPct;
  const tone = d === null ? "" : d > 0 ? " is-up" : d < 0 ? " is-down" : "";
  return (
    <section className="card rm-card" data-test="remit-card">
      <Head kicker={L(lang, "Lo que mandas a casa", "What you send home")} title={L(lang, "Remesas", "Remittances")} topic="remesas-estudio" />
      <div className="rm-pair">
        <div>
          <em>{L(lang, "Este mes", "This month")}</em>
          <strong className="num rm-now" data-test="remit-now">{usd(tr.now.usd)}</strong>
          <small className="num">{nio(tr.now.nio)}</small>
        </div>
        <div>
          <em>{L(lang, "Mes pasado", "Last month")}</em>
          <strong className="num rm-prev" data-test="remit-prev">{usd(tr.prev.usd)}</strong>
          <small className="num">{nio(tr.prev.nio)}</small>
        </div>
      </div>
      <p className={`rm-delta num${tone}`} data-test="remit-delta">
        {d === null
          ? L(lang, "Sin envíos el mes pasado para comparar", "No remittance last month to compare")
          : L(lang, `${d > 0 ? "+" : ""}${d}% vs mes pasado`, `${d > 0 ? "+" : ""}${d}% vs last month`)}
        {tr.sharePct !== null ? <span>{L(lang, ` · ${tr.sharePct.toLocaleString("es-NI")}% del ingreso`, ` · ${tr.sharePct.toLocaleString("en-US")}% of income`)}</span> : null}
      </p>
      <div className="rm-chart" aria-hidden>
        <div className="rm-bars">
          {tr.months.map((m, i) => (
            <span key={m.key} className={i === tr.months.length - 1 ? "is-on" : undefined}>
              <i style={{ height: `${m.usd > 0 ? Math.max(4, (m.usd / max) * 100) : 0}%` }} />
              <b>{mon(m.key)}</b>
            </span>
          ))}
        </div>
        {tr.avgUsd > 0 ? <i className="rm-avg" style={{ bottom: `calc(20px + (100% - 20px) * ${(avgPct / 100).toFixed(3)})` }} /> : null}
      </div>
      <p className="pano-lead rm-foot">
        {L(lang, "Promedio mensual: ", "Monthly average: ")}<strong className="num rm-avg-amt">{usd(tr.avgUsd)}</strong>
      </p>
      {session && remitPeopleOf(session.ledger).length ? <RemitPeople monthKey={monthKey} where="study" /> : null}
    </section>
  );
}
