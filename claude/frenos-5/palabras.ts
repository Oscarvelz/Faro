/* EL VOCABULARIO de `frenos-5`, sellado antes que el examen. @c es un pago programado del libro. */
type A = "es" | "en";
/** «En total» dicho de lo que queda, no del precio. */
export const QUEDA_TOTAL: Record<A, string> = { es: "(?:(?:me )?(?:queda|quedan|quedaria|sobra|tengo|tendria)) en total|en total (?:cuanto )?(?:me )?(?:queda|quedaria|sobra)", en: "(?:left|remaining|leftover) (?:in total|altogether|overall|in all)|(?:in total|altogether|overall),? how much (?:do|would|will) i have left" };
/** Gastar sin hacer un pago programado. */
export const SIN: Record<A, string> = { es: "(?:en vez de|en lugar de|sin) (?:pagar|cubrir) (?:el |la |mi )?@c|(?:y |pero )?no pago (?:el |la |mi )?@c|(?:y |pero )?dejo sin pagar (?:el |la |mi )?@c", en: "(?:instead of|without|rather than) paying (?:the |my )?@c|(?:and |but )?(?:i )?(?:don't|do not|skip|don't end up) (?:pay |paying )?(?:the |my )?@c" };
/** Un gasto «y pago» algo más que no es, sin más, un pago programado de este mes. */
export const YPAGO: Record<A, string> = { es: "(?:y|y tambien|y ademas|y luego) (?:pago|cubro|pagar) ", en: "(?:and|and also|and then) (?:i )?(?:pay|cover) (?:for )?" };
export const FRENOS: [string, Record<A, string>][] = [
  ["^(?:hipotetico|factibilidad|cabe|con-fecha|monto|frenos)", { es: "(?:me )?(?:descuentan|rebajan|perdonan|bajan|quitan) \\S*\\d\\S*(?: \\S+){0,2} (?:de|del|a|al) |\\d+ (?:\\S+ )?(?:menos de|de descuento)", en: "\\d+ (?:\\S+ )?(?:off|knocked off|taken off|discount)|(?:lowers?|cuts?|reduces?|drops?) (?:the |my )?\\S+ by \\S*\\d" }],
  ["^(?:monto|frenos-4|frenos-3|cada-mes)", { es: "con mi \\S+|a medias|entre (?:los |las )?(?:dos|tres|cuatro|todos)|compartid[oa]s?|dividid[oa]s?", en: "with my \\S+|split|shared?|sharing|between (?:us|the two|two|three)|halves|half and half" }],
  ["^cuando", { es: "gastaron|gastaste|gasto (?:el|ella|mi \\S+)|cobraron", en: "(?:he|she|they|you) (?:spent|spend|charged)|my \\S+ (?:spent|spend)" }],
];
