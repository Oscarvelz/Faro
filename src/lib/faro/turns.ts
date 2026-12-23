/*
 * CADA COSA A SU TURNO (23 dic 2026). Lo que se puede adelantar se adelanta cuando la página está quieta, de uno en uno; nunca
 * con un dedo encima ni mientras algo se desliza. Lo que ya hace falta entra en el siguiente cuadro, también de uno en uno:
 * tres tarjetas del Asesor construidas de golpe eran un tirón justo al empezar a bajar.
 */
let movedAt = -Infinity;
let held = false;
if (typeof window !== "undefined") {
  const o = { capture: true, passive: true } as const;
  const moved = () => { movedAt = performance.now(); };
  for (const type of ["scroll", "wheel", "touchmove", "keydown"]) window.addEventListener(type, moved, o);
  window.addEventListener("pointerdown", () => { held = true; moved(); }, o);
  for (const type of ["pointerup", "pointercancel", "touchend", "touchcancel"]) window.addEventListener(type, () => { held = false; moved(); }, o);
}

/** Nadie toca ni mueve la página desde hace `ms`. */
export const isStill = (ms = 350) => !held && !document.hidden && performance.now() - movedAt > ms;

type Turn = { go: () => void; now: boolean; ready: () => boolean };
const line: Turn[] = [];
let raf = 0;
let timer = 0;

function next() {
  raf = timer = 0;
  let i = line.findIndex((t) => t.now);
  if (i < 0 && isStill()) i = line.findIndex((t) => t.ready());
  if (i >= 0) line.splice(i, 1)[0]!.go();
  plan();
}
function plan() {
  if (!line.length) return;
  if (line.some((t) => t.now)) {
    if (raf) return;
    window.clearTimeout(timer);
    timer = 0;
    raf = requestAnimationFrame(next);
  } else if (!raf && !timer) timer = window.setTimeout(next, 160);
}

/** Se apunta en la fila. `hurry()` lo pasa al frente; `leave()` lo borra. `ready` dice si ya se puede adelantar. */
export function takeTurn(go: () => void, ready: () => boolean): { hurry: () => void; leave: () => void } {
  const turn: Turn = { go, now: false, ready };
  line.push(turn);
  plan();
  return {
    hurry: () => { turn.now = true; if (line.includes(turn)) plan(); },
    leave: () => { const i = line.indexOf(turn); if (i >= 0) line.splice(i, 1); },
  };
}
