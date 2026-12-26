/* EL VOCABULARIO de `uno-a-uno`, sellado antes del examen y de la pieza. Sin tildes, en minúscula. */
type A = "es" | "en"; type R = Record<A, string>;
export const MES: R = { es: "(?:de |en |por )?cada mes|mes (?:a|por|tras) mes|por mes(?:es)|de mes en mes|cada uno de los meses", en: "(?:in |for )?(?:each|every) month|month by month|month (?:to|after) month|by month|(?:in |for )?each of the months" };
export const SEMANA: R = { es: "(?:de |en |por )?cada semana|semana (?:a|por|tras) semana|por semanas|de semana en semana|cada una de las semanas", en: "(?:in |for )?(?:each|every) week|week by week|week (?:to|after) week|by week|(?:in |for )?each of the weeks" };
export const DIA: R = { es: "(?:de |en |por )?cada dia|dia (?:a|por|tras) dia|por dias|de dia en dia|cada uno de los dias", en: "(?:in |for |on )?(?:each|every) day|day by day|day (?:to|after) day|by day|(?:in |for |on )?each of the days" };
/** «Las últimas cuatro semanas, una por una»; «each of the last three months». */
export const UNO: R = { es: "un[oa] (?:por|a) un[oa]|por separado|cada un[oa] de", en: "one by one|separately|each of" };
export const ULTIMOS: R = { es: "(?:en |de |durante )?(?:l[oa]s |estos |estas |mis )?(?:ultim[oa]s (?<n>N)|(?<n2>N) ultim[oa]s) (?<u>meses|semanas|dias)", en: "(?:in |of |over |for )?(?:the |these |my )?(?:last|past) (?<n>N) (?<u>months|weeks|days)" };
export const NUM: R = { es: "\\d{1,2}|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce", en: "\\d{1,2}|two|three|four|five|six|seven|eight|nine|ten|twelve" };
/** ¿En qué semana…? */
export const QUE_SEMANA: R = { es: "(?:en )?(?:que|cual) (?:fue la )?semana", en: "(?:in )?(?:which|what) week|what was the week" };
export const MAS: R = { es: "mas|la que mas", en: "(?:the )?most|more" }; export const MENOS: R = { es: "menos|la que menos", en: "(?:the )?least|less" };
export const GASTO: R = { es: "gaste|gastamos|me gaste|he gastado|se me fue|se me ha ido|pague|gastos?|gastado|egresos|salio|salidas", en: "(?:did i |have i |i |i've |we )?(?:spend|spent)|spending|expenses|went out|(?:did i |have i )?(?:pay|paid)" };
export const ENTRO: R = { es: "gane|ganamos|me entro|entro|he ganado|cobre|recibi|ingresos?|entradas|ganancias", en: "(?:did i |have i |i |i've )?(?:make|made|earn|earned|bring in|brought in)|came in|(?:did )?come in|income|earnings" };
/** En presente pide el promedio. */
export const PRESENTE: R = { es: "cuanto (?:suelo |me )?(?:gasto|gano|pago|gastar|ganar|entra|cobro|se me va)", en: "how much (?:do|does|am) i|do i (?:usually )?(?:spend|make|earn|pay)" };
export const COMUN: R = { es: "cuanto|cuanta|que|cual|dinero|plata|mis?|el|la|los|las|lo|de|del|en|y|a|me|fue|fueron|dame|dime|muestrame|ensename|quiero|ver|lista|desglose|desglosa|desglosame|total|por|con|hasta|ahora|un|una|se|como|van|han|sido|ha|oye|he|tuve|hubo", en: "how|much|money|what|my|the|of|in|on|for|and|a|me|give|show|tell|list|breakdown|break|down|total|was|were|did|do|i|see|let|want|to|so|far|have|has|been|hey|is|it|at|by" };
/** Con esto, calla. */
export const NO: R = { es: "promedio|media|normal|tipic[oa]|mas que|menos que|igual|que viene|proxim[oa]s?|puedo|podria|debo|debe|deben|deudas?|prest\\w+|mand\\w+|envi\\w+|remesas?|ahorr\\w+|meta|presupuesto|tarjeta|si|cuando|por que|queda|quedo|sobr\\w+|sin|fijos?|programad\\w+|alcanza|quincena", en: "average|usual(?:ly)?|normal|typical|more than|less than|same|next|coming|upcoming|can|could|should|owe\\w*|debts?|len[dt]\\w*|loans?|sen[dt]|remit\\w+|sav\\w+|goal|budget|card|if|when|why|left|without|fixed|scheduled|afford|paycheck" };
