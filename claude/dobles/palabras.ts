/* EL VOCABULARIO de `dobles`, sellado antes del examen y de la pieza. */
type A = "es" | "en"; type R = Record<A, string>;
/** Con qué empieza una pregunta. */
export const ABRE: R = { es: "cuant[oa]s?|cual(?:es)?|que|en que|en cual|a quien(?:es)?|quien(?:es)?|cuando|donde|como|por que|para que|puedo|podria|me alcanza|me da|debo|tengo|gane|gaste|es (?:mucho|poco|demasiado|normal)|esta (?:bien|mal|caro)|estuvo|fue (?:mucho|poco|mas|menos)|voy (?:bien|mal)|hice (?:bien|mal)|de quien", en: "how (?:much|many|long|often|am|did|do|is|was|come)|what|which|who|whom|when|where|why|can i|could i|do i|did i|have i|am i|will i|should i|is (?:that|it|this|there)|was (?:that|it|this)|are (?:they|there|we)|does|did (?:it|they)" };
/** Lo que une las dos. */
export const UNE: R = { es: "y tambien|y ademas|y|e|o sea y|pero", en: "and also|and|but|plus" };
/** Un periodo que la segunda hereda si no trae otro. */
export const CUANDO: R = { es: "(?:en |de |durante )?(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?: (?:de(?:l)? )?\\d{4}| pasado)?|este mes|el mes pasado|esta semana|la semana pasada|hoy|ayer|este ano|el ano pasado|los ultimos (?:\\d+|dos|tres|cuatro|seis) meses", en: "(?:in |during |for )?(?:january|february|march|april|may|june|july|august|september|october|november|december)(?: \\d{4})?|this month|last month|this week|last week|today|yesterday|this year|last year|(?:in |over )?the (?:last|past) (?:\\d+|two|three|four|six) months" };
/** La segunda es solo «cuánto» y lo que cambia: le falta el verbo de la primera. */
export const COJA: R = { es: "(?:y )?cuant[oa]s? (?=(?:en|de|para|por|a|el|la|los|las|hoy|ayer|este|esta) )", en: "(?:and )?how (?:much|many) (?=(?:on|in|for|from|to|this|last|today|yesterday) ?)" };
/** Preguntas que un gasto que aún no se hace ya contesta en su cierre. */
export const DESPUES: R = { es: "cuanto (?:me )?(?:queda|quedaria|sobra|sobraria|quedan)(?: (?:despues|luego|entonces|al final|del mes|este mes))?", en: "how much (?:is|would be|will be|do i have|would i have|will i have) (?:left|left over)(?: (?:after|afterwards|after that|then|this month))?" };
