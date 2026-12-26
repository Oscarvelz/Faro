/* EL VOCABULARIO de `mayores`, sellado antes del examen y de la pieza. Sin tildes. */
type A = "es" | "en"; type R = Record<A, string>;
export const NUM: R = { es: "\\d{1,2}|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez", en: "\\d{1,2}|two|three|four|five|six|seven|eight|nine|ten" };
export const MAS: R = { es: "mas (?:grandes|altos|altas|caros|caras|fuertes|gordos|elevados)|mayores|principales|mas grandes", en: "biggest|largest|highest|most expensive|top|priciest|main" };
export const MENOS: R = { es: "mas (?:pequen[oa]s|chic[oa]s|bajos|bajas|baratos|baratas|chiquit[oa]s)|menores", en: "smallest|lowest|cheapest|tiniest" };
export const COSA_G: R = { es: "gastos|compras|pagos|egresos|salidas|recibos|facturas", en: "expenses|purchases|payments|bills|charges|spends" };
export const COSA_I: R = { es: "ingresos|entradas|depositos|cobros", en: "incomes?|deposits|paychecks|earnings" };
/** El segundo, el tercero. */
export const ORDEN: Record<A, Record<string, number>> = { es: { segundo: 2, segunda: 2, tercer: 3, tercero: 3, tercera: 3, cuarto: 4, cuarta: 4, quinto: 5, quinta: 5 }, en: { second: 2, "2nd": 2, third: 3, "3rd": 3, fourth: 4, "4th": 4, fifth: 5, "5th": 5 } };
export const MAS1: R = { es: "mas (?:grande|alto|alta|caro|cara|fuerte|gordo|elevado)|mayor", en: "biggest|largest|highest|most expensive|priciest" };
export const UNO_G: R = { es: "gasto|compra|pago|recibo|factura", en: "expense|purchase|payment|bill|charge" };
export const UNO_I: R = { es: "ingreso|entrada|deposito|cobro", en: "income|deposit|paycheck" };
/** Por encima o por debajo de una cifra. */
export const SOBRE: R = { es: "de mas de|mayores (?:a|de|que)|por encima de|arriba de|que pasa(?:n|ron) de|pasa(?:n|ron) de|superiores a|mas de|que superan|por mas de", en: "over|above|more than|greater than|bigger than|larger than|higher than|that went over|went over|went above|upwards of" };
export const BAJO: R = { es: "de menos de|menores (?:a|de|que)|por debajo de|abajo de|inferiores a|menos de|que no pasa(?:n|ron) de|por menos de", en: "under|below|less than|smaller than|lower than|cheaper than" };
/** Las N cosas en las que más se gasta. */
export const EN_QUE: R = { es: "(?:en )?(?:que|cuales (?:son|fueron)) (?:son |fueron )?(?:las |mis )?(?<n>N) (?:cosas|categorias)(?: en las que| en que| donde| con)?(?: mas)? ?(?:gasto|gaste|gastos?|he gastado|se me va|estoy gastando)(?: mas)?(?: dinero| plata)?", en: "(?:what|which)(?: are| were)?(?: the| my)? (?<n>N) (?:things|categories|areas) (?:do i|did i|have i|am i|i) (?:spend|spent|spending)(?: the)? most(?: money)?(?: on| in)?|(?:what|which)(?: are| were)?(?: the| my)? top (?<m>N) (?:spending )?(?:categories|areas)" };
export const PIDE: R = { es: "cuales|cual|que|dime|dame|muestrame|ensename|lista|listame|cuantos|cuantas|cuanto (?:suman|sumaron|sale|fueron)|cuanto", en: "what|which|show me|give me|tell me|list|how many|how much|add up to" };
export const COMUN: R = { es: "son|fueron|es|fue|los|las|el|la|mis|mi|de|del|en|que|hay|hubo|tuve|tengo|he|tenido|hice|hecho|suman|sumaron|total|todos|y|oye|a|con|se|anote|anotados|historial|libro|todo|todas|top", en: "are|were|is|was|the|my|of|in|on|did|do|i|have|had|has|there|that|made|make|total|add|up|to|all|and|hey|recorded|a|for|from|book|history|whole" };
/** Con esto, calla. */
export const NO: R = { es: "si|puedo|podria|alcanza|deb\\w+|deudas?|prest\\w+|mand\\w+|envi\\w+|remesas?|tarjeta|meta|ahorr\\w+|promedio|normal|mas que|menos que|mes (?:mas|que mas|con)|meses|dia (?:mas|que mas)|dias|semanas|proxim[oa]s?|que viene|quitar|recortar|bajar|evitar|por que|cuando", en: "if|can|could|afford|owe\\w*|debts?|len[dt]\\w*|loans?|sen[dt]\\w*|transfers?|remit\\w+|card|goal|sav\\w+|average|usual|than (?:my|last|in)|months|days|weeks|next|upcoming|cut|reduce|avoid|why|when" };
