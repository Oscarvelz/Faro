import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { rideDock } from "./dock-clock";
import "./to-top.css";

// "Back to top" (after Brizna's ScrollTop): one small framed arrow for whichever element is scrolling
// (the window on phones, the Manual layer, a tool sheet, a split pane). Shows after a long scroll down,
// hides near the top, and keeps clear of the dock, the floating bubble and the edge drawer handle.
// 1.3.542 (Oscar): Central gains a twin arrow that slides to the bottom — same
// appearance, same placement clock (it rides the same dock travel), shown only while Central's
// desk is on screen, and hidden once the bottom is reached (a button that goes nowhere is a
// false promise).
// 1.3.581 (Oscar, con su captura): la gemela ya no vive ENCIMA de la de subir — se
// DESPLAZA a su izquierda, en la misma línea horizontal, bien alineada: mismo
// bottom, 39 px más a la derecha en la cuenta del right (31 del botón + 8 de aire).
// 1.3.545 (Oscar, con su foto de Estudio): «En Estudio, como en el Asesor, le hace falta la
// flecha que desplaza hacia abajo. La que está en Central. Aquí es donde más se necesita.»
// The twin now lives on the three long screens — Central's desk, Estudio's stack and the
// Advisor — under the same law: hidden at the bottom, where it would go nowhere.
// 1.3.657 (Oscar, con su captura de Ajustes): «En ajustes le hace falta la flechita que te
// lleva al fondo de forma rápida. Solo está la flechita que te sube.» La gemela entra
// también al tablero de Ajustes (.settings-board), bajo la misma ley que las demás.
type Scroller = HTMLElement | null; // null = the window

const topOf = (s: Scroller) => (s ? s.scrollTop : window.scrollY || document.documentElement.scrollTop);
const viewOf = (s: Scroller) => (s ? s.clientHeight : window.innerHeight);
const vis = (e: Element | null): e is HTMLElement => {
  if (!e) return false;
  const r = e.getBoundingClientRect();
  const st = getComputedStyle(e);
  return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && st.display !== "none" && Number(st.opacity) > 0.05;
};

export function ToTop({ lang }: { lang: string }) {
  const [show, setShow] = useState(false);
  const [showEnd, setShowEnd] = useState(false);
  const [pos, setPos] = useState({ right: 12, bottom: 88, z: 32 });
  const target = useRef<Scroller>(null);
  const shown = useRef(false);
  const shownEnd = useRef(false);

  useEffect(() => {
    let raf = 0;
    let placed: Scroller | undefined; // the scroller the arrows were last placed for
    const place = () => {
      const s = target.current;
      const W = window.innerWidth;
      const H = window.innerHeight;
      let bottom = 16;
      let right = 12;
      const dock = document.querySelector(".dock");
      // La capa que cubre (Oscar, 2026-12-23, con su captura del
      // historial): si el scroller vive dentro de una capa fija por
      // encima del dock — una hoja a pantalla completa como «Tus
      // preguntas» — el dock no está en esta superficie aunque siga
      // en el DOM bajo la hoja: su altura no se reserva y las
      // flechas bajan a su sitio, al borde de la hoja. Sin esta
      // cuenta quedaban flotando a la altura del dock ausente.
      let coverZ: number | null = null;
      if (s) {
        for (let e: HTMLElement | null = s; e; e = e.parentElement) {
          const st = getComputedStyle(e);
          if (st.position === "fixed" && st.zIndex !== "auto") { coverZ = Number(st.zIndex); break; }
        }
      }
      const dockZ = dock ? Number(getComputedStyle(dock).zIndex) : NaN;
      const dockCovered = coverZ !== null && Number.isFinite(dockZ) && dockZ < coverZ;
      // 1.3.372: la altura de casa se mide SIN el deslizamiento (offsetHeight
      // y el bottom del CSS no sienten el transform): el descenso mismo lo
      // aporta la variable --dock-drop que publica el cromo, consumida por
      // la propiedad translate — así Subir y el botón de Vista se mueven en
      // un solo reloj, exactamente con la barra.
      // 1.3.374: el botón mide 31 (otro 13 % menos, palabra de Oscar).
      if (!dockCovered && vis(dock) && (dock as HTMLElement).offsetHeight > 0) {
        const extra = parseFloat(getComputedStyle(dock).bottom);
        const travel = (dock as HTMLElement).offsetHeight + (Number.isFinite(extra) ? Math.max(0, extra) : 0);
        bottom = Math.max(bottom, travel + 12);
      }
      document.querySelectorAll(".side-dock .dock-face, .dock-recall").forEach((e) => {
        if (!vis(e)) return;
        const r = e.getBoundingClientRect();
        if (r.left > W / 2) right = Math.max(right, W - r.left + 10);
      });
      // The floating bubble can be parked anywhere: lift the arrows over it when they would meet.
      // 1.3.581: la pareja ocupa 70 px de ancho (las dos flechas en su línea), no 31.
      const bub = document.querySelector(".float-bubble");
      if (vis(bub)) {
        const r = bub.getBoundingClientRect();
        const ax = W - right - 70;
        const ay = H - bottom - 31;
        if (r.left < W - right && r.right > ax && r.top < H - bottom && r.bottom > ay) bottom = H - r.top + 10;
      }
      let z = 32;
      if (coverZ !== null) z = coverZ + 1;
      setPos((p) => (p.right === right && p.bottom === bottom && p.z === z ? p : { right, bottom, z }));
    };
    const check = (moving = false) => {
      raf = 0;
      const s = target.current;
      if (s && !s.isConnected) target.current = null;
      const t = topOf(target.current);
      const vh = viewOf(target.current);
      // 1.3.406 (Oscar): aparecía demasiado tarde — casi una pantalla entera
      // de bajada. Ahora nace a media pantalla; la histéresis se conserva.
      const next = shown.current ? t > Math.min(180, vh * 0.25) : t > Math.max(300, vh * 0.5);
      if (next !== shown.current) { shown.current = next; setShow(next); }
      // Mid-scroll nothing the arrows avoid changes place, and measuring it all on every frame was a good part of a
      // fast scroll's work: they are placed when they appear, when another box scrolls, on resize and on the slow tick.
      if (!next) placed = undefined;
      else if (!moving || placed !== target.current) { placed = target.current; place(); }
      // La gemela del fondo: vive en las pantallas largas (el escritorio
      // de Central, la pila de Estudio, el Asesor y el tablero de Ajustes)
      // y se apaga al llegar al fondo.
      const full = s ? s.scrollHeight : document.documentElement.scrollHeight;
      const atEnd = t + vh >= full - 48;
      const nextEnd = next && !atEnd && !!document.querySelector(".lenses, .study-stack, .ask-box, .settings-board");
      if (nextEnd !== shownEnd.current) { shownEnd.current = nextEnd; setShowEnd(nextEnd); }
    };
    const onScroll = (e: Event) => {
      const el = e.target;
      if (el === document || el === document.documentElement || el === document.body) target.current = null;
      else if (el instanceof HTMLElement) {
        // Only page-sized scrollers count (not a chip strip or a small list inside a card).
        if (el.clientHeight < window.innerHeight * 0.55 || el.scrollHeight <= el.clientHeight + 4) return;
        target.current = el;
      } else return;
      if (!raf) raf = requestAnimationFrame(() => check(true));
    };
    const tick = window.setInterval(() => { if (shown.current || shownEnd.current) check(); }, 700);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    const onResize = () => check();
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true } as EventListenerOptions);
      window.removeEventListener("resize", onResize);
      window.clearInterval(tick);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const up = () => {
    const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    const s = target.current;
    if (s) s.scrollTo({ top: 0, behavior });
    else window.scrollTo({ top: 0, behavior });
  };

  const down = () => {
    const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    const s = target.current;
    if (s) s.scrollTo({ top: s.scrollHeight, behavior });
    else window.scrollTo({ top: document.documentElement.scrollHeight, behavior });
  };

  return (
    <>
      <button
        ref={rideDock}
        type="button"
        data-anchor="to-end"
        className={`to-top to-end${showEnd ? " is-on" : ""}`}
        style={{ right: `calc(${pos.right + 39}px + env(safe-area-inset-right, 0px))`, bottom: `max(${pos.bottom}px, calc(16px + env(safe-area-inset-bottom, 0px)))`, zIndex: pos.z }}
        aria-label={lang === "en" ? "Go to the bottom" : "Ir al fondo"}
        aria-hidden={showEnd ? undefined : true}
        tabIndex={showEnd ? 0 : -1}
        onClick={down}
      >
        <ChevronDown aria-hidden />
      </button>
      <button
        ref={rideDock}
        type="button"
        data-anchor="to-top"
        className={`to-top${show ? " is-on" : ""}`}
        style={{ right: `calc(${pos.right}px + env(safe-area-inset-right, 0px))`, bottom: `max(${pos.bottom}px, calc(16px + env(safe-area-inset-bottom, 0px)))`, zIndex: pos.z }}
        aria-label={lang === "en" ? "Back to top" : "Volver arriba"}
        aria-hidden={show ? undefined : true}
        tabIndex={show ? 0 : -1}
        onClick={up}
      >
        <ChevronUp aria-hidden />
      </button>
    </>
  );
}
