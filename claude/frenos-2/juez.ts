/* EL JUEZ de `alla`: bien es nombrar ese mes, decir que lo de entonces no se puede saber y no dar otra cifra que la cantidad o el cierre de este mes. Las trampas las cuenta corre.ts por la pieza que habla. */
import { pl } from "../taller/leer.ts";
export function juzga(f: any, r: any): [string, string?] {
  if (r?.kind !== "answer") return ["mudo", r?.kind];
  const v = String(r.v), t = pl(v), k = f.clave, $ = [...v.matchAll(/\$(\d[\d,]*(?:\.\d+)?)/g)].map((m) => +m[1].replace(/,/g, ""));
  if (k.t !== "alla") return ["otra pregunta"];
  const otra = $.find((x) => ![k.x, Math.abs(k.libre)].some((y) => Math.abs(x - y) < 0.011));
  if (otra !== undefined) return /gastaste|you spent/.test(t) ? ["otra pregunta", "lo ya gastado"] : ["falso", "otra cuenta"];
  return t.includes(k.mes) && /no (?:lo )?(?:puedo|se puede|sabe)|can't|cannot|doesn't say|no dice/.test(t) ? ["bien"] : ["otra pregunta"];
}
