import { dateFmt } from "@/lib/faro/datefmt";
import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { useFaro } from "./provider";
import { Hint } from "./hint";
import { quedaFigure } from "@/lib/faro/queda";
import { formatMoney, roundHalfAway } from "@/lib/faro/money";
import { PiecePlate } from "./fit-pick";
import { categoryColor } from "@/lib/faro/colors";
import { namedIconFor } from "@/lib/faro/faces";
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
  return dateFmt(lang === "en" ? "en-US" : "es", { day: "numeric", month: "short" }).format(new Date(`${iso}T12:00:00`));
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
  const cur2 = key === todayIso().slice(0, 7);
  const last = new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)), 0).getDate();
  const days = Math.max(1, last - Number(todayIso().slice(8, 10)) + 1);
  const per = roundHalfAway(q.queda / days); // el mismo redondeo de today.ts: la tarjeta y el widget dicen la misma cifra
  return (
    <section className="card qd-card" data-anchor="queda-detail">
      <div className="qd-head" data-anchor="desk-hoy">
        <span className="qd-ic qd-gauge" aria-hidden>
          <svg viewBox="0 0 28 28" fill="none" stroke="#d98f06" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 20.5a9.5 9.5 0 0 1 19 0" opacity=".45"/><path d="M4.5 20.5a9.5 9.5 0 0 1 6.4-8.9"/><path d="M14 20.5 18.2 13.4"/><circle cx="14" cy="20.5" r="1.7" fill="#f6c453" stroke="none"/><path d="M7 24.6h14" opacity=".45"/></svg>
        </span>
        <h2 className="serif qd-title">{cur2 ? L(lang, "Puedes gastar hoy", "What you can spend today") : L(lang, "Queda, con su cuenta", "Left, with its math")}<Hint topic={cur2 ? "puedes-gastar-hoy" : "queda"} /></h2>
      </div>
      {/* La cifra de hoy vive en su propia línea, debajo de la cabeza
          (Oscar, 2026-12-20, sobre su captura viva): en la línea del
          título la cifra se anteponía al título y pisaba su ayuda,
          porque el título no se encoge. La línea del título queda
          intacta; el número baja a su sitio. */}
      {cur2 ? <div className="qd-hoy-line"><span className={`qd-hoy-amt num${per < 0 ? " bad" : ""}`}>{fmt(per)}</span></div> : null}
      <div className="qd-rows">
        <div className="qd-row">
          <span className="qd-name">{L(lang, "Lo que va del mes", "The month so far")} <span className="qd-sub">{L(lang, "(entró − salió)", "(in − out)")}</span></span>
          <span className="qd-amt num">{fmt(q.base)}</span>
        </div>
        {/* Ley 43: lo movido al ahorro propio no se resta, y se dice. */}
        {q.apartado ? (
          <div className="qd-row qd-detail">
            <span className="qd-name">{L(lang, "Apartaste a tu ahorro: sigue siendo tuyo, no se resta", "Moved to your savings: still yours, not subtracted")}</span>
            <span className="qd-amt num">{fmt(q.apartado)}</span>
          </div>
        ) : null}
        {q.sacado ? (
          <div className="qd-row qd-detail">
            <span className="qd-name">{L(lang, "Sacaste de tu ahorro: ya era tuyo, no cuenta como entrada", "Taken from your savings: already yours, not counted as income")}</span>
            <span className="qd-amt num">{fmt(q.sacado)}</span>
          </div>
        ) : null}
        {true ? (
          <div className="qd-row">
            {/* 1.3.889 (fallo de Oscar): esta fila se llama Vencimientos
                y no Compromisos: «Comprometido» es del lente Pagos (lo
                que el mes ya trae anotado a créditos), y dos cifras con
                nombres casi iguales se leían como una sola cuenta. */}
            <span className="qd-name">{L(lang, "Vencimientos", "Coming due")} <span className="qd-sub">{L(lang, `(${q.dues.length} ${q.dues.length === 1 ? "pago que falta" : "pagos que faltan"})`, `(${q.dues.length} ${q.dues.length === 1 ? "payment" : "payments"} ahead)`)}</span></span>
            <span className="qd-amt num">− {fmt(q.duesRest)}</span>
          </div>
        ) : null}
        {q.dues.map((d) => (
          <div className="qd-row qd-detail" key={d.id}>
            <span className="qd-name">{d.name} <span className="qd-when">· {humanDay(d.on, lang)}</span></span>
            <span className="qd-amt num">{fmt(d.amt ?? 0)}</span>
          </div>
        ))}
        {/* Ley 12: la cuota de préstamo del mes, sin pagar, también falta. */}
        {q.cuotas.map((k) => (
          <div className="qd-row" key={k.loan.id}>
            <span className="qd-name">{L(lang, `Cuota de ${k.lender}`, `${k.lender} payment`)} <span className="qd-sub">{L(lang, "(sin pagar este mes)", "(not paid this month)")}</span></span>
            <span className="qd-amt num">− {fmt(k.cuota)}</span>
          </div>
        ))}
        {q.reserve ? (
          <div className="qd-row">
            <span className="qd-name">{L(lang, "Guardado en presupuestos", "Held in budgets")}</span>
            <span className="qd-amt num">− {fmt(q.reserve)}</span>
          </div>
        ) : null}
        {/* Lo guardado, con acabado propio (Oscar, 2026-12-20): los
            presupuestos del desglose viven en su bandeja, cada uno
            con la placa e icono de su categoría, para que lo
            guardado se lea con la importancia que tiene. */}
        {q.budgets.length ? (
          <div className="qd-held">
            {q.budgets.map((b) => {
              const cat = session.ledger.structure.categories.find((c) => c.id === b.catId);
              return (
                <div className="qd-row" key={b.catId}>
                  <span className="qd-name qd-held-name">{cat ? <PiecePlate small color={categoryColor(cat.id, cat.color)} icon={namedIconFor(cat)} /> : null}{names.cat(b.catId)}</span>
                  <span className="qd-amt num">{fmt(b.left)}</span>
                </div>
              );
            })}
          </div>
        ) : null}
        {cur2 ? <p className="qd-foot">{L(lang, `a ${days} ${days === 1 ? "día" : "días"} de cerrar el mes`, `${days} ${days === 1 ? "day" : "days"} from closing the month`)}</p> : null}
      </div>
    </section>
  );
}
