/* EL VOCABULARIO de `dobles-2`, sellado antes del examen y de la pieza. Lo demás viene de ../dobles/palabras.ts. */
type A = "es" | "en"; type R = Record<A, string>;
/** Lo que se dice antes de preguntar, y no cambia la pregunta. */
export const QUITA: R = { es: "(?:oye|mira|a ver|bueno|hola|faro|por favor)|(?:me )?(?:dime|digame|cuentame|explicame|ensename|recuerdame)|(?:quiero|quisiera|necesito|me gustaria) (?:saber|ver)|(?:me )?(?:puedes|podrias) decir(?:me)?|me dices|sabes", en: "(?:hey|ok|okay|so|well|hi|faro|please)|(?:please )?(?:tell|remind|show) me|i(?:'d like| would like| want| need) to (?:know|see)|(?:can|could) you tell me|do you know|let me know" };
/** La segunda, en una o dos palabras: a quién. */
export const QUIEN: R = { es: "(?:a |de )?quien(?:es)?(?: (?:es|son|fue|me deben?|(?:se lo |le |les )?debo))?", en: "(?:to |by |from )?who(?:m)?(?: to| is it| are they| by| from| owes me| do i owe(?: it to)?)?" };
/** Cuándo fue eso. */
export const DIA: R = { es: "cuando(?: (?:fue|fueron|lo (?:pague|gaste|compre)|los (?:pague|gaste|compre)))?|(?:en )?que (?:dia|dias|fecha|fechas)(?: (?:fue|fueron|exactamente))?", en: "when(?: (?:was (?:it|that)|were (?:they|those)|did i (?:pay|buy) (?:it|them)))?|(?:on )?what (?:day|days|date|dates)(?: (?:was (?:it|that)|were (?:they|those)))?" };
/** Cuánto es del total. */
export const PARTE: R = { es: "(?:que (?:porcentaje|parte|tanto por ciento)|cuanto)(?: (?:es|fue|representa|supone))(?: eso)?(?: (?:del total|de (?:todo|mi gasto|lo que gaste)))?|que porcentaje", en: "what (?:share|percent|percentage|part)(?: (?:is|was) (?:that|it))?(?: of (?:the total|it all|what i spent|my spending))?" };
/** Cuánto, sin más, detrás de otra pregunta. */
export const CUANTO: R = { es: "(?:por )?cuanto(?: (?:es|fue|era|en total))?", en: "(?:by )?how much(?: (?:is it|was it|in total))?" };
/** Comparado con otro periodo. */
export const MAS: R = { es: "(?:si )?(?:fue|es|era|gaste) (?:mas|menos) que (?:en )?", en: "(?:was|is|if) (?:it|that)?(?: was)? ?(?:more|less) than (?:in )?" };
/** Los que no están en el libro: solo de esto se dice que no se sabe. */
export const AJENO: R = { es: "mi (?:primo|prima|hermano|hermana|vecino|vecina|jefe|jefa|cuñad[oa]|tio|tia|padre|madre|papa|mama|abuel[oa]|hij[oa]|espos[oa]|marido|mujer|novi[oa]|pareja|amig[oa]|compañer[oa]|soci[oa]|patron|suegr[oa])|mis (?:primos|hermanos|vecinos|hijos|padres|amigos|papas|suegros|compañeros)|un[ao]? (?:maestr[oa]|medic[oa]|doctora?|enfermer[oa]|abogad[oa]|persona|familia|taxista|policia|albañil)|la gente|los demas|(?:las )?elecciones|(?:va a )?llover|clima|partido|gobierno|presidente|(?:esta|estan) (?:tan )?car[oa]s?", en: "my (?:cousin|brother|sister|neighbor|neighbour|boss|(?:brother|sister|mother|father)-in-law|uncle|aunt|father|mother|dad|mom|grand(?:ma|pa|mother|father)|son|daughter|wife|husband|girlfriend|boyfriend|partner|friend|coworker)|my (?:cousins|brothers|sisters|neighbors|kids|parents|friends|in-laws|coworkers)|an? (?:teacher|doctor|nurse|lawyer|person|family|cab driver|cop|builder)|people|everyone else|(?:the )?elections?|(?:going to )?rain|weather|game|government|president|(?:is|are) (?:everything|things)(?: all)? so expensive" };
/** Un mes cualquiera, detrás de las dos. */
export const CADA: R = { es: "cada mes|al mes|por mes|mensualmente|en un mes normal|en promedio", en: "every month|each month|a month|per month|monthly|in a normal month|on average" };
