// 1.3.201 — Cyberpunk vivo: the city behind the glass. Skin only: decorative, aria-hidden layers mounted once outside
// React's root (the tron-floor pattern) and shown only by [data-theme="cyberpunk"] CSS (cyberpunk-vivo.css). No app state,
// no data, no layout: every motion is transform/opacity on its own fixed, contained layer.
//
// Housekeeping that keeps it cheap (Faro's animation rules):
//  - hidden tab: spa/main.tsx already sets html[data-hidden]; the CSS pauses the city on it.
//  - float-window drag: the shell marks the moving window with [data-moving]; while it is there html[data-cp-still]
//    pauses the city (so the drag owns the frame budget).
//  - battery: the web cannot read Android's Battery Saver switch, so the city calms itself the way the phone's saver
//    would — on battery at 20% or less, or when the browser asks to save data — via html[data-cp-calm] (the
//    spinners leave, every ambient loop parks). Ajustes' battery card (1.3.150) is untouched.
//  - screen change: the spinners hold still for ~0.5s (html[data-cp-hush]) so the slide owns the frame.
//  - 1.3.751 (Oscar, 2026-12-09, with his phone screenshots): the rain is GONE — the layer is not mounted
//    at all any more; his word of the same evening reversed the keep he had ordered hours earlier.
//  - screen change: one signal sweep (WAAPI, transform/opacity on its own layer) ONLY when the main screen changes —
//    Central ↔ Libros ↔ Estudio (a dock button's aria-current moves, by tap or swipe) or Estudio ↔ Asesor (the study
//    pair's aria-current moves). 1.3.202 (Oscar): never on Tengo/Gastaré/Pagos, Debo tabs, lenses or the books inside
//    Libros, and not when Ajustes is left or entered. Read from aria-current only, so no handler of the app changes.
//    Never under reduced motion, never while still or calm.
// Attributes only (data-*), never class or style on body or html: spa/fit.ts, native.ts and statusbar.ts observe those.
import "./cyberpunk-vivo.css";
import { isScreenSwitch } from "./cp-switch";
import { startCpTicks } from "./cp-ticks";

const ENTRANCES = new Set(["study-in", "study-in-back", "ring-in", "ring-in-back", "cp-ship-burst", "cp-tab-burst", "cp-pair-burst", "cp-vault-burst"]);

const moving = () => Boolean(document.querySelector(".float-win[data-moving]"));

/** 1.3.205 (Oscar): the city shows only behind the app's real screens. The shell calls this while its screens are drawn
 *  (ready + session) and runs the returned cleanup when it leaves (lock, sign-in, teardown). Attribute only. */
let shellCount = 0;
export function cpShellLive(): () => void {
  const html = document.documentElement;
  shellCount++;
  html.setAttribute("data-cp-shell", "");
  return () => { shellCount = Math.max(0, shellCount - 1); if (!shellCount) html.removeAttribute("data-cp-shell"); };
}

export function mountCpCity() {
  if (typeof document === "undefined") return;
  startCpTicks();
  const html = document.documentElement;
  const isCity = () => html.getAttribute("data-theme") === "cyberpunk";
  let scan: HTMLElement | null = null;
  // 1.3.891: la puerta de tema de mount() y el observador del barrido (creado al
  // final de esta función) comparten estado: cityOn dice si el tema es cyberpunk
  // y sweepObs es ese observador, conectado solo mientras la puerta está abierta.
  let sweepObs: MutationObserver | null = null;
  let cityOn = false;

  const mount = () => {
    if (document.querySelector(".cp-city")) return;
    const city = document.createElement("div");
    city.className = "cp-city"; city.setAttribute("aria-hidden", "true");
    city.innerHTML = '<i class="cp-skyline"><b class="cp-lit"></b><b class="cp-beacon"></b><b class="cp-sign"></b></i><i class="cp-spin is-a"></i><i class="cp-spin is-b"></i>';
    const sweep = document.createElement("div");
    sweep.className = "cp-scan"; sweep.setAttribute("aria-hidden", "true");
    sweep.appendChild(document.createElement("i"));
    document.body.prepend(sweep);
    document.body.prepend(city);
    scan = sweep.firstElementChild as HTMLElement;

    // Float-window drag → still. 1.3.205: also re-read when nodes leave, so a window unmounted mid-drag can never leave
    // the city stuck still (and the sweep silenced) for the rest of the session.
    const still = () => { if (moving()) html.setAttribute("data-cp-still", ""); else html.removeAttribute("data-cp-still"); };

    // 1.3.532: the frames that hide the city (the cold-start splash, the sign-in gate, the boot frame) and the
    // Archive that dims it are watched from here and carried as attributes on <html> — data-cp-blocked and
    // data-cp-arch. The CSS gates used to read the same frames through :has(): one selector the whole display
    // hung from, and a WebView that cannot evaluate :has() drops the rule entire, so the city never showed at
    // all (Oscar's phone, 2026-11-29). querySelector and a plain attribute selector evaluate everywhere.
    const frames = () => {
      if (document.querySelector(".sp, main.gate, main.splash")) html.setAttribute("data-cp-blocked", ""); else html.removeAttribute("data-cp-blocked");
      if (document.querySelector(".arch")) html.setAttribute("data-cp-arch", ""); else html.removeAttribute("data-cp-arch");
    };

    // 1.3.704 (fallo de Oscar, 2026-12-08): mientras el Asesor está abierto, la ciudad se
    // queda quieta — su capa deja de pintar para que la pregunta tenga todo el cuadro. La
    // marca es la caja de preguntar montada ([data-anchor="ask-input"]); el CSS pausa las
    // animaciones de la ciudad bajo html[data-cp-ask], como ya hace con data-cp-still.
    const ask = () => { if (document.querySelector('[data-anchor="ask-input"]')) html.setAttribute("data-cp-ask", ""); else html.removeAttribute("data-cp-ask"); };

    // 1.3.891 (fallo de Oscar, 2026-12-14: al entrar al Asesor la app se frisa): los tres vigilantes
    // de arriba corrían SIEMPRE, en todo tema, sobre cada mutación del cuerpo entero — cada lote
    // de React pagaba tres pasadas de querySelector sobre el documento y escrituras en <html>
    // que invalidan el estilo de todo. Pero cada atributo data-cp-* solo lo lee el CSS de la
    // ciudad, y ese CSS vive tras [data-theme="cyberpunk"]: fuera de ese tema el trabajo era
    // puro desperdicio. Ahora un solo observador hace las tres pasadas, y solo vigila mientras
    // el tema ES cyberpunk; un vigilante del atributo data-theme (un atributo, un elemento)
    // lo conecta y lo desconecta. En cyberpunk el comportamiento es el mismo de siempre.
    const checkAll = () => { still(); frames(); ask(); };
    const watchAll = new MutationObserver(checkAll);
    let watching = false;
    const syncWatchers = () => {
      const on = isCity();
      cityOn = on;
      if (on === watching) return;
      watching = on;
      if (watching) {
        checkAll();
        watchAll.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-moving"] });
        sweepObs?.observe(document, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["aria-current"] });
      } else {
        watchAll.disconnect();
        sweepObs?.disconnect();
        for (const a of ["data-cp-still", "data-cp-blocked", "data-cp-arch", "data-cp-ask", "data-cp-hush"]) html.removeAttribute(a);
      }
    };
    syncWatchers();
    new MutationObserver(syncWatchers).observe(html, { attributes: true, attributeFilter: ["data-theme"] });
  };
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount, { once: true });

  // Battery / data saver → calm.
  let lowBatt = false;
  const saveData = () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const calm = () => { if (lowBatt || saveData()) html.setAttribute("data-cp-calm", ""); else html.removeAttribute("data-cp-calm"); };
  type Batt = EventTarget & { charging: boolean; level: number };
  const nav = navigator as Navigator & { getBattery?: () => Promise<Batt> };
  try {
    nav.getBattery?.().then((b) => {
      const upd = () => { lowBatt = !b.charging && b.level <= 0.2; calm(); };
      upd(); b.addEventListener("levelchange", upd); b.addEventListener("chargingchange", upd);
    }).catch(() => {});
  } catch { /* no battery API: the city simply stays awake */ }
  calm();

  // The spinners hold still while a pane slides in (html[data-cp-hush], ~0.5s), so the slide owns the frame.
  const reduce = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  let last = 0;
  let hushT: ReturnType<typeof setTimeout> | undefined;
  document.addEventListener("animationstart", (e) => {
    if (!ENTRANCES.has(e.animationName) || !isCity() || reduce?.matches) return;
    html.setAttribute("data-cp-hush", "");
    clearTimeout(hushT);
    hushT = setTimeout(() => html.removeAttribute("data-cp-hush"), 560);
  }, true);

  // Signal sweep: only a main-screen switch (cp-switch.ts holds the rule).
  const fire = () => {
    if (!scan || !isCity() || reduce?.matches || !html.hasAttribute("data-cp-shell")) return;
    // Still is read live (a drag in progress right now), never from a possibly stale attribute.
    if (moving() || html.hasAttribute("data-cp-calm") || document.hidden) return;
    const now = performance.now();
    if (now - last < 320) return;
    last = now;
    const h = innerHeight;
    try {
      scan.getAnimations().forEach((a) => a.cancel());
      scan.animate([
        { transform: "translate3d(0, -140px, 0)", opacity: 1 },
        { transform: `translate3d(0, ${Math.round(h * 0.82)}px, 0)`, opacity: 0.85, offset: 0.82 },
        { transform: `translate3d(0, ${h}px, 0)`, opacity: 0 },
      ], { duration: 520, easing: "cubic-bezier(.3, .55, .35, 1)" });
    } catch { /* no WAAPI: no sweep */ }
  };
  // 1.3.891: este observador también vive tras la puerta de tema de mount(): se crea
  // aquí pero solo observa mientras el tema es cyberpunk (syncWatchers lo conecta y
  // lo desconecta; si la puerta ya estaba abierta al montar, se conecta ahora).
  sweepObs = new MutationObserver((recs) => { if (isScreenSwitch(recs)) fire(); });
  if (cityOn) sweepObs.observe(document, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["aria-current"] });
}
