/* EL VOCABULARIO de `frenos-3`, sellado antes que el examen. `varios`: todo lo que no sea cantidad ni fecha ha de estar en ../con-fecha/palabras.ts o en VARIOS. `alcanza`: la frase entera ha de tener una de estas formas (@c es el pago). FRENOS: a qué pieza calla cada uno y ante qué palabras. */
type A = "es" | "en"; const P = (s: string) => s.trim().split(/\s+/);
export const VARIOS: Record<A, string[]> = { es: P("y otros otro otra otras luego despues tambien ademas cosas cosa veces vez compras compra entradas boletos pares regalos camisas libros ambos total"), en: P("and another other others then also plus things thing times time each purchases items tickets pairs gifts shirts books both total") };
export const NUM: Record<A, Record<string, number>> = { es: { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 }, en: { two: 2, twice: 2, three: 3, four: 4, five: 5, six: 6 } };
export const ALCANZA: Record<A, string> = {
  es: "(?:y )?(?:cuanto (?:dinero |plata )?me (?:falta|faltaria) (?:todavia )?para (?:poder )?(?:pagar|cubrir|completar)|me (?:alcanza|alcanzaria|alcanzara|llega) (?:el dinero |la plata )?para (?:pagar |cubrir )?|tengo (?:suficiente |bastante )?(?:dinero |plata )?para (?:pagar |cubrir )?|tengo con que pagar|me ajusta para (?:pagar )?) ?(?:el |la |lo del? |mi )?@c(?: de este mes| este mes)?",
  en: "(?:and )?(?:how (?:much|far) (?:short )?am i (?:short )?(?:to pay|to cover|from paying|from covering|for|on)|how much more do i need (?:to pay|to cover|for)|do i have (?:enough |enough money |the money )?(?:to pay|to cover|for)|will i have (?:enough |enough money |the money )?(?:to pay|to cover|for)|is there enough (?:to pay|to cover|for)|am i able to pay|am i short (?:for|on)) ?(?:the |my |this month's )*@c(?: bill)?(?: this month)?",
};
export const FRENOS: [string, Record<A, string>][] = [
  ["^(?:porvenir|con-fecha · pago)", { es: "subir|subira|subiria|suben?|bajar|bajara|bajan?|aument(?:a|ar|ara|an|o)|encarec\\w+", en: "go(?:es|ing)? (?:up|down)|rises?|rising|increases?|decreases?|raise|drops?|hike" }],
  ["^porvenir", { es: "pued[oea]s?|podre|podria|alcanzan?|alcanzara|alcanzaria|suficiente|me llega", en: "can i|could i|enough|able to|afford|will i have" }],
  ["^(?:porvenir|con-fecha)", { es: "me deben?|me debian?", en: "i'm owed|i am owed|owed to me|owes? me|(?:am|was) i owed" }],
  ["^porvenir", { es: "deudas?|prestamos?", en: "debts?|loans?" }],
  ["^porvenir\\S* · nombrado", { es: "faltan?|juntar|ahorrar|apartar|reunir|guardar", en: "more do i need|short|set aside|put aside|save up|save|gather" }],
  ["^(?:hipotetico|factibilidad|cabe|con-fecha)", { es: "(?:mas|menos) que (?:en|el|la|lo)|(?:el doble|la mitad) (?:que|de lo)", en: "(?:more|less) than (?:in|last|i|my|on)|(?:twice|half) (?:what|as much)" }],
  ["^cargo", { es: "^(?:y )?(?:que )?(?:el|la|los) (?:dia )?\\d{1,2}(?: de [a-z]+)?(?: que)?$|^y (?:el )?\\d{1,2}(?: de [a-z]+)?$", en: "^(?:and )?(?:what about )?(?:on )?(?:the )?\\d{1,2}(?:st|nd|rd|th)(?: what)?$|^and (?:on )?[a-z]+ \\d{1,2}(?: what)?$" }],
];
