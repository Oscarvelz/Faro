// Resuelve "@/" contra la raíz del árbol medido y envuelve los votos de las cuatro cabezas
// para contarlos por anillo (no cambia ningún voto). Adaptado del corredor del libro de superficie.
import { register } from "node:module";
const RAIZ = new URL("../../", import.meta.url).href;
register("data:text/javascript," + encodeURIComponent(`
const ROOT = ${JSON.stringify(RAIZ)};
const WRAP = {
  "cabeza-oido.ts": ["cabezaOidoVota","OIDO"],
  "cabeza-ciudadano.ts": ["cabezaCiudadanoResuelve","CIUDADANO"],
  "cabeza-forma.ts": ["cabezaFormaVota","FORMA"],
  "cabeza-familia-segunda.ts": ["cabezaFamiliaSegundaVota","FAMILIA"],
};
export async function resolve(s, c, n) {
  if (s.startsWith("@/")) s = new URL("./src/" + s.slice(2), ROOT).href;
  try { return await n(s, c); } catch (e) { if (/^\\.|^file:/.test(s) && !/\\.[a-z]+$/.test(s)) { try { return await n(s + ".ts", c); } catch { return n(s + "/index.ts", c); } } throw e; }
}
export async function load(url, c, n) {
  const r = await n(url, c);
  const w = url.includes("/src/lib/faro/") ? WRAP[url.split("/").pop()] : null;
  if (!w) return r;
  let src = typeof r.source === "string" ? r.source : Buffer.from(r.source).toString("utf8");
  const [fn, cabeza] = w;
  if (!src.includes("export function " + fn + "(")) throw new Error("no hallo " + fn);
  src = src.replace("export function " + fn + "(", "function __orig_" + fn + "(");
  src += "\\nexport function " + fn + "(...a) { const r = __orig_" + fn + "(...a); const g = (globalThis.__VOTOS ??= {}); const v = (g." + cabeza + " ??= { llamadas: 0, votos: 0, abstenciones: 0 }); v.llamadas++; if (r === null || r === 'abstiene') v.abstenciones++; else v.votos++; return r; }\\n";
  return { ...r, source: src, shortCircuit: true };
}`), import.meta.url);
