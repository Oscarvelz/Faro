/**
 * EL SELECTOR VERIFICADO (1.3.846, aprobación de Oscar con cuatro
 * condiciones): la tarjeta exacta de su banco, con la cuota como
 * es, lo condicional a la vista y sin calcular, el enlace
 * oficial y su fecha de verificación. Elegir llena solo lo
 * incondicional de las tasas editables, y nunca pisa tasas
 * editadas a mano sin preguntar (esa pregunta vive en la ficha
 * que llama aquí).
 */
import { useState } from "react";
import { BadgeCheck, ExternalLink, Info, Search, X } from "lucide-react";
import { CARD_CATALOG, verifiedText, type CardProduct } from "@/lib/faro/card-catalog";
import { rcLabel } from "@/lib/faro/bankbook";
import { BankMark } from "./bank-mark";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);
const pct = (bps: number) => `${String(bps / 100).replace(".", ",")}%`;

export function ProductCard({ lang, p, onClear, compact }: { lang: string; p: CardProduct; onClear?: () => void; compact?: boolean }) {
  /* LA LEY DE ENVOLTORIO (Oscar, 2026-12-10, con su foto): cada dato
     una sola vez y en su sitio. La identidad manda arriba, la cuota
     y la verificacion en una linea, las tasas como barras que se
     miden, lo condicional en su bandeja con su icono y la puerta
     oficial al pie. Compacta, cuando la ficha ya muestra las tasas
     editables debajo: la tarjeta no las repite. */
  const rates = Object.entries(p.rates).filter(([, v]) => (v ?? 0) > 0)
    .sort((a, b) => (a[0] === "other" ? 1 : b[0] === "other" ? -1 : (b[1] ?? 0) - (a[1] ?? 0)));
  const top = Math.max(1, ...rates.map(([, v]) => v ?? 0));
  return (
    <div className="bk-prod" data-test="bk-product">
      <div className="bk-prod-head">
        <BankMark a={{ bank: p.bank, name: p.bankName }} />
        <span className="bk-prod-name"><b>{p.bankName} · {p.name}</b>
          <small className="bk-prod-fee">{lang === "en" ? p.fee.en : p.fee.es}</small><small className="bk-prod-ver"><BadgeCheck aria-hidden />{verifiedText(p, lang)}</small></span>
        {onClear ? <button type="button" className="bk-act" data-test="bk-product-clear" aria-label={L(lang, "Quitar la tarjeta verificada", "Remove the verified card")} onClick={onClear}><X /></button> : null}
      </div>
      {!compact && rates.length ? (
        <ul className="bk-prod-rates">
          {rates.map(([rc, v]) => <li key={rc}><span>{rcLabel(rc, lang).replace(/^./, (c) => c.toUpperCase())}</span><span className="bk-prod-bar" aria-hidden><i style={{ width: `${Math.max(8, ((v ?? 0) / top) * 100)}%` }} /></span><b className="num">{pct(v!)}</b></li>)}
        </ul>
      ) : null}
      <div className="bk-prod-cond"><Info aria-hidden /><span><b>{L(lang, "Lo condicional", "The conditional part")}</b>{lang === "en" ? p.cond.en : p.cond.es}</span></div>
      <a className="bk-prod-link" href={p.url} target="_blank" rel="noreferrer">{L(lang, "Página oficial del banco", "The bank's official page")}<ExternalLink aria-hidden /></a>
    </div>
  );
}

export function CardCatalogPick({ lang, onPick, onClose }: { lang: string; onPick: (p: CardProduct) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState<"us" | "eu" | "latam">("us");
  const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const needle = fold(q.trim());
  const list = CARD_CATALOG.filter((p) => (needle ? fold(`${p.bankName} ${p.name}`).includes(needle) : p.region === region));
  const tabs: ["us" | "eu" | "latam", string][] = [["us", L(lang, "EE. UU.", "U.S.")], ["eu", "Europa"], ["latam", L(lang, "Latinoamérica", "Latin America")]];
  return (
    <div className="bk-catalog" data-test="bk-catalog">
      <div className="bk-catalog-search">
        <Search aria-hidden />
        <input className="field" value={q} autoFocus placeholder={L(lang, "Tu tarjeta o tu banco", "Search your card or bank")} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className="bk-act" aria-label={L(lang, "Cerrar", "Close")} onClick={onClose}><X /></button>
      </div>
      {!needle ? (
        <div className="bk-catalog-tabs" role="tablist">
          {tabs.map(([r, label]) => <button key={r} type="button" role="tab" aria-selected={region === r} className={region === r ? "is-on" : ""} onClick={() => setRegion(r)}>{label}</button>)}
        </div>
      ) : null}
      <ul className="bk-catalog-list">
        {list.map((p) => (
          <li key={p.key}>
            <button type="button" data-test={`bk-catalog-${p.key}`} onClick={() => onPick(p)}>
              <BankMark a={{ bank: p.bank, name: p.bankName }} />
              <span><b>{p.name}</b><small>{p.bankName} · {lang === "en" ? p.fee.en : p.fee.es}</small></span>
              {Math.max(0, ...Object.values(p.rates).map((v) => v ?? 0)) > 0 ? <span className="bk-catalog-top num">{pct(Math.max(...Object.values(p.rates).map((v) => v ?? 0)))}</span> : null}
            </button>
          </li>
        ))}
        {!list.length ? <li className="bk-catalog-none">{L(lang, "Esa tarjeta no está verificada en el catálogo. Añádela con su nombre y tus tasas, como siempre.", "That card isn't verified in the catalog. Add it with its name and your rates, as always.")}</li> : null}
      </ul>
      <p className="bk-catalog-note">{L(lang, "Solo tarjetas releídas en la página oficial de su banco. Lo condicional se muestra junto a la tarjeta y no se calcula.", "Only cards re-read on their bank's official page. Conditional rates are shown beside the card, not calculated.")}</p>
    </div>
  );
}
