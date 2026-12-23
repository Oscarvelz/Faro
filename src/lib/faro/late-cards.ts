/*
 * LO QUE NO SE VE ESPERA SU TURNO (23 dic 2026). Abrir Estudio colocaba y pintaba 6.500 px de tarjetas para enseñar 650: más de
 * medio segundo congelado en un teléfono modesto. Ahora la página abre con las tarjetas que caben en la pantalla y las de
 * abajo llegan cuando la entrada de la página terminó, unas pocas por cuadro. Si un dedo toca antes, empiezan en ese instante.
 *
 * Las tarjetas existen desde el principio (se encuentran, se leen y conservan su estado): solo su dibujo espera, con
 * `content-visibility: hidden` y el alto que tuvieron la última vez. Al llegar pierden la marca y nada las distingue.
 *
 * Quien vaya a saltar a un punto de la página («Ir allí», Atrás) llama antes a `arriveAll()`.
 */
const CARDS = ".study-stack > .stat-fold, .study-charts > *, .hist-days > .hist-day, .settings-board .cluster-body > *, .advice-stack > *";
const PHONE = "(max-width: 699px)";
const BUDGET_MS = 7;

const heights = new Map<string, number>();
// Al girar el teléfono los altos ya no valen. (Se escucha en vez de mirar `innerWidth`: leerlo coloca la página entera.)
if (typeof window !== "undefined") window.addEventListener("resize", () => heights.clear());
let queue: HTMLElement[] = [];
/** Las que abrieron la página a la vista: su alto se anota al final, con todo ya colocado. */
let opening: HTMLElement[] = [];
let raf = 0;
let timer = 0;
/** Lo que tarda la entrada de una página: mientras se mueve, nada más compite por el cuadro. */
const ENTRANCE_MS = 480;

const can = () => typeof CSS !== "undefined" && CSS.supports?.("content-visibility", "hidden") && window.matchMedia(PHONE).matches;
const away = (el: Element) => !!el.closest(".is-face-away, .is-split");
const nameOf = (el: HTMLElement, i: number) => `${el.parentElement?.className}|${el.dataset.fold ?? el.dataset.anchor ?? i}|${el.childElementCount}`;
const guess = (el: HTMLElement) => (el.classList.contains("hist-day") ? 40 + 72 * Math.max(1, el.childElementCount - 1) : 360);

function show(el: HTMLElement) {
  el.removeAttribute("data-late");
  el.style.removeProperty("--late-h");
}

function halt() {
  cancelAnimationFrame(raf);
  window.clearTimeout(timer);
  raf = timer = 0;
  for (const type of ["pointerdown", "wheel", "keydown", "scroll"]) window.removeEventListener(type, hurry, true);
}

function hurry() {
  if (!timer) return;
  halt();
  raf = requestAnimationFrame(step); // nunca dentro del toque: el toque va primero
}

function done() {
  halt();
  for (const el of opening) if (el.isConnected) heights.set(el.dataset.lateName!, el.offsetHeight);
  opening = [];
  window.dispatchEvent(new Event("faro-face-shown"));
  window.dispatchEvent(new Event("faro-late-done"));
}

function step() {
  const t0 = performance.now();
  do {
    const el = queue.shift();
    if (!el) break;
    show(el);
    if (el.isConnected) heights.set(el.dataset.lateName ?? "", el.offsetHeight);
  } while (performance.now() - t0 < BUDGET_MS);
  if (queue.length) raf = requestAnimationFrame(step); else done();
}

/** Todo lo que faltaba, ahora mismo. */
export function arriveAll(): void {
  if (!queue.length) return;
  const all = queue;
  queue = [];
  all.forEach(show);
  done();
}

function wait(cards: HTMLElement[]) {
  if (!cards.length) return;
  queue = queue.filter((el) => el.isConnected).concat(cards);
  halt();
  timer = window.setTimeout(() => { halt(); raf = requestAnimationFrame(step); }, ENTRANCE_MS);
  for (const type of ["pointerdown", "wheel", "keydown", "scroll"]) window.addEventListener(type, hurry, { capture: true, passive: true });
}

/** Una página recién montada, antes de su primer cuadro: abre con lo que cabe en la pantalla. */
export function openLight(root: HTMLElement | null): void {
  if (!root || !can()) return;
  const cards = [...root.querySelectorAll<HTMLElement>(CARDS)].filter((el) => !away(el));
  if (cards.length < 3) return;
  // El orden que se ve: Estudio ordena sus tarjetas con `order`.
  const place = (el: HTMLElement) => Number(el.style.order) || 0;
  cards.sort((a, b) => place(a) - place(b));
  cards.forEach((el, i) => {
    el.dataset.lateName = nameOf(el, i);
    if (!i) return;
    el.style.setProperty("--late-h", `${heights.get(el.dataset.lateName) ?? guess(el)}px`);
    el.setAttribute("data-late", "");
  });
  const floor = window.innerHeight + 40;
  // Con los altos de la última visita basta una mirada a la primera; las demás se destapan de una en una hasta llenar la
  // pantalla. A una tarjeta que espera no se le pregunta dónde está: contestar obligaría a colocar lo que está esperando.
  let next = 1;
  let foot = cards[0]!.getBoundingClientRect().bottom;
  while (next < cards.length && foot < floor) {
    const el = cards[next++]!, tall = heights.get(el.dataset.lateName!);
    show(el);
    foot = tall ? foot + tall : el.getBoundingClientRect().bottom;
  }
  opening = cards.slice(0, next);
  wait(cards.slice(next));
}

/** Una página que ya está a la vista va a cambiar entera (día/noche, idioma): lo que queda lejos de la pantalla cambia después. */
export function changeLight(root: HTMLElement | null): void {
  if (!root || !can()) return;
  const cards = [...root.querySelectorAll<HTMLElement>(CARDS)].filter((el) => !el.hasAttribute("data-late") && !away(el));
  const vh = window.innerHeight;
  const far = cards.map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => r.height > 0 && (r.top > vh + 60 || r.bottom < -60))
    .sort((a, b) => Math.abs(a.r.top) - Math.abs(b.r.top));
  for (const { el, r } of far) { el.style.setProperty("--late-h", `${r.height}px`); el.setAttribute("data-late", ""); }
  wait(far.map(({ el }) => el));
}
