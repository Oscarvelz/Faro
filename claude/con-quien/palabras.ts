/* EL VOCABULARIO de `con-quien`, sellado antes del examen y de la pieza. Sin tildes. Quién: TRATO de ../de-otros/palabras.ts, los nombres que el libro conoce, un nombre propio tras «con» o «para», y MASCOTA. */
type A = "es" | "en"; type R = Record<A, string>;
export const MASCOTA: R = { es: "perr[oa]s?|perrit[oa]s?|gat[oa]s?|gatit[oa]s?|mascotas?|cachorr[oa]s?|loro|caballos?|animales", en: "dogs?|puppy|puppies|cats?|kittens?|kitty|pets?|parrot|horses?|animals" };
/** Cómo se dice «en él, con él, para él». */
export const PREP: R = { es: "en|con|para|por", en: "on|with|for" };
export const POSE: R = { es: "mis?|nuestr[oa]s?|el|la|los|las", en: "my|our|the" };
export const GASTE: R = { es: "gaste|gasto|he gastado|gastamos|llevo gastado|se me (?:fue|ha ido|va)|pague|he pagado|compre|he comprado|gastado", en: "did i spend|have i spent|do i spend|i spent|i've spent|i spend|did i pay|have i paid|did i buy|did we spend|have we spent|went|goes" };
/** «¿Cuánto me cuesta mi hijo?» */ export const CUESTA: R = { es: "me (?:cuestan?|ha costado|han costado|costo|sale|salen)", en: "(?:does|do|did|has|have) (?<s>.+?) costs? me" };
/** «¿Cuánto le compré a mi novia?» */ export const LE: R = { es: "les? (?:compre|he comprado|gaste|pague)", en: "did i (?:buy|get)|have i bought" };
export const PIDE: R = { es: "cuanto|cuanta|en total|dime", en: "how much|in total|tell me" };
export const COMUN: R = { es: "de|del|en|el|la|lo|los|las|mi|mis|y|a|al|que|me|dinero|plata|todo|total|cosas|un|una|oye|quiero|saber|con|para|por|mes|cada|ultimamente|hasta|ahora|se|he", en: "of|in|on|the|my|a|an|and|to|i|money|all|total|stuff|things|hey|want|know|so|far|with|for|month|each|per|lately|now|up" };
/** Con esto, calla: es mandar, prestar, deber, un plan o una meta. */
export const NO: R = { es: "mand\\w+|envi\\w+|remesas?|prest\\w+|deb\\w+|deudas?|di|dado|regale|puedo|podria|si|voy|meta|ahorr\\w+|guard\\w+|apart\\w+|mas que|menos que|mas|menos|cuando|que dia|ultim[oa] vez|abon\\w+|cuotas?|parte|mitad|\\d+ ?%", en: "sen[dt]\\w*|remit\\w+|len[dt]\\w*|loan\\w*|owe\\w*|debts?|gave|given|give|can|could|if|going to|goal|sav\\w+|put aside|more than|less than|more|less|when|what day|last time|installments?|half|share|percent" };
