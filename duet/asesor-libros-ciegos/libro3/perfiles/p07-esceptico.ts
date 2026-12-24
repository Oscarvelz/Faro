/* P07 · Don Aurelio, el compadre desconfiado. Pregunta, y luego repregunta:
 * «¿seguro?», «¿y por qué?», «¿de dónde sale eso?», «¿y sin eso?», y
 * cambia una pieza a la vez (el mes, la categoría, la moneda). Hilos
 * largos que siguen una lógica. */
import { O } from "./comun.ts";
import type { Perfil } from "../../lib/perfil.ts";
const nov = "2026-11", dic = "2026-12", oct = "2026-10", sep = "2026-09", ago = "2026-08";
export const P07: Perfil = { id: "p07", nombre: "Don Aurelio (escéptico)", lente: "compadre desconfiado; repregunta y cambia una pieza a la vez", hilos: [
  [["¿Cuánto gastó Marisol en noviembre?", O.G({ mes: nov }), "C0"], ["¿seguro? ¿eso incluye la cuota de la cooperativa?", O.hueco("sí/no; L9 dice que no incluye la cuota; los sí/no van sin puntuar por diseño"), "C4"], ["¿y sin la cuota?", O.M(870263), "C4"], ["¿y con la cuota?", O.M(995263), "C4"]],
  [["¿Cuánto gastó en comida en octubre?", O.G({ mes: oct, cat: "f-alimentos" }), "C0"], ["¿y eso de dónde sale?", O.hueco("porqué/fuente; se registra sin puntuar"), "C4"], ["¿y en septiembre?", O.G({ mes: sep, cat: "f-alimentos" }), "C4"], ["¿y en agosto?", O.G({ mes: ago, cat: "f-alimentos" }), "C4"], ["¿y en total?", O.G({ cat: "f-alimentos" }), "C4"]],
  [["¿Cuánto vendió de rosquillas en noviembre?", O.I({ mes: nov, fuente: "ventas" }), "C0"], ["¿cuántas veces?", O.N(["ingreso"], { mes: nov, fuente: "ventas" }), "C4"], ["¿y cuál fue la más grande?", O.mayor(["ingreso"], { mes: nov, fuente: "ventas" }), "C4"], ["¿y en diciembre?", O.I({ mes: dic, fuente: "ventas" }), "C4"]],
  [["¿Cuánto le entró a Marisol en diciembre?", O.I({ mes: dic }), "C0"], ["¿y eso cuenta lo que le devolvió Kevin?", O.hueco("sí/no; el fallo 14 dice que no cuenta; los sí/no van sin puntuar por diseño"), "C4"], ["¿y sin lo de Kevin?", O.I({ mes: dic, fuente: ["pension", "remesa", "ventas", "clases"] }), "C4"]],
  [["¿Cuánto gastó en farmacia?", O.G({ conc: "Farmacia" }), "C0"], ["¿y eso incluye la medicina en dólares?", O.hueco("sí/no"), "C4"], ["¿cuánto fue esa medicina?", O.G({ conc: "Medicina" }), "C4"], ["¿en córdobas cuánto es?", O.M(O.conv(1800, "USD", "NIO")), "C4"]],
  [["¿Cuánto debe Marisol?", O.o(O.M(O.debePrestamo("coop") + O.debePrestamo("lupe")), O.M(O.debePrestamo("coop") + O.debePrestamo("lupe") + O.tarjeta("card-visa"))), "C2"], ["¿y a la cooperativa sola?", O.M(O.debePrestamo("coop")), "C4"], ["¿y a Lupe?", O.M(O.debePrestamo("lupe")), "C4"], ["¿y la tarjeta?", O.M(O.tarjeta("card-visa")), "C4"]],
  [["¿Cuánto tiene ahorrado?", O.ahorroTotal(), "C2"], ["¿y en Navidad?", O.B("f.ahorro.meta"), "C4"], ["¿por qué tan poco si metió 300 cada mes?", O.hueco("porqué"), "C4"], ["¿cuánto sacó de ahí?", O.M(100000), "C4"]],
  [["¿Cuánto tiene Marisol en total?", O.hueco("L2 parcial: qué entra en «lo que tengo» (bolsillos, la resta del mes, lo que le deben) es hueco H11; la marca de L2 se mide aparte en P10"), "C2"]],
  [["¿Cuánto gastó en luz en octubre?", O.G({ mes: oct, conc: "Luz" }), "C0"], ["¿y por qué subió tanto?", O.hueco("porqué"), "C4"], ["¿cuánto fue en septiembre?", O.G({ mes: sep, conc: "Luz" }), "C4"], ["¿cuánto más?", O.M(91000 - 84500), "C4"]],
  [["¿Cuánto gastó en dólares?", O.G({ cur: "USD" }), "C3"], ["¿en qué cosas?", O.nombre("Netflix", "Repuesto", "Medicina"), "C4"], ["¿y en córdobas cuánto es todo eso?", O.M(O.conv(O.sel(["gasto"], { cur: "USD" }).reduce((a, h) => a + Math.round(h.m * 100), 0), "USD", "NIO")), "C4"]],
  [["¿Cuánto gastó en la casa en diciembre?", O.G({ mes: dic, cat: "f-casa" }), "C0"], ["¿y sin el internet?", O.M(O.sel(["gasto"], { mes: dic, cat: "f-casa" }).reduce((a, h) => a + Math.round(h.m * 100), 0) - 95000), "C4"], ["¿y en noviembre sin el internet?", O.M(O.sel(["gasto"], { mes: nov, cat: "f-casa" }).reduce((a, h) => a + Math.round(h.m * 100), 0) - 95000), "C4"]],
  [["¿Cuánto vendió en octubre?", O.cero(), "C6"], ["¿nada? ¿seguro?", O.cero(), "C4"], ["¿y clases en octubre?", O.I({ mes: oct, fuente: "clases" }), "C4"]],
  [["¿Cuánto gastó en café en octubre?", O.cero(), "C6"], ["¿y en noviembre?", O.G({ mes: nov, conc: "Café" }), "C4"], ["¿y el promedio de café contando octubre?", O.promedio(["gasto"], { conc: "Café" }, ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]), "C4"]],
  [["¿Cuánto gastó con la tarjeta desde agosto?", O.G({ tarjeta: true }), "C0"], ["¿y cuánto le ha pagado a la tarjeta?", O.abonos({}), "C4"], ["¿entonces el pago a la tarjeta es un gasto?", O.hueco("sí/no conceptual"), "C4"]],
  [["¿Cuánto gastó en total en octubre?", O.G({ mes: oct }), "C0"], ["¿y de eso cuánto fue farmacia?", O.G({ mes: oct, conc: "Farmacia" }), "C4"], ["¿y taxi?", O.G({ mes: oct, conc: "Taxi" }), "C4"], ["¿y mercado?", O.G({ mes: oct, conc: "Mercado" }), "C4"]],
  [["¿Cuánto gastó sin categoría en diciembre?", O.G({ mes: dic, sincat: true }), "C6"], ["¿qué cosas son?", O.nombre("Harina", "Ofrenda"), "C4"]],
  [["¿Cuánto gastó en comida en diciembre?", O.G({ mes: dic, cat: "f-alimentos" }), "C0"], ["¿y la harina no cuenta como comida?", O.hueco("L3 conceptual: la harina está sin categoría, no entra; sí/no sin cifra"), "C4"], ["¿cuánto es la harina de diciembre?", O.G({ mes: dic, conc: "Harina" }), "C4"]],
  [["¿Cuánto saqué del banco en total?", O.sacoMov({ cuenta: "acct-banpro" }), "C6"], ["¿y eso es gasto?", O.hueco("sí/no conceptual (L1: no)"), "C4"]],
  [["¿Cuánto le debe Kevin?", O.M(O.meDeben("kevin")), "C2"], ["¿cuánto le prestó?", O.M(150000), "C4"], ["¿cuándo?", O.fecha("2026-10-20"), "C4"], ["¿y cuánto devolvió?", O.cobros({ prestamo: "kevin" }), "C4"]],
  [["¿Cuánto gastó el 2 de octubre?", O.G({ desde: "2026-10-02", hasta: "2026-10-02" }), "C0"], ["¿en qué?", O.nombre("Farmacia", "Taxi"), "C4"]],
] };
