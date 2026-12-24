/**
 * EL RELOJ DE LOS TICS DE CYBERPUNK (24 dic 2026).
 *
 * The brand's tears, the live tab's twitch, the tick strips and the marching emergency line are endless CSS animations of
 * clip-path, text-shadow and background: none can run on the compositor, so the browser asked the main thread for 60 frames
 * a second, on every screen, for a picture that changes a few times a second (most of them are steps(1) and rest 90% of the
 * cycle). The sheets keep them exactly as they are; this clock holds each one paused and moves it to its place in time only
 * when its picture changes. Same drawings, same rhythm, and the phone sleeps in between.
 */
const STEPPED = new Set(["cp-brand-a", "cp-brand-b", "cp-ship-idle", "cp-tab-idle", "cp-tick-chase-desk", "cp-tick-chase-lens"]);
/** The line moves 1.2 px a second: ten moves a second are an eighth of a pixel each, still a continuous crawl. */
const MARCH = "cp-hazard-march";
const MARCH_MS = 100;

type Held = { a: CSSAnimation; el: Element; epoch: number; delay: number; dur: number; cuts: number[]; due: number };

/** The moments of one cycle in which a steps(1) animation changes its picture, in ms. */
export function cutsOf(offsets: number[], dur: number): number[] {
  return [...new Set(offsets.map((o) => (o >= 1 ? 0 : o * dur)))].sort((x, y) => x - y);
}

/** First change strictly after `t` (ms since the animation was born, its delay included). */
export function nextCut(t: number, delay: number, dur: number, cuts: number[]): number {
  const local = t - delay;
  if (local < 0) return delay;
  const cycle = Math.floor(local / dur) * dur;
  const next = cuts.find((c) => c > local - cycle + 0.01);
  return delay + cycle + (next ?? dur + cuts[0]!);
}

let started = false;
export function startCpTicks() {
  if (started || typeof document === "undefined" || typeof document.getAnimations !== "function") return;
  started = true;
  const html = document.documentElement;
  const held = new Set<Held>();
  let timer = 0;

  // The same pauses the sheet gives them (cyberpunk-vivo.css): a script that moves an animation outranks its play-state.
  const parked = (name: string) => html.hasAttribute("data-hidden") || html.hasAttribute("data-cp-calm")
    || (name.startsWith("cp-tick-chase") && (html.hasAttribute("data-cp-still") || html.hasAttribute("data-cp-hush")));

  const wind = () => {
    window.clearTimeout(timer);
    timer = 0;
    if (!held.size || document.hidden) return;
    let due = Infinity;
    for (const h of held) due = Math.min(due, h.epoch + h.due);
    timer = window.setTimeout(tick, Math.max(0, Math.ceil(due - performance.now()) + 1)); // timers may fire a hair early: once, not twice;
  };
  const tick = () => {
    const now = performance.now();
    for (const h of held) {
      if (h.a.playState === "idle" || !h.el.isConnected) { held.delete(h); continue; }
      const t = now - h.epoch;
      if (t < h.due) continue;
      // Nothing to move on a header that has slid away.
      if (!parked(h.a.animationName) && !h.el.closest(".top-chrome.is-away")) h.a.currentTime = t + 0.1;
      h.due = nextCut(t + 0.1, h.delay, h.dur, h.cuts);
    }
    wind();
  };
  const hold = (anim: Animation) => {
    const a = anim as CSSAnimation;
    const el = (a.effect as KeyframeEffect | null)?.target;
    const march = a.animationName === MARCH;
    if (!el || (!march && !STEPPED.has(a.animationName))) return;
    for (const h of held) if (h.a === a) return;
    const effect = a.effect as KeyframeEffect;
    const { delay = 0, duration } = effect.getTiming();
    const dur = Number(duration), at = Number(a.currentTime ?? 0);
    if (!(dur > 0)) return;
    const cuts = march
      ? Array.from({ length: Math.round(dur / MARCH_MS) }, (_, i) => i * MARCH_MS)
      : cutsOf(effect.getKeyframes().map((k) => k.computedOffset), dur);
    a.pause();
    held.add({ a, el, epoch: performance.now() - at, delay, dur, cuts, due: nextCut(at, delay, dur, cuts) });
  };

  document.addEventListener("animationstart", (e) => {
    if (e.animationName !== MARCH && !STEPPED.has(e.animationName)) return;
    for (const a of (e.target as Element).getAnimations({ subtree: true })) hold(a);
    wind();
  }, true);
  document.addEventListener("visibilitychange", wind);
  document.getAnimations().forEach(hold);
  wind();
}
