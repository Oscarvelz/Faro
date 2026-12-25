/* Oído grande, corrida local. No baja nada. No trae pesos al repo.
 * Recibe una carpeta con manifest, trozos, vocab.json y cabeza.json.
 * Usa tokenizer, cabeza, decidir y mapa de la fuente fijada.
 * Con --mentira arma un modelo de juguete en /tmp y lo prueba. */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SRC = process.env.FARO_SRC ?? "/tmp/faro-1059";
const { OidoTokenizer } = await import(pathToFileURL(SRC + "/src/lib/faro/oido/tokenizer.ts").href);
const { cabezaDe, familiasDe } = await import(pathToFileURL(SRC + "/src/lib/faro/oido/cabeza.ts").href);
const { decidir } = await import(pathToFileURL(SRC + "/src/lib/faro/oido/decidir.ts").href);
const { familiaDelBanco } = await import(pathToFileURL(SRC + "/src/lib/faro/oido/mapa.ts").href);

function b64(f32) {
  return Buffer.from(f32.buffer, f32.byteOffset, f32.byteLength).toString("base64");
}

function carpetaMentira(dir) {
  mkdirSync(dir, { recursive: true });
  const pieces = ["<s>", "<pad>", "</s>", "<unk>", "▁query", ":", "▁cuanto", "▁gaste"];
  const scores = pieces.map((_, i) => -i);
  writeFileSync(dir + "/vocab.json", JSON.stringify({ pieces, scores, unkId: 3 }));
  const clases = ["gasto", "ingreso", "ninguna"];
  const dim = 4;
  const W = new Float32Array(dim * clases.length);
  const b = new Float32Array([2, 0.1, 0.1]);
  writeFileSync(dir + "/cabeza.json", JSON.stringify({ clases, dim, W: b64(W), b: b64(b) }));
  writeFileSync(dir + "/manifest.json", JSON.stringify({ version: "mentira", bytes: 4, parts: [{ f: "parte-0", n: 4 }] }));
  writeFileSync(dir + "/parte-0", Buffer.from([1, 2, 3, 4]));
}

function vectorMentira(ids) {
  // El modelo de mentira no lee los trozos: devuelve un vector fijo de 4.
  const v = new Float32Array(4);
  v[0] = ids.length;
  return v;
}

function correr(dir, textos) {
  const vocab = JSON.parse(readFileSync(dir + "/vocab.json", "utf8"));
  const cabeza = cabezaDe(JSON.parse(readFileSync(dir + "/cabeza.json", "utf8")));
  const manifest = JSON.parse(readFileSync(dir + "/manifest.json", "utf8"));
  for (const p of manifest.parts) readFileSync(dir + "/" + p.f);
  const tk = new OidoTokenizer(vocab);
  return textos.map((texto) => {
    const ids = tk.encode("query: " + texto);
    const fams = familiasDe(cabeza, vectorMentira(ids));
    const decision = decidir(fams);
    const banco = decision.familias.map((f) => ({ oido: f.familia, p: f.p, banco: familiaDelBanco(f.familia)?.id ?? null }));
    const canon = banco[0]?.banco ? familiaDelBanco(decision.familias[0].familia) : null;
    return {
      texto,
      familias: fams,
      modo: decision.modo,
      banco,
      reescritura: decision.modo === "UNICA" && canon ? canon.canonical.es[0] : null,
    };
  });
}

const mentira = process.argv.includes("--mentira");
const dir = mentira ? "/tmp/oido-mentira" : process.argv[2];
if (!dir) {
  console.error("uso: node oido-grande.mjs <carpeta> | --mentira");
  process.exit(2);
}
if (mentira) carpetaMentira(dir);
const textos = ["cuanto gaste", "hola"];
const out = correr(dir, textos);
writeFileSync(mentira ? "/tmp/oido-mentira/salida.json" : dir + "/salida-oido.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.map((r) => ({ texto: r.texto, modo: r.modo, reescritura: r.reescritura }))));
