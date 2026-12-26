/* EL VOCABULARIO que `kilos-5` añade a ../kilos … ../kilos-4, sellado antes del examen y de la pieza. `@m`, una cifra de dinero; `@n`, una cantidad; `@u`, una medida o un envase; `@c`, una cosa cualquiera en plural o singular. */
type A = "es" | "en"; type R = Record<A, string>;
/** Cantidad y precio, seguidos: «4 libras de pollo a 62», «2 combos de 200», «3 beers at 5». */
export const LOTE: R = { es: "@n (?:@u|@c)?(?: ?(?:de|del|al?|para) @c)* (?:a|de|por) @m(?: (?:el|la|cada|por) (?:@u|@c)| cada un[oa]| c/u)?", en: "@n (?:@u|@c)?(?: ?(?:of|for) @c)* (?:at|for|@) @m(?: (?:a|an|per|each) (?:@u|@c)| each| apiece| ea)?" };
/** Lo que junta dos lotes. */
export const JUNTA: R = { es: ", y|, mas|,|y|mas|con|e", en: ", and|, plus|,|and|plus|with" };
/** El precio de cada cosa, dicho aparte: «cada una me sale en 35». */
export const CADA: R = { es: "(?:y )?cada (?:un[oa]|@u|@c) (?:(?:me|nos|te) )?(?:sale|cuesta|vale|queda|esta|viene|anda|es|va)(?: (?:en|a|por))? @m|(?:y )?(?:son|estan|salen|cuestan|valen|van) (?:a|en|de a)? ?@m cada (?:un[oa]|@u|@c)", en: "(?:and )?each (?:one|@u|@c)?(?: ?(?:is|costs|runs(?: me)?|goes for|comes to|sells for|will run me))? @m|(?:and )?(?:they're|they are|they cost|they run|it's) @m (?:each|apiece|a piece|a pop|per @u|an? (?:@u|@c))" };
/** Un cobro suelto detrás: «más 80 de hilo», «plus 8 for thread», «y 50 de envío». */
export const EXTRA: R = { es: "(?:,? (?:mas|y|con)) @m (?:de|del|por|para) (?:el |la |los |las )?@c", en: "(?:,? (?:plus|and|with)) @m (?:for|in|of) (?:the )?@c" };
/** En lugar de otra cantidad. */
export const EN_VEZ: R = { es: "en (?:vez|lugar) de(?: (?:comprar|llevar|pedir))? @n (?:@u|@c)", en: "(?:instead of|rather than)(?: (?:buying|getting|taking))? @n (?:@u|@c)" };
/** Cuántas salen con un dinero. */
export const CUANTAS: R = { es: "(?:para )?cuant[oa]s (?:@u|@c)", en: "how many (?:@u|@c)" }; export const CON: R = { es: "(?:con|tengo|traigo|ando) @m", en: "(?:with|for|on|i have|i've got|got) @m" };
/** Cuál conviene. */
export const MEJOR: R = { es: "(?:que|cual) (?:me |nos )?(?:sale|es|conviene|rinde|resulta)(?: (?:mas|mejor|la|el))?(?: (?:barat[oa]|mejor|economic[oa]|a cuenta|cuenta))?|que conviene mas|cual conviene", en: "(?:which|what)(?: one)?(?:'s| is| works out| comes out)(?: the| a)?(?: (?:better|best|cheaper|cheapest))(?: (?:deal|buy|price|value))?" };
/** Lo que cuesta, sin preguntar si se puede. */
export const COSTO: R = { es: "cuanto (?:me |nos )?(?:sale|cuesta|costaria|saldria|pago|pagaria|pagaria por|pago por|seria|es|gasto|gastaria|toca pagar|cobran|cobrarian)", en: "how much (?:does it cost|would it cost|will it cost|is it|would|do i pay|would i pay|will i pay|is|are|does it run|to)" };
/** Un cuarto, tres cuartos, detrás de la medida. */
export const CUARTOS: R = { es: "@u y (?:cuarto|un cuarto|tres cuartos|medi[oa])", en: "(?:an?|one|@n) @u(?:s)? and (?:a quarter|three quarters|a half)" };
/** Me lo ofrecen todo por una cifra. */
export const OFERTA: R = { es: "(?:me |nos )?(?:ofrecen|ofrece|dejan|deja|venden|vende|dan|da) @n (?:@u|@c)(?: de @c)* (?:por|en) @m", en: "(?:they're offering|they offer|he's offering|she's offering|offering|they'll sell|they'll give|he'll give|she'll give|i can get)(?: me)? @n (?:@u|@c)(?: of @c)* for @m" };
