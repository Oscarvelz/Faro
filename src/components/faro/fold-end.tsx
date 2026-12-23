import { arriveAll } from "@/lib/faro/late-cards";
import { useRef } from "react";
import { ChevronUp } from "lucide-react";
import "./fold-end.css";

/* LA FLECHITA DEL FONDO (Oscar, 2026-11-29, con su foto de Ajustes): un
 * pliegue abierto y largo solo se cerraba desde su cabecera, y había que
 * subir a buscarla. Al pie del cuerpo abierto, abajo a la derecha, vive
 * esta flecha: un toque cierra el pliegue entero y desliza la vista de
 * vuelta a su cabecera — el sitio donde estabas al abrirlo. La cabecera
 * se busca como la sección que envuelve a la flecha, así cada pliegue la
 * hereda con una sola línea y sin cablear referencias. */
export function FoldEndArrow({ lang, onClose }: { lang: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = () => {
    const sec = ref.current?.closest("section");
    onClose();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      arriveAll();
      sec?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }, 60);
  };
  return (
    <div className="fold-end" ref={ref}>
      <button type="button" className="fold-end-btn" data-anchor="fold-end" aria-label={lang === "en" ? "Close and go back up" : "Cerrar y volver arriba"} onClick={go}>
        <ChevronUp aria-hidden />
      </button>
    </div>
  );
}
