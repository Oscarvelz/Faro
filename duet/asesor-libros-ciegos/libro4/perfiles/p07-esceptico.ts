/* P07 · Keisha, la novia de Danny, que no se cree nada a la primera.
 * Inglés, repregunta y cambia una pieza a la vez; hilos largos. */
import { O, jul, ago, sep, oct, nov, dic, TODO, U3 } from "./comun.ts";
import type { Perfil } from "../../lib/perfil.ts";
const sumG = (f: Parameters<typeof O.sel>[1]) => O.sel(["gasto"], f).reduce((a, h) => a + Math.round(h.m * 100), 0);
export const P07: Perfil = { id: "p07", nombre: "Keisha (escéptica)", lente: "novia desconfiada; inglés; repregunta, una pieza a la vez", hilos: [
  [["how much did Danny make in november", O.I({ mes: nov }), "C0"], ["does that include Marco's rent money?", O.hueco("sí/no sobre H16"), "C4"], ["ok and without Marco's money?", O.M((O.suma(O.sel(["ingreso"], { mes: nov }))[0]!.minor) - 70000), "C4"], ["and only drivenow?", O.I({ mes: nov, fuente: "plataforma" }), "C4"]],
  [["how much did he spend on gas", O.G({ conc: "Shell" }), "C0"], ["since when?", O.hueco("pregunta de alcance; se registra sin puntuar"), "C4"], ["just november", O.G({ conc: "Shell", mes: nov }), "C4"], ["and october, when the car was in the shop?", O.G({ conc: "Shell", mes: oct }), "C4"]],
  [["how much did the car repairs cost in october", O.G({ mes: oct, cat: "v-transporte/v.transporte.mantenimiento" }), "C0"], ["the brakes alone?", O.G({ conc: "Brake" }), "C4"], ["and the alternator?", O.G({ conc: "Alternator" }), "C4"], ["and he made nothing from drivenow that month?", O.cero(), "C4"], ["so what did he make in october?", O.I({ mes: oct }), "C4"]],
  [["how much does he owe", O.o(O.M(O.debePrestamo("onemain") + O.debePrestamo("rafa")), O.M(O.debePrestamo("onemain") + O.debePrestamo("rafa") + O.tarjeta("card-discover"))), "C2"], ["just onemain?", O.M(O.debePrestamo("onemain")), "C4"], ["just his uncle?", O.M(O.debePrestamo("rafa")), "C4"], ["and the card?", O.M(O.tarjeta("card-discover")), "C4"]],
  [["how much did he save", O.o(O.ahorroTotal(), O.M(O.bolsillo("f.ahorro.emergencia") + 75000)), "C2"], ["in ally?", O.mov({ hacia: "acct-ally" }), "C4"], ["in the emergency fund?", O.B("f.ahorro.emergencia"), "C4"]],
  [["how much did he send his mom", O.G({ persona: "Mom" }), "C0"], ["in december?", O.G({ persona: "Mom", mes: dic }), "C4"], ["why more in december?", O.hueco("porqué"), "C4"], ["how much extra?", O.M(10000), "C4"]],
  [["how much did he spend eating out in november", O.G({ mes: nov, cat: "v-entretenimiento/v.entretenimiento.restaurantes" }), "C0"], ["is that the pappasitos thanksgiving thing?", O.G({ mes: nov, conc: "Pappasito" }), "C4"], ["and taco cabana?", O.G({ mes: nov, conc: "Taco Cabana" }), "C4"]],
  [["how much did he spend in december", O.G({ mes: dic }), "C0"], ["without rent?", O.o(O.M(sumG({ mes: dic }) - 140000), O.M(sumG({ mes: dic }) + 38000 - 140000)), "C4"], ["and without rent and insurance?", O.o(O.M(sumG({ mes: dic }) - 140000 - 16500), O.M(sumG({ mes: dic }) + 38000 - 140000 - 16500)), "C4"]],
  [["how much did he make in tips", O.I({ fuente: "propinas" }), "C0"], ["is that real or estimated?", O.hueco("sí/no"), "C4"], ["how much in december", O.I({ fuente: "propinas", mes: dic }), "C4"]],
  [["how much did he spend on groceries", O.G({ conc: "H-E-B" }), "C0"], ["that's since july?", O.hueco("sí/no"), "C4"], ["how much in october", O.G({ conc: "H-E-B", mes: oct }), "C4"], ["how many trips in october", O.N(["gasto"], { conc: "H-E-B", mes: oct }), "C4"]],
  [["how much did he make moving furniture", O.I({ fuente: "freelance" }), "C0"], ["in october alone?", O.I({ fuente: "freelance", mes: oct }), "C4"], ["how many jobs in october", O.N(["ingreso"], { fuente: "freelance", mes: oct }), "C4"]],
  [["how much did he pay onemain", O.pagos({ prestamo: "onemain" }), "C2"], ["how many payments", O.N(["pagoprest"], { prestamo: "onemain" }), "C4"], ["and how much is left", O.M(O.debePrestamo("onemain")), "C4"]],
  [["how much did he spend in july", O.G({ mes: jul }), "C0"], ["but he started on the 20th right? how much did he make in july", O.I({ mes: jul }), "C4"]],
  [["how much did he spend in september", O.G({ mes: sep }), "C0"], ["and in august", O.G({ mes: ago }), "C4"], ["which month was more", O.nombre("August", "agosto"), "C4"]],
  [["what does he spend on average per month", O.promedio(["gasto"], {}, TODO), "C1"], ["counting july?", O.hueco("sí/no sobre H14"), "C4"], ["and without july", O.promedio(["gasto"], {}, [ago, sep, oct, nov, dic]), "C4"]],
  [["how much did he spend on uncategorized stuff", O.G({ sincat: true }), "C6"], ["what kind of stuff", O.nombre("Car wash", "Venmo", "Parking ticket"), "C4"]],
  [["how much did he make in the last 3 months", O.I({ meses: U3 }), "C1"], ["does that include december?", O.hueco("sí/no sobre L4"), "C4"]],
] };
