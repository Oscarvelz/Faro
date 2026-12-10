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
import { BadgeCheck, ExternalLink, Search, X } from "lucide-react";
import { CARD_CATALOG, verifiedText, type CardProduct } from "@/lib/faro/card-catalog";
import { rcLabel } from "@/lib/faro/bankbook";
import { BankMark } from "./bank-mark";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);
const pct = (bps: number) => `${String(bps / 100).replace(".", ",")}%`;

export function ProductCard({ lang, p, onClear }: { lang: string; p: CardProduct; onClear?: () => void }) {
  const rates = Object.entries(p.rates).filter(([, v]) => (v ?? 0) > 0);
  return (
    <div className="bk-prod" data-test="bk-product">
      <div className="bk-prod-head">
        <BankMark a={{ bank: p.bank, name: p.bankName }} />
        <span className="bk-prod-name"><b>{p.bankName} · {p.name}</b><small><BadgeCheck aria-hidden />{verifiedText(p, lang)}</small></span>
        {onClear ? <button type="button" className="bk-act" data-test="bk-product-clear" aria-label={L(lang, "Quitar la tarjeta verificada", "Remove the verified card")} onClick={onClear}><X /></button> : null}
      </div>
      <p className="bk-prod-fee num">{lang === "en" ? p.fee.en : p.fee.es}</p>
      {rates.length ? (
        <ul className="bk-prod-rates">
          {rates.map(([rc, v]) => <li key={rc}><span>{rcLabel(rc, lang).replace(/^./, (c) => c.toUpperCase())}</span><b className="num">{pct(v!)}</b></li>)}
        </ul>
      ) : null}
      <p className="bk-prod-cond">{lang === "en" ? p.cond.en : p.cond.es}</p>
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
        <input className="field" value={q} autoFocus placeholder={L(lang, "Busca tu tarjeta o tu banco", "Search your card or bank")} onChange={(e) => setQ(e.target.value)} />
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
            </button>
          </li>
        ))}
        {!list.length ? <li className="bk-catalog-none">{L(lang, "Esa tarjeta no está verificada en el catálogo. Añádela con su nombre y tus tasas, como siempre.", "That card isn't verified in the catalog. Add it with its name and your rates, as always.")}</li> : null}
      </ul>
      <p className="bk-catalog-note">{L(lang, "Solo tarjetas releídas en la página oficial de su banco. Lo condicional se muestra junto a la tarjeta y no se calcula.", "Only cards re-read on their bank's official page. Conditional rates are shown beside the card, not calculated.")}</p>
    </div>
  );
}
