/**
 * resumen-ajustes.tsx — LOS AJUSTES DE «TU DÍA EN BREVE» (1.3.984).
 *
 * Viven en el pliegue de Ajustes «Tu día en breve» (asiento
 * settings.resumen-dia, Esencial: leer tu día al abrir es de todos
 * los modos, como leer lo nuevo). Son los que la pieza declara y
 * ningún otro: su interruptor, la hora de nacimiento entre semana
 * y la del fin de semana, si también nace en el widget y si lleva
 * la línea de ayer. Todo se guarda en los ajustes del libro
 * (settings.resumenDia) por la puerta de siempre, en el acto. Las
 * filas de interruptor visten la forma asentada de Ajustes (la
 * fila manual-row con su smp-switch, la del ejemplo).
 *
 * 1.3.994 (orden de Oscar, 2026-12-21): la hora se elige en la
 * hoja de horas de la casa (PickSheet), nunca en el selector
 * nativo, cuyo menú del sistema queda fuera de Faro; y la nota
 * explicativa del pliegue queda corta, una línea.
 */
import { useState } from "react";
import { ChevronDown, Clock } from "lucide-react";
import { resumenDiaAjustesDe } from "@/lib/faro/resumen-dia";
import type { ResumenDiaAjustes } from "@/lib/faro/types";
import { Note } from "./finish";
import { PickSheet } from "./fit-pick";
import { useFaro } from "./provider";

const HORAS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);

export function ResumenDiaManager() {
  const { session, lang, commit, has } = useFaro();
  const [horaAbierta, setHoraAbierta] = useState<"hora" | "horaFinde" | null>(null);
  if (!has("settings.resumen-dia") || !session) return null;
  const L = (es: string, en: string) => (lang === "en" ? en : es);
  const ajustes = resumenDiaAjustesDe(session.ledger);
  const set = (patch: Partial<ResumenDiaAjustes>, label: string) =>
    commit((s) => ({ ...s, settings: { ...s.settings, resumenDia: { ...resumenDiaAjustesDe(s), ...patch } } }), label);

  const filaInterruptor = (clave: "on" | "widget" | "ayer", titulo: string, detalle: string) => (
    <div key={clave} className="rd-row">
      <span className="rd-text">
        <strong>{titulo}</strong>
        <span>{detalle}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={ajustes[clave]}
        aria-label={titulo}
        data-anchor={`resumen-ajuste-${clave}`}
        className={`rd-switch${ajustes[clave] ? " is-on" : ""}`}
        onClick={() => set({ [clave]: !ajustes[clave] }, titulo)}
      >
        <span className="rd-knob" />
      </button>
    </div>
  );

  const filaHora = (clave: "hora" | "horaFinde", titulo: string, detalle: string) => (
    <div key={clave} className="rd-row">
      <span className="rd-text">
        <strong>{titulo}</strong>
        <span>{detalle}</span>
      </span>
      <button
        type="button"
        className="field rd-hourbtn"
        data-anchor={`resumen-ajuste-${clave}`}
        aria-haspopup="dialog"
        aria-expanded={horaAbierta === clave}
        aria-label={titulo}
        onClick={() => setHoraAbierta(clave)}
      >
        <b>{ajustes[clave]}</b>
        <ChevronDown aria-hidden />
      </button>
      {horaAbierta === clave ? (
        <PickSheet
          test="resumen-hora-sheet"
          title={titulo}
          value={ajustes[clave]}
          items={HORAS.map((h) => ({ id: h, label: h, mark: <Clock size={16} aria-hidden /> }))}
          onClose={() => setHoraAbierta(null)}
          onPick={(id) => {
            set({ [clave]: id }, L("Hora del resumen", "Summary hour"));
            setHoraAbierta(null);
          }}
        />
      ) : null}
    </div>
  );

  return (
    <div className="ap-wrap" data-anchor="resumen-dia-manager">
      <Note kind="tip">
        {L(
          "Un resumen corto al abrir el Asesor por primera vez en el día, a tu hora: lo que vence, lo de ayer y lo que se movió.",
          "A short summary when you open the Advisor for the first time in the day, at your hour: what is due, yesterday, and what moved.",
        )}
      </Note>
      {filaInterruptor("on", L("Resumen diario", "Daily summary"), L("Encendido, el resumen nace cada día en la caja del Asesor.", "On, the summary is born each day in the Advisor's box."))}
      {filaHora("hora", L("Hora entre semana", "Weekday hour"), L("De lunes a viernes, nace a esta hora o en la primera apertura después.", "Monday to Friday, it is born at this hour or at the first opening after it."))}
      {filaHora("horaFinde", L("Hora en fin de semana", "Weekend hour"), L("Sábado y domingo tienen su propia hora.", "Saturday and Sunday have their own hour."))}
      {filaInterruptor("widget", L("También en el widget", "Also on the widget"), L("El mismo resumen, en la bandeja del widget del Asesor cuando el widget nazca.", "The same summary, on the Advisor widget's tray when the widget is born."))}
      {filaInterruptor("ayer", L("La línea de ayer", "Yesterday's line"), L("Ayer entra solo cuando se salió de lo normal, con su causa.", "Yesterday enters only when it left the normal, with its cause."))}
    </div>
  );
}
