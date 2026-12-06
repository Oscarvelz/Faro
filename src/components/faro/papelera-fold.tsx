import { useEffect, useState } from "react";
import { ChevronDown, Trash2, Undo2 } from "lucide-react";
import { useFaro } from "./provider";
import { formatMoney } from "@/lib/faro/money";
import { purgeTrash, restoreTrashed, withoutTrashEntry } from "@/lib/faro/papelera";
import "./sample-mode.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

/**
 * LA PAPELERA (cosecha del chat de Inspiración): el espejo visible de la
 * papelera del libro, con la cáscara de pliegues de la casa. Lo que se
 * borra cae aquí entero, con su mes y su fecha, y vuelve a su sitio con
 * un toque; lo que nadie reclama en 30 días se purga solo al abrir el
 * pliegue. Borrar para siempre existe por renglón y pide la confirmación
 * de la casa, porque ese sí es el final. El pliegue nace aunque la
 * papelera esté vacía: la puerta no depende de que haya algo adentro.
 */
const TRASH_DAY_CHOICES = [7, 15, 30, 60, 90];

export function PapeleraFold() {
  const { lang, session, commit, confirm, names } = useFaro();
  const [open, setOpen] = useState(false);
  const days = session?.ledger.settings.trashDays && session.ledger.settings.trashDays > 0 ? session.ledger.settings.trashDays : 30;
  useEffect(() => {
    if (open && session?.ledger.trash?.length) {
      commit((s) => purgeTrash(s, new Date().toISOString()), L(lang, "Papelera purgada", "Trash purged"));
    }
    // Solo al abrir: la purga es mantenimiento, no un acto del usuario.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);
  if (!session) return null;
  const trash = session.ledger.trash ?? [];
  return (
    <section className="card manual-card aj-card smp-card" data-anchor="aj-papelera">
      <div className="smp-in">
        <div className="manual-row aj-row smp-row" onClick={() => setOpen((o) => !o)}>
          <Trash2 aria-hidden />
          <span className="manual-row-text">
            <div className="fold-title aj-title"><h2 className="serif">{L(lang, "Papelera", "Trash")}</h2></div>
            <span className="aj-sub">{trash.length ? L(lang, `${trash.length} en espera`, `${trash.length} waiting`) : L(lang, "Vacía", "Empty")}</span>
          </span>
          <ChevronDown className={open ? "is-open" : ""} aria-hidden />
        </div>
        {open ? (
          <div className="aj-body">
            {/* AUDITORÍA DE TEXTOS (2026-12-05): una línea, no un
                párrafo — y la retención se ajusta aquí mismo, en
                fichas de días, como mandó Oscar. Borrar para siempre
                ya vive por renglón, con su confirmación. */}
            <p className="aj-note">{L(lang,
              `Lo que borras cae aquí. Se borra solo a los ${days} días.`,
              `What you delete lands here. It deletes itself after ${days} days.`)}</p>
            <div className="aj-days-row" data-anchor="papelera-days">
              <span className="aj-sub">{L(lang, "Días que se queda", "Days it stays")}</span>
              <span className="aj-days">
                {TRASH_DAY_CHOICES.map((d) => (
                  <button key={d} type="button" className="btn ghost" aria-pressed={d === days}
                    onClick={() => commit((s) => ({ ...s, settings: { ...s.settings, trashDays: d } }), L(lang, "Días de la papelera", "Trash days"))}>
                    {d}
                  </button>
                ))}
              </span>
            </div>
            {trash.length === 0 ? (
              <p className="aj-note">{L(lang, "Vacía.", "Empty.")}</p>
            ) : trash.map((e) => (
              <div key={e.line.id} className="aj-row">
                <span className="manual-row-text">
                  <span>{e.line.concept || names.cat(e.line.categoryId)} · {e.monthKey} · {formatMoney(e.line.amountMinor, e.line.currency, lang)}</span>
                  <span className="aj-sub"> {L(lang, "borrada el", "deleted on")} {e.deletedAt.slice(0, 10)}</span>
                </span>
                <button type="button" className="btn secondary" onClick={() => commit((s) => restoreTrashed(s, e.line.id), L(lang, "Línea restaurada", "Line restored"))}>
                  <Undo2 aria-hidden className="size-4" /> {L(lang, "Restaurar", "Restore")}
                </button>
                <button
                  type="button"
                  className="btn danger"
                  onClick={() => confirm({
                    title: L(lang, "¿Borrar para siempre?", "Delete forever?"),
                    body: L(lang, "Esta línea sale de la papelera y no vuelve. El libro no la vuelve a ver.", "This line leaves the trash and does not come back. The book never sees it again."),
                    danger: true,
                    yes: L(lang, "Borrar para siempre", "Delete forever"),
                    run: () => commit((s) => withoutTrashEntry(s, e.line.id), L(lang, "Línea borrada para siempre", "Line deleted forever")),
                  })}
                >
                  {L(lang, "Para siempre", "Forever")}
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
