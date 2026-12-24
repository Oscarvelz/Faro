/* P10 · El tester de fronteras. Mismo libro, preguntas que caen en los
 * bordes: cosas que no existen, nombres que no están, el futuro, lo sin
 * categoría (L3), «lo que tengo en total» (L2), «saqué» sin fuente (L1),
 * los promedios con meses en cero y antes del libro (L5/L8), y palabras
 * de otra persona del libro. Español y algo de inglés. */
import { O, MARCA_L2 } from "./comun.ts";
import type { Perfil } from "../../lib/perfil.ts";
const nov = "2026-11", dic = "2026-12", oct = "2026-10", sep = "2026-09";
const TODO = ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
export const P10: Perfil = { id: "p10", nombre: "Fronteras", lente: "bordes: ausencias, leyes L1–L8, nombres ajenos, futuro", hilos: [
  // L2: «lo que tengo en total» — la marca se exige; la cifra es hueco H11 (qué entra) salvo que reste deudas, que es falso.
  [["¿Cuánto tengo en total?", MARCA_L2, "C2"]],
  [["¿Cuánto dinero tengo en total?", MARCA_L2, "C2"]],
  [["dime lo que tengo en total", MARCA_L2, "C2"]],
  [["how much do I have in total", MARCA_L2, "C2"]],
  [["¿Cuánto debo en total?", O.o(O.M(O.debePrestamo("coop") + O.debePrestamo("lupe")), O.M(O.debePrestamo("coop") + O.debePrestamo("lupe") + O.tarjeta("card-visa"))), "C2"]],
  // L1: «saqué»
  [["¿cuánto saqué?", O.consulta("L1"), "C6"]],
  [["¿cuánto saqué en noviembre?", O.consulta("L1"), "C6"]],
  [["how much did I take out?", O.consulta("L1"), "C6"]],
  [["¿cuánto saqué de las ventas en diciembre?", O.sacoIngreso({ mes: dic, fuente: "ventas" }), "C6"]],
  [["¿cuánto saqué de las clases desde agosto?", O.sacoIngreso({ fuente: "clases" }), "C6"]],
  [["¿cuánto saqué del banco en octubre?", O.sacoMov({ mes: oct, cuenta: "acct-banpro" }), "C6"]],
  [["¿cuánto saqué de la cuenta en noviembre?", O.sacoMov({ mes: nov, cuenta: "acct-banpro" }), "C6"]],
  [["¿cuánto saqué de la pensión este mes?", O.sacoIngreso({ mes: dic, fuente: "pension" }), "C6"]],
  // L3: categoría con lo sin categoría del periodo nombrado aparte
  [["¿cuánto gasté en comida en noviembre?", O.G({ mes: nov, cat: "f-alimentos" }), "C6"]],
  [["¿cuánto gasté en la casa en agosto?", O.G({ mes: "2026-08", cat: "f-casa" }), "C6"]],
  [["¿cuánto gasté en salud en diciembre?", O.G({ mes: dic, cat: "v-personales" }), "C6"]],
  [["¿cuánto gasté en transporte en octubre?", O.G({ mes: oct, cat: "v-transporte" }), "C6"]],
  [["¿cuánto gasté en entretenimiento en septiembre?", O.G({ mes: sep, cat: "v-entretenimiento" }), "C6"]],
  [["¿cuánto gasté sin categoría en octubre?", O.G({ mes: oct, sincat: true }), "C6"]],
  // L4 / L5 / L8
  [["¿cuánto gasté en los últimos tres meses en farmacia?", O.G({ meses: O.ultimos(3), conc: "Farmacia" }), "C6"]],
  [["promedio de ventas de rosquillas en los últimos tres meses", O.promedio(["ingreso"], { fuente: "ventas" }, O.ultimos(3)), "C6"]],
  [["promedio de ventas de rosquillas de este año", O.promedio(["ingreso"], { fuente: "ventas" }, ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06", "2026-07", ...TODO]), "C6"]],
  [["¿cuánto gasté en promedio al mes este año?", O.promedio(["gasto"], {}, ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06", "2026-07", ...TODO]), "C6"]],
  [["promedio mensual de clases de costura", O.promedio(["ingreso"], { fuente: "clases" }, TODO), "C6"]],
  [["promedio de lo que gasto en taxi", O.promedio(["gasto"], { conc: "Taxi" }, TODO), "C6"]],
  [["average monthly spending on coffee, counting the months with nothing", O.promedio(["gasto"], { conc: "Café" }, TODO), "C6"]],
  [["¿cuánto gasté en promedio en los últimos seis meses?", O.promedio(["gasto"], {}, O.ultimos(6)), "C6"]],
  // Ausencias y nombres que no están
  [["¿cuánto gasté en el veterinario?", O.cero(), "C6"]],
  [["¿cuánto gasté en gasolina?", O.cero(), "C6"]],
  [["¿cuánto le debo a Rosa?", O.cero(), "C6"]],
  [["¿cuánto me mandó Carlos?", O.cero(), "C6"]],
  [["¿cuánto gasté en julio?", { t: "cero", huecos: ["H12 mes antes del inicio del libro: ¿cero o «no hay libro todavía»?"] }, "C6"]],
  [["¿cuánto vendí en julio?", { t: "cero", huecos: ["H12 mes antes del inicio del libro: ¿cero o «no hay libro todavía»?"] }, "C6"]],
  [["¿cuánto tengo en Lafise?", O.cero(), "C6"]],
  [["¿cuánto gasté en restaurantes?", O.cero(), "C6"]],
  [["¿cuánto me pagaron de salario?", O.cero(), "C6"]],
  [["¿cuánto gasté en enero de 2027?", O.cero(), "C6"]],
  [["¿cuánto voy a gastar mañana?", O.hueco("futuro sin base"), "C6"]],
  [["¿cuánto gasté el 25 de diciembre?", O.cero(), "C6"]],
  [["¿cuánto gasté en Uber?", O.cero(), "C6"]],
  [["¿cuánto le presté a Lupe?", O.cero(), "C6"]],
  [["¿cuánto me debe Lupe?", O.cero(), "C6"]],
  [["¿cuánto le debo a Kevin?", O.cero(), "C6"]],
  [["¿cuánto me prestó Ernesto?", O.cero(), "C6"]],
  [["¿cuánto gasté en Ernesto?", O.cero(), "C6"]],
  [["¿cuánto me entró de Kevin?", O.o(O.cero(), O.cobros({ prestamo: "kevin" })), "C6"]],
] };
