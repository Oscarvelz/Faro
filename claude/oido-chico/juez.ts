/* DOS JUECES YA SELLADOS, sin tocarlos: el de ../veto-historia para pagos y bolsillos, el de ../candidatas para lo demás y para un pago que no está en el libro. */
import { juzga as jV } from "../veto-historia/juez.ts"; import { juzga as jC } from "../candidatas/juez.ts"; import type { Clase } from "../taller/leer.ts";
export const juzga = (f: any, r: any): [Clase, string] => (f.clave.t === "callar" ? (r?.kind === "answer" ? ["otra pregunta", "había que callar"] : ["mudo", ""]) : /^(?:pago|bolsillo|gasto)$/.test(f.clave.t) && f.clave.esta !== "no consta" ? jV(f, r) : jC(f, r));
