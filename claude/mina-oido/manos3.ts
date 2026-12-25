/* LAS MANOS, TERCERA VERSIÓN · nace de las 3 vecinas que contestó la segunda: «what did I spend on last month?» pregunta en qué, no cuánto.
 * Regla: si la pregunta empieza por qué, en qué, dónde, de dónde o quién, solo se contesta cuando pide una suma («what did my expenses add up to») o nombra algo del libro («what did I spend on beer»); y una preposición colgando al final siempre calla. */
import { pliega } from "../tajadas-oido/manos.ts"; import { tiempo } from "./tiempo.ts"; import { corrige, type Mano } from "./manos2.ts"; import { halla, type Libro } from "./puente.ts";
const PREGUNTA_QUE = /^(?:¿ ?)?(?:y |and )?(?:(?:en|de|a|por) )?(?:que|donde|quien(?:es)?|what|where|who|which)\b(?! (?:cantidad|monto|amount|total|suma))/, SUMA = /\b(add up to|come (?:out )?to|came (?:out )?to|total|sum|suman?|amount|in all|altogether)\b/, COLGADA = /\b(?:on|in|for|from|at|with|en|de|por|con)$/;
export function pideQue(q: string, hoy: string, L: Libro): boolean { const t = tiempo(q, hoy); if (!t) return false; const r = pliega(t.resto).replace(/[¿?¡!.,]/g, " ").replace(/\s+/g, " ").trim(); return COLGADA.test(r) || (PREGUNTA_QUE.test(r) && !SUMA.test(r) && !halla(t.resto, L)); }
export function afina<T extends { pregunta: string | null; por?: string; calla?: string }>(m: T, q: string, hoy: string, dos: string[], L: Libro): T {
  const x = corrige(m, dos); return x.pregunta && pideQue(q, hoy, L) ? { ...x, pregunta: null, por: "pide en qué, no cuánto", calla: "pide en qué, no cuánto" } : x;
}
export type { Mano };
