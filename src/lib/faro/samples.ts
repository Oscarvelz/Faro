/**
 * samples — LA PREGUNTA DE MUESTRA QUE ROTA (1.3.538, pedido de
 * Oscar): el ejemplo que la caja de Preguntar trae escrito en gris
 * no es una sola pregunta fija («¿Puedo gastar $100 en zapatos?»)
 * sino un banco de doce, todas del mismo largo aproximado, y cada
 * apertura de la caja trae la siguiente. Variedad sin sorpresa: el
 * banco es cerrado y cada pregunta del banco es una que el Asesor
 * SÍ sabe responder (la cerca las corre todas contra el motor,
 * en los dos idiomas) — el ejemplo en gris tampoco promete lo que
 * no hay (cero promesas falsas, también en el placeholder).
 *
 * La rotación vive en el aparato (localStorage faro.ask.sample):
 * un contador que avanza una vez por apertura de la caja y da la
 * vuelta al llegar al final. Los pares van alineados por intención:
 * cambiar de idioma a mitad de camino enseña la pareja de la misma
 * pregunta, no otra.
 */
import type { Lang } from "./types.ts";

export interface SamplePair {
  es: string;
  en: string;
}

export const SAMPLE_QUESTIONS: SamplePair[] = [
  { es: "¿Puedo gastar $100 en zapatos?", en: "Can I spend $100 on shoes?" },
  { es: "¿Cuánto gasté en comida este mes?", en: "How much did I spend on groceries?" },
  { es: "¿Cuánto me queda para el mes?", en: "How much do I have left this month?" },
  { es: "¿Cuánto debo en total?", en: "How much do I owe in total?" },
  { es: "¿Cuánto tengo ahorrado?", en: "How much do I have saved?" },
  { es: "¿Cuándo vence el internet?", en: "When is the internet due?" },
  { es: "¿Cuánto mandé de remesas?", en: "How much did I send in remittances?" },
  { es: "¿Cómo voy este mes?", en: "How is my month going?" },
  { es: "¿Cuánto gasté ayer?", en: "How much did I spend yesterday?" },
  { es: "¿Cuál es mi gasto más grande?", en: "What's my biggest expense?" },
  { es: "¿Cuánto gasté este mes?", en: "How much did I spend this month?" },
  { es: "¿Cuánto me deben en total?", en: "How much am I owed in total?" },
];

export const SAMPLE_KEY = "faro.ask.sample";

/** El siguiente índice de la rueda: avanza uno y da la vuelta. */
export function nextSampleIndex(current: number, count: number): number {
  if (count <= 0) return 0;
  const cur = Number.isFinite(current) && current >= 0 ? Math.floor(current) : 0;
  return (cur + 1) % count;
}

/** La pregunta de muestra número `index`, en el idioma dado. */
export function sampleQuestion(lang: Lang, index: number): string {
  const n = SAMPLE_QUESTIONS.length;
  const i = ((Math.floor(index) % n) + n) % n;
  const pair = SAMPLE_QUESTIONS[i]!;
  return lang === "en" ? pair.en : pair.es;
}

/**
 * Toma el índice que toca en esta apertura y deja el contador
 * avanzado para la siguiente. Sin almacenamiento (modo privado,
 * banco), devuelve 0 y la muestra es la primera.
 */
export function takeSampleIndex(): number {
  try {
    const raw = window.localStorage.getItem(SAMPLE_KEY);
    const cur = raw == null ? 0 : Number.parseInt(raw, 10);
    const idx = Number.isFinite(cur) && cur >= 0 ? Math.floor(cur) % SAMPLE_QUESTIONS.length : 0;
    window.localStorage.setItem(SAMPLE_KEY, String(nextSampleIndex(idx, SAMPLE_QUESTIONS.length)));
    return idx;
  } catch {
    return 0;
  }
}
