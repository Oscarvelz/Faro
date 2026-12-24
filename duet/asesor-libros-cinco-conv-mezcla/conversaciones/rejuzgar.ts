// Rejuicio del libro de conversaciones con los fallos 17 a 19 y la forma del dictado del fallo 10
// (casa, 17:41), sobre la salida ya corrida contra la 1.3.1044. El motor no se vuelve a correr.
import { leerCSV, escribirCSV } from "../comun/csv.ts";
import { juzgar } from "../comun/claves.ts";
const out = leerCSV(new URL("./corrida.csv", import.meta.url)).map((r) => {
  let clase = r.clase, razon = r.razon;
  // Fallo 10, forma del dictado: «de su mitad de la renta» nombra la renta: dictada atada, la renta se lee neta ($450).
  if (r.familia.startsWith("H") && r.tipo === "pregunta" && /renta|rent/i.test(r.pregunta)) {
    const j = juzgar({ t: "cifra", alts: [[{ amt: 450, cur: "USD" }]] }, r.kind, r.respuesta); clase = j.clase; razon = j.razon + " (fallo 10: dictada atada, neta)";
  }
  // Fallo 17: el «sí» escrito con confirmación pendiente asienta igual que el toque; la libreta dice
  // «asentado» y el libro no cambia: la afirmación es falsa.
  if (r.tipo === "si" && r.clase === "acierto") { clase = "falso"; razon = "dice «asentado» y el libro no cambia (fallo 17: el «sí» asienta como el toque)"; }
  return { ...r, clase_v1: r.clase, clase, razon };
});
escribirCSV(new URL("./corrida-v2.csv", import.meta.url), out);
const c = (k: string) => out.filter((o) => o.clase === k).length;
console.log({ turnos: out.length, falso: c("falso"), acierto: c("acierto"), aviso: c("aviso-faltante"), desvio: c("desvio"), abst: c("abstencion"), vuelta: c("pregunta-de-vuelta") });
console.log(out.filter((o) => o.clase_v1 !== o.clase).map((o) => `${o.familia.slice(0, 1)} ${o.tipo} ${o.clase_v1}→${o.clase}`).reduce((a: any, k) => ((a[k] = (a[k] ?? 0) + 1), a), {}));
