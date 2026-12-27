import { useEffect, useState } from "react";
import { askSignInAgain, deleteAccountForever, lastUser, onUser, saveAdvisorName, saveChosenName, sessionGone, signOutEverywhereLocal, type FaroUser } from "./cloud";
import { LOCK_ASK_KEY } from "@/lib/faro/lockoffer";
import { chosenNameOf, NAME_ASK_KEY } from "@/lib/faro/personname";
import { advisorNameOf } from "@/lib/faro/advisorname";
import { disableLock, enableLock, lockCredential, lockSupported } from "./lock";
import { currentLang, w } from "./words";
import { ArrowUpRight, ScrollText, ShieldCheck, UserX } from "lucide-react";
import { useFaro, type ConfirmPart } from "@/components/faro/provider";
import { envelopesOf } from "@/lib/faro/sobre";
import { Hint } from "@/components/faro/hint";
import { wipeLocalBackups } from "./vault";

/** La página legal en el idioma de la app: un archivo por idioma. */
function legalHref(doc: "privacidad" | "terminos" | "borrar-cuenta"): string {
  return currentLang() === "en" ? `legal/${doc}-en.html` : `legal/${doc}.html`;
}

export function useFaroUser(): FaroUser | null {
  const [u, setU] = useState<FaroUser | null>(() => lastUser());
  useEffect(() => onUser(setU), []);
  return u;
}

function wipeDevice(uid: string) {
  try {
    for (const k of Object.keys(localStorage)) {
      // The fingerprint choice survives signing out, so signing back in on this device never asks to set it up again.
      if (k === `faro.lock.${uid}`) continue;
      // 1.3.257: the asked-once fact survives too — declining the fingerprint offer is forever on this device.
      if (k === LOCK_ASK_KEY(uid)) continue;
      // Pieza 0 (1.3.363): la pregunta del nombre también se hace una sola vez por aparato.
      if (k === NAME_ASK_KEY(uid)) continue;
      if (k.includes(uid) || k.startsWith("faro.pack") || k.startsWith("faro.conflict")) localStorage.removeItem(k);
    }
  } catch { /* ignore */ }
}

export function UserButton() {
  const user = useFaroUser();
  const { confirm, exportJson, session, resetBook } = useFaro();
  const [busy, setBusy] = useState(false);
  const [canLock, setCanLock] = useState(false);
  const [locked, setLocked] = useState(false);
  const [msg, setMsg] = useState("");
  const [gone, setGone] = useState(sessionGone);
  useEffect(() => {
    const on = () => setGone(sessionGone());
    window.addEventListener("faro-session", on);
    return () => window.removeEventListener("faro-session", on);
  }, []);
  useEffect(() => {
    void lockSupported().then(setCanLock);
    if (user) setLocked(Boolean(lockCredential(user.id)));
  }, [user]);
  if (!user) return null;
  const label = user.name || user.email || "Faro";
  /* Empezar de nuevo (Oscar, 2026-12-25): vaciar el libro conservando la
     cuenta. Su ventana sigue el patrón oro del Archivo (la forma de
     partes de «Eliminar este período») con las características del
     libro entero: la cuenta de lo que se va, leída del libro vivo, y la
     puerta de correo escrito, porque el libro entero es serio como la
     cuenta. Antes de borrar, el proveedor guarda la copia de seguridad
     automática: con una copia anterior, lo borrado vuelve. */
  const askResetBook = () => {
    const book = session?.ledger;
    const movs = book ? Object.values(book.months).reduce((n, b) => n + b.lines.length, 0) : 0;
    const planes = book ? envelopesOf(book).filter((e) => e.state !== "archived").length : 0;
    const debts = book
      ? (Array.isArray(book.loans) ? book.loans.filter((l) => !l.archived).length : 0)
        + (Array.isArray(book.lent) ? book.lent.length : 0)
        + (Array.isArray(book.cards) ? book.cards.length : 0)
      : 0;
    const bits = [
      movs ? w("acct.resetMovs").replace("{n}", String(movs)) : "",
      planes ? w("acct.resetPlanes").replace("{n}", String(planes)) : "",
      debts ? w("acct.resetDebts").replace("{n}", String(debts)) : "",
    ].filter(Boolean);
    const sub = bits.length ? `${w("acct.resetAll")} ${bits.join(", ")}.` : w("acct.resetEmpty");
    const parts: ConfirmPart[] = [
      { icon: "card", text: w("arch.del.part1"), sub },
      { icon: "book", text: w("acct.resetStays") },
      { icon: "cloud", text: w("acct.resetBackup") },
      { icon: "chart", text: w("acct.resetRhythm") },
    ];
    confirm({
      title: w("acct.resetTitle"),
      subtitle: w("ask.undo"),
      parts,
      body: [sub, w("acct.resetStays"), w("acct.resetBackup"), w("acct.resetRhythm")].join("\n\n"),
      danger: true,
      typeText: user.email || undefined,
      typeNote: w("acct.typeNote"),
      extraLabel: w("acct.delGetBook"),
      extraRun: () => exportJson(),
      yes: w("acct.resetYes"),
      run: () => resetBook(),
    });
  };
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20">{label.charAt(0).toUpperCase()}</span>
        <span className="text-sm font-medium">{user.email || label}</span>
        <Hint topic="privacidad" />
      </div>
      {gone ? (
        <div className="grid gap-2">
          <span className="text-sm text-muted">{w("acct.gone")}</span>
          <button type="button" className="btn" onClick={askSignInAgain}>{w("acct.again")}</button>
          <Hint topic="entrar-de-nuevo" />
        </div>
      ) : null}
      <div className="grid gap-1">
        <span className="text-sm font-medium lab-head">{w("lock.on")}<Hint topic="huella" /></span>
        <span className="text-sm text-muted">{canLock ? w("lock.onHint") : w("lock.none")}</span>
        {canLock ? (
          <button
            type="button"
            className="btn secondary"
            onClick={async () => {
              setMsg("");
              // 1.3.121: the Android widget hides amounts by default while the lock is on (until its own switch is used).
              // 1.3.259 (Oscar, 2026-11-13): «no queremos problemas o errores» — QUITAR la huella
              // pide confirmación primero, con la ventana de la casa: quitarla apaga una forma
              // de entrar en este dispositivo. El apagado confirmado corre EXACTAMENTE el camino
              // de siempre (el mismo disableLock de lock.ts, ni una línea más); lock.ts no se toca.
              if (locked) {
                confirm({
                  title: w("lock.disable"),
                  body: w("lock.offBody"),
                  yes: w("lock.disable"),
                  run: () => { disableLock(user.id); setLocked(false); window.dispatchEvent(new Event("faro-widget-refresh")); },
                });
                return;
              }
              try { setLocked(await enableLock(user.id, user.email)); } catch { setMsg(w("lock.failed")); }
              window.dispatchEvent(new Event("faro-widget-refresh"));
            }}
          >
            {locked ? w("lock.disable") : w("lock.enable")}
          </button>
        ) : null}
        {msg ? <span className="text-sm text-bad">{msg}</span> : null}
      </div>
      <div className="acct-out-row">
        <button
          type="button"
          className="btn danger"
          disabled={busy}
          onClick={() => confirm({
            title: w("acct.out"),
            body: w("acct.outWarn"),
            danger: true,
            yes: w("acct.out"),
            run: () => {
              void (async () => {
                setBusy(true);
                wipeDevice(user.id);
                await wipeLocalBackups(user.id);
                await signOutEverywhereLocal();
              })();
            },
          })}
        >
          {w("acct.out")}
        </button>
        <Hint topic="cerrar-sesion" />
      </div>
      {/* Empezar de nuevo: la fila hermana de Cerrar sesión, con su
          ayuda al lado (Oscar, 2026-12-25). Vacía el libro y conserva
          la cuenta; su ventana es la de askResetBook. */}
      <div className="acct-out-row">
        <button
          type="button"
          className="btn danger"
          disabled={busy}
          onClick={askResetBook}
        >
          {w("acct.reset")}
        </button>
        <Hint topic="empezar-de-nuevo" />
      </div>
      {/* Eliminar cuenta (Oscar, chat de ventanas, 2026-11-11): es el único acto de
          Faro sin regreso — por eso vive separado, tranquilo, tras su propio borde
          y SIN rótulo (corrección de Oscar, 2026-11-12: «No quiero 'zona de
          peligro'»), y por eso su ventana lleva la puerta de GitHub que Cerrar
          sesión no merece. */}
      <div className="acct-del-zone">
        <button
          type="button"
          className="btn danger"
          disabled={busy}
          onClick={() => confirm({
            // La forma de partes del patrón oro del Archivo (Oscar,
            // 2026-12-25): la ventana se viste como la de «Eliminar
            // este período» conservando su precisión entera — cada
            // hecho de acct.delWarn vive en su parte, y el texto
            // corrido queda como cuerpo de la misma ventana.
            title: w("acct.delTitle"),
            subtitle: w("ask.undo"),
            parts: [
              { icon: "card", text: w("arch.del.part1"), sub: w("acct.delWhat") },
              { icon: "cloud", text: w("acct.delDevices") },
              { icon: "book", text: w("acct.delOrOut") },
            ] as ConfirmPart[],
            body: w("acct.delWarn"),
            danger: true,
            typeText: user.email || undefined,
            typeNote: w("acct.typeNote"),
            extraLabel: w("acct.delGetBook"),
            extraRun: () => exportJson(),
            yes: w("acct.delYes"),
            run: () => {
              void (async () => {
                setBusy(true);
                // Primero el servidor confirma el borrado; si no lo confirma, la
                // cuenta sigue viva y NO se toca nada local (sería mentir).
                const gone = await deleteAccountForever();
                if (!gone) { setBusy(false); setMsg(w("acct.delFail")); return; }
                wipeDevice(user.id);
                await wipeLocalBackups(user.id);
                await signOutEverywhereLocal();
              })();
            },
          })}
        >
          {w("acct.del")}
        </button>
        <Hint topic="eliminar-cuenta" />
      </div>
      {/* Documentos legales (paquete de publicación): las páginas viven en
          public/legal y se sirven junto a la app. La tienda pide la política
          enlazada desde dentro de la app y el borrado también desde la web.
          Caza de envoltorio (2026-12-16): cada documento es su propia fila
          con icono, y el enlace abre la página en el idioma de la app —
          cada página vive en un solo idioma, nunca los dos apilados. */}
      <nav className="legal-links">
        <a href={legalHref("privacidad")} target="_blank" rel="noreferrer"><ShieldCheck /><span>{w("legal.privacy")}</span><ArrowUpRight /></a>
        <a href={legalHref("terminos")} target="_blank" rel="noreferrer"><ScrollText /><span>{w("legal.terms")}</span><ArrowUpRight /></a>
        <a href={legalHref("borrar-cuenta")} target="_blank" rel="noreferrer"><UserX /><span>{w("legal.delete")}</span><ArrowUpRight /></a>
      </nav>
    </div>
  );
}

/**
 * The Cuenta fold's honest body when this device has no account (local mode): UserButton renders
 * nothing then, and an empty fold is the one wrong answer (1.3.171, censo R3). With an account —
 * including the sessionless door, where lastUser() still names the owner — this renders nothing
 * and UserButton carries the fold exactly as before.
 */
export function AccountLocalNote() {
  const user = useFaroUser();
  if (user) return null;
  return <p className="text-sm text-muted">{w("account.local")}</p>;
}

/**
 * Pieza 0 (1.3.363) — la fila «Cómo te nombra Faro» del pliegue Perfil, en Tus datos (ola 896).
 * Muestra el nombre elegido o «Sin nombre todavía» y abre la hoja mínima:
 * el campo, la explicación de una línea y guardar. El nombre vive en la
 * cuenta (saveChosenName), jamás en un libro; quitarlo vuelve a Faro a
 * hablar como siempre. Sin cuenta no hay fila (AccountLocalNote cubre el
 * modo local), y con la sesión caída se dice, como hace UserButton.
 */
export function NameRow() {
  const user = useFaroUser();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [gone, setGone] = useState(sessionGone);
  useEffect(() => {
    const on = () => setGone(sessionGone());
    window.addEventListener("faro-session", on);
    return () => window.removeEventListener("faro-session", on);
  }, []);
  if (!user) return null;
  const name = chosenNameOf(user);
  const save = async (value: string) => {
    setBusy(true);
    setMsg("");
    const u = await saveChosenName(value);
    setBusy(false);
    if (!u) { setMsg(w("name.failed")); return; }
    try { localStorage.setItem(NAME_ASK_KEY(user.id), "1"); } catch { /* ignore */ }
    setOpen(false);
  };
  return (
    <div className="grid gap-1" data-anchor="aj-name">
      <span className="text-sm font-medium lab-head">{w("name.row")}<Hint topic="nombre" /></span>
      {gone ? (
        <span className="text-sm text-muted">{w("acct.gone")}</span>
      ) : open ? (
        <div className="grid gap-2">
          <input
            className="field"
            value={draft}
            maxLength={60}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={name ?? ""}
            aria-label={w("name.row")}
          />
          <span className="text-sm text-muted">{w("name.note")}</span>
          <div className="flex gap-2">
            <button type="button" className="btn" disabled={busy} onClick={() => void save(draft)}>{w("name.save")}</button>
            {name ? (
              <button type="button" className="btn secondary" disabled={busy} onClick={() => void save("")}>{w("name.remove")}</button>
            ) : null}
            <button type="button" className="btn secondary" disabled={busy} onClick={() => setOpen(false)}>{w("name.cancel")}</button>
          </div>
          {msg ? <span className="text-sm text-bad">{msg}</span> : null}
        </div>
      ) : (
        <button
          type="button"
          className="btn secondary"
          onClick={() => { setDraft(name ?? ""); setMsg(""); setOpen(true); }}
        >
          {name ?? w("name.none")}
        </button>
      )}
    </div>
  );
}

/**
 * 1.3.537 — la fila «Cómo se llama tu Asesor» del pliegue Perfil, en Tus datos (ola 896), la
 * gemela de NameRow: muestra el nombre del Asesor o «Asesor, como
 * nació» y abre la misma hoja mínima. El nombre vive en la cuenta
 * (saveAdvisorName), jamás en un libro; quitarlo lo devuelve a su
 * nombre de nacimiento. Es la segunda puerta del renombre — la
 * primera es el chat, con su confirmación en primera persona — y las
 * dos leen y escriben el mismo hogar. Sin cuenta no hay fila, como
 * con el nombre de la persona.
 */
export function AdvisorNameRow() {
  const user = useFaroUser();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [gone, setGone] = useState(sessionGone);
  useEffect(() => {
    const on = () => setGone(sessionGone());
    window.addEventListener("faro-session", on);
    return () => window.removeEventListener("faro-session", on);
  }, []);
  if (!user) return null;
  const name = advisorNameOf(user);
  const save = async (value: string) => {
    setBusy(true);
    setMsg("");
    const u = await saveAdvisorName(value);
    setBusy(false);
    if (!u) { setMsg(w("name.failed")); return; }
    setOpen(false);
  };
  return (
    <div className="grid gap-1" data-anchor="aj-advisor-name">
      <span className="text-sm font-medium lab-head">{w("advisorname.row")}<Hint topic="nombre" /></span>
      {gone ? (
        <span className="text-sm text-muted">{w("acct.gone")}</span>
      ) : open ? (
        <div className="grid gap-2">
          <input
            className="field"
            value={draft}
            maxLength={30}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={name ?? ""}
            aria-label={w("advisorname.row")}
          />
          <span className="text-sm text-muted">{w("advisorname.note")}</span>
          <div className="flex gap-2">
            <button type="button" className="btn" disabled={busy} onClick={() => void save(draft)}>{w("name.save")}</button>
            {name ? (
              <button type="button" className="btn secondary" disabled={busy} onClick={() => void save("")}>{w("advisorname.remove")}</button>
            ) : null}
            <button type="button" className="btn secondary" disabled={busy} onClick={() => setOpen(false)}>{w("name.cancel")}</button>
          </div>
          {msg ? <span className="text-sm text-bad">{msg}</span> : null}
        </div>
      ) : (
        <button
          type="button"
          className="btn secondary"
          onClick={() => { setDraft(name ?? ""); setMsg(""); setOpen(true); }}
        >
          {name ?? w("advisorname.none")}
        </button>
      )}
    </div>
  );
}

/**
 * Pieza 0 (1.3.363) — la pregunta al instalar: tras la cuenta y antes del
 * primer libro, una sola vez por cuenta y aparato. «Ponerlo después» es
 * una salida entera: la marca queda puesta y la pregunta no vuelve a
 * interrumpir jamás (espera en Ajustes, en la fila de arriba). Si la
 * persona ya tiene nombre — lo escribió al registrarse — la marca se
 * pone sola y la pregunta ni aparece. Sin cuenta, no hay pregunta.
 */
export function NameAsk() {
  const user = useFaroUser();
  const [state, setState] = useState<"wait" | "ask" | "done">("wait");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!user || state !== "wait") return;
    let asked = false;
    try { asked = localStorage.getItem(NAME_ASK_KEY(user.id)) === "1"; } catch { /* ignore */ }
    if (asked) { setState("done"); return; }
    if (chosenNameOf(user)) {
      try { localStorage.setItem(NAME_ASK_KEY(user.id), "1"); } catch { /* ignore */ }
      setState("done");
      return;
    }
    setState("ask");
  }, [user, state]);
  if (!user || state !== "ask") return null;
  const finish = async (value: string | null) => {
    try { localStorage.setItem(NAME_ASK_KEY(user.id), "1"); } catch { /* ignore */ }
    if (value === null) { setState("done"); return; }
    setBusy(true);
    await saveChosenName(value);
    setBusy(false);
    setState("done");
  };
  return (
    <div className="modal-back" role="dialog" aria-label={w("name.ask.title")}>
      <section className="modal" style={{ display: "grid", gap: 12 }}>
        <h2 className="serif" style={{ margin: 0, fontSize: "1.5rem" }}>{w("name.ask.title")}</h2>
        <p className="text-sm text-muted" style={{ margin: 0 }}>{w("name.ask.body")}</p>
        <input
          className="field"
          value={draft}
          maxLength={60}
          onChange={(e) => setDraft(e.target.value)}
          aria-label={w("name.ask.title")}
        />
        <button type="button" className="btn" disabled={busy || !draft.trim()} onClick={() => void finish(draft)}>
          {w("name.ask.go")}
        </button>
        <button type="button" className="btn secondary" disabled={busy} onClick={() => void finish(null)}>
          {w("name.ask.later")}
        </button>
      </section>
    </div>
  );
}
