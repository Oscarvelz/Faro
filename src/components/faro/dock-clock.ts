/**
 * The dock's clock: how far the bottom bar has slid away (--dock-drop) and how far it can (--dock-travel).
 *
 * Only the floating buttons (Subir, Al fondo and Vista) read it. It used to be published on <html>, and a custom
 * property is inherited: every frame of the bar's glide restyled every element of the page (~135 ms per frame in
 * Estudio at 4x CPU, against ~0.5 ms for moving the bar itself). It is now written on the buttons that read it.
 */
export const dockClock: { drop: string | null; travel: string | null } = { drop: null, travel: null };

/** Asked for on every frame of the glide: live collections, which the browser keeps, instead of a search of the page. */
let riders: HTMLCollectionOf<Element>[] | null = null;
export function dockRiders(): HTMLElement[] {
  riders ??= [document.getElementsByClassName("to-top"), document.getElementsByClassName("view-fab-anchor")];
  return riders.flatMap((c) => Array.from(c) as HTMLElement[]);
}

/** Ref for a rider: one that mounts between two frames of the clock starts at the current time, not at zero. */
export function rideDock(el: HTMLElement | null) {
  if (!el) return;
  if (dockClock.drop !== null) el.style.setProperty("--dock-drop", dockClock.drop);
  if (dockClock.travel !== null) el.style.setProperty("--dock-travel", dockClock.travel);
}
