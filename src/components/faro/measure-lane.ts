import { flushSync } from "react-dom";

/*
 * LA FILA DE MEDIR (23 dic 2026). Un ajuste que escribe un tamaño y enseguida pregunta cuánto mide obliga al navegador a
 * recolocar la página entera en ese instante. Diecinueve títulos con su (?) hacían eso hasta ocho veces cada uno, y abrir
 * Estudio se congelaba más de un segundo en un teléfono modesto.
 *
 * Aquí los ajustes se turnan: primero escriben todos, después leen todos, después escriben todos… La página se recoloca una
 * vez por ronda, sin importar cuántos sean, y todo termina antes de que se pinte el cuadro, como antes.
 *
 * Un ajuste es un generador que alterna fases con `yield`: la primera ESCRIBE, la siguiente LEE, y así. Nunca lee en una
 * fase de escritura ni escribe en una de lectura. Puede terminar en cualquiera.
 */
export type Measure = Generator<void, void, void>;

/** Corre los ajustes a la vez, fase por fase. */
export function runTogether(jobs: Iterable<Measure>): void {
  let live = [...jobs];
  while (live.length) {
    live = live.filter((job) => {
      try { return !job.next().done; } catch (e) { reportError(e); return false; }
    });
  }
}

let waiting = new Map<object, () => Measure>();

function flush() {
  const now = waiting;
  waiting = new Map();
  // Lo que un ajuste decide (esconder una (?)) se dibuja de una vez, dentro del mismo cuadro.
  flushSync(() => runTogether([...now.values()].map((start) => start())));
}

/**
 * Apunta un ajuste para el final de la tarea en curso (antes de pintar). `who` lo identifica: pedirlo dos veces en la misma
 * tarea lo corre una sola.
 */
export function measureSoon(who: object, start: () => Measure): void {
  if (!waiting.size) queueMicrotask(flush);
  waiting.set(who, start);
}

/** Un ajuste que ya no hace falta: su dueño salió de la pantalla. */
export function forgetMeasure(who: object): void {
  waiting.delete(who);
}

/** ¿Está apuntado y sin correr todavía? */
export const isMeasuring = (who: object) => waiting.has(who);

/** Un ajuste corriente que primero mide y luego escribe, con `write` recibiendo lo medido. */
export function readThen<T>(who: object, read: () => T, write: (seen: T) => void): void {
  measureSoon(who, function* () {
    yield;
    const seen = read();
    yield;
    write(seen);
  });
}

const onFonts = new Set<() => void>();
let listening = false;
/**
 * Avisa cuando llega una letra que faltaba. `document.fonts.ready` parece gratis y no lo es: leerlo obliga al navegador a
 * recolocar la página en ese instante (53 ms cada vez que se volvía a Central), aunque la letra lleve horas cargada.
 */
export function fontsSettled(then: () => void): () => void {
  const fonts = typeof document === "undefined" ? undefined : document.fonts;
  if (!fonts) return () => {};
  if (!listening) { listening = true; fonts.addEventListener("loadingdone", () => { for (const f of [...onFonts]) f(); }); }
  onFonts.add(then);
  return () => { onFonts.delete(then); };
}

/** La pastilla de una fila de fichas se coloca bajo la elegida y su brillo arranca de nuevo; si ya estaba ahí, no se mueve. */
export function* placePill(pill: HTMLElement, current: HTMLElement, sure = true): Measure {
  yield; // lee
  const width = `${current.offsetWidth}px`, height = `${current.offsetHeight}px`, transform = `translate3d(${current.offsetLeft}px, ${current.offsetTop}px, 0)`;
  if (!sure && pill.style.width === width && pill.style.height === height && pill.dataset.at === transform) return;
  yield; // escribe
  pill.style.width = width; pill.style.height = height; pill.style.transform = transform;
  pill.dataset.at = transform;
  pill.classList.remove("is-gliding");
  yield; // lee: el brillo solo vuelve a empezar si el navegador vio la pastilla sin él
  void pill.offsetWidth;
  yield; // escribe
  pill.classList.add("is-gliding");
}
