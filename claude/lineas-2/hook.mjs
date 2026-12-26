// El cargador de ../lineas/hook.mjs, y además: quien pida ../agenda/manos.ts recibe ./agenda.ts.
import "../lineas/hook.mjs"; import { register } from "node:module"; const DE = new URL("../agenda/manos.ts", import.meta.url).href, A = new URL("./agenda.ts", import.meta.url).href;
register("data:text/javascript," + encodeURIComponent(`export async function resolve(s, c, n) { const r = await n(s, c); return r.url === ${JSON.stringify(DE)} ? { ...r, url: ${JSON.stringify(A)} } : r; }`), import.meta.url);
