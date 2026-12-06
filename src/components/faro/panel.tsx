import { useEffect, useMemo, useState } from "react";
import { Bell, BellOff, ListPlus, PenLine, Pin, PinOff, Trash2, Undo2, X } from "lucide-react";
import { useFaro } from "./provider";
import { addCustomAviso, avisosPausedUntil, buildAvisos, customAvisos, customDueAt, pinAviso, pinnedIds, removeCustomAviso, restoreAviso, setAvisosPause, trashAviso, trashedIds, unpinAviso, type Aviso, type CustomMoment } from "@/lib/faro/avisos";
import { addDrafts } from "@/lib/faro/drafts";
import { todayIso } from "@/lib/faro/loans";
import { uid } from "@/lib/faro/money";
import type { Draft } from "@/lib/faro/types";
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
  const { session, lang, commit } = useFaro();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<null | "mine" | "draft" | "pause">(null);
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const avisos = useMemo(() => (session ? buildAvisos(session.ledger, lang) : []), [session, lang, open, tick]);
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

  // El aviso mío a su momento: con el permiso dado, suena como
  // notificación mientras la app está abierta (la programada con la
  // app cerrada es trabajo de la carcasa, asentado en la entrega).
  useEffect(() => {
    const check = () => {
      if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
      let seen: string[] = [];
      try { seen = JSON.parse(localStorage.getItem("faro-avisos-notified") || "[]"); } catch { /* lista nueva */ }
      const now = Date.now();
      for (const c of customAvisos()) {
        const mark = `${c.id}@${c.day}`;
        if (customDueAt(c) <= now && !seen.includes(mark)) {
          try { new Notification("Faro", { body: c.text }); } catch { /* el aparato decide */ }
          seen = [...seen, mark];
        }
      }
      try { localStorage.setItem("faro-avisos-notified", JSON.stringify(seen.slice(-50))); } catch { /* ignore */ }
    };
    check();
    const t = setInterval(check, 30000);
    return () => clearInterval(t);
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
           <div className="panel-scroll">
            <div className="panel-head">
              <h2 className="serif">{L(lang, "Avisos", "Notices")}</h2>
              {visible.length ? <span className="panel-count-chip num">{visible.length}</span> : null}
              <button type="button" className="panel-x" aria-label={L(lang, "Cerrar", "Close")} onClick={() => setOpen(false)}><X aria-hidden /></button>
            </div>
            {earOn !== null ? (
              <p className="panel-ear">
                <span className="panel-ear-dot" data-on={earOn} aria-hidden />
                <span>{earOn
                  ? L(lang, "El oído de notificaciones está escuchando: los borradores caen en la bandeja.", "The notification ear is listening: drafts land in the tray.")
                  : L(lang, "El oído de notificaciones está apagado: el silencio aquí es el esperado.", "The notification ear is off: the silence here is the expected one.")}</span>
              </p>
            ) : null}
            <div className="panel-list">
              {visible.length === 0 ? (
                <p className="panel-empty">{avisosPausedUntil() && (avisosPausedUntil() as string) >= todayIso()
                  ? L(lang, `Los avisos están en pausa hasta el ${avisosPausedUntil()}.`, `Notices are paused until ${avisosPausedUntil()}.`)
                  : L(lang, "Nada pendiente. Cuando algo necesite tus ojos, caerá aquí.", "Nothing pending. When something needs your eyes, it will land here.")}</p>
              ) : visible.map((a) => (
                <AvisoRow key={a.id} a={a} lang={lang} pinned={pins.includes(a.id)} onChange={refresh} />
              ))}
            </div>
            {inTrash.length ? (
              <div className="panel-trash">
                <h3>{L(lang, "Papelera del panel", "Panel trash")}</h3>
                <p className="panel-trash-note">{L(lang, "Se vacía sola a los 7 días.", "It empties itself after 7 days.")}</p>
                {inTrash.map((a) => (
                  <div key={a.id} className="panel-trash-row">
                    <span className="panel-row-name">{a.title}</span>
                    <button type="button" className="panel-act is-quiet" onClick={() => { restoreAviso(a.id); refresh(); }}>
                      <Undo2 aria-hidden /> {L(lang, "Volver", "Restore")}
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
           </div>
            <PanelFoot lang={lang} form={form} setForm={setForm} pausedUntil={avisosPausedUntil()} onChange={refresh} currency={session.ledger.settings.display}
              onDraft={(d) => commit((s) => addDrafts(s, [d]), L(lang, "Borrador desde el panel", "Draft from the panel"))} />
          </aside>
        </div>
      ) : null}
    </>
  );
}

function AvisoRow({ a, lang, pinned, onChange }: { a: Aviso; lang: string; pinned: boolean; onChange: () => void }) {
  const [full, setFull] = useState(false);
  // REDISEÑO (2026-12-05): el pago presenta como las filas de la casa —
  // el nombre y la cifra en la línea de arriba, la fecha callada
  // debajo. El título del aviso trae «Vence el …: Nombre» en una sola
  // frase; aquí se parte en su fecha y su nombre, sin tocar la cuenta.
  const dueParts = a.kind === "due" && /^[$C]/.test(a.body) ? a.title.split(/: (.+)/) : null;
  return (
    <div className="panel-row" data-anchor={`aviso-${a.kind}`}>
      {dueParts && dueParts.length > 1 ? (
        <>
          <span className="panel-row-top">
            <span className="panel-row-name">{dueParts[1]}</span>
            <b className="panel-row-amt num">{a.body}</b>
          </span>
          <span className="panel-row-when">{dueParts[0]}</span>
        </>
      ) : (
        <>
          <span className="panel-row-top">
            <span className="panel-row-name">{a.title}</span>
          </span>
          <span className="panel-row-body">{a.body}</span>
        </>
      )}
      <span className="panel-row-acts">
        {a.pinnable ? (
          pinned ? (
            <button type="button" className="panel-act" onClick={() => { unpinAviso(a.id); onChange(); }}>
              <PinOff aria-hidden /> {L(lang, "Desfijar", "Unpin")}
            </button>
          ) : (
            <button type="button" className="panel-act" onClick={() => { if (pinAviso(a.id)) onChange(); else setFull(true); }}>
              <Pin aria-hidden /> {L(lang, "Fijar en Central", "Pin on Desk")}
            </button>
          )
        ) : null}
        {a.kind === "mine" ? (
          <button type="button" className="panel-act is-quiet" onClick={() => { removeCustomAviso(a.id.slice(5)); onChange(); }}>
            <Trash2 aria-hidden /> {L(lang, "Borrar", "Delete")}
          </button>
        ) : (
          <button type="button" className="panel-act is-quiet" onClick={() => { trashAviso(a.id); onChange(); }}>
            <Trash2 aria-hidden /> {L(lang, "Descartar", "Dismiss")}
          </button>
        )}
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

/**
 * LA BANDEJA DE OFICIOS AL PIE DEL PANEL (plan de envoltorio de Oscar,
 * 2026-12-05: el hueco muerto de la hoja muere por empleo, no por
 * encogimiento): tres oficios permanentes del propio panel que no
 * existen en otra puerta — el aviso mío con su momento y su
 * notificación, el borrador anotado sin salir del panel, y la pausa de
 * avisos con su estado visible. Nada de atajos a lo que ya está a un
 * toque: eso sería rellenar.
 */
function PanelFoot({ lang, form, setForm, pausedUntil, currency, onChange, onDraft }: {
  lang: string;
  form: null | "mine" | "draft" | "pause";
  setForm: (f: null | "mine" | "draft" | "pause") => void;
  pausedUntil: string | null;
  currency: "USD" | "NIO";
  onChange: () => void;
  onDraft: (d: Draft) => void;
}) {
  const paused = !!pausedUntil && pausedUntil >= todayIso();
  const done = () => { setForm(null); onChange(); };
  return (
    <div className="panel-foot">
      {form === "mine" ? <MineForm lang={lang} onDone={done} /> : null}
      {form === "draft" ? <DraftForm lang={lang} currency={currency} onDraft={onDraft} onDone={done} /> : null}
      {form === "pause" ? <PauseForm lang={lang} pausedUntil={pausedUntil} onDone={done} /> : null}
      <div className="panel-foot-row">
        <button type="button" className="panel-foot-btn" aria-pressed={form === "mine"} onClick={() => setForm(form === "mine" ? null : "mine")}>
          <PenLine aria-hidden /> {L(lang, "Aviso mío", "My notice")}
        </button>
        <button type="button" className="panel-foot-btn" aria-pressed={form === "draft"} onClick={() => setForm(form === "draft" ? null : "draft")}>
          <ListPlus aria-hidden /> {L(lang, "Borrador", "Draft")}
        </button>
        <button type="button" className="panel-foot-btn" aria-pressed={form === "pause"} onClick={() => setForm(form === "pause" ? null : "pause")}>
          <BellOff aria-hidden /> {paused ? L(lang, "En pausa", "Paused") : L(lang, "Pausar", "Pause")}
        </button>
      </div>
    </div>
  );
}

function MineForm({ lang, onDone }: { lang: string; onDone: () => void }) {
  const [text, setText] = useState("");
  const [day, setDay] = useState(todayIso());
  const [moment, setMoment] = useState<CustomMoment>("manana");
  const [time, setTime] = useState("09:00");
  const moments: { id: CustomMoment; label: string }[] = [
    { id: "manana", label: L(lang, "Mañana", "Morning") },
    { id: "mediodia", label: L(lang, "Mediodía", "Midday") },
    { id: "noche", label: L(lang, "Noche", "Evening") },
    { id: "hora", label: L(lang, "Una hora", "A time") },
  ];
  const save = () => {
    if (!text.trim()) return;
    addCustomAviso({ id: uid(), text: text.trim(), day, moment, time: moment === "hora" ? time : undefined, createdAt: new Date().toISOString() });
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission().catch(() => undefined);
    }
    onDone();
  };
  return (
    <div className="panel-form">
      <label className="panel-form-lab">{L(lang, "Tu aviso", "Your notice")}
        <input className="panel-input" value={text} onChange={(e) => setText(e.target.value)} placeholder={L(lang, "Llamar al banco el viernes", "Call the bank on Friday")} />
      </label>
      <label className="panel-form-lab">{L(lang, "El día", "The day")}
        <input className="panel-input" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
      </label>
      <div className="panel-chips" role="group" aria-label={L(lang, "El momento", "The moment")}>
        {moments.map((mo) => (
          <button key={mo.id} type="button" className="panel-chip" aria-pressed={moment === mo.id} onClick={() => setMoment(mo.id)}>{mo.label}</button>
        ))}
        {moment === "hora" ? <input className="panel-input panel-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label={L(lang, "La hora", "The time")} /> : null}
      </div>
      <button type="button" className="panel-save" disabled={!text.trim()} onClick={save}>{L(lang, "Guardar el aviso", "Save the notice")}</button>
    </div>
  );
}

function DraftForm({ lang, currency, onDraft, onDone }: { lang: string; currency: "USD" | "NIO"; onDraft: (d: Draft) => void; onDone: () => void }) {
  const [concept, setConcept] = useState("");
  const [amount, setAmount] = useState("");
  const [sign, setSign] = useState<"in" | "out">("out");
  const save = () => {
    if (!concept.trim()) return;
    const n = parseFloat(amount.replace(",", "."));
    onDraft({
      id: uid(), source: "panel", kind: "line", raw: concept.trim(),
      createdAt: new Date().toISOString(), day: todayIso(), sign,
      amountMinor: Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null,
      currency, concept: concept.trim(), note: "",
      book: sign === "in" ? "income-variable" : "expense-variable",
      unsure: [], missing: [],
    });
    onDone();
  };
  return (
    <div className="panel-form">
      <label className="panel-form-lab">{L(lang, "El movimiento", "The movement")}
        <input className="panel-input" value={concept} onChange={(e) => setConcept(e.target.value)} placeholder={L(lang, "Taxi al centro", "Taxi downtown")} />
      </label>
      <div className="panel-form-line">
        <label className="panel-form-lab">{L(lang, "El monto", "The amount")}
          <input className="panel-input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
        </label>
        <div className="panel-chips" role="group" aria-label={L(lang, "Sale o entra", "Out or in")}>
          <button type="button" className="panel-chip" aria-pressed={sign === "out"} onClick={() => setSign("out")}>{L(lang, "Sale", "Out")}</button>
          <button type="button" className="panel-chip" aria-pressed={sign === "in"} onClick={() => setSign("in")}>{L(lang, "Entra", "In")}</button>
        </div>
      </div>
      <button type="button" className="panel-save" disabled={!concept.trim()} onClick={save}>{L(lang, "Dejarlo en la bandeja", "Leave it in the tray")}</button>
      <p className="panel-form-note">{L(lang, "Queda como borrador: nada entra a tu libro sin que lo revises.", "It stays a draft: nothing enters your book without your review.")}</p>
    </div>
  );
}

function PauseForm({ lang, pausedUntil, onDone }: { lang: string; pausedUntil: string | null; onDone: () => void }) {
  const paused = !!pausedUntil && pausedUntil >= todayIso();
  const week = () => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  return (
    <div className="panel-form">
      {paused ? (
        <>
          <p className="panel-form-note">{L(lang, `Los avisos están en pausa hasta el ${pausedUntil}.`, `Notices are paused until ${pausedUntil}.`)}</p>
          <button type="button" className="panel-save" onClick={() => { setAvisosPause(null); onDone(); }}>{L(lang, "Reanudar los avisos", "Resume notices")}</button>
        </>
      ) : (
        <div className="panel-form-line">
          <button type="button" className="panel-save" onClick={() => { setAvisosPause(todayIso()); onDone(); }}>{L(lang, "Hoy no", "Not today")}</button>
          <button type="button" className="panel-save" onClick={() => { setAvisosPause(week()); onDone(); }}>{L(lang, "Esta semana no", "Not this week")}</button>
        </div>
      )}
    </div>
  );
}
