// Corredor del libro de superficie: resuelve "@/" contra la copia 1.3.1045 y envuelve
// los votos de las cuatro cabezas para contarlos (no cambia ningún voto).
import { register } from "node:module";
import { pathToFileURL } from "node:url";
// Raíz del árbol de Faro medido: FARO_RAIZ, o la raíz del repo (este archivo vive en duet/asesor-libro-superficie/corredor/).
const RAIZ = process.env.FARO_RAIZ ? pathToFileURL(process.env.FARO_RAIZ.replace(/\/?$/, "/")).href : new URL("../../../", import.meta.url).href;
register("data:text/javascript," + encodeURIComponent(`
const ROOT = ${JSON.stringify(RAIZ)};
const WRAP = {
  "cabeza-oido.ts": [["cabezaOidoVota","oido"]],
  "cabeza-forma.ts": [["cabezaFormaVota","forma"]],
  "cabeza-familia-segunda.ts": [["cabezaFamiliaSegundaVota","familia"]],
  "cabeza-ciudadano.ts": [["cabezaCiudadanoResuelve","ciudadano"]],
};
export async function resolve(s, c, n) {
  if (s.startsWith("@/")) s = new URL("./src/" + s.slice(2), ROOT).href;
  try { return await n(s, c); } catch (e) { if (/^\\.|^file:/.test(s) && !/\\.[a-z]+$/.test(s)) { try { return await n(s + ".ts", c); } catch { return n(s + "/index.ts", c); } } throw e; }
}
export async function load(url, c, n) {
  const r = await n(url, c);
  const base = url.split("/").pop();
  if (url.includes("/src/lib/faro/") && WRAP[base]) {
    let src = typeof r.source === "string" ? r.source : Buffer.from(r.source).toString("utf8");
    for (const [fn, head] of WRAP[base]) {
      if (!src.includes("export function " + fn + "(")) throw new Error("no hallo " + fn);
      src = src.replace("export function " + fn + "(", "function __orig_" + fn + "(");
      src += "\\nexport function " + fn + "(...a) { const r = __orig_" + fn + "(...a); const g = (globalThis.__votos ??= {}); (g." + head + " ??= []).push(r); return r; }\\n";
    }
    return { ...r, source: src, shortCircuit: true };
  }
  return r;
}`), import.meta.url);
