/* EL VOCABULARIO que `kilos-3` añade a ../kilos y ../kilos-2, sellado antes del examen y de la pieza. */
type A = "es" | "en"; type R = Record<A, string>;
/** Un día de este mes. */
export const DIA: R = { es: "(?:el|para el) (?:dia )?\\d{1,2}(?: de (?:este mes|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre))?|(?:el|este|para el) (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|manana|pasado manana|hoy", en: "on the \\d{1,2}(?:st|nd|rd|th)(?: of this month| of [a-z]+)?|on (?:january|february|march|april|may|june|july|august|september|october|november|december) \\d{1,2}(?:st|nd|rd|th)?|(?:on|this) (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|tomorrow|today|the day after tomorrow" };
/** Lo que se repite. */
export const VEZ: R = { es: "(?:cada|todos los|al|por) mes(?:es)?|mensual(?:es|mente)?", en: "(?:every|each|per|a) month|monthly" };
/** Sin usar lo ahorrado. */
export const AHORRO: R = { es: "sin (?:tocar|usar|sacar de|gastar|meterme (?:con|en)|meterle mano a) (?:mis |los |lo de (?:mis |los )?|el )?(?:ahorros?|fondo|ahorrado)", en: "without (?:touching|using|dipping into|going into|spending) (?:my |the |any )?(?:savings|fund|saved money)" };
/** Vender no es gastar. */
export const VENTA: R = { es: "vender|vendo|vendiera|vendiendo|venta|revender|revendo", en: "sell|selling|sold|resell|reselling" };
/** Lo que se deja de lado: «en vez de 2». */
export const EN_VEZ: R = { es: "en (?:vez|lugar) de (?:los |las )?@n(?: @u)?|y no @n(?: @u)?", en: "(?:instead of|rather than) (?:the )?@n(?: @u)?|and not @n(?: @u)?" };
/** La misma compra con otra cantidad, en el turno siguiente. */
export const OTRA: R = { es: "(?:¿ ?)?(?:y )?(?:si )?(?:son|fueran|compro|llevo|quiero|mejor|solo)? ?@n(?: @u)?", en: "(?:and )?(?:what )?(?:if )?(?:it's|it is|it was|there are|i (?:buy|get|take|want)|just|only|make it)? ?@n(?: @u)?(?: instead)?" };
