/* EL VOCABULARIO de `lo-mio`, sellado antes del examen y de la pieza. Sin tildes. */
type A = "es" | "en"; type R = Record<A, string>;
/** Lo gastado, delante de «en mi X». */
export const GASTE: R = { es: "(?:cuanto|cuanta plata|cuanto dinero|dime cuanto|dime lo que|que tanto) (?:he |hemos |llevo |llevamos |me |se me |se nos )*(?:gaste|gasto|gastado|gastamos|pague|pago|pagado|puse|puesto|metido|meti|invertido|inverti|va|fue|ido|ha ido|costo|costado|cuesta|cuestan|ha costado|han costado|sale|salen)", en: "(?:how much|tell me how much|tell me what|what) (?:money )?(?:have i|have we|did i|did we|do i|do we|i've|i|has|does|do|did|is|goes|went|gone) ?(?:spent|spend|paid|pay|put|gone|go|goes|going|sunk|dropped|poured)?" };
export const PREP: R = { es: "en|por|de|para|a", en: "on|for|into|to|in" };
export const POSE: R = { es: "mis?|nuestr[oa]s?", en: "my|our" };
/** «¿Cuánto me cuesta mi moto?» */ export const CUESTA: R = { es: "(?:cuanto) (?:me|nos) (?:costo|costaron|cuesta|cuestan|ha costado|han costado|sale|salen|salio)", en: "(?:does|do|did|has|have) (?<w>.+?) (?:cost|costs|costed) (?:me|us)" };
/** Demasiado vago para ser una cosa, o ya es de otra pieza: calla. */
export const VAGO: R = { es: "cosas?|vida|gastos?|compras?|pagos?|cuentas?|bolsillo|dinero|plata|gustos?|dia|mes|semana|ano|cumpleanos|nombre|parte|lado|opinion|caso|libro|faro|presupuesto|metas?|ahorros?|deudas?|tarjetas?|prestamos?|remesas?", en: "things?|stuff|life|expenses?|purchases?|payments?|bills?|accounts?|pocket|money|self|own|day|month|week|year|birthday|name|part|side|opinion|case|book|faro|budget|goals?|savings?|debts?|cards?|loans?|remittances?|way" };
/** Cuánto hace de la última vez. Detrás, la cosa. */
export const HACE: R = { es: "(?:hace|desde hace) (?:cuanto|mucho|cuantos dias|cuanto tiempo|rato)(?: tiempo)?(?: es)?(?: que)?|cuanto(?: tiempo)? hace(?: es)?(?: que)?|cuantos dias hace(?: que)?|desde cuando|cuantos? (?:dias|tiempo) (?:llevo|tengo|voy)(?: ya)? sin|cuanto llevo sin", en: "how (?:long|many days)(?: ago)?(?: has it been| is it| it's been)?(?: since| have i gone without| have i been without| did)|how long (?:have i|since)|is it a long time since|has it been long since" };
/** Lo que se hizo o no se hizo, detrás de HACE. */
export const HICE: R = { es: "(?:que )?(?:(?:ya )?no (?:he |me |le )?)?(?:compro|comprado|compre|comprar|pago|pagado|pague|pagar|gasto|gastado|gaste|gastar|pongo|puesto|puse|poner|echo|echado|eche|echar)(?: nada)?(?: (?:en|por|de|a))?", en: "(?:i |i've |i have )?(?:last |not )?(?:bought|buying|buy|paid|paying|pay|spent|spending|spend|got|getting|put|putting)(?: (?:any|anything|money))?(?: (?:for|on|in))?" };
export const ART: R = { es: "el|la|los|las|mis?|un|una|nuestr[oa]s?", en: "the|my|a|an|any|our|some" };
/** Con esto, calla. */
export const NO: R = { es: "si|puedo|podria|voy a|deberia|cuando|mas que|menos que|mayor|menor|promedio|proxim[oa]s?|que viene|mand\\w+|envi\\w+|prest\\w+|deb\\w+|abon\\w+|cuotas?|mitad|porciento|por ciento|\\d+ ?%", en: "if|can|could|should|going to|will|when|more than|less than|biggest|smallest|average|next|sen[dt]\\w*|remit\\w+|len[dt]\\w*|owe\\w*|installments?|half|percent|\\d+ ?%" };
