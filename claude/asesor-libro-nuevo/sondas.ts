/* SONDAS · fuera del conteo, hechas DESPUÉS de leer las respuestas del libro. Sirven para dos cosas:
 * saber si las formas de rango las rompe el borde o la forma misma (T7 no llevaba control en ellas), y reducir cada especie a su caso mínimo.
 * Cada lista es una sesión fresca; sus líneas van en cadena. */
import { writeFileSync } from "node:fs";
import { Caja, plano } from "./correr.ts";
import { LIBROS, libroDe } from "./libros.ts";
const D = "2026-12-17", N = "2026-11-18";
const S: [string, string, string, string[]][] = [
  // rangos lejos del borde de año y con todos los meses pasados
  ...["¿cuánto gasté desde septiembre?", "¿cuánto gasté de agosto a octubre?", "¿cuánto gasté en septiembre y octubre juntos?", "¿cuánto gasté en septiembre y octubre?", "¿cuánto gasté del 20 de septiembre al 5 de octubre?", "¿cuánto gasté del 5 al 12 de octubre?", "¿cuánto gasté el trimestre pasado?", "¿cuánto gasté en octubre del año pasado?", "¿cuánto gasté entre agosto y octubre?", "¿cuánto gasté en los últimos 10 días?", "¿cuánto gasté en despensa en los últimos 10 días?"].map((q) => ["rango sin borde", "N1", N, [q]] as [string, string, string, string[]]),
  ...["how much did I spend since September?", "how much did I spend from August to October?", "how much did I spend in September and October combined?", "how much did I spend from September 20 to October 5?", "how much did I spend from October 5 to 12?", "how much did I spend last quarter?", "how much did I spend in October of last year?", "how much did I spend in the last 3 months?", "how much did I spend in the past 3 months?", "how much did I spend in the last three months?", "how much did I spend over the last 3 months?", "how much came in in the last 3 months?", "how much did I spend in the last 10 days?"].map((q) => ["rango sin borde", "N4", N, [q]] as [string, string, string, string[]]),
  // el hilo de dos memorias
  ["hilo: elipsis de concepto y luego dos de mes", "N1", D, ["¿cuánto gasté en café este mes?", "¿y en despensa?", "¿y el mes pasado?", "¿y en octubre?"]],
  ["hilo: sin elipsis de concepto", "N1", D, ["¿cuánto gasté en café este mes?", "¿y el mes pasado?", "¿y en octubre?"]],
  ["hilo: elipsis de concepto y mes nombrado", "N1", D, ["¿cuánto gasté en café este mes?", "¿y en despensa?", "¿y en octubre?"]],
  ["hilo: en inglés", "N4", D, ["how much did I spend on coffee this month?", "and on groceries?", "and in October?"]],
  // el mes pasado que resbala
  ["resbala", "N1", D, ["¿cuánto gasté en octubre?", "¿y el mes pasado?"]],
  ["resbala dos veces", "N1", D, ["¿cuánto gasté este mes?", "¿y el mes pasado?", "¿y el mes pasado?", "¿y el mes pasado?"]],
  ["resbala: pregunta entera en medio lo cura", "N1", D, ["¿cuánto gasté en octubre?", "¿cuánto gasté el mes pasado?"]],
  ["resbala en inglés", "N4", D, ["how much did I spend in October?", "and last month?"]],
  ["resbala: este mes", "N1", D, ["¿cuánto gasté en octubre?", "¿y este mes?"]],
  // concepto nuevo que pierde el mes
  ["pierde el mes", "N1", D, ["¿cuánto gasté en café en octubre?", "¿y en despensa?"]],
  ["pierde el mes", "N1", D, ["¿cuánto gasté en café en octubre?", "¿y en restaurante?"]],
  ["pierde el mes", "N1", D, ["¿cuánto gasté en despensa en octubre?", "¿y en café?"]],
  ["pierde el mes", "N1", D, ["¿cuánto gasté en despensa en octubre?", "¿y en gasolina?"]],
  ["pierde el mes", "N1", D, ["¿cuánto gasté en despensa en octubre?", "¿y en luz?"]],
  ["pierde el mes", "N4", D, ["how much did I spend on groceries in October?", "and on coffee?"]],
  ["pierde el mes", "N4", D, ["how much did I spend on groceries in October?", "and on gas?"]],
  // corregir la medida
  ["corregir medida", "N1", D, ["¿cuánto me entró este mes?", "no, perdón, lo que gasté"]],
  ["corregir medida, suelta", "N1", D, ["no, perdón, lo que gasté"]],
  ["corregir medida", "N4", D, ["how much came in this month?", "no, sorry, what I spent", "and last month?"]],
  ["actually", "N4", D, ["how much did I spend on coffee this month?", "actually in October"]],
  ["actually, sin memoria", "N4", D, ["actually in October"]],
  // el mudo que borra el hilo
  ["mudo que borra", "N1", D, ["¿cuánto gasté en café el mes pasado?", "¿cuál de los dos fue más?", "¿y este mes?"]],
  ["cortesía que no borra", "N1", D, ["¿cuánto gasté en café el mes pasado?", "a ver", "¿y este mes?"]],
  // actos y pregunta
  ["un acto y pregunta", "N1", D, ["gasté 230 en despensa. ¿cuánto llevo gastado este mes?"]],
  ["dos actos, sin pregunta", "N1", D, ["gasté 230 en despensa y me pagaron 1400 de salario"]],
  ["un ingreso y pregunta", "N1", D, ["me pagaron 1400 de salario. ¿cuánto llevo gastado este mes?"]],
  ["un préstamo y pregunta", "N1", D, ["le presté 230 a Ramiro. ¿cuánto llevo gastado este mes?"]],
  ["one act and question", "N4", D, ["spent 23 on groceries. How much have I spent this month?"]],
  ["one income and question", "N4", D, ["got paid 140 from freelance. How much have I spent this month?"]],
  // dictado
  ["cine", "N3", D, ["gasté 160 en cine"]], ["cine", "N3", D, ["pagué 160 de cine"]], ["cine", "N3", D, ["gasté 160 en el cine"]], ["cine", "N1", D, ["gasté 160 en cine"]],
  ["no perdón con comas", "N1", D, ["gasté 140, no, perdón, 160 en gasolina"]], ["digo con comas", "N1", D, ["gasté 140, digo, 160 en gasolina"]], ["quise decir", "N1", D, ["gasté 140 quise decir 160 en gasolina"]],
  ["olvídalo con coma", "N1", D, ["gasté 300 en despensa, no, olvídalo"]], ["mejor no", "N1", D, ["gasté 300 en despensa mejor no lo anotes"]], ["never mind", "N4", D, ["spent 300 on groceries, never mind"]],
  ["mil 200", "N1", D, ["gasté mil 200 en gasolina"]], ["mil doscientos", "N1", D, ["gasté mil doscientos en gasolina"]],
  ["a hundred and eighty", "N4", D, ["spent a hundred and eighty on gas"]], ["one hundred eighty", "N4", D, ["spent one hundred eighty on gas"]], ["forty five", "N4", D, ["spent forty five on gas"]],
  ["en A no en B, con comas", "N1", D, ["gasté 350 en internet, no, en ropa"]],
  // el otro del libro compartido
  ["la otra persona", "C1", D, ["¿cuánto gastó Tomás este mes?"]], ["la dueña por su nombre", "C1", D, ["¿cuánto gastó Julia este mes?"]], ["lo que anotó", "C1", D, ["¿cuánto anotó Tomás este mes?"]], ["quién lo anotó", "C1", D, ["¿quién anotó la despensa de este mes?"]],
  // futuro y planes
  ["enero, futuro", "N1", D, ["¿cuánto voy a gastar en enero?"]], ["enero, se me va a ir", "N1", D, ["¿cuánto se me va a ir en enero?"]], ["enero, lo que viene", "N1", D, ["¿cuánto voy a gastar el mes que viene?"]],
  ["meta y aporte", "N1", D, ["¿en cuántos meses junto 6000 si guardo 500 al mes?"]], ["meta para abril", "N1", D, ["necesito 900 para abril, ¿cuánto guardo al mes?"]], ["meta sin plazo", "N1", D, ["necesito 900, ¿cuánto guardo al mes?"]],
  ["recuérdame", "N1", D, ["recuérdame pagar 300 de despensa el 28"]], ["recuérdame mañana", "N1", D, ["recuérdame pagar 300 de despensa mañana"]],
  ["menos al mes", "N1", D, ["si gasto 300 menos al mes en despensa, ¿cuánto ahorro en un año?"]],
];
const out: string[] = [];
for (const [n, id, hoy, qs] of S) {
  const B = LIBROS.find((x) => x.id === id)!; const c = new Caja(libroDe(B, hoy, id[0] === "C" ? { firmas: true, pasivo: true } as any : undefined as any), B.lang, hoy, "completo");
  console.log(`## ${n} · ${id} · ${hoy}`);
  for (const q of qs) { const r: any = plano(c.turno(q)); out.push(JSON.stringify({ sonda: n, libro: id, hoy, q, ...r })); console.log("  ", q, "=>", `[${r.via}/${r.kind}]`, (r.v ?? r.q2 ?? "").slice(0, 170), r.drafts ? JSON.stringify(r.drafts.map((d: any) => [d.op, d.minor / 100, d.con, d.date])) : ""); }
}
writeFileSync(new URL("sondas-respuestas.jsonl", import.meta.url), out.join("\n") + "\n");
