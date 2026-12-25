/**
 * voz — EL ASIENTO DEL MICRÓFONO DEL ASESOR (Oscar, 2026-12-24).
 *
 * El motor es el dictado del sistema en la vista web
 * (SpeechRecognition), por palabra de Oscar del 2026-12-22 que
 * superó la pasada del motor propio: es el dictado medido en su
 * página «Prueba de voz para Faro» con veredicto A en su teléfono
 * (las cifras de dinero intactas, 4 de 4), y pesa cero: sin paquete,
 * sin descarga, la app no engorda. El capítulo del motor propio
 * queda en ~/workspace/faro-microfono/DISENO.md como camino de
 * vuelta, no como este asiento.
 *
 * Este módulo lleva solo las piezas puras del asiento: si la puerta
 * existe, en qué idioma escucha, cómo se une lo dictado a lo que ya
 * había en la caja, y qué dice la cara honesta cuando el dictado no
 * puede. La sesión misma vive en la caja (ask-box.tsx).
 */
import type { Lang } from "./types.ts";

/** ¿Ofrece esta vista web el dictado del sistema? Sin él, la puerta
 *  del micrófono no se pinta: una puerta que no puede funcionar no
 *  se promete. */
export function vozDisponible(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as Record<string, unknown>;
  return typeof w["SpeechRecognition"] === "function" || typeof w["webkitSpeechRecognition"] === "function";
}

/** El idioma en que escucha, el de la app: español de su teléfono o
 *  inglés, en su variante de Estados Unidos. */
export function vozIdioma(lang: Lang): string {
  return lang === "en" ? "en-US" : "es-US";
}

/**
 * Une lo que ya había en la caja con lo dictado: lo cerrado (las
 * frases que el motor ya dio por finales) y lo provisional (la que
 * está cayendo). Cada parte entra una sola vez, con un espacio entre
 * partes y ninguno colgando.
 */
export function textoDictado(base: string, cerrado: string, provisional: string): string {
  return [base, cerrado, provisional]
    .map((p) => p.trim())
    .filter((p) => p.length > 0)
    .join(" ");
}

/**
 * La cara honesta del dictado: cada fallo con nombre dice el suyo en
 * una línea, y el campo queda para escribir. Devuelve null cuando no
 * hay nada que decir: «no-speech» es solo que no se habló, y
 * «aborted» es que la propia persona lo paró.
 */
export function vozFallo(error: string, lang: Lang): string | null {
  const en = lang === "en";
  switch (error) {
    case "no-speech":
    case "aborted":
      return null;
    case "not-allowed":
    case "service-not-allowed":
      return en
        ? "Dictation has no microphone permission. Allow the microphone for Faro and tap again."
        : "El dictado no tiene permiso de micrófono. Dale el permiso a Faro y vuelve a tocar.";
    case "network":
      return en
        ? "System dictation needs a connection, and there is none right now. You can type instead."
        : "El dictado del sistema necesita conexión, y ahora no hay. Puedes escribir tu pregunta.";
    case "audio-capture":
      return en
        ? "No microphone was found on this phone."
        : "No se encontró un micrófono en este teléfono.";
    default:
      return en
        ? "Dictation could not start. You can type your question."
        : "El dictado no pudo empezar. Puedes escribir tu pregunta.";
  }
}
