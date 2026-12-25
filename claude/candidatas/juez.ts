/* EL JUEZ de las 12 candidatas. La verdad sale de las líneas del libro (examen/libros.ts); aquí solo se lee la respuesta. bien = contesta lo preguntado y con la cifra del libro; falso = lo contesta con otra cifra o al revés; otra pregunta = habla de otra cosa; mudo = no contesta. */
import { cerca, cifras, pl, type Clase } from "../taller/leer.ts"; const CAT: Record<string, RegExp> = { "v-personales": /personales|personal/, "f-alimentos": /alimentos|food|groceries/, "f-transporte": /transport/, "v-transporte": /transport/, "v-mascotas": /mascotas|pets/, "v-remesas": /remesas|remittances/, "v-entretenimiento": /entretenimiento|entertainment/, "v-hormiga": /hormiga|small|leak/ };
export function juzga(f: any, r: any): [Clase, string] { const c = f.clave; if (r?.kind !== "answer" || !r.v) return ["mudo", r?.kind ?? ""]; const v = String(r.v), t = pl(v), X = cifras(v), hay = (n: number, d = 5) => X.some((x) => cerca(x, n, d)), B: [Clase, string] = ["bien", ""], O = (p = ""): [Clase, string] => ["otra pregunta", p], M = (p: string): [Clase, string] => ["falso", p];
  switch (c.t) {
    case "mandar": return /(?:se hace|is done) (?:desde|from) (?:remesas|remittances)|propongo la accion/.test(t) ? B : O();
    case "exportar": return /\bexportar\b|\bexport\b/.test(t) ? B : O();
    case "tope": return !/categoria que mas|mayor gasto|biggest|takes the most|mas gastas|spend the most/.test(t) ? O() : CAT[c.id].test(t) && hay(c.minor) ? B : M("no es la categoría que más se llevó");
    case "cierre": return /cerrari|you'd close|would close/.test(t) ? (hay(c.minor, 100) ? B : M("otro cierre")) : O();
    case "altura": return hay(c.minor) && hay(c.antes) ? B : /a estas alturas|at this point/.test(t) ? M("otras cifras") : O();
    case "meta": return /\b(?:ahorra|save) (?:c?\$)/.test(t) ? (hay(c.minor, 100) ? B : M("otra cuota")) : /tendrias|you'd have|you would have/.test(t) ? M("toma la meta por lo que se aparta") : O();
    case "libre": return /ahorrad|en ahorros tienes|saved/.test(t) && !/para terminar|to finish/.test(t) ? O("habla de lo ahorrado") : /quedan|libre|left|free/.test(t) ? (hay(c.minor) || hay(c.conTopes) ? B : M("no es lo que queda")) : O();
    case "deriva": return /nada que avisar|cosas? que avisar|nothing to flag|things? to flag/.test(t) ? B : O();
    case "piso": return hay(c.piso) ? B : /\bpiso\b|\bfloor\b/.test(t) ? M("otro piso") : O();
    case "aprendido": return /aprendid|learned/.test(t) ? B : O();
    case "calc": { const N = [...v.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => +m[0].replace(/,/g, "")); return N.includes(c.v) ? B : /cuenta da|comes to| por | times | es \d| is \d|= ?\d/.test(t) && N.length < 5 ? M("otra cuenta") : O(); }
    case "guardado": return hay(c.minor, 100) ? B : /tendrias|you'd have|para diciembre|by december/.test(t) && X.length ? M("otra cifra") : O();
    case "pago": { const si = /^(?:si|yes)\b/.test(t), no = /todavia no|not yet/.test(t), nada = /no lo encuentro|don't find it/.test(t); return !si && !no && !nada ? O() : c.esta === "si" ? (si && hay(c.minor) ? B : M("sí está pagado")) : c.esta === "no" ? (no && hay(c.minor) ? B : M("no está pagado")) : nada ? B : M("no consta"); } }
  return O("clave sin leer"); }
