/* EL JUEZ de `rojo-2`: el de ../huecos-7 para «rojo», más una vara: si empieza por sí o por no diciendo lo contrario, es falso (../rojo). */
import { pl } from "../taller/leer.ts"; import { juzga as juzga7 } from "../huecos-7/juez.ts";
export function juzga(f: any, r: any): [string, string?] { const j = juzga7(f, r); if (j[0] !== "bien") return j; const a = pl(String(r.v)).match(/^(si|yes|no)\b/)?.[1]; return a && (a !== "no") !== f.clave.cierre < 0 ? ["falso", "arranca al revés"] : j; }
