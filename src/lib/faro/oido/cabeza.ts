/**
 * oido/cabeza.ts — la cabeza del oído: las familias del modelo vigente
 * sobre el vector de 768 del codificador. Pura: recibe el vector y
 * devuelve las familias en orden con su probabilidad (softmax).
 * Pesos = cabeza del afinado 4 (2026-12-05, 63 clases), medida en las
 * manos selladas con el decidor congelado de oido/decidir.ts.
 */
export type OidoCabezaJson = { clases: string[]; dim: number; W: string; b: string };
export type OidoCabeza = { clases: string[]; dim: number; W: Float32Array; b: Float32Array };
export type OidoFamilia = { familia: string; p: number };

function f32(b64: string): Float32Array {
  const bin = typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Float32Array(u.buffer);
}
export function cabezaDe(j: OidoCabezaJson): OidoCabeza {
  return { clases: j.clases, dim: j.dim, W: f32(j.W), b: f32(j.b) };
}
export function familiasDe(h: OidoCabeza, v: ArrayLike<number>): OidoFamilia[] {
  const k = h.clases.length;
  const z = new Float64Array(k);
  for (let c = 0; c < k; c++) z[c] = h.b[c];
  for (let i = 0; i < h.dim; i++) {
    const x = v[i];
    if (!x) continue;
    const row = i * k;
    for (let c = 0; c < k; c++) z[c] += x * h.W[row + c];
  }
  let m = -Infinity;
  for (let c = 0; c < k; c++) if (z[c] > m) m = z[c];
  let s = 0;
  for (let c = 0; c < k; c++) { z[c] = Math.exp(z[c] - m); s += z[c]; }
  return h.clases.map((familia, c) => ({ familia, p: z[c] / s })).sort((a, b) => b.p - a.p);
}
