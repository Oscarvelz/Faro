/* OÍR · pasa textos por el modelo. OIDO_DIR = carpeta con modelo.onnx, vocab.json, cabeza.json y node_modules de onnxruntime-node.
 * TEXTOS=lista.json SALIDA=x.json PARTE=0 PARTES=4. WASM=1 usa el runtime que trae la app en public/oido. */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { OidoTokenizer } from "@/lib/faro/oido/tokenizer.ts";
import { cabezaDe, familiasDe } from "@/lib/faro/oido/cabeza.ts";
const { OIDO_DIR: D, TEXTOS, SALIDA, PARTE = "0", PARTES = "1", WASM } = process.env as any;
const app = new URL("../../../public/oido/", import.meta.url);
let ort: any;
if (WASM) { ort = await import(new URL("ort.wasm.min.mjs", app).href); ort.env.wasm.wasmPaths = app.href; ort.env.wasm.numThreads = 1; }
else ort = createRequire(D + "/x.js")("onnxruntime-node");
const s = await ort.InferenceSession.create(WASM ? new Uint8Array(readFileSync(D + "/modelo.onnx")) : D + "/modelo.onnx", WASM ? { executionProviders: ["wasm"] } : { intraOpNumThreads: 1, interOpNumThreads: 1 });
const tk = new OidoTokenizer(JSON.parse(readFileSync(D + "/vocab.json", "utf8"))), h = cabezaDe(JSON.parse(readFileSync(D + "/cabeza.json", "utf8")));
const T: string[] = JSON.parse(readFileSync(TEXTOS, "utf8")).filter((_: string, i: number) => i % +PARTES === +PARTE); const out: any = {}; const t0 = Date.now();
for (const q of T) {
  const ids = tk.encode("query: " + q);
  const r = await s.run({ ids: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]), mask: new ort.Tensor("int64", new BigInt64Array(ids.length).fill(1n), [1, ids.length]) });
  out[q] = familiasDe(h, r.v.data as any).map((f) => [f.familia, f.p]);
}
writeFileSync(SALIDA, JSON.stringify(out)); console.log(`${T.length} textos, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
