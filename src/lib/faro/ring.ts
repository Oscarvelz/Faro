/**
 * Swipe rings (1.3.94): Libros walks its ten books, Central its six choices (Tengo · Gastaré · Pagos · Meta · Retiro ·
 * Emergencia), each as one loop. A step taken by a finger marks the moment, so the content that mounts next slides in
 * (`.is-ring`) and a tap never does.
 */
let mark = 0;
export function markRing() { mark = Date.now(); }
export function ringFresh(ms = 600) { return Date.now() - mark < ms; }

/** The row's choice answers once in its own style. */
export function ringLit(el: Element | null | undefined) {
  if (!el) return;
  el.classList.remove("ring-lit");
  void (el as HTMLElement).offsetWidth;
  el.classList.add("ring-lit");
  window.setTimeout(() => el.classList.remove("ring-lit"), 760);
}

/**
 * The seat line: where the sticky top chrome's bottom sits WHEN SHOWN. The
 * chrome hides on scroll down by translating up its whole height (its rect
 * bottom reads 0 while hidden), so a landing measured against the current
 * bottom lands that far under the chrome when it slides back (measured in
 * wave 683's bench: the band stopped 97px too high). The height never lies.
 */
function chromeSeat() {
  return document.querySelector<HTMLElement>(".top-chrome")?.getBoundingClientRect().height ?? 0;
}

/** Bring a landed row or panel into view (below the sticky top chrome) when it is off screen. */
export function ringShow(el: HTMLElement | null | undefined) {
  if (!el) return;
  const chrome = chromeSeat();
  const r = el.getBoundingClientRect();
  if (r.top < chrome + 4 || r.top > window.innerHeight - 120) {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, window.scrollY + r.top - chrome - 12), behavior: smooth ? "smooth" : "auto" });
  }
}

/**
 * Land an element's top exactly under the sticky top chrome, always (1.3.683).
 * Oscar's ruling: crossing to a savings pocket swapped the content but left him
 * mid-screen, the widget's start hidden above — the minimal scroll (nearest /
 * only-when-off-screen) is not a landing. A pocket change lands the BAND's top
 * at the chrome, so the whole widget reads from its start.
 */
export function ringShowExact(el: HTMLElement | null | undefined) {
  if (!el) return;
  const chrome = chromeSeat();
  const r = el.getBoundingClientRect();
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: Math.max(0, window.scrollY + r.top - chrome - 12), behavior: smooth ? "smooth" : "auto" });
}

/**
 * Land exactly, and KEEP landing until the seat holds (1.3.753). A single
 * ringShowExact is not enough when the target remounts or the page is still
 * growing: the scroll clamps at the height the page has THAT instant and
 * ends, and the growth that arrives after leaves the row short of the seat
 * (measured in wave 753's trace: the call asked for 760, the page of that
 * moment stopped at 614, and the list sat at 267 instead of 121). This loop
 * re-reads the element fresh each beat (a remount replaces the node) and
 * re-issues the landing while the top is off the seat, bounded, and it
 * yields the moment a finger touches the page.
 */
export function ringLandExact(read: () => HTMLElement | null | undefined) {
  let tries = 0;
  let stopped = false;
  const stop = () => { stopped = true; };
  window.addEventListener("pointerdown", stop, { once: true });
  const beat = () => {
    if (stopped) return;
    const el = read();
    if (el) {
      const seat = chromeSeat() + 12;
      const top = el.getBoundingClientRect().top;
      if (Math.abs(top - seat) > 2) ringShowExact(el);
      else { stop(); return; }
    }
    if (++tries < 12) window.setTimeout(beat, 140);
    else stop();
  };
  window.setTimeout(beat, 60);
}
