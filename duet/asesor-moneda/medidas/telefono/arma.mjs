// node duet/asesor-moneda/medidas/telefono/arma.mjs  → escribe telefono/motor.js (el motor de este árbol y el libro de prueba, para un navegador)
// Necesita esbuild: el de node_modules de la app, o ESBUILD=/ruta/a/esbuild/lib/main.js
import { readFile } from "node:fs/promises";
import { pathToFileURL, fileURLToPath } from "node:url";
const esbuild = await import(process.env.ESBUILD ? pathToFileURL(process.env.ESBUILD).href : "esbuild");
const raiz = fileURLToPath(new URL("../../../../", import.meta.url)), aqui = fileURLToPath(new URL("./", import.meta.url));
const r = await (esbuild.build ?? esbuild.default.build)({
  stdin: { resolveDir: aqui, loader: "ts", contents: `
    import * as ask from "@/lib/faro/ask2.ts"; import * as prueba from "@/lib/faro/libro-prueba.ts"; import { makeNamer } from "@/lib/faro/defaults.ts";
    import * as M from "../mide.mjs"; globalThis.FARO_MEDIDA = { ...M, motor: { ask, prueba, makeNamer } };` },
  bundle: true, format: "iife", target: "chrome100", outfile: aqui + "motor.js", legalComments: "none", metafile: true, charset: "utf8",
  alias: { "@": raiz + "src" },
  plugins: [{ name: "agarradera", setup(b) {
    b.onLoad({ filter: /[\\/]ask2\.ts$/ }, async (a) => {
      const re = /(function conAvisoDeMoneda<[^\n]*\{\n)/, s = await readFile(a.path, "utf8");
      if (!re.test(s)) throw new Error("este árbol no trae la moneda calculada");
      return { contents: s.replace(re, "$1  if ((globalThis as any).__SIN_AVISO) return r;\n"), loader: "ts" };
    });
  } }],
});
console.log("motor.js", (r.metafile.outputs[Object.keys(r.metafile.outputs)[0]].bytes / 1e6).toFixed(1), "MB");
