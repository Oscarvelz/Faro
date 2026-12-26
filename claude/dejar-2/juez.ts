/* EL JUEZ: el de ../dejar, y si la media del libro es otra, la respuesta ha de darla también, detrás de la palabra «media» o «average». */
import { juzga as j1 } from "../dejar/juez.ts"; import { pl } from "../taller/leer.ts";
export function juzga(f: any, r: any): [string, string?] {
  const [v, p] = j1(f, r), k = f.clave;
  if (v !== "bien" || Math.abs(k.media - k.mes) < 0.02) return p ? [v, p] : [v];
  const t = pl(String(r.v)), i = t.search(/media|average/), $ = i < 0 ? [] : [...t.slice(i).matchAll(/\$(\d[\d,]*(?:\.\d+)?)/g)].map((m) => +m[1].replace(/,/g, ""));
  return $.some((x) => Math.abs(x - k.media) < 0.011) ? ["bien"] : ["otra pregunta", "no nombra la media del libro"];
}
