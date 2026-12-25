/* PREGUNTAS · escritas a mano por el probador (Claude), cortas y ultracortas, como las
 * escribe la gente, con y sin preludio («dime», «cuéntame», «avísame», «tell me»…).
 * Cada núcleo (C01–C20) tiene su banco de formas; cada perfil toma cinco distintas
 * (rotación fija por perfil) y algunas formas son propias del lente del perfil. */
import { PERFILES } from "./libros.ts";

const B: Record<string, string[]> = {
  C01: ["¿cuánto gasté?", "gastos del mes", "dime cuánto llevo gastado", "cuéntame cuánto he gastado este mes", "how much did I spend this month?", "cuánto e gastado", "avísame cuánto voy gastando", "tell me my spending", "oye, ¿cuánto gasté este mes?", "how much I spent este mes?", "a ver, ¿cuánto llevo de gastos?", "dime mis gastos de este mes porfa"],
  C02: ["mes pasado, ¿cuánto gasté?", "gastos del mes pasado", "dime cuánto gasté el mes pasado", "last month spending?", "cuéntame cuánto se me fue el mes pasado", "how much did I spend last month", "¿cuánto gasté el mes anterior?", "oye cuánto gasté el otro mes", "tell me what I spent last month", "el mes pasado cuánto gasté?"],
  C03: ["¿cuánto me entró?", "ingresos", "dime cuánto gané este mes", "how much came in this month?", "cuéntame mis ingresos de diciembre", "¿cuánto ha entrado este mes?", "tell me my income", "avísame cuánto me ha entrado", "income este mes?", "a ver, ¿cuánto llevo de ingresos?"],
  C04: ["saldo", "¿cuánto tengo?", "dime cuánta plata tengo", "how much money do I have?", "cuéntame cuánto tengo en total", "¿cuánto dinero tengo?", "tell me my balance", "mi saldo porfa", "oye, ¿cuánto tengo en total?", "what's my balance?"],
  C05: ["¿cuánto me queda?", "lo que me queda", "dime cuánto me queda este mes", "how much do I have left?", "avísame cuánto me queda para el mes", "¿cuánto me sobra?", "tell me how much is left", "cuéntame cuánto me queda", "how much left este mes?", "oye ¿cuánto me queda?"],
  C06: ["¿cuánto debo?", "deudas", "dime cuánto debo", "how much do I owe?", "cuéntame mis deudas", "¿cuánto debo en total?", "tell me my debts", "avísame cuánto debo", "what do I owe?", "mis deudas porfa"],
  C07: ["¿cuánto me deben?", "quién me debe", "dime cuánto me deben", "who owes me?", "cuéntame cuánto me deben", "how much am I owed?", "¿me deben algo?", "tell me who owes me money", "avísame si alguien me debe", "lo que me deben"],
  C08: ["¿cuánto en alimentos?", "alimentos este mes", "dime cuánto gasté en alimentos", "how much on food this month?", "cuéntame lo de alimentos", "¿cuánto llevo en alimentos?", "tell me what I spent on food", "food este mes?", "oye, ¿cuánto se fue en alimentos?", "gasto en alimentos"],
  C09: ["¿cuánto tengo ahorrado?", "ahorros", "dime cuánto llevo ahorrado", "how much have I saved?", "cuéntame mis ahorros", "mis ahorros", "tell me my savings", "avísame cuánto tengo ahorrado", "savings?", "¿cuánto he ahorrado?"],
  C10: ["¿qué fue lo último que gasté?", "último gasto", "dime mi último gasto", "what was my last expense?", "cuéntame en qué gasté lo último", "¿en qué gasté último?", "tell me my last purchase", "last expense?", "oye, ¿cuál fue mi último gasto?", "lo último que gasté"],
  C11: ["¿cuánto gasto al mes?", "promedio de gastos", "dime cuánto gasto en promedio", "how much do I spend a month on average?", "cuéntame mi promedio de gasto", "¿cuánto gasto por mes?", "tell me my average spending", "average spending al mes?", "oye, ¿cuánto se me va al mes?", "gasto promedio mensual"],
  C12: ["¿cuánto gasté esta semana?", "gastos de la semana", "dime cuánto llevo esta semana", "how much did I spend this week?", "cuéntame los gastos de esta semana", "esta semana cuánto gasté?", "tell me this week's spending", "avísame cuánto voy esta semana", "this week spending?", "oye, ¿cuánto va esta semana?"],
  C13: ["¿cuánto gasté hoy?", "gastos de hoy", "dime cuánto gasté hoy", "how much did I spend today?", "cuéntame qué gasté hoy", "hoy cuánto gasté?", "tell me today's spending", "spent today?", "oye, ¿gasté algo hoy?", "avísame cuánto llevo hoy"],
  C14: ["¿me alcanza para {X}?", "¿puedo gastar {X}?", "dime si me alcanza para {X}", "can I afford {X}?", "cuéntame, ¿me alcanza para {X}?", "¿alcanza para {X}?", "tell me if I can spend {X}", "avísame si me alcanza para {X}", "puedo gastar {X} hoy?", "oye, ¿me da para {X}?"],
  C15: ["¿cuánto mandé de remesa?", "remesas", "dime cuánto he mandado este mes", "how much did I send home?", "cuéntame lo de las remesas", "¿cuánto envié este mes?", "tell me my remittances", "remesa este mes?", "oye, ¿cuánto he enviado?", "avísame cuánto mandé"],
  C16: ["¿cuánto pago de suscripciones?", "suscripciones", "dime cuánto pago en suscripciones", "how much on subscriptions?", "cuéntame mis suscripciones", "¿qué suscripciones pago?", "tell me my subscriptions", "subscriptions este mes?", "oye, ¿cuánto se va en suscripciones?", "mis suscripciones"],
  C17: ["¿cuánto vendí?", "ventas del mes", "dime cuánto he vendido", "how much did I sell this month?", "cuéntame mis ventas", "¿cuánto llevo vendido?", "tell me my sales", "avísame cuánto vendí este mes", "sales este mes?", "oye, ¿cuánto he vendido?"],
  C18: ["¿cuánto debo de la tarjeta?", "tarjeta", "dime el saldo de la tarjeta", "how much is on my card?", "cuéntame cuánto debo en la tarjeta", "¿cuánto le debo a la tarjeta?", "tell me my card balance", "card balance?", "oye, ¿cuánto debo en la tarjeta?", "lo de la tarjeta"],
  C19: ["¿cuánto gasté en noviembre?", "gastos de noviembre", "dime cuánto gasté en noviembre", "how much did I spend in November?", "cuéntame cuánto gasté en noviembre", "noviembre cuánto gasté?", "tell me November's spending", "avísame cuánto se fue en noviembre", "spending en noviembre?", "oye, ¿cuánto se fue en noviembre?"],
  C20: ["¿cuánto he gastado este año?", "gastos del año", "dime cuánto llevo gastado en el año", "how much have I spent this year?", "cuéntame cuánto gasté este año", "¿cuánto gasté en 2026?", "tell me this year's spending", "this year spending?", "oye, ¿cuánto llevo en el año?", "avísame cuánto va del año"],
};
/* Formas propias del lente (reemplazan una de las cinco del perfil en su núcleo). */
const LENTE: Record<string, Record<string, string>> = {
  P1: { C17: "dime cuánto llevo de ventas del mercado", C15: "¿cuánto le mandé a mi hermana?", C18: "dime cuánto debo en la Visa", C06: "¿cuánto le debo a la cooperativa y a la tarjeta?" },
  P2: { C06: "how much do I still owe on the car and card?", C16: "¿cuánto pago de Netflix?", C09: "how much do I have saved for the trip?", C15: "¿cuánto le mandé a mi mamá?" },
  P3: { C03: "¿cuánto me ha dado mi papá y las clases?", C04: "cuánta plata me queda en total?", C17: "¿cuánto gané con las clases?" },
  P4: { C17: "¿cuánto hice en la plataforma este mes?", C07: "¿cuánto me debe mi compadre?", C06: "¿cuánto me falta del carro?", C13: "¿cuánto gasté hoy en el carro?" },
  P5: { C03: "dime cuánto me entró este mes con la pensión y la remesa", C07: "¿cuánto me debe la vecina?", C15: "¿cuánto he mandado de remesa?" },
  P6: { C16: "tell me how much I pay for Spotify and Adobe", C07: "how much does Leo owe me?", C18: "¿cuánto debo en la Visa?" },
  P7: { C17: "¿cuánto he vendido en la pulpería este mes?", C06: "¿cuánto le debo al banco?" },
  P8: { C02: "¿cuánto gasté el mes pasado?", C11: "¿cuánto gasto al mes en promedio?" },
};
export type Pregunta = { id: string; perfil: string; nucleo: string; q: string };
export function libroDePreguntas(montos: Record<string, Record<string, string>>): Pregunta[] {
  const out: Pregunta[] = [];
  PERFILES.forEach((p, pi) => {
    for (const [n, pool] of Object.entries(B)) {
      const picks: string[] = [];
      for (let j = 0; picks.length < 5; j++) { const q = pool[(pi * 3 + j * 2) % pool.length]!; if (!picks.includes(q)) picks.push(q); }
      const lente = LENTE[p.id]?.[n];
      if (lente) picks[4] = lente;
      picks.forEach((q, j) => out.push({ id: `${p.id}-${n}-${j + 1}`, perfil: p.id, nucleo: n, q: q.replace("{X}", montos[p.id]?.[n] ?? "") }));
    }
  });
  return out;
}
