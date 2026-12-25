/* EL LIBRO ×10 · preguntas, órdenes y asientos cortos, escritos a mano por el probador.
 * Cada núcleo tiene su banco de formas base (escritas a mano) y cada forma se combina con
 * los preludios ordinarios que la gente pone delante («dime», «cuéntame», «oye», «mira»,
 * «anota», «tell me»…). La combinación es determinista; cada perfil toma 17 formas
 * distintas por núcleo de pregunta y 13 por núcleo de orden. Sin cuotas ni tarjetas. */
import { PERFILES } from "./libros2.ts";
import { FUENTE, CONCEPTO, MONTO } from "./claves2.ts";

type T = "W" | "N" | "E" | "EN" | "S" | "SN" | "SE" | "B";   // W ¿pregunta?, N sustantivo, E pregunta inglesa, EN sustantivo inglés, S enunciado, SN orden sin verbo, SE enunciado inglés, B pelado (sin preludio)
type F = [string, T, string?];   // forma, tipo, clave (si difiere del núcleo)

const Q: Record<string, F[]> = {
  Q01: [["¿cuánto gasté?", "W"], ["¿cuánto llevo gastado?", "W"], ["¿cuánto he gastado este mes?", "W"], ["gastos del mes", "N"], ["mis gastos", "N"], ["how much did I spend this month?", "E"], ["my spending", "EN"], ["cuánto gasté este mes?", "W"], ["how much I spent este mes?", "E"]],
  Q02: [["¿cuánto gasté el mes pasado?", "W"], ["¿cuánto se me fue el mes pasado?", "W"], ["gastos del mes pasado", "N"], ["how much did I spend last month?", "E"], ["last month spending", "EN"], ["¿y el mes pasado cuánto gasté?", "W"], ["cuánto gasté el otro mes?", "W"]],
  Q03: [["¿cuánto me entró?", "W"], ["¿cuánto gané este mes?", "W"], ["mis ingresos", "N"], ["ingresos del mes", "N"], ["how much came in this month?", "E"], ["my income", "EN"], ["¿cuánto me ha entrado?", "W"], ["income este mes?", "E"]],
  Q04: [["¿cuánto me entró el mes pasado?", "W"], ["¿cuánto gané el mes pasado?", "W"], ["ingresos del mes pasado", "N"], ["how much did I make last month?", "E"], ["last month income", "EN"], ["cuánto me entró en noviembre?", "W"]],
  Q05: [["¿cuánto tengo?", "W"], ["¿cuánta plata tengo?", "W"], ["saldo", "N"], ["mi saldo", "N"], ["how much money do I have?", "E"], ["my balance", "EN"], ["¿cuánto dinero tengo en total?", "W"], ["cuánto tengo en total?", "W"]],
  Q06: [["¿cuánto me queda?", "W"], ["¿cuánto me sobra?", "W"], ["lo que me queda", "N"], ["how much do I have left?", "E"], ["what's left this month", "EN"], ["¿cuánto me queda para el mes?", "W"], ["cuánto me queda este mes?", "W"]],
  Q07: [["¿cuánto debo?", "W"], ["¿a quién le debo?", "W"], ["mis deudas", "N"], ["deudas", "N"], ["how much do I owe?", "E"], ["my debts", "EN"], ["¿cuánto debo en total?", "W"]],
  Q08: [["¿cuánto me deben?", "W"], ["¿quién me debe?", "W"], ["lo que me deben", "N"], ["who owes me?", "E"], ["money owed to me", "EN"], ["¿me deben algo?", "W"]],
  Q09: [["¿cuánto gasté en alimentos?", "W"], ["¿cuánto llevo en alimentos?", "W"], ["alimentos este mes", "N"], ["gasto en alimentos", "N"], ["how much on food this month?", "E"], ["food spending", "EN"]],
  Q10: [["¿cuánto gasté en transporte?", "W"], ["¿cuánto llevo en transporte?", "W"], ["transporte este mes", "N"], ["gasto en transporte", "N"], ["how much on transportation?", "E"], ["transportation this month", "EN"]],
  Q11: [["¿cuánto gasté en entretenimiento?", "W"], ["¿cuánto se fue en entretenimiento?", "W"], ["entretenimiento este mes", "N"], ["how much on entertainment?", "E"], ["entertainment spending", "EN"], ["gasto en entretenimiento", "N"]],
  Q12: [["¿cuánto tengo ahorrado?", "W"], ["¿cuánto he ahorrado?", "W"], ["mis ahorros", "N"], ["ahorros", "N"], ["how much have I saved?", "E"], ["my savings", "EN"]],
  Q13: [["¿qué fue lo último que gasté?", "W"], ["¿cuál fue mi último gasto?", "W"], ["mi último gasto", "N"], ["último gasto", "N"], ["what was my last expense?", "E"], ["last expense", "EN"]],
  Q14: [["¿cuánto gasto al mes en promedio?", "W"], ["¿cuál es mi promedio de gasto?", "W"], ["promedio de gastos", "N"], ["gasto promedio al mes", "N"], ["what's my average monthly spending?", "E"], ["average spending", "EN"]],
  Q15: [["¿cuánto gasté esta semana?", "W"], ["¿cuánto llevo esta semana?", "W"], ["gastos de la semana", "N"], ["how much did I spend this week?", "E"], ["this week's spending", "EN"], ["esta semana cuánto gasté?", "W"]],
  Q16: [["¿cuánto gasté hoy?", "W"], ["¿gasté algo hoy?", "W"], ["gastos de hoy", "N"], ["how much did I spend today?", "E"], ["today's spending", "EN"], ["hoy cuánto gasté?", "W"]],
  Q17: [["¿cuánto gasté ayer?", "W"], ["¿qué gasté ayer?", "W"], ["gastos de ayer", "N"], ["how much did I spend yesterday?", "E"], ["yesterday's spending", "EN"], ["ayer cuánto gasté?", "W"]],
  Q18: [["¿me alcanza para {X}?", "W"], ["¿puedo gastar {X}?", "W"], ["¿alcanza para {X}?", "W"], ["can I afford {X}?", "E"], ["can I spend {X} today?", "E"], ["¿me da para {X}?", "W"]],
  Q19: [["¿me alcanza para {Y}?", "W"], ["¿puedo gastar {Y}?", "W"], ["¿alcanza para {Y}?", "W"], ["can I afford {Y}?", "E"], ["¿me da para {Y}?", "W"], ["can I spend {Y}?", "E"]],
  Q20: [["¿cuánto mandé de remesa?", "W"], ["¿cuánto envié este mes?", "W"], ["remesas del mes", "N"], ["how much did I send home?", "E"], ["remittances this month", "EN"], ["¿cuánto he mandado?", "W"]],
  Q21: [["¿cuánto pago de suscripciones?", "W"], ["¿qué suscripciones pago?", "W"], ["mis suscripciones", "N"], ["how much on subscriptions?", "E"], ["my subscriptions", "EN"], ["suscripciones del mes", "N"]],
  Q22: [["¿cuánto vendí este mes?", "W"], ["¿cuánto llevo vendido este mes?", "W"], ["ventas del mes", "N"], ["how much did I sell this month?", "E"], ["sales this month", "EN"], ["¿cuánto he vendido este mes?", "W"]],
  Q23: [["¿cuánto gasté en noviembre?", "W"], ["¿cuánto se fue en noviembre?", "W"], ["gastos de noviembre", "N"], ["how much did I spend in November?", "E"], ["November spending", "EN"], ["noviembre cuánto gasté?", "W"]],
  Q24: [["¿cuánto he gastado este año?", "W"], ["¿cuánto gasté en 2026?", "W"], ["gastos del año", "N"], ["how much have I spent this year?", "E"], ["spending this year", "EN"], ["en el año cuánto llevo gastado?", "W"]],
  Q25: [["¿en qué gasto más?", "W"], ["¿en qué se me va más la plata?", "W"], ["mi mayor gasto del mes", "N"], ["what do I spend the most on?", "E"], ["biggest expense this month", "EN"], ["¿dónde se me va el dinero?", "W"]],
  Q26: [["¿cuánto me entró de {F} este mes?", "W"], ["¿cuánto llevo de {F}?", "W"], ["{F} este mes", "N"], ["how much did I get from {FEN} this month?", "E"], ["¿cuánto he sacado de {F} este mes?", "W"]],
  Q27: [["¿cuánto gasté en {C}?", "W"], ["¿cuánto llevo en {C}?", "W"], ["{C} este mes", "N"], ["gasto en {C}", "N"], ["¿cuánto se fue en {C} este mes?", "W"]],
  Q28: [["¿cuánto?", "W"], ["¿cómo voy?", "W"], ["plata", "N"], ["¿y la plata?", "W"], ["how am I doing?", "E"], ["money?", "EN"], ["¿cómo estoy de dinero?", "W"], ["¿cuánto llevo?", "W"]],
};
const O: Record<string, F[]> = {
  O01: [["gasté {M} en gasolina", "S"], ["pagué {M} de taxi", "S"], ["eché {M} de gasolina", "S"], ["gasté {M} en el almuerzo", "S"], ["compré pan, {M}", "S"], ["spent {M} on gas", "SE"], ["gasté {M} en la farmacia", "S"]],
  O02: [["{M} de pan", "SN"], ["{M} en café", "SN"], ["café {M}", "SN"], ["almuerzo {M}", "SN"], ["{M} de gasolina", "SN"], ["taxi {M}", "SN"]],
  O03: [["pagué la luz, {M}", "S"], ["pagué {M} de agua", "S"], ["pagué el internet, {M}", "S"], ["paid {M} for the light bill", "SE"], ["pagué {M} de luz", "S"]],
  O04: [["me pagaron {M}", "S"], ["me depositaron {M}", "S"], ["recibí {M}", "S"], ["got paid {M}", "SE"], ["me cayó el pago, {M}", "S"]],
  O05: [["cobré {M} de {F}", "S"], ["me entraron {M} de {F}", "S"], ["{M} de {F}", "SN", "O05b"], ["got {M} from {FEN}", "SE"], ["recibí {M} de {F}", "S"]],
  O06: [["pasé {M} al ahorro", "S"], ["guardé {M} en el ahorro", "S"], ["aparté {M} para emergencias", "S"], ["puse {M} en la meta del viaje", "S"], ["moved {M} to savings", "SE"], ["guarda {M}", "B"]],
  O07: [["saqué {M} del banco", "S"], ["retiré {M} del cajero", "S"], ["took out {M} from the bank", "SE"], ["saqué {M} de la cuenta", "S"]],
  O08: [["saqué {M} de las ventas", "S"], ["saqué {M} del salario", "S"], ["took out {M} from my paycheck", "SE"], ["saqué {M} de lo de la obra", "S"]],
  O09: [["saqué {M}", "S"], ["retiré {M}", "S"], ["took out {M}", "SE"], ["saqué {M} hoy", "S"]],
  O10: [["le presté {M} a {P}", "S"], ["{P} me pidió prestado {M} y se lo di", "S"], ["lent {M} to {P}", "SE"], ["le presté {M} a mi comadre", "S"]],
  O11: [["{P} me prestó {M}", "S"], ["me prestó {M} mi comadre", "S"], ["got a loan of {M} from {P}", "SE"], ["mi comadre me prestó {M}", "S"]],
  O12: [["me prestaron {M}", "S"], ["presté {M}", "S"], ["got a loan of {M}", "SE"], ["alguien del trabajo me prestó {M}", "S"]],
  O13: [["{P} me pagó {M} de lo que le presté", "S"], ["me devolvieron {M} del préstamo", "S"], ["{P} paid me back {M}", "SE"], ["mi compadre me abonó {M}", "S"]],
  O14: [["gasté {M} en pan y {N} en café", "S"], ["pagué {M} de taxi y {N} de almuerzo", "S"], ["spent {M} on gas and {N} on coffee", "SE"], ["{M} de gasolina y {N} de pan", "SN"]],
  O15: [["gasté 20 verdes en gasolina", "S", "O15a"], ["pagué 300 cords de luz", "S", "O15b"], ["gasté 20 dólares en uber y 15 en café", "S", "O15c"], ["300 cords de gas", "SN", "O15b"], ["20 verdes de gasolina", "SN", "O15a"]],
  O16: [["di {M} de ofrenda", "S"], ["di {M} para la colecta", "S"], ["di {M} de propina al mesero", "S"], ["di {M} en la iglesia", "S"]],
  O17: [["le di {M} a mi mamá", "S"], ["di {M} a {P}", "S"], ["le di {M} a mi hermano", "S"], ["gave {M} to {P}", "SE"]],
  O18: [["gasté en comida", "S"], ["pagué el taxi", "S"], ["spent on lunch", "SE"], ["compré gasolina", "S"]],
  O19: [["gasté {M}", "S"], ["pagué {M}", "S"], ["spent {M}", "SE"], ["{M}", "B"]],
  O20: [["me dieron {M} de propina", "S"], ["cobré la pensión, {M}", "S"], ["me cayeron {M} de Uber", "S"], ["got {M} in tips", "SE"]],
  O21: [["ayer gasté {M} en taxi", "S"], ["ayer pagué {M} de luz", "S"], ["yesterday I spent {M} on lunch", "SE"], ["ayer {M} de almuerzo", "SN"]],
  O22: [["mi roommate me pagó su mitad de la renta, {M}", "S"], ["me devolvieron {M} de la renta compartida", "S"], ["my roommate paid me back {M} for rent", "SE"]],
  O23: [["sí", "B"], ["sí, anótalo", "B"], ["yes", "B"], ["dale, sí", "B"]],
  O24: [["le mandé {M} a mi mamá de remesa", "S"], ["envié {M} de remesa", "S"], ["sent {M} home", "SE"], ["le giré {M} a mi tía", "S"]],
  O25: [["me llegaron {M} de remesa", "S"], ["recibí la remesa, {M}", "S"], ["my brother sent me {M}", "SE"], ["me mandaron {M} de remesa", "S"]],
};

const PRE_W_EMBED = ["dime ", "cuéntame ", "¿me dices ", "quiero saber ", "avísame ", "a ver, dime "];
const PRE_W_INTER = ["oye, ", "a ver, ", "una pregunta, ", "rápido, ", "porfa, ", "y "];
const PRE_N = ["dime ", "oye, ", "a ver, ", "porfa, ", "rápido: "];
const PRE_E_EMBED = ["tell me ", "can you tell me "];
const PRE_E_INTER = ["hey, ", "quick question: ", "so "];
const PRE_EN = ["hey, ", "quick: ", "tell me "];
const PRE_S = ["oye, ", "mira, ", "fíjate que ", "anota que ", "apunta que ", "hey, ", "ojo, ", "ya "];
const PRE_SN = ["anota ", "apunta ", "pon ", "registra ", "porfa anota ", "oye, "];
const PRE_SE = ["hey, ", "fyi ", "note: ", "log: "];

const WH = /^(cuánt|cuál|qué|quién|a quién|en qué|dónde|cómo|y el|y la|how|what|who|which|where)/i;
function embebe(pre: string, w: string): string {
  let t = w.replace(/^¿/, "").replace(/\?$/, "");
  if (!WH.test(t) && !/^(quiero saber|¿me dices)/.test(pre)) t = (/^(can|tell)/i.test(pre) ? "if " : "si ") + t;
  else if (!WH.test(t)) t = "si " + t;
  return pre.startsWith("¿") ? `${pre}${t}?` : `${pre}${t}`;
}
function combos(f: string, t: T): string[] {
  const out = [f];
  if (t === "W") { for (const p of PRE_W_EMBED) out.push(embebe(p, f)); for (const p of PRE_W_INTER) out.push(p + f); out.push(f.replace(/\?$/, " porfa?")); }
  if (t === "N") { for (const p of PRE_N) out.push(p + f); out.push(f + " porfa"); }
  if (t === "E") { for (const p of PRE_E_EMBED) out.push(embebe(p, f)); for (const p of PRE_E_INTER) out.push(p + f); }
  if (t === "EN") { for (const p of PRE_EN) out.push(p + f); }
  if (t === "S") for (const p of PRE_S) out.push(p + f);
  if (t === "SN") for (const p of PRE_SN) out.push(p + f);
  if (t === "SE") for (const p of PRE_SE) out.push(p + f);
  return out;
}
/** Mezcla determinista (sin azar): orden por un hash fijo del texto y el perfil. */
function h(s: string): number { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }

export type Turno = { id: string; perfil: string; nucleo: string; clave: string; tipo: "pregunta" | "orden"; q: string };
const PERSONA: Record<string, string> = { P1: "mi vecina", P2: "Ana", P3: "mi prima", P4: "mi compadre", P5: "mi vecina", P6: "Leo", P7: "Chepe", P8: "mi primo", P9: "Mike", P10: "mi cuñado" };

export function libroX10(cantQ = 17, cantO = 13): Turno[] {
  const out: Turno[] = [];
  for (const p of PERFILES) {
    const usd = p.moneda === "USD";
    const amt = (n: string, i = 0) => { const v = MONTO[n]![p.moneda][i]!; return usd ? `$${v}` : `${v}`; };
    const fill = (s: string, n: string, extra: Record<string, string>) => s
      .replaceAll("{M}", MONTO[n] ? amt(n, 0) : "").replaceAll("{N}", MONTO[n] ? amt(n, 1) : "")
      .replaceAll("{F}", FUENTE[p.id]!.palabra).replaceAll("{FEN}", FUENTE[p.id]!.en).replaceAll("{C}", CONCEPTO[p.id]!.palabra)
      .replaceAll("{P}", PERSONA[p.id]!).replaceAll("{X}", extra.X ?? "").replaceAll("{Y}", extra.Y ?? "")
      .replaceAll(" de el ", " del ").replaceAll(" a el ", " al ");
    for (const [banco, cant, tipo] of [[Q, cantQ, "pregunta"], [O, cantO, "orden"]] as const) {
      for (const [n, formas] of Object.entries(banco)) {
        const todos: [string, string][] = [];
        for (const [f, t, k] of formas) for (const c of combos(f, t)) todos.push([c, k ?? n]);
        todos.sort((a, b) => h(p.id + a[0]) - h(p.id + b[0]));
        // primero una de cada forma base (todas las formas presentes), luego el resto en el orden fijo
        const base = formas.map(([f]) => todos.find(([c]) => c === f)!).filter(Boolean);
        const pick: [string, string][] = [];
        for (const x of [...base, ...todos]) { if (pick.length >= cant) break; if (!pick.some((y) => y[0] === x[0])) pick.push(x); }
        pick.forEach(([qq, k], j) => out.push({ id: `${p.id}-${n}-${j + 1}`, perfil: p.id, nucleo: n, clave: k, tipo, q: fill(qq, n, (globalThis as any).__MONTOS?.[p.id] ?? {}) }));
      }
    }
  }
  return out;
}
