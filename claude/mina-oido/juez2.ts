/* SEGUNDA CUENTA · el juez sellado leyó mal una forma del motor: «Pan · entre julio y septiembre de 2026: salieron $1,293 en 9 movimientos.» Tomaba «9 movimientos» por el concepto.
 * juez.ts no se toca. Aquí esa sola forma se reescribe como la otra que el juez ya sabe leer, y se vuelve a juzgar. Las dos cuentas se publican. PRUEBA2=1 juez2.ts */
import { readFileSync } from "node:fs"; import { deGrande, juzga, neto, type Clase } from "./juez.ts";
const FORMA = /^([^·:]+) · ([^:]+): (salieron|entraron) ((?:C\$|\$)[\d,.]+) en \d+ movimientos?\./;
export const traduce = (r: any) => { const m = r && typeof r.v === "string" ? r.v.match(FORMA) : null; return m ? { ...r, v: `En ${m[2]} ${m[3] === "salieron" ? "gastaste" : "entraron"} ${m[4]} en ${m[1]}.` } : r; };
export const juzga2 = (f: any, r: any): [Clase, string] => juzga(f, traduce(r));
export { deGrande, neto };
if (process.env.PRUEBA2) {
  const lee = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8")), M = lee("juicio/a-mano.json"); console.log("a mano", M.filter((m: any) => juzga2(m, m.r)[0] === m.mano).length, "de", M.length);
}
