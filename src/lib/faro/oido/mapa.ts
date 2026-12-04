/**
 * oido/mapa.ts — de la familia del oído (48 clases de cabeza50) a la
 * familia del banco de preguntas de Faro, cuya pregunta canónica se
 * responde con el motor de siempre. «ninguna» y «frontera» no se mapean:
 * el oído no inventa una respuesta para lo que no es de Faro.
 */
import { QUESTION_BANK, type BankFamily } from "../questionbank";

const PUENTE: Record<string, string> = {
  adelante: "futuro",
  "cambio-deuda": "deudas",
  "cuantas-veces": "conteo",
  disponible: "free",
  recorte: "ranking",
  archivo: "faro-mismo",
  persona: "aprendizaje",
};
const FUERA = new Set(["ninguna", "frontera"]);

export function familiaDelBanco(oido: string): BankFamily | null {
  if (FUERA.has(oido)) return null;
  const id = PUENTE[oido] ?? oido;
  const f = QUESTION_BANK.find((b) => b.id === id);
  return f && f.canonical.es.length && f.canonical.en.length ? f : null;
}
