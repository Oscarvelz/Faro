import { installSampleMode } from "@/lib/faro/samplemode";
import { StrictMode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "@/styles.css";
import { FaroProvider } from "@/components/faro/provider";
import { useSampleEpoch } from "@/components/faro/sample-mode";
import { Shell } from "@/components/faro/shell";
import { Mark } from "@/components/faro/icons";
import { CLOUD_READY, emitUser, keepSignedIn, lastUser, rememberUser, setSessionGone, supabase } from "@/spa/cloud";
import { bookUidForKeys, bootDecision, readExplicitOut, readOwnerMark } from "@/lib/faro/door";
import { browserPackStorage } from "@/lib/faro/packguard";
import { NameAsk, useFaroUser } from "@/spa/gates";
import { Login } from "@/spa/login";
import { lockCredential, unlock } from "@/spa/lock";
import { w } from "@/spa/words";
import { clearGlow } from "@/lib/manual/nav";
import { layersOpen } from "@/lib/manual/back";
import { hasEditorExit } from "@/lib/faro/editor-exit";
import { hasPanelExit } from "@/lib/faro/panel-exit";
import { startFit } from "@/spa/fit";
import { startTypingCalm } from "@/spa/typing-calm";
import { startStatusBar } from "@/spa/statusbar";
import { startNative } from "@/spa/native";
import "@/spa/gate.css";
import { Splash, SPLASH_MIN_MS } from "@/spa/splash";

function Night() {
  return (
    <div className="gate-sky" aria-hidden>
      <i className="gate-stars" />
      <i className="gate-stars is-far" />
      <i className="gate-beam" />
      <svg className="gate-sea" viewBox="0 0 400 80" preserveAspectRatio="none">
        <path className="wave-a" d="M0 34 Q50 24 100 34 T200 34 T300 34 T400 34 V80 H0Z" />
        <path className="wave-b" d="M0 48 Q50 40 100 48 T200 48 T300 48 T400 48 V80 H0Z" />
      </svg>
    </div>
  );
}

function Boot() {
  return (
    <main className="gate is-still">
      <Night />
      <header className="gate-brand">
        <span className="gate-lamp"><Mark className="size-10" /></span>
        <h1 className="serif">Faro</h1>
        <p>{w("app.tagline")}</p>
      </header>
    </main>
  );
}

/** El techo de la espera de sesión al arrancar (Oscar, 2026-12-27, con
 *  su foto: Faro colgado en la página del faro al iniciar sesión). La
 *  sesión guardada vencida se renueva por red y esa llamada no trae
 *  techo propio: con la red muerta la promesa no se resuelve nunca y
 *  la puerta de arranque esperaba para siempre. A los 6 segundos la
 *  espera cae por el camino de siempre sin red (el usuario recordado,
 *  la puerta del libro, el Login): el libro es local y abrirlo no
 *  puede depender de que la nube conteste. Si la sesión llega tarde,
 *  el oyente de auth la recoge igual que hoy. */
const BOOT_SESSION_MS = 6000;

let splashOver = false;
function Locked({ uid, onOpen }: { uid: string; onOpen: () => void }) {
  const [err, setErr] = useState("");
  useEffect(() => { clearGlow(); }, []); // the "Ir allí" ring never shows over the lock
  const tried = useRef(false);
  // La generación de la petición viva y su hora: una petición reemplazada
  // ya no puede abrir ni marcar error — su respuesta llega tarde, o es el
  // aviso que el propio teléfono canceló al salir la petición siguiente.
  const gen = useRef(0);
  const settled = useRef(false);
  const askedAt = useRef(0);
  const go = async () => {
    // Un toque sobre la petición recién hecha (el dedo en cualquier
    // parte de la pantalla y el clic del botón son el mismo gesto) no
    // la duplica: la petición en vuelo sigue siendo la que manda.
    if (!settled.current && askedAt.current && Date.now() - askedAt.current < 1200) return;
    const my = ++gen.current;
    settled.current = false;
    askedAt.current = Date.now();
    setErr("");
    try {
      const ok = await unlock(uid);
      if (gen.current !== my) return;
      settled.current = true;
      if (ok) onOpen(); else setErr(w("lock.failed"));
    } catch { if (gen.current === my) { settled.current = true; setErr(w("lock.failed")); } }
  };
  // Ask for the fingerprint only once the launch splash has finished, so it can be enjoyed first (Oscar, Nov 1 2026).
  useEffect(() => {
    if (tried.current) return;
    const fire = () => {
      if (tried.current) return;
      tried.current = true;
      void go();
      // El vigilante de la petición (Oscar, 2026-12-27, vivido en su
      // teléfono sin red): la petición automática era una sola y su
      // promesa podía no asentarse nunca — el aviso al teléfono se
      // pierde al arrancar y la pantalla esperaba en silencio para
      // siempre; él la rescató tocando la pantalla, que es esta
      // segunda petición hecha a mano. Ahora la casa la hace sola y
      // pronto, para que se sienta como entrar de verdad: a los 2 s
      // sin respuesta pide otra vez, y si la petición viva lleva 8 s
      // más sin respuesta, la pantalla lo dice y el botón reintenta.
      window.setTimeout(() => { if (!settled.current) void go(); }, 2_000);
      window.setTimeout(() => { if (!settled.current && Date.now() - askedAt.current >= 8_000) setErr(w("lock.failed")); }, 10_000);
    };
    if (splashOver || QUIET_BOOT) { fire(); return; }
    window.addEventListener("faro-splash-gone", fire, { once: true });
    return () => window.removeEventListener("faro-splash-gone", fire);
  });
  return (
    <main className="gate" onPointerDown={() => void go()}>
      <Night />
      <header className="gate-brand">
        <span className="gate-lamp"><Mark className="size-10" /></span>
        <h1 className="serif">Faro</h1>
        <p>{w("lock.title")}</p>
      </header>
      <section className="gate-card">
        <button type="button" className="gate-go" onClick={() => void go()}><span>{err ? w("lock.again") : w("lock.open")}</span></button>
        {err ? <p className="gate-note is-bad">{err}</p> : null}
      </section>
    </main>
  );
}

/** El candado al VOLVER (Oscar, 2027-01-02): antes reemplazaba a Faro entero, y al poner la huella la app se armaba de
 *  cero — la hoja abierta, lo escrito y la página se perdían. Ahora se pone encima: lo de abajo sigue montado, pero no
 *  se ve, no se toca y no recibe teclas hasta que la huella abre. */
function Veil({ uid, onOpen }: { uid: string; onOpen: () => void }) {
  const [host] = useState(() => { const d = document.createElement("div"); d.id = "faro-lock"; return d; });
  useLayoutEffect(() => {
    const field = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const quiet = ([...document.body.children] as HTMLElement[]).filter((el) => !el.inert);
    document.documentElement.dataset.locked = "1";
    document.body.appendChild(host);
    for (const el of quiet) el.inert = true;
    const keys = (e: KeyboardEvent) => { if (!host.contains(e.target as Node)) e.preventDefault(); if (e.key !== "Tab" && e.key !== "Enter" && e.key !== " ") e.stopImmediatePropagation(); };
    window.addEventListener("keydown", keys, true);
    return () => {
      window.removeEventListener("keydown", keys, true);
      for (const el of quiet) el.inert = false;
      host.remove();
      delete document.documentElement.dataset.locked;
      if (field?.isConnected) field.focus({ preventScroll: true });
      window.dispatchEvent(new Event("faro-unlocked"));
    };
  }, [host]);
  return createPortal(<Locked uid={uid} onOpen={onOpen} />, host);
}

// Fingerprint lock works like Journey (Oscar, Nov 1 2026: "ask for my fingerprint or password after I leave the app"):
// leaving the app (home, another app, screen off) or opening it fresh asks again. A short grace absorbs flickers
// (notification shade, system dialogs), and a photo/backup file picker opened from inside Faro never counts as leaving.
const LEAVE_GRACE_MS = 10_000;
// Working mode (Oscar, Nov 1: switching back and forth while actively working shouldn't ask): if he touched Faro in the
// last 2 minutes before leaving, a trip to another app of up to 5 minutes comes back open.
const ACTIVE_WINDOW_MS = 2 * 60_000;
const WORK_GRACE_MS = 5 * 60_000;
let touchedAt = 0;
if (typeof document !== "undefined") {
  const touch = () => { touchedAt = Date.now(); };
  for (const ev of ["pointerdown", "keydown", "wheel", "touchstart"]) document.addEventListener(ev, touch, { capture: true, passive: true });
}
const SEEN = (uid: string) => `faro.seen.${uid}`;
const clearSeen = (uid: string) => { try { localStorage.removeItem(SEEN(uid)); } catch { /* ignore */ } };
const markSeen = (uid: string) => { try { localStorage.setItem(SEEN(uid), String(Date.now())); } catch { /* ignore */ } };
let pickerAt = 0;
if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    const el = e.target as Element | null;
    try { if (el?.closest?.('input[type="file"], label:has(input[type="file"])')) pickerAt = Date.now(); } catch { if (el?.closest?.("label, input")?.querySelector?.('input[type="file"]') || (el as HTMLInputElement | null)?.type === "file") pickerAt = Date.now(); }
  }, true);
}

// A reload made only to pick up an update skips the launch animation (no second splash).
const QUIET_BOOT = (() => {
  try { const q = sessionStorage.getItem("faro-quiet-boot") === "1"; sessionStorage.removeItem("faro-quiet-boot"); return q; } catch { return false; }
})();

function App() {
  const [splash, setSplash] = useState(!QUIET_BOOT);
  const [minDone, setMinDone] = useState(false);
  const [capDone, setCapDone] = useState(false);
  useEffect(() => {
    const a = window.setTimeout(() => setMinDone(true), SPLASH_MIN_MS);
    const b = window.setTimeout(() => setCapDone(true), 9000);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, []);
  const [ready, setReady] = useState(false);
  const gone = useCallback(() => { document.documentElement.classList.remove("booting"); setSplash(false); splashOver = true; window.dispatchEvent(new Event("faro-splash-gone")); }, []);
  useEffect(() => { if (QUIET_BOOT) splashOver = true; }, []);
  useEffect(() => { if (QUIET_BOOT) document.documentElement.classList.remove("booting"); }, []);
  // The dark boot background only has to cover until the splash starts fading. Drop it as the fade
  // begins, so the theme's own page shows through instead of a black frame behind the cards.
  const leaving = (minDone && ready) || capDone;
  useEffect(() => { if (leaving) document.documentElement.classList.remove("booting"); }, [leaving]);
  const view = <Gate onReady={setReady} />;
  return (
    <>
      {view}
      {splash ? <Splash done={leaving} onGone={gone} /> : null}
    </>
  );
}

function Gate({ onReady }: { onReady: (v: boolean) => void }) {
  const user = useFaroUser();
  const epoch = useSampleEpoch();
  const [booted, setBooted] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [expiredRaw, setExpired] = useState(false);
  const [relogin, setRelogin] = useState(false);
  // 1.3.168 (la puerta): the cold start opened the local book on the owner mark alone, with
  // no live session — same posture as a soft-expired keep-on session (books open, sync parked,
  // Ajustes offers "Entrar de nuevo"), reached through the door instead of the session.
  const [door, setDoor] = useState(false);
  // "Mantener sesión abierta": an ended cloud session doesn't block the books; Ajustes offers to sign in again.
  const softExpired = expiredRaw && keepSignedIn() && !relogin;
  const expired = expiredRaw && !softExpired;
  useEffect(() => { setSessionGone(expiredRaw || door); }, [expiredRaw, door]);
  useEffect(() => {
    const go = () => setRelogin(true);
    window.addEventListener("faro-relogin", go);
    return () => window.removeEventListener("faro-relogin", go);
  }, []);
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState<string | null>(null); // la cuenta cuyo Faro ya está montado
  useEffect(() => { if (open && user) setEntered(user.id); }, [open, user?.id]);
  const hiddenAt = useRef(0);
  const openRef = useRef(false);
  const graceRef = useRef(LEAVE_GRACE_MS);

  useEffect(() => {
    if (!CLOUD_READY) return;
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      if (session) {
        setExpired(false);
        setRelogin(false);
        setDoor(false);
        emitUser(rememberUser(session));
      }
    });
    // El libro del aparato abre sin preguntarle a la red: con la cuenta recordada y su libro aquí, la sesión se
    // renueva por detrás (el oyente de arriba la recoge). Antes, una sesión de más de una hora sin internet hacía
    // esperar los 6 s completos en cada apertura. Los enlaces del correo (clave nueva, confirmar) sí esperan.
    const store0 = browserPackStorage();
    const known = lastUser();
    if (known && keepSignedIn() && !readExplicitOut(store0) && store0.keys().includes(`faro.pack.${known.id}`)
      && !/[#?&](access_token|code|type|error)=/.test(location.href)) setBooted(true);
    void (async () => {
      let live = false;
      try {
        const { data, error } = await Promise.race([
          supabase.auth.getSession(),
          new Promise<never>((_, rej) => window.setTimeout(() => rej(new Error("faro-boot-session-timeout")), BOOT_SESSION_MS)),
        ]);
        if (data.session) {
          live = true;
          emitUser(rememberUser(data.session));
        } else if (!error && lastUser() && navigator.onLine) {
          // Online but no valid session (signed out elsewhere or refresh expired):
          // keep the local books available, but ask to sign in again to sync.
          setExpired(true);
        }
      } catch { /* offline o espera vencida: keep the remembered user */ }
      if (!live) {
        // 1.3.168 (la puerta): no live session — the boot matrix decides (door.ts). Only the
        // door case changes anything: this device holds a book whose owner mark matches it,
        // so the book opens and work proceeds locally; sync stays parked (sessionGone via
        // `door`) until the owner signs in again from Ajustes. Every other outcome falls
        // through to today's behavior untouched (remembered user, expired, or Login).
        const store = browserPackStorage();
        const mark = readOwnerMark(store);
        const decision = bootDecision({
          hasSession: false,
          remembered: !!lastUser(),
          keep: keepSignedIn(),
          markUid: mark?.id ?? null,
          bookUid: bookUidForKeys(store.keys(), mark?.id ?? null),
          explicitOut: readExplicitOut(store),
        });
        if (decision === "door" && mark) {
          setDoor(true);
          emitUser({ id: mark.id, email: mark.email, name: mark.name });
        }
      }
      setBooted(true);
    })();
    return () => sub.subscription.unsubscribe();
  }, []);

  // Hold the launch splash until the screen behind it is really drawn, so the books'
  // own loading view never shows as a second splash.
  const [shellReady, setShellReady] = useState(false);
  useEffect(() => {
    const on = () => setShellReady(true);
    window.addEventListener("faro:shell-ready", on);
    return () => window.removeEventListener("faro:shell-ready", on);
  }, []);
  const willShell = !CLOUD_READY || (booted && !recovery && !!user && !expired && open);
  useEffect(() => {
    if (!CLOUD_READY) { if (shellReady) onReady(true); return; }
    if (booted) onReady(!willShell || shellReady);
  }, [booted, willShell, shellReady]);

  useEffect(() => {
    if (!user) { setOpen(false); return; }
    const uid = user.id;
    // Fresh launch asks, except the silent reload that installs an update right after use.
    const quietResume = (() => { try { return QUIET_BOOT && Date.now() - Number(localStorage.getItem(SEEN(uid)) || 0) < LEAVE_GRACE_MS * 6; } catch { return false; } })();
    const locked = !!lockCredential(uid) && !quietResume;
    openRef.current = !locked;
    setOpen(!locked);
    if (!locked) markSeen(uid);
    hiddenAt.current = 0;
    const onVis = () => {
      if (document.visibilityState === "hidden") {
        if (openRef.current) markSeen(uid);
        // Only a hide while the app is open counts; the fingerprint prompt itself hides the page while locked.
        hiddenAt.current = openRef.current && Date.now() - pickerAt > 3_000 ? Date.now() : 0;
        graceRef.current = Date.now() - touchedAt < ACTIVE_WINDOW_MS ? WORK_GRACE_MS : LEAVE_GRACE_MS;
        return;
      }
      const left = hiddenAt.current;
      hiddenAt.current = 0;
      if (left && lockCredential(uid) && Date.now() - left > graceRef.current) { openRef.current = false; clearSeen(uid); flushSync(() => setOpen(false)); }
      else if (openRef.current) markSeen(uid);
    };
    const onHide = () => { if (openRef.current) markSeen(uid); };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onHide);
    return () => { document.removeEventListener("visibilitychange", onVis); window.removeEventListener("pagehide", onHide); };
  }, [user?.id]); // por cuenta, no por objeto: una sesión renovada (cada hora, o recién abierta) volvía a pedir la huella

  if (!CLOUD_READY && /[?&]gate=(in|up|reset)/.test(location.search)) {
    const m = location.search.match(/gate=(in|up|reset)/)?.[1];
    return <Login recovery={m === "reset"} />;
  }
  if (!CLOUD_READY) {
    // Accounts not connected yet: run on this device only.
    return (
      <FaroProvider key={epoch} userId="local">
        <Shell />
      </FaroProvider>
    );
  }
  if (!booted) return <Boot />;
  if (recovery) return <Login recovery />;
  if (!user || expired) return <Login note={expired ? w("acct.relogin") : undefined} />;
  if (door && relogin) return <Login note={w("acct.relogin")} />;
  const onOpen = () => { markSeen(user.id); hiddenAt.current = 0; openRef.current = true; setOpen(true); };
  if (!open && entered !== user.id) return <Locked uid={user.id} onOpen={onOpen} />;
  return (
    <>
    <FaroProvider key={epoch} userId={user.id}>
      <Shell />
      {/* Pieza 0 (1.3.363): la pregunta del nombre, una sola vez, tras la
          cuenta y antes del primer libro — se decide sola (NameAsk). */}
      <NameAsk />
    </FaroProvider>
    {open ? null : <Veil uid={user.id} onOpen={onOpen} />}
    </>
  );
}

installSampleMode();
startFit();
startTypingCalm(); // 1.3.455: la decoración se calla mientras se escribe
startStatusBar();
startNative(); // Faro for Android only; a no-op in the browser and the PWA
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").then((reg) => {
      // 1.3.163 (audit W1): an update never reloads over the user's hands. While any open sheet
      // or form holds an editable field, the reload waits and keeps checking; it lands the
      // moment the sheet closes. (Before, the reload fired the instant the new worker
      // activated — mid-edit, mid-import-review, unsaved text and all.)
      // 2027-01-02: tampoco sobre lo que esté haciendo. Con una hoja, un editor o un campo abierto, espera; y sin nada
      // abierto entra solo al volver a Faro o tras dos minutos sin tocar la pantalla. Antes caía segundos después de
      // volver de otra app, que es justo cuando se busca la versión nueva.
      const editing = () => { const el = document.activeElement; return el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)); };
      const workOpen = () => layersOpen() || hasEditorExit() || hasPanelExit() || editing()
        || [...document.querySelectorAll('[role="dialog"]')].some((d) => d.querySelector("input, textarea, select") || (!d.matches(".pres-offer") && d.getClientRects().length > 0));
      const bootedAt = Date.now();
      let backAt = 0;
      let waiting = 0;
      const cameBack = () => { if (document.visibilityState !== "visible") return; backAt = Date.now(); if (waiting) { clearTimeout(waiting); waiting = window.setTimeout(reloadWhenClear, 250); } };
      document.addEventListener("visibilitychange", cameBack);
      window.addEventListener("faro-unlocked", cameBack);
      const calm = () => document.visibilityState === "visible" && !document.documentElement.dataset.locked
        && (Date.now() - backAt < 1_500 && touchedAt <= backAt || Date.now() - Math.max(touchedAt, backAt, bootedAt) > 120_000);
      const reloadWhenClear = () => {
        if (workOpen() || !calm()) { clearTimeout(waiting); waiting = window.setTimeout(reloadWhenClear, 15_000); return; }
        try { sessionStorage.setItem("faro-quiet-boot", "1"); } catch { /* ignore */ }
        location.reload();
      };
      reg.addEventListener("updatefound", () => {
        const nw = reg.installing;
        nw?.addEventListener("statechange", () => {
          if (nw.state === "activated" && navigator.serviceWorker.controller) reloadWhenClear();
        });
      });
      setInterval(() => void reg.update(), 60 * 60 * 1000);
      // OLA 662 (Oscar's phone, 2026-12-06): his phone kept showing the pre-660 panel tab
      // hours after 1.3.660 was live and verified — the published CSS was already the 36px
      // dot, but his session never reloaded into it: the update check ran on the hourly
      // timer and on fresh navigations, and a session that only ever comes back to the
      // foreground (the way the app is actually used, above all inside the Android shell)
      // could sit on the old build indefinitely. Two landings added: every return to the
      // foreground asks for an update check at once, and a controller change — a new
      // worker taking over by any road, including one installed before this page's
      // listeners attached — lands the same guarded reload. The first-install case is
      // excluded (no controller at boot means nothing was replaced), and the reload
      // still waits for the user's hands to be free, by the 1.3.163 rule above.
      const hadController = !!navigator.serviceWorker.controller;
      let controllerReloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!hadController || controllerReloaded) return;
        controllerReloaded = true;
        reloadWhenClear();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") void reg.update().catch(() => undefined);
      });
    }).catch(() => undefined);
  });
}

// Tron (and any living theme) pauses its light while the tab is hidden.
if (typeof document !== "undefined") {
  const markHidden = () => { if (document.hidden) document.documentElement.dataset.hidden = ""; else delete document.documentElement.dataset.hidden; };
  document.addEventListener("visibilitychange", markHidden);
  markHidden();
}

// Cadence ripple on the six chips: ink in the chip's own tone grows from the finger. Tron keeps its own tap language.
document.addEventListener("pointerdown", (e) => {
  if (document.documentElement.dataset.theme === "tron") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const host = (e.target as Element | null)?.closest?.(".lens, .save-seg");
  if (!(host instanceof HTMLElement)) return;
  let well = host.querySelector<HTMLElement>(":scope > .ripple-well");
  if (!well) {
    well = document.createElement("span");
    well.className = "ripple-well";
    well.setAttribute("aria-hidden", "true");
    host.appendChild(well);
  }
  const rect = well.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const size = Math.hypot(rect.width, rect.height);
  const x = (e as PointerEvent).clientX - rect.left;
  const y = (e as PointerEvent).clientY - rect.top;
  const ink = document.createElement("span");
  ink.className = "cadence-ripple";
  ink.style.width = `${size}px`;
  ink.style.height = `${size}px`;
  ink.style.left = `${x - size / 2}px`;
  ink.style.top = `${y - size / 2}px`;
  ink.style.background = `color-mix(in srgb, var(--tone, var(--fg)) 36%, transparent)`;
  well.appendChild(ink);
  window.setTimeout(() => ink.remove(), 640);
}, { passive: true });
