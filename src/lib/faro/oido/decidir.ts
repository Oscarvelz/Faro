/**
 * oido/decidir.ts — el decidor del oído (port fiel de decidir.py, 2026-12-05).
 * Umbrales congelados, fijados sobre datos apartados por bloque y medidos
 * una vez en las manos selladas: T 1,0099; ÚNICA solo con los 6 pares por
 * familia predicha; TARJETAS sumando ≥0,90 con máximo 3; NO ENTENDÍ si ni
 * 3 familias suman 0,60. No cambiar sin repetir la medición sellada.
 */
import type { OidoFamilia } from "./cabeza";

export type ModoOido = "UNICA" | "TARJETAS" | "NO ENTENDI";
export type DecisionOido = { modo: ModoOido; familias: OidoFamilia[] };

const T = 1.0099;
const PARES: Record<string, { pMin: number; margenMin: number }> = {
  acciones: { pMin: 0.895, margenMin: 0 },
  calculadora: { pMin: 0.97, margenMin: 0 },
  contrafactual: { pMin: 0.94, margenMin: 0 },
  conversor: { pMin: 0.975, margenMin: 0 },
  "faro-mismo": { pMin: 0.955, margenMin: 0 },
  promedio: { pMin: 0.945, margenMin: 0 },
};
const SUMA_OBJ = 0.9;
const MAX_T = 3;
const MIN_NE = 0.6;

/** Recibe las familias ordenadas de oir() y decide el modo de respuesta. */
export function decidir(familias: OidoFamilia[]): DecisionOido {
  const qs = familias.map((f) => Math.pow(f.p, 1 / T));
  const suma = qs.reduce((a, b) => a + b, 0);
  const ps = familias.map((f, i) => ({ familia: f.familia, p: qs[i] / suma }));
  const p1 = ps[0].p;
  const p2 = ps.length > 1 ? ps[1].p : 0;
  const par = PARES[ps[0].familia];
  if (par && p1 >= par.pMin && p1 - p2 >= par.margenMin) {
    return { modo: "UNICA", familias: [ps[0]] };
  }
  let cum = 0;
  let k = 0;
  while (k < Math.min(MAX_T, ps.length)) {
    cum += ps[k].p;
    k++;
    if (cum >= SUMA_OBJ) break;
  }
  if (cum < MIN_NE) return { modo: "NO ENTENDI", familias: [] };
  return { modo: "TARJETAS", familias: ps.slice(0, k) };
}
