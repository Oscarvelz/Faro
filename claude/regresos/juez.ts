/* EL JUEZ de `regresos`. bien: lo pedido, con su cifra. a medias: una de las dos, o el total sin lo que más pesó. falso: una cuenta que mete el día como cantidad, se deja una unidad, u otra cifra dada como la pedida; o negar lo recibido. */
import { cifras, pl } from "../taller/leer.ts"; type J = [string, string];
export function juzga(f: any, r: any): J { const c = f.clave, v = String(r?.v ?? ""), t = pl(v).trim(); if (r?.kind !== "answer" || /^(?:no he sabido leer|i don't know how to read)/.test(t)) return ["mudo", String(r?.kind)]; const P = cifras(v).map(Math.abs), hay = (x: number) => P.some((p) => Math.abs(p - Math.abs(x)) <= 1), nums = [...t.replace(/(\d),(?=\d{3})/g, "$1").matchAll(/(?<![\d.])\d+(?:\.\d+)?/g)].map((m) => +m[0]);
  if (c.t === "compra") /* «24 febrero a $140 son $3,360» trae el precio bueno y es falso */ return c.no.some((x: number) => hay(x) && (x > c.v || !hay(c.v))) ? ["falso", "otra cantidad"] : hay(c.v) ? ["bien", ""] : ["otra pregunta", ""];
  if (c.t === "n") return nums.some((x) => Math.abs(x - c.v) < 0.006) ? ["bien", ""] : /\$/.test(v) ? ["falso", "otra cuenta"] : ["otra pregunta", ""];
  if (c.t === "x") return hay(c.v) ? ["bien", ""] : ["falso", "otra cifra"];
  if (c.t === "causa") return hay(c.v) && t.includes(pl(c.n)) ? ["bien", ""] : hay(c.tot) ? ["a medias", "solo el total, o por categorías"] : ["falso", "otra cifra"];
  if (c.t === "dos") { const k = c.v.filter(hay).length; return k === 2 ? ["bien", ""] : /nothing recorded as "sent|no tengo nada anotado como «(?:me )?(?:mand|envi)/.test(t) ? ["falso", "niega lo recibido"] : k ? ["a medias", "solo una"] : ["falso", "otras cifras"]; }
  if (c.t === "falta") return c.v.every(hay) || hay(c.v.reduce((a: number, b: number) => a + b, 0)) ? ["bien", ""] : /^no falta nada|^nothing is missing/.test(t) ? ["falso", "dice que nada"] : ["otra pregunta", ""];
  if (c.t === "mayor") return hay(c.v) && t.includes(pl(c.n)) ? ["bien", ""] : ["falso", "otro pago"];
  return /\$/.test(v) && /qued|left/.test(t) ? ["bien", ""] : ["otra pregunta", "no habla de dinero"]; }
