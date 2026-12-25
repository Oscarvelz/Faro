/* LA CERCA DEL PAQUETE afinado4-1. Es src/lib/faro/oido.test.ts puesta al día contra el paquete tal como es; aquella no se toca.
 * Correr: FARO_OIDO_DIR=<carpeta del paquete> (sin ella se salta y lo dice). Con CERCA_LARGA=1 carga además el modelo en el WASM de la app. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { OidoTokenizer } from "@/lib/faro/oido/tokenizer.ts";
import { familiaDelBanco } from "@/lib/faro/oido/mapa.ts";
import { cabezaDe, familiasDe } from "@/lib/faro/oido/cabeza.ts";
import { decidir } from "@/lib/faro/oido/decidir.ts";

const DIR = process.env.FARO_OIDO_DIR ?? "";
const skip = fs.existsSync(DIR + "/vocab.json") ? false : "falta FARO_OIDO_DIR: la cerca NO corrió";
const J = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
const REF = J(new URL("./referencia.json", import.meta.url).pathname);
const CLASES = " acciones agenda ahorros anotar aprendizaje archivo ausencia calculadora calendario cambio-deuda capacidades cargo comparar confirmacion conteo contrafactual conversor cuenta-origen deriva deudas disponible estacionalidad extremos factibilidad falta faro-mismo frecuencia frontera fuera futuro gustos hipotetico historia hueco identidad ingreso limites meta ninguna no-pregunta persona porque precio-tiempo presupuesto promedio proyeccion ranking recencia recorte regla relator remesas reparto respaldo seguro series simulador sintesis tasa total verificacion ya-pague".split(" ");
const SIN_PUENTE = ["", "anotar", "frontera", "fuera", "hueco", "ninguna", "no-pregunta", "verificacion"];
const tk = skip ? null! : new OidoTokenizer(J(DIR + "/vocab.json"));
const h = skip ? null! : cabezaDe(J(DIR + "/cabeza.json"));

test("el modelo unido es el declarado: versión, partes, bytes y sha256", { skip }, () => {
  const m = J(DIR + "/manifest.json"), sha = createHash("sha256"); let n = 0;
  for (const p of m.parts) { const b = fs.readFileSync(`${DIR}/${p.f}`); assert.equal(b.length, p.n, p.f); n += b.length; sha.update(b); }
  assert.equal(m.version, "afinado4-1"); assert.equal(n, m.bytes); assert.equal(n, 245421724);
  assert.equal(sha.digest("hex"), "a90e611078f8820d4ffe24ef084910ed9d7dc56b0c2d3e4575efaf6252053530");
});
test("vocabulario de 48.249 piezas, e ids iguales a los de una implementación ajena", { skip }, () => {
  const v = J(DIR + "/vocab.json"); assert.equal(v.pieces.length, 48249); assert.equal(v.scores.length, 48249);
  for (const [t, ids] of REF.ids) assert.deepEqual(tk.encode("query: " + t), ids, t);
});
test("cabeza: las 63 familias, en su orden; matriz completa; probabilidades suman 1", { skip }, () => {
  assert.deepEqual(h.clases, CLASES); assert.equal(h.clases.length, 63); assert.equal(h.dim, 768);
  assert.equal(h.W.length, 63 * 768); assert.equal(h.b.length, 63); assert.ok(h.W.every(Number.isFinite) && h.b.every(Number.isFinite));
  const v = new Float32Array(768); v[0] = 1; const f = familiasDe(h, v);
  assert.equal(f.length, 63); assert.ok(Math.abs(f.reduce((a, b) => a + b.p, 0) - 1) < 1e-6);
});
test("puente: 55 familias llegan al banco y 8 no, ni una más ni una menos", { skip }, () => {
  assert.deepEqual(h.clases.filter((c) => !familiaDelBanco(c)), SIN_PUENTE);
  for (const [de, a] of [["cambio-deuda", "deudas"], ["disponible", "free"], ["recorte", "ranking"], ["archivo", "faro-mismo"], ["persona", "aprendizaje"]]) assert.equal(familiaDelBanco(de)?.id, a);
});
test("discrepancia declarada: el paquete pide presupuesto → limites y la app no lo hace", { skip }, () => {
  assert.match(fs.readFileSync(DIR + "/LEEME.md", "utf8"), /«presupuesto» debe puentear a limites/); assert.equal(familiaDelBanco("presupuesto")?.id, "presupuesto");
});
test("decidor: el del paquete es el de la app, y sus seis pares existen en la cabeza", { skip }, () => {
  const limpio = (s: string) => s.replace(/^import .*$/m, "").replace(/\s+/g, " "); const app = fs.readFileSync(new URL("../../../src/lib/faro/oido/decidir.ts", import.meta.url), "utf8");
  assert.equal(limpio(fs.readFileSync(DIR + "/decidir.ts", "utf8")), limpio(app));
  for (const [c, min] of [["acciones", 0.895], ["calculadora", 0.97], ["contrafactual", 0.94], ["conversor", 0.975], ["faro-mismo", 0.955], ["promedio", 0.945]] as [string, number][]) {
    assert.ok(h.clases.includes(c)); const con = (p: number) => decidir([{ familia: c, p }, { familia: "ninguna", p: 1 - p }]).modo;
    assert.equal(con(min + 0.004), "UNICA", c); assert.notEqual(con(min - 0.004), "UNICA", c);
  }
  assert.equal(decidir(h.clases.map((familia) => ({ familia, p: 1 / 63 }))).modo, "NO ENTENDI");
});
test("de la frase a la familia, con el WASM que trae la app", { skip: skip || (process.env.CERCA_LARGA ? false : "pide CERCA_LARGA=1 (carga 245 MB)") }, async () => {
  const app = new URL("../../../public/oido/", import.meta.url), ort: any = await import(new URL("ort.wasm.min.mjs", app).href); ort.env.wasm.wasmPaths = app.href; ort.env.wasm.numThreads = 1;
  const s = await ort.InferenceSession.create(new Uint8Array(Buffer.concat(J(DIR + "/manifest.json").parts.map((p: any) => fs.readFileSync(`${DIR}/${p.f}`)))), { executionProviders: ["wasm"] });
  for (const [t, fam, p] of REF.voces) {
    const ids = tk.encode("query: " + t), T = (a: BigInt64Array) => new ort.Tensor("int64", a, [1, ids.length]);
    const r = await s.run({ ids: T(BigInt64Array.from(ids.map(BigInt))), mask: T(new BigInt64Array(ids.length).fill(1n)) }); const f = familiasDe(h, r.v.data)[0];
    assert.equal(f.familia, fam, t); assert.ok(Math.abs(f.p - p) < 0.002, `${t}: ${f.p} contra ${p}`);
  }
});
