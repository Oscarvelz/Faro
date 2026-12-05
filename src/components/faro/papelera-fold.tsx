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
export function PapeleraFold() {
  const { lang, session, commit, confirm, names } = useFaro();
  const [open, setOpen] = useState(false);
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
            <p className="aj-note">{L(lang,
              "Lo que borras cae aquí antes de irse: vuelve a su mes con un toque. Lo que nadie reclama en 30 días se borra solo.",
              "What you delete lands here before it goes: it returns to its month with one tap. What nobody claims in 30 days is deleted on its own.")}</p>
            {trash.length === 0 ? (
              <p className="aj-note">{L(lang, "La papelera está vacía.", "The trash is empty.")}</p>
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
