/* Pasa textos por el codificador y guarda el vector medio tras 0, 1, 2, 4, 6, 8 y 12 capas, y el voto de la cabeza grande. OIDO_DIR lleva el modelo con esas salidas de más (privado, fuera del repo).
 * TEXTOS=lista.json SALIDA=prefijo PARTE PARTES vectores.ts → prefijo.json (textos y votos) y prefijo.bin (Float32, 7 × 768 por texto; con SOLOV=1, solo el voto) */
import { readFileSync, writeFileSync } from "node:fs"; import { createRequire } from "node:module"; import { OidoTokenizer } from "@/lib/faro/oido/tokenizer.ts"; import { cabezaDe, familiasDe } from "@/lib/faro/oido/cabeza.ts";
export const CAPAS = [0, 1, 2, 4, 6, 8, 12]; const { OIDO_DIR: D, TEXTOS, SALIDA, PARTE = "0", PARTES = "1", SOLOV } = process.env as any;
if (TEXTOS && SALIDA) {
  const ort = createRequire(D + "/x.js")("onnxruntime-node"), s = await ort.InferenceSession.create(D + "/modelo.onnx", { intraOpNumThreads: 1, interOpNumThreads: 1 }), tk = new OidoTokenizer(JSON.parse(readFileSync(D + "/vocab.json", "utf8"))), h = cabezaDe(JSON.parse(readFileSync(D + "/cabeza.json", "utf8")));
  const T: string[] = JSON.parse(readFileSync(TEXTOS, "utf8")).filter((_: string, i: number) => i % +PARTES === +PARTE), B = new Float32Array(SOLOV ? 0 : T.length * 7 * 768), votos: any[] = [];
  for (const [i, q] of T.entries()) { const ids = tk.encode("query: " + q), r = await s.run({ ids: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]), mask: new ort.Tensor("int64", new BigInt64Array(ids.length).fill(1n), [1, ids.length]) }); if (!SOLOV) CAPAS.forEach((c, k) => B.set(r["c" + c].data as any, (i * 7 + k) * 768)); votos.push(familiasDe(h, r.v.data as any).slice(0, 3).map((f) => [f.familia, +f.p.toFixed(4)])); }
  writeFileSync(SALIDA + ".json", JSON.stringify({ T, votos })); if (!SOLOV) writeFileSync(SALIDA + ".bin", Buffer.from(B.buffer)); console.log(T.length, "textos");
}
