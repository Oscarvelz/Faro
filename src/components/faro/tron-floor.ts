// 1.3.88: mounts the Tron Grid floor once (outside React's root). Shown only by [data-theme="tron"] CSS.
import "./tron-floor.css";
export function mountTronFloor() {
  if (typeof document === "undefined") return;
  const mount = () => {
    if (document.querySelector(".tron-floor")) return;
    const d = document.createElement("div");
    d.className = "tron-floor"; d.setAttribute("aria-hidden", "true");
    d.appendChild(document.createElement("i"));
    const sky = document.createElement("div");
    sky.className = "tron-sky"; sky.setAttribute("aria-hidden", "true");
    document.body.prepend(sky, d);
  };
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount, { once: true });
  // Mientras el dedo desplaza, el mundo de Tron contiene el aliento:
  // las animaciones eternas se pausan y vuelven 160ms despues de
  // parar. Nadie ve la pausa; el desplazamiento gana sus fotogramas.
  let quiet: ReturnType<typeof setTimeout> | undefined;
  addEventListener("scroll", () => {
    if (!document.documentElement.dataset.scrolling) document.documentElement.dataset.scrolling = "1";
    clearTimeout(quiet);
    quiet = setTimeout(() => { delete document.documentElement.dataset.scrolling; }, 160);
  }, { passive: true, capture: true });
  // Hidden tab: spa/main.tsx sets html[data-hidden]; tron-floor.css pauses the stream on it.
}
