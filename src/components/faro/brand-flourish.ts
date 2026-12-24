/**
 * The two brief flourishes on the "Faro" wordmark: the shimmer (every theme) and Tron's glitch.
 *
 * They used to be infinite CSS animations that stood still for most of their cycle. Neither can run on the compositor
 * (background-position, clip-path), so even standing still they made the main thread produce every frame, on every
 * screen. The look and the rhythm are the same; the animation now exists only while something moves.
 */
const FLOURISHES = [
  // First at 13.92 s (3 s delay + 78 % of 14 s), then every 14 s.
  { attr: "data-shine", first: 13_920, every: 14_000, lasts: 3_080, tron: false },
  // First at 15.16 s (4 s delay + 93 % of 12 s), then every 12 s.
  { attr: "data-derez", first: 15_160, every: 12_000, lasts: 240, tron: true },
];

/** Quiet moments: hidden tab, a scroll in progress, or a text field in use (typing-calm.ts: writing outranks decoration). */
function quiet(): boolean {
  const html = document.documentElement;
  if (document.hidden || html.dataset.scrolling) return true;
  return !!document.activeElement?.matches("input, textarea, [contenteditable]");
}

let started = false;
export function startBrandFlourish() {
  if (started || typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  started = true;
  for (const f of FLOURISHES) {
    const play = () => {
      window.setTimeout(play, f.every);
      if (quiet() || (f.tron && document.documentElement.dataset.theme !== "tron")) return;
      // Nothing to show on a header that has slid away.
      const words = [...document.querySelectorAll<HTMLElement>(".brand-word")].filter((el) => !el.closest(".top-chrome.is-away"));
      for (const el of words) el.setAttribute(f.attr, "");
      const end = () => {
        // A scroll holds the shimmer still (styles.css): it ends when it has really ended, never cut half way.
        const shining = words.some((el) => el.getAnimations().some((a) => (a as CSSAnimation).animationName === "word-shine" && a.playState !== "finished"));
        if (shining) window.setTimeout(end, 400);
        else for (const el of words) el.removeAttribute(f.attr);
      };
      window.setTimeout(end, f.lasts + 60);
    };
    window.setTimeout(play, f.first);
  }
}
