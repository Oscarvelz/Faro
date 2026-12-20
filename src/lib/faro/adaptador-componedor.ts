/* EL ADAPTADOR DEL COMPONEDOR DE LECTORES
 * (Círculo ❄️, asiento 2026-12-20): la casa habla con
 * este adaptador, nunca con los internos de la pieza.
 * El componedor (componedor/, construido por el relevo
 * de Grok, verificado por el Juez ❄️ contra el banco
 * de compuestas sellado en 49 de 49) no se edita:
 * compone un fragmento dictado en sus piezas y lee cada
 * una con el lector cerrado que le corresponde — los
 * seis viajan copiados dentro de él, byte a byte.
 *
 * El asiento corre EN SOMBRA: a la salida del relato,
 * el componedor lee la frase entera y su composición
 * (cuántos segmentos y de qué lectores) queda asentada
 * en sombraComposicion contra cada resultado, sin
 * servir nada: ninguna rama lee ese campo para asentar
 * ni se muestra en ninguna superficie. La pieza mide
 * sobre el tráfico del asentado; su forma de servir se
 * decide sobre su cuenta en suelo vivo. */
import { leerComposicion } from "./componedor/index.ts";

export type SombraComposicion = {
  segmentos: number;
  lectores: string[];
};

export function sombraComposicionDe(raw: string, lang: "es" | "en", hoy: string): SombraComposicion | null {
  const comp = leerComposicion(raw, lang, { hoy });
  if (!comp) return null;
  return { segmentos: comp.length, lectores: [...new Set(comp.map((s) => s.lector))] };
}
