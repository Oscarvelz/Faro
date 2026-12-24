// Rejuicio del libro 5 con los fallos 13 a 16 y la convención 1 ampliada (casa, 2026-12-24 17:35),
// sobre la salida ya corrida contra la 1.3.1044 (corrida.csv). El motor no se vuelve a correr.
import { INTENTS } from "./intenciones.ts";
import { leerCSV, escribirCSV } from "../comun/csv.ts";
import { juzgar } from "../comun/claves.ts";
const byId = new Map(INTENTS.map((i) => [i.id, i]));
const out = leerCSV(new URL("./corrida.csv", import.meta.url)).map((r) => {
  const it = byId.get(r.intencion)!;
  const j = juzgar(it.clave, r.kind, r.respuesta, { sinPeriodo: !!it.sinPeriodo });
  return { ...r, clave_v2: JSON.stringify(it.clave, (_, x) => (x instanceof RegExp ? `/${x.source}/i` : x)), clase_v1: r.clase, razon_v1: r.razon, clase: j.clase, razon: j.razon };
});
escribirCSV(new URL("./corrida-v2.csv", import.meta.url), out);
const c = (k: string) => out.filter((o) => o.clase === k).length;
console.log({ falso: c("falso"), acierto: c("acierto"), aviso: c("aviso-faltante"), desvio: c("desvio"), abst: c("abstencion"), vuelta: c("pregunta-de-vuelta"), otra: c("otra-pregunta"), abierta: c("abierta") });
