import { useEffect, useMemo, useState } from "react";
import { Bell, Pin, PinOff, Trash2, Undo2, X } from "lucide-react";
import { useFaro } from "./provider";
import { buildAvisos, pinAviso, pinnedIds, restoreAviso, trashAviso, trashedIds, unpinAviso, type Aviso } from "@/lib/faro/avisos";
import { inAndroidApp, native } from "@/spa/native";
import "./panel.css";

const L = (lang: string, es: string, en: string) => (lang === "en" ? en : es);

/**
 * EL PANEL LATERAL (cosecha del chat de Inspiración; propuesta aprobada
 * por Oscar el 2026-12-01 con sus recomendaciones 1 a 8): la puerta es
 * una manija pequeña en el borde izquierdo — en horizontal es la puerta
 * importante, porque el gesto del borde pelea con el «atrás» del
 * sistema — y el panel es de toda la app, no solo de Central. La manija
 * duerme casi invisible sin avisos y despierta con su número en el
 * tinte del acento, sin rojo de alarma (recomendación 5). El panel
 * nunca se abre solo y nunca parpadea (recomendación 8): solo cambia el
 * número. Adentro, los avisos van por vencimiento (recomendación 4) en
 * sus tarjetas hundidas, con la fila de salud del oído arriba cuando la
 * carcasa puede decirla (para distinguir el silencio sano del silencio
 * roto), la papelera con deshacer al fondo, y nada de Ajustes ni de
 * comandos: eso ya tiene sus puertas.
 */
export function FaroPanel() {
  const { session, lang } = useFaro();
  const [open, setOpen] = useState(false);
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const avisos = useMemo(() => (session ? buildAvisos(session.ledger, lang) : []), [session, lang, open]);
  const trashed = trashedIds();
  const visible = avisos.filter((a) => !trashed.includes(a.id));
  const pins = pinnedIds();
  const inTrash = avisos.filter((a) => trashed.includes(a.id));
  const bridge = native();
  const earOn = inAndroidApp() && bridge?.noticesState ? (() => { try { return bridge.noticesState() === "granted"; } catch { return false; } })() : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!session) return null;
  return (
    <>
      <button
        type="button"
        className={`panel-handle${visible.length ? " has-count" : ""}`}
        data-anchor="panel-handle"
        aria-label={L(lang, `Abrir el panel de avisos (${visible.length})`, `Open the notices panel (${visible.length})`)}
        onClick={() => setOpen(true)}
      >
        <Bell aria-hidden className="size-4" />
        {visible.length ? <span className="panel-count num">{visible.length}</span> : null}
      </button>
      {open ? (
        <div className="panel-veil" role="presentation" onClick={() => setOpen(false)}>
          <aside className="panel-sheet" role="dialog" aria-modal="true" aria-label={L(lang, "Panel de avisos", "Notices panel")} onClick={(e) => e.stopPropagation()}>
            <div className="panel-head">
              <h2 className="serif">{L(lang, "Avisos", "Notices")}</h2>
              <button type="button" className="panel-x" aria-label={L(lang, "Cerrar", "Close")} onClick={() => setOpen(false)}><X aria-hidden /></button>
            </div>
            {earOn !== null ? (
              <p className="panel-ear">
                {earOn
                  ? L(lang, "El oído de notificaciones está escuchando: los borradores caen en la bandeja.", "The notification ear is listening: drafts land in the tray.")
                  : L(lang, "El oído de notificaciones está apagado: el silencio aquí es el esperado.", "The notification ear is off: the silence here is the expected one.")}
              </p>
            ) : null}
            <div className="panel-list">
              {visible.length === 0 ? (
                <p className="panel-empty">{L(lang, "Nada pendiente. Cuando algo necesite tus ojos, caerá aquí.", "Nothing pending. When something needs your eyes, it will land here.")}</p>
              ) : visible.map((a) => (
                <AvisoRow key={a.id} a={a} lang={lang} pinned={pins.includes(a.id)} onChange={refresh} />
              ))}
            </div>
            {inTrash.length ? (
              <div className="panel-trash">
                <h3>{L(lang, "Papelera del panel", "Panel trash")}</h3>
                <p className="panel-trash-note">{L(lang, "Se vacía sola a los 7 días.", "It empties itself after 7 days.")}</p>
                {inTrash.map((a) => (
                  <div key={a.id} className="panel-row is-trash">
                    <span className="panel-row-title">{a.title}</span>
                    <button type="button" className="panel-act" onClick={() => { restoreAviso(a.id); refresh(); }}>
                      <Undo2 aria-hidden className="size-4" /> {L(lang, "Volver", "Restore")}
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </aside>
        </div>
      ) : null}
    </>
  );
}

function AvisoRow({ a, lang, pinned, onChange }: { a: Aviso; lang: string; pinned: boolean; onChange: () => void }) {
  const [full, setFull] = useState(false);
  return (
    <div className="panel-row" data-anchor={`aviso-${a.kind}`}>
      <span className="panel-row-title">{a.title}</span>
      <span className="panel-row-body">{a.body}</span>
      <span className="panel-row-acts">
        {a.pinnable ? (
          pinned ? (
            <button type="button" className="panel-act" onClick={() => { unpinAviso(a.id); onChange(); }}>
              <PinOff aria-hidden className="size-4" /> {L(lang, "Desfijar", "Unpin")}
            </button>
          ) : (
            <button type="button" className="panel-act" onClick={() => { if (pinAviso(a.id)) onChange(); else setFull(true); }}>
              <Pin aria-hidden className="size-4" /> {L(lang, "Fijar en Central", "Pin on Desk")}
            </button>
          )
        ) : null}
        <button type="button" className="panel-act" onClick={() => { trashAviso(a.id); onChange(); }}>
          <Trash2 aria-hidden className="size-4" /> {L(lang, "Descartar", "Dismiss")}
        </button>
      </span>
      {full ? <span className="panel-row-note">{L(lang, "Ya hay tres avisos fijados en Central: desfija uno para fijar este.", "Three notices are already pinned on Desk: unpin one to pin this one.")}</span> : null}
    </div>
  );
}

/**
 * LOS FIJADOS EN CENTRAL (la idea de Oscar del 2026-12-01: fijar un
 * aviso en Central como una nota en el escritorio): una fila delgada
 * por aviso fijado, arriba de Central. Solo la persona fija; la app
 * nunca fija sola. El aviso fijado se va solo cuando su asunto se
 * resuelve (deja de salir de buildAvisos) o con un toque en la ✕.
 */
export function PinnedNotices() {
  const { session, lang } = useFaro();
  const [, setTick] = useState(0);
  if (!session) return null;
  const avisos = buildAvisos(session.ledger, lang);
  const trashed = trashedIds();
  const pins = pinnedIds();
  const shown = avisos.filter((a) => pins.includes(a.id) && !trashed.includes(a.id));
  if (!shown.length) return null;
  return (
    <div className="pinned-stack" data-anchor="pinned-notices">
      {shown.map((a) => (
        <div key={a.id} className="pinned-row">
          <Pin aria-hidden className="size-4" />
          <span className="pinned-title">{a.title}</span>
          <span className="pinned-body">{a.body}</span>
          <button type="button" className="panel-x" aria-label={L(lang, "Desfijar", "Unpin")} onClick={() => { unpinAviso(a.id); setTick((n) => n + 1); }}>
            <X aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
