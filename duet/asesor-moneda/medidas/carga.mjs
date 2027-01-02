// Carga el motor de ESTE árbol sin cambiarle un archivo, con dos agarraderas que solo existen en la medición:
//  · globalThis.__SIN_AVISO = true apaga la segunda vuelta (el «antes»); false la deja como está en la rama (el «después»).
//  · globalThis.__VOTOS cuenta las llamadas de cada cabeza.
// Las rutas salen de la posición de este archivo: corre en cualquier clon.
import { register } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
export const RAIZ = new URL("../../../", import.meta.url);

const AGARRE = "  if (globalThis.__SIN_AVISO) return r;\n";
register("data:text/javascript," + encodeURIComponent(`
const RAIZ = ${JSON.stringify(RAIZ.href)};
const AGARRE = ${JSON.stringify(AGARRE)};
const CABEZAS = { "cabeza-oido.ts": ["cabezaOidoVota", "OIDO"], "cabeza-ciudadano.ts": ["cabezaCiudadanoResuelve", "CIUDADANO"], "cabeza-forma.ts": ["cabezaFormaVota", "FORMA"], "cabeza-familia-segunda.ts": ["cabezaFamiliaSegundaVota", "FAMILIA"] };
export async function resolve(s, c, n) {
  if (s.startsWith("@/")) s = new URL("./src/" + s.slice(2), RAIZ).href;
  try { return await n(s, c); } catch (e) { if (/^\\.|^file:/.test(s) && !/\\.[a-z]+$/.test(s)) { try { return await n(s + ".ts", c); } catch { return n(s + "/index.ts", c); } } throw e; }
}
export async function load(url, c, n) {
  const r = await n(url, c);
  if (!url.includes("/src/lib/faro/")) return r;
  const f = url.split("/").pop(), cab = CABEZAS[f];
  if (f !== "ask2.ts" && !cab) return r;
  let src = typeof r.source === "string" ? r.source : Buffer.from(r.source).toString("utf8");
  if (f === "ask2.ts") {
    const re = /(function conAvisoDeMoneda<[^\\n]*\\{\\n)/;
    if (!re.test(src)) throw new Error("no hallo conAvisoDeMoneda en ask2.ts: este árbol no trae la moneda calculada");
    src = src.replace(re, (m) => m + AGARRE);
  } else {
    const [fn, nombre] = cab;
    if (!src.includes("export function " + fn + "(")) throw new Error("no hallo " + fn);
    src = src.replace("export function " + fn + "(", "function __orig_" + fn + "(")
      + "\\nexport function " + fn + "(...a) { const r = __orig_" + fn + "(...a); const g = (globalThis.__VOTOS ??= {}); const v = (g." + nombre + " ??= { llamadas: 0, votos: 0, abstenciones: 0 }); v.llamadas++; if (r === null || r === 'abstiene') v.abstenciones++; else v.votos++; return r; }\\n";
  }
  return { ...r, source: src, shortCircuit: true };
}`), import.meta.url);

const de = (f) => import(new URL(`src/lib/faro/${f}`, RAIZ).href);
const pesos = (n) => JSON.parse(readFileSync(fileURLToPath(new URL(`public/${n}/pesos.json`, RAIZ)), "utf8"));

export async function motor({ cabezas }) {
  const ask = await de("ask2.ts"), prueba = await de("libro-prueba.ts"), { makeNamer } = await de("defaults.ts");
  const limpios = await de("oidos-limpios.js");
  if (cabezas) {
    (await de("cabeza-oido.ts")).cabezaOidoCargar(pesos("cabeza-oido"));
    (await de("cabeza-ciudadano.ts")).cabezaCiudadanoCargar(pesos("cabeza-ciudadano"));
    (await de("cabeza-forma.ts")).cabezaFormaCargar(pesos("cabeza-forma"));
    (await de("cabeza-familia-segunda.ts")).cabezaFamiliaSegundaCargar(pesos("cabeza-familia-segunda"));
    limpios.cargarChico(pesos("oido-chico-2"));
    limpios.cargarOido4(pesos("oido-4"));
  }
  return { ask, prueba, makeNamer, limpios };
}
