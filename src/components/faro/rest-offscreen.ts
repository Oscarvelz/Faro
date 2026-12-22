/**
 * Ref for a block with endless decoration: marks it `data-offscreen` while no part of it is on screen, so its CSS can
 * pause. SVG animations run on the main thread, and the browser keeps running them out of sight: the Asesor's lamp,
 * two screens below the fold, was costing a frame's work 60 times a second.
 */
export function restOffscreen(el: HTMLElement | null) {
  if (!el || typeof IntersectionObserver === "undefined") return;
  const io = new IntersectionObserver((entries) => {
    const seen = entries[entries.length - 1]!.isIntersecting;
    if (seen) el.removeAttribute("data-offscreen");
    else el.setAttribute("data-offscreen", "");
  }, { rootMargin: "80px" });
  io.observe(el);
  return () => io.disconnect();
}
