/**
 * FARO — La lista de espera (5c, 1.3.360): el freno de impulso, en casa
 * del Asesor. Una tarjeta grande por deseo, con su anillo de cuenta
 * atrás como firma — jamás casillas, barra de progreso ni totales de
 * compra: eso es la lista-plan, otra lista con otro oficio (contrato de
 * diferenciación §2b). El escenario corre sobre los motores del Asesor;
 * la pregunta «¿Todavía lo quieres?» llega una vez por plazo; comprar
 * entra por la captura prerrellenada a la bandeja y la mesa decide.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Hourglass, Trash2, X } from "lucide-react";
import {
  addWish, buyWish, dropWish, isRipe, leaveWish, lookWish, markWishAsked, remainingFraction,
  remainingMs, renewWish, setWishPrice, waitingWishes, wishAskedFor, wishScenario, yearAccount,
  type WishAskStorage,
} from "@/lib/faro/waitlist";
import { parseAmount } from "@/lib/faro/money";
import { todayIso } from "@/lib/faro/loans";
import { fetchProductMeta } from "./share-product";
import type { Currency, Wish } from "@/lib/faro/types";
import { useLayer } from "@/lib/manual/back";
import { Hint } from "./hint";
import { useFaro } from "./provider";
import { useFaroUser } from "@/spa/gates";
import { chosenNameOf, waitQuestion } from "@/lib/faro/personname";
import "./waitlist.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

/** La moneda del deseo, en línea (fallo de Oscar, 2026-12-13): dos
 * monedas no abren una hoja sobre la hoja — la hoja de lista anidada
 * dentro de la hoja del deseo lo sacaba del menú al elegir. El par
 * vive en el formulario mismo, como un segmento de la casa. */
function WishCurrency({ value, onChange, test, short }: { value: Currency; onChange: (c: Currency) => void; test: string; short?: boolean }) {
  const opts: [Currency, string][] = short ? [["USD", "$"], ["NIO", "C$"]] : [["USD", "USD $"], ["NIO", "NIO C$"]];
  return (
    <div className={`wl-cur${short ? " is-short" : ""}`} role="group" data-test={test}>
      {opts.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{label}</button>
      ))}
    </div>
  );
}
const sym = (c: string) => (c === "USD" ? "$" : "C$");
const fmtAmt = (minor: number, c: string) => `${sym(c)}${(minor / 100).toLocaleString("en-US", { minimumFractionDigits: Math.round(minor) % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;

/** El texto llano de la cuenta atrás: la cifra se explica sola. */
function leftText(w: Wish, lang: string, now: Date): string {
  const ms = remainingMs(w, now);
  if (ms <= 0) return L(lang, "plazo cumplido", "time is up");
  const hours = Math.ceil(ms / 3600_000);
  if (hours >= 48) {
    const days = Math.ceil(hours / 24);
    return lang === "en" ? `${days} days left` : `quedan ${days} días`;
  }
  if (hours === 1) return L(lang, "queda 1 hora", "1 hour left");
  return lang === "en" ? `${hours} hours left` : `quedan ${hours} horas`;
}

/** La hoja del deseo: anotar uno nuevo, o la compra prerrellenada. */
export function WishSheet({ onClose, buyId, initial }: {
  onClose: () => void;
  buyId?: string;
  /** El prerrelleno de una puerta (el catálogo de Tiendas, 1.3.362). */
  initial?: { concept?: string; store?: string };
}) {
  const { session, commit, lang } = useFaro();
  const existing = buyId ? (session?.ledger.wishes ?? []).find((w) => w.id === buyId) : undefined;
  // La compra nace con el precio MIRADO DE NUEVO cuando lo hay (§3.3):
  // es la lectura en línea de esta espera, dicha en la hoja; la persona
  // lo corrige como corrige cualquier precio.
  const look = existing?.look && existing.look.forDue === existing.dueAt ? existing.look : undefined;
  const [concept, setConcept] = useState(existing?.concept ?? initial?.concept ?? "");
  const [amount, setAmount] = useState(
    look != null ? String(look.priceMinor / 100)
    : existing?.amountMinor != null ? String(existing.amountMinor / 100) : "",
  );
  const [currency, setCurrency] = useState<Currency>(look?.currency ?? existing?.currency ?? session?.ledger.settings.display ?? "USD");
  const [store, setStore] = useState(existing?.store ?? initial?.store ?? "");
  useLayer(true, onClose);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const parsed = amount.trim() ? parseAmount(amount) : null;
  const save = () => {
    if (!session || !concept.trim()) return;
    const now = new Date();
    if (buyId) {
      commit((s) => buyWish(s, buyId, now, { concept, amountMinor: parsed, currency, store }).state,
        L(lang, "Compra desde la espera", "Bought from the waitlist"));
    } else {
      commit((s) => addWish(s, { concept, amountMinor: parsed, currency, store }, now).state,
        L(lang, "Deseo anotado", "Wish noted"));
    }
    onClose();
  };
  return createPortal(
    <div className="scn-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="scn-sheet tray-sheet" role="dialog" aria-modal="true" aria-label={L(lang, "Anotar un deseo", "Note a wish")}>
        <div className="scn-head">
          <span className="scn-badge" aria-hidden><Hourglass /></span>
          <h3 className="lab-head">{buyId ? L(lang, "Comprarlo", "Buy it") : L(lang, "Anotar un deseo", "Note a wish")}<Hint topic="lista-espera" /></h3>
          <button type="button" className="scn-x" aria-label={L(lang, "Cerrar", "Close")} onClick={onClose}><X /></button>
        </div>
        <div className="scn-body">
          <label className="label">
            <span className="lab-head">{L(lang, "¿Qué es?", "What is it?")}</span>
            {/* Sin autoFocus (fallo de Oscar, 2026-12-13): la hoja se
                abre y el teclado subía antes de que la viera, y la
                primera impresión era un teclado sin formulario. El
                teclado lo pide su toque en el campo, no la apertura. */}
            <input className="field" data-anchor="wish-concept" value={concept} onChange={(e) => setConcept(e.target.value)} placeholder={L(lang, "Ej.: audífonos", "E.g.: headphones")} />
          </label>
          <div className="wl-fields">
            <label className="label">
              <span className="lab-head">{L(lang, "Precio (si lo sabes)", "Price (if you know it)")}</span>
              <input className="field num" data-anchor="wish-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
            </label>
            <label className="label">
              <span className="lab-head">{L(lang, "Moneda", "Currency")}</span>
              <WishCurrency test="wish-currency" value={currency} onChange={setCurrency} />
            </label>
          </div>
          <label className="label">
            <span className="lab-head">{L(lang, "Tienda (opcional)", "Store (optional)")}</span>
            <input className="field" data-anchor="wish-store" value={store} onChange={(e) => setStore(e.target.value)} placeholder={L(lang, "Ej.: Amazon", "E.g.: Amazon")} />
          </label>
          {look && existing ? (
            <p className="cap-text-note">
              {L(lang, `Precio mirado de nuevo el ${look.at}: ${fmtAmt(look.priceMinor, look.currency)}${existing.amountMinor != null && look.currency === existing.currency ? ` — lo anotaste a ${fmtAmt(existing.amountMinor, existing.currency)}` : ""}. Es una lectura de la página: corrígelo si la tienda dice otra cosa.`,
                `Price looked up again on ${look.at}: ${fmtAmt(look.priceMinor, look.currency)}${existing.amountMinor != null && look.currency === existing.currency ? ` — you noted it at ${fmtAmt(existing.amountMinor, existing.currency)}` : ""}. It is a reading of the page: fix it if the store says otherwise.`)}
            </p>
          ) : null}
          <p className="cap-text-note">
            {buyId
              ? L(lang, "Entra a la bandeja como borrador: la mesa lo revisa antes de guardarlo en el libro.", "It goes to the tray as a draft: the review table checks it before it is saved to the book.")
              : L(lang, "Espera el plazo de Ajustes. Sin precio, el deseo nace igual: el precio se puede poner después.", "It waits the time set in Settings. With no price, the wish is still noted: the price can be added later.")}
          </p>
        </div>
        <div className="scn-foot">
          <button type="button" className="btn secondary" onClick={onClose}>{L(lang, "Cancelar", "Cancel")}</button>
          <button type="button" className="btn" data-anchor="wish-save" disabled={!concept.trim()} onClick={save}>
            {buyId ? L(lang, "A la bandeja", "To the tray") : L(lang, "Anotar", "Note it")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** La fila de la hoja de captura (hermana de Escribir/Pegar una lista):
 * vive en la rama de gasto del selector de Central, bajo el mismo
 * asiento de la lista (advisor.waitlist, Esencial). */
export function WishEntry() {
  const { lang, has } = useFaro();
  const [open, setOpen] = useState(false);
  if (!has("advisor.waitlist")) return null;
  return (
    <span className="scn-entry" onClick={(e) => e.stopPropagation()}>
      <button type="button" className="scn-btn" data-anchor="capture-wish-add" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true); }}>
        <span>{L(lang, "Anotar un deseo", "Note a wish")}</span>
        <Hourglass aria-hidden />
      </button>
      {open ? <WishSheet onClose={() => setOpen(false)} /> : null}
    </span>
  );
}

function WishCard({ w, now }: { w: Wish; now: Date }) {
  const { session, commit, lang, names, key, has } = useFaro();
  // Pieza 0 (1.3.363): la pregunta única se dirige a la persona por su
  // nombre — uno de los umbrales de la lista cerrada; sin nombre, la
  // pregunta de siempre, intacta.
  const personName = chosenNameOf(useFaroUser());
  const [scenario, setScenario] = useState<string[] | null>(null);
  const [showScenario, setShowScenario] = useState(false);
  const [armed, setArmed] = useState(false);
  const [buying, setBuying] = useState(false);
  const [priceText, setPriceText] = useState("");
  const [priceCur, setPriceCur] = useState<Currency>(w.currency);
  const ripe = isRipe(w, now);
  const frac = remainingFraction(w, now);
  const C = 2 * Math.PI * 26;
  // El precio mirado de nuevo (§3.3): al vencer una espera CON enlace, la
  // tarjeta lee la página UNA vez por plazo y guarda la lectura en el
  // deseo. Sin red o sin precio publicado, no pasa nada: la pregunta
  // llega como siempre.
  const lookTried = useRef("");
  const needsLook = ripe && !!w.link && (!w.look || w.look.forDue !== w.dueAt);
  useEffect(() => {
    if (!needsLook || !w.link) return;
    const stamp = `${w.id}:${w.dueAt}`;
    if (lookTried.current === stamp) return;
    lookTried.current = stamp;
    let live = true;
    void fetchProductMeta(w.link).then((meta) => {
      if (!live || !meta || meta.priceMinor == null) return;
      commit((s) => lookWish(s, w.id, { priceMinor: meta.priceMinor!, currency: meta.currency ?? w.currency, at: todayIso() }),
        L(lang, "Precio mirado de nuevo", "Price looked up again"));
    });
    return () => { live = false; };
  }, [needsLook, w.id, w.dueAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const look = w.look && w.look.forDue === w.dueAt ? w.look : undefined;
  const runScenario = () => {
    if (!session) return;
    setScenario(wishScenario(session.ledger, key, w, lang, names, now, has("advisor.ask-scenarios")));
    setShowScenario(true);
  };
  const savePrice = () => {
    const v = parseAmount(priceText);
    if (v == null || v <= 0) return;
    commit((s) => setWishPrice(s, w.id, v, priceCur), L(lang, "Precio del deseo", "Wish price"));
    setPriceText("");
  };
  return (
    <article className="wl-card" data-anchor="wish-card">
      <div className="wl-main">
        <div className="wl-top">
          {/* El anillo vive en la línea de la cabeza (2026-12-29, ley de
              envoltorio): como columna lateral de 64px dejaba una franja
              muerta del alto entero de la tarjeta; como medallón de la
              cabeza conserva su oficio — la cuenta atrás del deseo — sin
              hueco. */}
          <div className="wl-ring-wrap" aria-hidden>
            <svg className="wl-ring" viewBox="0 0 64 64">
              <circle className="wl-ring-bg" cx="32" cy="32" r="26" />
              <circle className="wl-ring-fg" cx="32" cy="32" r="26" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} />
            </svg>
            <Hourglass className="wl-ring-ico" />
          </div>
          <strong className="wl-concept">{w.concept}</strong>
          <button type="button" className={`tray-drop${armed ? " is-armed" : ""}`} aria-label={L(lang, "Borrar deseo", "Delete wish")}
            onClick={() => {
              if (!armed) { setArmed(true); return; }
              commit((s) => dropWish(s, w.id), L(lang, "Deseo borrado", "Wish deleted"));
            }}>
            {armed ? L(lang, "¿Borrar?", "Delete?") : <Trash2 />}
          </button>
        </div>
        {w.amountMinor != null
          ? (
            <div className="wl-price-row">
              <p className="wl-price num">{fmtAmt(w.amountMinor, w.currency)}{w.store ? <span className="wl-store"> · {w.store}</span> : null}</p>
              <button type="button" className="btn secondary wl-scenario-btn" data-anchor="wish-scenario" onClick={runScenario}>
                {L(lang, "¿Qué pasaría si lo compro?", "What if I buy it?")}
              </button>
            </div>
          )
          : (
            <div className="wl-noprice">
              <p className="wl-noprice-note">{L(lang, "Sin precio todavía: sin precio no hay escenario ni cuenta.", "No price yet: with no price there is no scenario and no tally.")}</p>
              <div className="wl-price-form">
                <input className="field num" inputMode="decimal" value={priceText} onChange={(e) => setPriceText(e.target.value)} placeholder="0.00" aria-label={L(lang, "Precio", "Price")} />
                <WishCurrency short test="wish-price-currency" value={priceCur} onChange={setPriceCur} />
                <button type="button" className="btn secondary" disabled={!priceText.trim()} onClick={savePrice}>{L(lang, "Poner precio", "Set price")}</button>
              </div>
            </div>
          )}
        {w.link ? (
          <p className="wl-left">
            <a className="wl-link" href={w.link} target="_blank" rel="noreferrer">{L(lang, "Ver el producto", "See the product")}<ExternalLink aria-hidden /></a>
          </p>
        ) : null}
        {look ? (
          <p className="wl-left" data-anchor="wish-look">
            {look.currency === w.currency && w.amountMinor != null
              ? look.priceMinor < w.amountMinor
                ? L(lang, `Precio mirado de nuevo hoy: bajó a ${fmtAmt(look.priceMinor, look.currency)}; lo anotaste a ${fmtAmt(w.amountMinor, w.currency)}.`, `Price looked up again today: down to ${fmtAmt(look.priceMinor, look.currency)}; you noted it at ${fmtAmt(w.amountMinor, w.currency)}.`)
                : look.priceMinor > w.amountMinor
                  ? L(lang, `Precio mirado de nuevo hoy: subió a ${fmtAmt(look.priceMinor, look.currency)}; lo anotaste a ${fmtAmt(w.amountMinor, w.currency)}.`, `Price looked up again today: up to ${fmtAmt(look.priceMinor, look.currency)}; you noted it at ${fmtAmt(w.amountMinor, w.currency)}.`)
                  : L(lang, `Precio mirado de nuevo hoy: sigue a ${fmtAmt(look.priceMinor, look.currency)}.`, `Price looked up again today: still ${fmtAmt(look.priceMinor, look.currency)}.`)
              : L(lang, `Precio mirado de nuevo hoy: ${fmtAmt(look.priceMinor, look.currency)}.`, `Price looked up again today: ${fmtAmt(look.priceMinor, look.currency)}.`)}
          </p>
        ) : null}
        {!ripe && !w.permanent ? <p className="wl-left">{leftText(w, lang, now)}</p> : null}
        {w.permanent ? <p className="wl-left">{L(lang, "En tu lista, sin más preguntas.", "On your list, with no more questions.")}</p> : null}
        {w.amountMinor != null && showScenario && scenario ? (
          <div className="wl-scenario" data-anchor="wish-scenario-out">
            {scenario.map((line, i) => <p key={i}>{line}</p>)}
          </div>
        ) : null}
        {ripe ? (
          <div className="wl-ask" data-anchor="wish-ask">
            <p className="wl-ask-q"><Hourglass className="wl-ask-ico" aria-hidden />{waitQuestion(lang, personName)}</p>
            <div className="wl-ask-row">
              <button type="button" className="btn" data-anchor="wish-buy" onClick={() => setBuying(true)}>{L(lang, "Lo compro", "I'll buy it")}</button>
              <button type="button" className="btn secondary" data-anchor="wish-leave" onClick={() => commit((s) => leaveWish(s, w.id, new Date()), L(lang, "Deseo dejado", "Wish left"))}>{L(lang, "Lo dejo", "I'll leave it")}</button>
              <button type="button" className="btn secondary" data-anchor="wish-renew" onClick={() => commit((s) => renewWish(s, w.id, new Date()), L(lang, "Más tiempo", "More time"))}>
                {w.renewals >= 1 ? L(lang, "Dejarlo en la lista", "Keep it on the list") : L(lang, "Dame más tiempo", "Give me more time")}
              </button>
            </div>
          </div>
        ) : null}
      </div>
      {buying ? <WishSheet buyId={w.id} onClose={() => setBuying(false)} /> : null}
    </article>
  );
}

/** La sección del Asesor: las tarjetas en espera y la cuenta del año. */
export function WaitlistSection() {
  const { session, userId, lang, has } = useFaro();
  const [adding, setAdding] = useState(false);
  const [showPieces, setShowPieces] = useState(false);
  const now = useMemo(() => new Date(), []);
  const ledger = session?.ledger;
  const waiting = ledger ? waitingWishes(ledger) : [];
  const year = ledger ? yearAccount(ledger, now.getFullYear()) : { saved: [], pieces: [] as Wish[] };
  // OLA 24 (Q24-C1 de Cambios): la pregunta se MARCA al mostrarse, una
  // vez por plazo — pero la marca vive en el APARATO, atada al libro
  // (faro-wish-asked.<uid>; waitlist.ts declara la casa y la doctrina),
  // no en el libro: mostrar la lista no escribe ningún commit, la
  // revisión no se mueve, ninguna entrada nace en el registro y el
  // Deshacer conserva su alcance entero. Antes este efecto sellaba
  // askedAt con un commit ordinario por deseo mostrado, y con la
  // pantalla abierta peleaba contra el Deshacer de la persona: cada
  // Deshacer desellaba el sello de arriba y el efecto montado lo
  // resellaba con marca nueva — la pila bajo los sellos, inalcanzable.
  const ripeKey = waiting.filter((w) => isRipe(w, now)).map((w) => `${w.id}@${w.dueAt}`).join(",");
  useEffect(() => {
    if (!ripeKey) return;
    const storage: WishAskStorage = {
      read: (k) => localStorage.getItem(k),
      write: (k, v) => { localStorage.setItem(k, v); },
    };
    const fresh = waiting.filter((w) => isRipe(w, now) && !wishAskedFor(storage, userId, w));
    if (fresh.length) markWishAsked(storage, userId, fresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ripeKey]);
  if (!has("advisor.waitlist") || !ledger) return null;
  return (
    <section className="wl-section" data-anchor="advisor-waitlist">
      <div className="wl-head">
        <span className="wl-face">
          <span className="wl-badge" aria-hidden><Hourglass /></span>
          <h2 className="serif wl-title">{L(lang, "Lista de espera", "Waiting list")}<Hint topic="lista-espera" /></h2>
        </span>
        <button type="button" className="btn secondary" data-anchor="wish-add" onClick={() => setAdding(true)}>
          {L(lang, "Anotar un deseo", "Note a wish")}
        </button>
      </div>
      <p className="wl-sub">{L(lang, "Aquí dejas un gusto que todavía no decides comprar. Espera su plazo; mientras tanto puedes ver qué pasaría con tu mes si lo compras.", "Here you leave a treat you have not decided to buy. It waits its time; meanwhile you can see what would happen to your month if you buy it.")}</p>
      {waiting.length
        ? waiting.map((w) => <WishCard key={w.id} w={w} now={now} />)
        : <p className="wl-empty-card">{L(lang, "Ningún deseo en espera.", "No wishes waiting.")}</p>}
      {year.saved.length ? (
        <div className="wl-year">
          <button type="button" className="wl-year-btn" data-anchor="wish-year" onClick={() => setShowPieces((v) => !v)} aria-expanded={showPieces}>
            {L(lang, "Este año la espera te ahorró", "This year the wait saved you")} {year.saved.map((s) => fmtAmt(s.minor, s.currency)).join(" · ")}
          </button>
          {showPieces ? (
            <ul className="wl-pieces" data-anchor="wish-pieces">
              {year.pieces.map((w) => (
                <li key={w.id}>
                  <span>{w.concept}</span>
                  <span className="wl-piece-tag">{w.status === "left" ? L(lang, "dejado", "left") : L(lang, "comprado tras esperar", "bought after waiting")}</span>
                  <span className="num">{w.amountMinor != null ? fmtAmt(w.amountMinor, w.currency) : "—"}</span>
                  <span className="wl-piece-date">{w.closedAt.slice(0, 10)}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      {adding ? <WishSheet onClose={() => setAdding(false)} /> : null}
    </section>
  );
}
