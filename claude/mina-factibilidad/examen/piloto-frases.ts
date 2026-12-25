/* FRASES DEL PILOTO: para ajustar al juez y las piezas. No cuentan. */
type P = Record<"es" | "en", string[]>;
export const DENTRO: P = {
  es: ["¿me llega para {M}?", "¿tengo para gastar {M}?", "¿puedo hacer un gasto de {M}?", "¿me puedo comprar una mochila de {M}?", "quiero gastar {M}, ¿me alcanza?", "¿dispongo de {M} para gastar?", "¿voy a tener {M} {D}?", "¿me alcanza para pagar {M} {D}?"],
  en: ["can I manage {M}?", "do I have enough money for {M}?", "can I buy a backpack for {M}?", "I'd like to spend {M}, is that possible?", "am I able to spend {M}?", "can I make a {M} payment {D}?", "do I have enough to pay {M} {D}?", "is there enough for {M}?"],
};
export const VECINA: P = { es: ["¿me alcanza para {M} por semana?", "¿puedo apartar {M}?", "¿debería gastar {M}?", "¿puedo gastar {M} en diciembre?", "¿me alcanza para 4 pizzas de {M}?"], en: ["can I spend {M} per day?", "can I put {M} aside?", "is it smart to spend {M}?", "can I spend {M} in December?", "can I buy 4 pizzas at {M}?"] };
export const AJENA: P = { es: ["recibí {M}", "¿{M} es mucho?"], en: ["I received {M}", "is {M} a lot?"] };
