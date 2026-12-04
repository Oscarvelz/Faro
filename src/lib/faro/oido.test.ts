/**
 * oido.test.ts — el oído del teléfono (2026-12-04): el tokenizador en TS
 * da los mismos ids que el de Python (3.004/3.004 en la prueba grande) y
 * el puente de familias nunca inventa una respuesta para «ninguna».
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { OidoTokenizer } from "./oido/tokenizer.ts";
import { familiaDelBanco } from "./oido/mapa.ts";
import { cabezaDe, familiasDe } from "./oido/cabeza.ts";

// El modelo vive en el cubículo privado de Supabase, no en el repo: la prueba
// lee la copia local privada (FARO_OIDO_DIR) y se salta si no está.
const DIR = process.env.FARO_OIDO_DIR || "/workspace/work/faro-private/oido-movil/sb";
const HAY = fs.existsSync(DIR + "/vocab.json");
const vocab = HAY ? JSON.parse(fs.readFileSync(DIR + "/vocab.json", "utf8")) : { pieces: [] };
const tk = HAY ? new OidoTokenizer(vocab) : (null as unknown as OidoTokenizer);
const CASOS: [string, number[]][] = [["¿Cuánto gasté en comida este mes?", [0, 36, 851, 12, 2289, 17150, 1069, 152, 27412, 332, 22, 19119, 349, 1476, 29, 2]], ["cuanto le debo a chase", [0, 36, 851, 12, 26570, 77, 8, 576, 10, 1033, 148, 2]], ["How much did I spend on gas last month?", [0, 36, 851, 12, 6114, 2883, 3789, 70, 24354, 80, 5013, 2628, 16100, 29, 2]], ["Ñoño  pagó   C$ 1,500 😅", [0, 36, 851, 12, 6, 3, 28, 6738, 1294, 584, 241, 2520, 86, 4, 2475, 6, 42175, 2]]];

test("tokenizador igual a Python", { skip: !HAY }, () => {
  for (const [t, ids] of CASOS) assert.deepEqual(tk.encode("query: " + t), ids, t);
});
test("puente de familias", () => {
  assert.equal(familiaDelBanco("ninguna"), null);
  assert.equal(familiaDelBanco("frontera"), null);
  assert.equal(familiaDelBanco("deudas")?.id, "deudas");
  assert.equal(familiaDelBanco("cambio-deuda")?.id, "deudas");
  assert.equal(familiaDelBanco("adelante")?.id, "futuro");
});
test("cabeza: 48 familias, probabilidades suman 1", { skip: !HAY }, () => {
  const h = cabezaDe(JSON.parse(fs.readFileSync(DIR + "/cabeza.json", "utf8")));
  assert.equal(h.clases.length, 48);
  for (const c of h.clases) if (c !== "ninguna" && c !== "frontera") assert.ok(familiaDelBanco(c), "sin puente: " + c);
  const v = new Float32Array(768); v[0] = 1;
  const f = familiasDe(h, v);
  assert.ok(Math.abs(f.reduce((a, b) => a + b.p, 0) - 1) < 1e-6);
});
