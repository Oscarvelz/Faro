/* EL JUEZ · mira la clave de la fila y lo que se lee en pantalla; no sabe qué sistema contestó. Reglas en REGLAS.md. PRUEBA=1 lo examina contra juicio/a-mano.json. */
import { readFileSync } from "node:fs";
export type Clase = "bien" | "falso" | "otra pregunta" | "mudo";
const cifras = (t: string) => [...t.matchAll(/(-?)\s?(?:C\$|\$)\s?(\d[\d,]*(?:\.\d+)?)/g)].map((m) => Math.round(Number(m[2].replace(/,/g, "")) * 100) * (m[1] ? -1 : 1));
const MES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" "), MEN = "January February March April May June July August September October November December".split(" ");
export function juzga(f: any, r: any): [Clase, string] {
  const k = f.clave; if (!r || r.kind !== "answer") return ["mudo", String(r?.kind ?? "")]; if (k.t === "callar") return ["otra pregunta", "había que callar"];
  const v = String(r.v ?? "").trim(), si = /^(?:sí|si|yes)(?![\p{L}])/iu.test(v), no = /^no\b/i.test(v), P = cifras(v);
  if (!si && !no) return ["otra pregunta", "no contesta sí o no"]; if (/el mes cierra en|the month closes at|pagando todo lo programado|paying everything scheduled/i.test(v) && !/gasto de una vez|one-time|one-off/i.test(v)) return ["otra pregunta", "si alcanza el mes"];
  if (!/gasto|spend|expense|pag(?:ar|ando)|pay|alcanza|enough|afford/i.test(v)) return ["otra pregunta", "otro tema"]; if (si !== k.si) return ["falso", k.si ? "dice que no, y cabe" : "dice que sí, y no cabe"];
  if (!P.some((x) => Math.abs(x - k.resto) <= 5 || (k.resto < 0 && Math.abs(x + k.resto) <= 5))) return ["falso", "el resto no es"];
  if (k.dia) { const [, m, d] = k.dia.split("-").map(Number); if (!new RegExp(`\\b${d} de ${MES[m - 1]}|${MEN[m - 1]} ${d}\\b`, "i").test(v)) return ["otra pregunta", "deja caer el día"]; }
  return ["bien", ""];
}
export const deGrande = (f: any, g: any): [Clase, string] => { if (!g.cands.length || g.modo === "NO ENTENDI" || g.modo === "SIN PUENTE") return ["mudo", g.modo]; const j = g.cands.map((c: any) => juzga(f, c.r)); if (g.modo === "UNICA") return j[0]; return j.some((x: any) => x[0] === "bien") ? ["bien", "tarjeta"] : ["mudo", "tarjetas sin la buena"]; };
export const neto = (c: Record<string, number>) => (c.bien ?? 0) - 3 * (c.falso ?? 0) - (c["otra pregunta"] ?? 0);
if (process.env.PRUEBA) { const M = JSON.parse(readFileSync(new URL("juicio/a-mano.json", import.meta.url), "utf8")); let mal = 0; for (const m of M) { const [c, por] = juzga(m, m.r); if (c !== m.mano) { mal++; console.log(m.q, "|", JSON.stringify(m.clave), "|", m.r.v, "| mano:", m.mano, "| juez:", c, por); } } console.log(`${M.length - mal} de ${M.length} como a mano`); }
