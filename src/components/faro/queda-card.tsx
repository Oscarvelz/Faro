import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { useFaro } from "./provider";
import { Hint } from "./hint";
import { quedaFigure } from "@/lib/faro/queda";
import { formatMoney } from "@/lib/faro/money";
import { todayIso } from "@/lib/faro/loans";
import "./budgets.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

/**
 * La fecha en voz humana y sin año (fallo de Oscar, 2026-12-06): en los
 * hechos operativos la fecha se dice como la dice la ventana de avisos
 * («hoy», «mañana», «11 dic»); el año solo vive en las superficies que
 * guardan historia o registros. La misma voz en toda la app.
 */
function humanDay(iso: string, lang: string): string {
  const today = todayIso();
  if (iso === today) return L(lang, "hoy", "today");
  const t = new Date(`${today}T12:00:00`);
  t.setDate(t.getDate() + 1);
  const tomorrow = todayIso(t);
  if (iso === tomorrow) return L(lang, "mañana", "tomorrow");
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es", { day: "numeric", month: "short" }).format(new Date(`${iso}T12:00:00`));
}

/**
 * EL DESGLOSE DE QUEDA (cosecha del chat de Inspiración): tocar la cifra
 * de Queda en la barra de Central abre esta hoja con su cuenta completa,
 * renglón por renglón — la base del mes, los pagos que faltan con su
 * nombre y su fecha, y lo que queda sin gastar de cada presupuesto —
 * para que la cifra mayor de la app se pueda verificar, no solo creer.
 * La barra avisa por el evento «faro-queda» (el mismo patrón «faro-open»
 * de la casa); sin reservas ni pagos pendientes, el desglose dice que
 * Queda es la cuenta de siempre.
 *
 * Rediseño del 2026-12-06 (orden de Oscar sobre su foto): la ventana
 * llevaba todo en negrita al mismo peso y cada renglón desparramado en
 * dos líneas; ahora lleva su icono junto al título (regla 12), una sola
 * voz fuerte (el total), los montos a la derecha en la línea de su
 * nombre y las fechas en voz humana sin año.
 */
export function QuedaDetail() {
  const { session, lang, names, key } = useFaro();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setOpen((v) => !v);
    window.addEventListener("faro-queda", on);
    return () => window.removeEventListener("faro-queda", on);
  }, []);
  if (!open || !session) return null;
  // La misma llave que la barra: el mes que la persona está viendo, no el
  // mes del reloj — con el reloj, un libro cuyo mes abierto no es el de
  // hoy desglosaba un mes vacío en ceros (corrección del Canon al
  // integrar, banco de la ola 632).
  const q = quedaFigure(session.ledger, key, lang);
  const cur = session.ledger.settings.display;
  const fmt = (n: number) => formatMoney(n, cur, lang);
  return (
    <section className="card qd-card" data-anchor="queda-detail">
      <div className="qd-head">
        <span className="qd-ic" aria-hidden><Wallet /></span>
        <h2 className="serif">{L(lang, "Queda, con su cuenta", "Left, with its math")}</h2>
        <Hint topic="queda" />
      </div>
      <div className="qd-rows">
        <div className="qd-row">
          <span className="qd-name">{L(lang, "Lo que va del mes", "The month so far")} <span className="qd-sub">{L(lang, "(entró − salió)", "(in − out)")}</span></span>
          <span className="qd-amt num">{fmt(q.base)}</span>
        </div>
        {q.dues.length ? (
          <p className="qd-group">{L(lang, "Falta por salir", "Still to go out")}</p>
        ) : null}
        {q.dues.map((d) => (
          <div className="qd-row" key={d.id}>
            <span className="qd-name">{d.name} <span className="qd-when">· {humanDay(d.on, lang)}</span></span>
            <span className="qd-amt num">− {fmt(d.amt ?? 0)}</span>
          </div>
        ))}
        {q.budgets.length ? (
          <p className="qd-group">{L(lang, "Sin gastar de tus presupuestos", "Unspent from your budgets")}</p>
        ) : null}
        {q.budgets.map((b) => (
          <div className="qd-row" key={b.catId}>
            <span className="qd-name">{names.cat(b.catId)}</span>
            <span className="qd-amt num">− {fmt(b.left)}</span>
          </div>
        ))}
        {key === todayIso().slice(0, 7) ? (() => {
          const last = new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)), 0).getDate();
          const days = Math.max(1, last - Number(todayIso().slice(8, 10)) + 1);
          const per = Math.round(q.queda / days);
          return (
            <div className="qd-hoy" data-anchor="desk-hoy">
              <span className="qd-hoy-ic" aria-hidden>
                <svg viewBox="0 0 28 28" fill="none" stroke="#d98f06" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 20.5a9.5 9.5 0 0 1 19 0" opacity=".45"/><path d="M4.5 20.5a9.5 9.5 0 0 1 6.4-8.9"/><path d="M14 20.5 18.2 13.4"/><circle cx="14" cy="20.5" r="1.7" fill="#f6c453" stroke="none"/><path d="M7 24.6h14" opacity=".45"/></svg>
              </span>
              <span className="qd-hoy-main">
                <strong>{L(lang, "Puedes gastar hoy", "What you can spend today")}</strong>
                <small className="qd-hoy-days">{L(lang, `a ${days} ${days === 1 ? "día" : "días"} de cerrar el mes`, `${days} ${days === 1 ? "day" : "days"} from closing the month`)}</small>
              </span>
              <span className={`qd-hoy-amt num${per < 0 ? " bad" : ""}`}>{fmt(per)}</span>
            </div>
          );
        })() : null}
      </div>
    </section>
  );
}
