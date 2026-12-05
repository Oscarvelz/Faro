import { useEffect, useState } from "react";
import { useFaro } from "./provider";
import { Hint } from "./hint";
import { quedaFigure } from "@/lib/faro/queda";
import { formatMoney } from "@/lib/faro/money";
import "./budgets.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

/**
 * EL DESGLOSE DE QUEDA (cosecha del chat de Inspiración): tocar la cifra
 * de Queda en la barra de Central abre esta hoja con su cuenta completa,
 * renglón por renglón — la base del mes, los pagos que faltan con su
 * nombre y su fecha, y lo que queda sin gastar de cada presupuesto —
 * para que la cifra mayor de la app se pueda verificar, no solo creer.
 * La barra avisa por el evento «faro-queda» (el mismo patrón «faro-open»
 * de la casa); sin reservas ni pagos pendientes, el desglose dice que
 * Queda es la cuenta de siempre.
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
    <section className="card bud-card" data-anchor="queda-detail">
      <div className="bud-head">
        <h2 className="serif">{L(lang, "Queda, con su cuenta", "Left, with its math")}</h2>
        <Hint topic="queda" />
      </div>
      <div className="bud-rows">
        <div className="bud-row">
          <div className="bud-top"><span className="bud-name">{L(lang, "Lo que va del mes (entró − salió)", "The month so far (in − out)")}</span></div>
          <p className="bud-figs"><span className="bud-fig"><b className="num">{fmt(q.base)}</b></span></p>
        </div>
        {q.dues.map((d) => (
          <div className="bud-row" key={d.id}>
            <div className="bud-top"><span className="bud-name">{L(lang, "Falta por salir", "Still to go out")}: {d.name} · {d.on}</span></div>
            <p className="bud-figs"><span className="bud-fig">− <b className="num">{fmt(d.amt ?? 0)}</b></span></p>
          </div>
        ))}
        {q.budgets.map((b) => (
          <div className="bud-row" key={b.catId}>
            <div className="bud-top"><span className="bud-name">{L(lang, "Sin gastar de tu presupuesto de", "Unspent from your budget for")} {names.cat(b.catId)}</span></div>
            <p className="bud-figs"><span className="bud-fig">− <b className="num">{fmt(b.left)}</b></span></p>
          </div>
        ))}
        <div className="bud-row">
          <div className="bud-top"><span className="bud-name"><b>{L(lang, "Queda: lo que puedes gastar en cualquier cosa sin tocar lo comprometido", "Left: what you can spend on anything without touching what is committed")}</b></span></div>
          <p className="bud-figs"><span className="bud-fig"><b className="num">{fmt(q.queda)}</b></span></p>
        </div>
      </div>
    </section>
  );
}
