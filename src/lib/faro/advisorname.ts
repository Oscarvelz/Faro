/**
 * El nombre propio del Asesor (1.3.537; idea y fallo de Oscar del
 * 2026-11-29): el Asesor nace con un nombre al que responde — «Asesor»
 * — y la persona puede ponerle otro, también «Faro». El nombre vive en
 * la CUENTA (user_metadata.advisor_name), junto al nombre de la
 * persona (personname.ts), nunca en un libro: renombrarlo no reescribe
 * nada guardado, porque nada guardado lo contiene.
 *
 * Dos puertas, un solo hogar: el chat (con confirmación, siempre — y la
 * confirmación habla en PRIMERA persona, porque quien pregunta es el
 * Asesor: «¿Quieres llamarme “Lumi” desde ahora?», nunca «¿Llamo a tu
 * Asesor…?») y la ranura de Ajustes → Cuenta, al lado de «Cómo te
 * nombra Faro». Lo que una puerta cambia, la otra lo lee al momento.
 *
 * El gasto (lista cerrada, como la del nombre de la persona): el
 * título del panel («Pregúntale a Lumi»), la pregunta de la casa
 * («¿Qué puede hacer Lumi?»), la firma de su presentación y sus
 * respuestas sobre sí mismo. Ni una cifra, ni un aviso, ni el Manual
 * lo llevan: el Manual sigue diciendo Asesor, que es el nombre del
 * oficio.
 */

export type AdvisorNameCarrier = {
  /** El nombre del Asesor tal como quedó en la cuenta, si la persona le puso uno. */
  advisorName?: string | null;
};

import { greetingLine, type DayPart } from "./greeting.ts";

/** El nombre por defecto, por idioma: el que el Asesor trae al nacer. */
export function defaultAdvisorName(lang: "es" | "en"): string {
  return lang === "en" ? "Advisor" : "Asesor";
}

/** El nombre elegido para el Asesor, o null si sigue con el de nacimiento. */
export function advisorNameOf(u: AdvisorNameCarrier | null | undefined): string | null {
  if (!u) return null;
  const s = (u.advisorName ?? "").trim();
  return s ? s : null;
}

/**
 * La limpieza de un nombre propuesto: fuera comillas y puntuación de
 * cierre, espacios colapsados, una sola línea y un techo de 30
 * caracteres. Ningún nombre está prohibido — ni siquiera «Faro» —;
 * lo vacío no es un nombre.
 */
export function cleanAdvisorName(raw: string): string | null {
  const s = (raw ?? "")
    .replace(/[\r\n]+/g, " ")
    .replace(/[«»“”"']/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.?!…,;:]+$/, "")
    .trim();
  if (!s) return null;
  return s.length > 30 ? s.slice(0, 30).trim() : s;
}

/**
 * La pregunta de confirmación del renombre, en PRIMERA persona y con
 * variantes (fallo de Oscar: «no como tercera persona, sino como
 * primera persona — ¿Quieres llamarme “Lumi” desde ahora?»). La
 * variante se elige por el nombre, para que no suene a disco rayado.
 */
export function renameQuestion(lang: "es" | "en", name: string): string {
  const v = [...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3;
  if (lang === "en") {
    return [
      `Do you want to call me “${name}” from now on?`,
      `Do you want to change my name to “${name}” from now on?`,
      `Shall I go by “${name}” from now on?`,
    ][v];
  }
  return [
    `¿Quieres llamarme “${name}” desde ahora?`,
    `¿Te parece si me llamo “${name}” desde ahora?`,
    `¿Quieres cambiar mi nombre a “${name}” desde ahora?`,
  ][v];
}

/** La pregunta cuando la persona quiere renombrarlo sin decir el nombre. */
export function renameAskBack(lang: "es" | "en"): string {
  return lang === "en" ? "What would you like to call me?" : "¿Cómo quieres llamarme?";
}

/** El título del panel de Preguntar: su nombre, solo (Oscar,
 * 2026-12-21: «solo escribe asesor en la cabecera, para que no se
 * divida en dos líneas»). Con nombre propio, el nombre solo.
 * Enmienda de Oscar, 2026-12-24: sin nombre propio, la cabecera
 * dice «Asesor de Faro» — el compás ya es universal y el nombre
 * lleva la casa; medido en el banco: una sola línea al ancho del
 * teléfono, con las tres puertas de la cabecera en su sitio. */
export function askTitle(lang: "es" | "en", name: string | null): string {
  if (!name) return lang === "en" ? "Faro Advisor" : "Asesor de Faro";
  return name;
}

/** La pregunta de la casa, con su nombre si lo tiene. */
export function houseQuestion(lang: "es" | "en", name: string | null): string {
  if (!name) return lang === "en" ? "What can the Advisor do?" : "¿Qué puede hacer el asesor?";
  return lang === "en" ? `What can ${name} do?` : `¿Qué puede hacer ${name}?`;
}

/**
 * La respuesta al llamado corto, turnada por variante para no sonar
 * a disco rayado (fallo de Oscar): «¿Sí, Mauricio?», «Dime, María.»,
 * «Te escucho.»… El nombre de la persona lo pone la caja al
 * presentar — es su asiento en la lista cerrada de la 363 — y sin
 * nombre la línea vuelve entera, sin él.
 */
export function summonLine(lang: "es" | "en", userName: string | null, variant: number): string {
  const v = ((variant % 4) + 4) % 4;
  if (lang === "en") {
    if (!userName) return ["Yes?", "Tell me.", "I'm listening.", "I'm here. What do you need?"][v];
    return [`Yes, ${userName}?`, `Tell me, ${userName}.`, `I'm listening, ${userName}.`, `I'm here, ${userName}. What do you need?`][v];
  }
  if (!userName) return ["¿Sí?", "Dime.", "Te escucho.", "Aquí estoy. ¿Qué necesitas?"][v];
  return [`¿Sí, ${userName}?`, `Dime, ${userName}.`, `Te escucho, ${userName}.`, `Aquí estoy, ${userName}. ¿Qué necesitas?`][v];
}

/**
 * La respuesta al llamado cuando el saludo del tramo aún está
 * pendiente (la primera apertura): el saludo viaja dentro de la
 * respuesta, con la oferta de ayuda. Con nombre, el nombre va
 * tejido DENTRO del saludo y con su admiración (ola 902, fallo de
 * Oscar del 2026-12-17) — «¡Buenos días, María! ¿Cómo puedo
 * ayudarte?» — no colgando al final de la oferta.
 */
export function greetCallLine(lang: "es" | "en", userName: string | null, part: DayPart): string {
  const greet = greetingLine(lang, userName, part);
  if (lang === "en") return `${greet} How can I help you?`;
  return `${greet} ¿Cómo puedo ayudarte?`;
}

/** La firma de su presentación: «Soy Lumi. » — vacío sin nombre elegido. */
export function selfIntro(lang: "es" | "en", name: string | null): string {
  if (!name) return "";
  return lang === "en" ? `I'm ${name}. ` : `Soy ${name}. `;
}
