// @ts-nocheck
/* LAS MANOS DETRÁS DE LA CASCADA (frente de las manos,
 * diagnóstico del Constructor del 2026-12-26; la maquinaria
 * viene de la mina de Claude, medida por el juez en su
 * custodia, y aterriza como código de la casa).
 *
 * Una mano no contesta: REFORMULA. Lee la frase de la
 * persona, rescata lo que el motor necesita (el período, el
 * tema, el concepto o el nombre, con su lado en el libro) y
 * vuelve a preguntarle al motor en la forma canónica que el
 * motor sí contesta. Su asiento es detrás de la cascada, en
 * el punto exacto donde hoy nace el desconocido: si la
 * cascada calla, la mano lee la frase contra el libro y
 * formula la pregunta; si la cascada también calla sobre la
 * pregunta formulada, el desconocido original queda en pie,
 * sin sustitución. Nada de lo que hoy se sirve cambia.
 *
 * Sus disciplinas, las tres versiones juntas desde el
 * nacimiento (medidas por el juez en la mina):
 *  1. Solo palabras conocidas: la mano de historia contesta
 *     solo si TODAS las palabras de la frase le son
 *     conocidas; el residuo que no conoce la calla.
 *  2. Solo formas probadas del motor: la fórmula devuelve
 *     null donde el motor no tiene forma buena (el tramo en
 *     inglés no existe, el día solo sirve el gasto, la
 *     quincena en inglés no sirve el gasto) y la mano calla.
 *  3. Dirección y tema verificados contra el libro: el
 *     nombre hallado tiene un lado; el nombre del otro lado
 *     calla; la mano de «me deben» exige que el dinero
 *     corra hacia mí y calla ante la otra dirección, ante
 *     dos personas y ante las preguntas de otro tema.
 *  Y las dos correcciones de la segunda versión: una
 *  categoría con el mismo nombre en dos cajones calla (el
 *  motor suma un solo cajón), y el rango de meses en
 *  español se formula «¿Cuánto se me fue entre…?». Y la
 *  tercera: la pregunta que pide en qué, no cuánto, calla
 *  salvo que pida una suma o nombre algo del libro; y una
 *  preposición colgando al final siempre calla.
 *
 * Delante de todas las manos, dos cercas de la casa:
 *  · EL VETO DE REMESAS (fallo del comandante, Enmienda
 *    19): el veto va delante de TODAS las piezas, manos
 *    incluidas. Donde la frase trae marco de dinero enviado
 *    o recibido, ninguna mano formula nada.
 *  · LA CERCA DE LA DESPENSA (medida del juez sobre los
 *    exámenes de la veta de remesas: la mano de gastos
 *    contestaba 41 filas que no eran suyas, 13 debían
 *    callar; la de historia 37, 14 debían callar, leyendo
 *    lo recibido como despensa): «mandado» dicho del dinero
 *    que llegó o salió es remesa, no despensa; la cerca es
 *    el mismo veto leído sobre ese marco. El «mandado» de
 *    la compra, con su verbo de gasto y sin marco de envío,
 *    no es remesa y la mano de gastos lo puede servir. */
import { LABELS, makeNamer } from "./defaults.ts";

/* ── EL PLIEGUE Y LAS LISTAS CERRADAS (de las tajadas) ── */
export type Lang = "es" | "en";
export const pliega = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{Mn}/gu, "").replace(/[’`]/g, "'");
const limpia = (s: string) => s.replace(/[¿?¡!.,;:«»"()]+(?=\s|$)|(?<=\s|^)[¿?¡!.,;:«»"()]+/g, " ").replace(/\s+/g, " ").trim();

const W = (s: string) => new Set(s.split(/\s+/));
const RELLENO = W("a ver oye mira porfa por favor dime decime contame cuentame quiero saber una pregunta hey please so ok tell me can you quick question let know ahorita ahora now right todavia still aun ya pues entonces bueno fijate necesito i want to need");
const COMUN = W("cuanto cuanta cuantos cuantas que tanto tanta de del en el la los las lo un una al y fue fueron es son era ha han he haber hay se me mi mis yo a por para con total suma sumame sumar todo toda todos junto juntando how much many totales figures what what's whats did does do is was were are the of in on for from to my i have has had been be it that and all add up total sum altogether get got as at out");
const PERS = W("debo debes debe deben debiendo deber debia adeudo adeuda le les falta faltan pagar pagarle pagarme pagarles paga pago pagado devolver devolverme devolverle devuelva devuelve tiene tienen tengo tenia ando anda andan estoy esta estan quedo quede queda cobrar cobrarle cobro cobre prestado preste prestamo dar darme deuda deudas cuenta cuentas saldo plata dinero mano owe owes owed owing pay paid back give return still left debt debts balance money lent loan supposed will would by endeudado endeudada adeudado acreedor acreedores deudor deudores persona personas gente alguien nadie todos lista nombre nombres quien quienes cual cuales prestamos presto prestaron preste prestando prestarle reembolsar reembolsarme cancelar cancelarle liquidar liquidarle pendiente pendientes ajena ajeno propia monto cifra numero lleva llevo hoy tenga tendria sigo sigue siguen all everyone everybody anyone anybody someone somebody people person persons list name names who whom which borrow borrowed borrowing lend lending loaned loans repay repaid settle outstanding due collect indebted totales creditors creditor debtors debtor amount figure number they them he she him her his their me us does much altogether anything something him tan como pague paguen pagan den dieron dio dimos di prestar esperando otros demas gave given overall entire everybody's everyone's");
const LISTA_GASTO = W("inverti invertimos desembolsado gaste gasto gastos gastado gastando gastar pague pago pagado pagos pagando solte soltado fue ido iba van va llevo llevamos plata dinero cobres metido meti puse puesto invertido salio salieron salido salidas costo costado cuesta comido comio desembolse desembolso monto cifra ascendio llego spent spend spending expenses expense cost costs costed paid pay paying went gone go money outlay put into blown run bill");
const LISTA_ENTRA = W("entro entraron entrado entrada entradas ingreso ingresos ingresado ingrese gane ganado gano ganancias recibi recibido recogi hice hecho saque sacado percibi plata dinero cayo caido dejo dejaron dejado pagaron pagado cobre cobrado llevo monto cifra come came coming income earn earned earnings make made making receive received bring brought money paid take took taken revenue pull pulled");
const LISTA_VENTA = W("venta ventas vendi vendido vendio vendimos vender sale sales sold sell selling hechas vendida vendidas figures logre salio fue estuvieron estuvo anduvieron anduvo go went como did do");
const suelta = (w: string) => w.replace(/(ando|iendo|ar|er|ir)(?:me|le|les|melo|selo|noslo)$/, "$1");
const CAMBIA = /\b(cuando|donde|como|por que|porque|para que|(?:en|a|de) que (?!llev|va\b|me |les |le |tengo|personas|gente)|en que (?:se )?(?:me )?(?:gast|va|fue)|cuant[oa]s (?:veces|gastos|pagos|ventas|clientes|compras)|promedio|average|typical\w*|usual\w*|normalmente|max\w*|min\w*|mas|menos|mayor|menor|mejor|peor|more|most|less|least|best|worst|biggest|smallest|than|vs|versus|contra|puedo|podria|deberia|debiera|can i|could|should|will|if|si|when|where|why|how often|how many|which|porcentaje|percent\w*|ganancias? (?:neta|limpia)|utilidad|profit|margin|net|neto|limpio|limite|presupuesto|budget|limit|meta|goal|estable|stable|seguro|steady|borra|borrar|cambia|cambiar|quita|anota|apunta|delete|remove|change|add|log|record)\b/;
export const cambia = (t: string) => CAMBIA.test(limpia(pliega(t)).replace(/^si /, ""));
export function residuo(t: string, ...cerradas: Set<string>[]): string | null {
  const p = limpia(t).split(" ").filter(Boolean), fuera = p.map((w) => !(RELLENO.has(w) || COMUN.has(w) || cerradas.some((c) => c.has(w.replace(/'s$/, "")) || c.has(suelta(w))))); const a = fuera.indexOf(true), b = fuera.lastIndexOf(true);
  if (a < 0) return ""; if (b - a > 2) return null; const huecos = p.slice(a, b + 1).filter((_, i) => !fuera[a + i]); if (huecos.some((h) => !/^(de|del|la|el|los|of|the|and|y)$/.test(h))) return null;
  return (["mi", "my"].includes(p[a - 1]) && cerradas.includes(PERS) ? p[a - 1] + " " : "") + p.slice(a, b + 1).join(" ").replace(/'s$/, "");
}
const VECINAS = /\b(gast\w+|ingres\w+|entrada\w*|vend\w+|gan(?:e|o|ado|ancia\w*)|deb\w+|deud\w+|adeud\w+|prest\w+|loan\w*|debt\w*|owe\w*|spen\w+|expens\w*|incom\w+|earn\w*|made?|make|receiv\w*|recib\w+|sold|sell|ahorr\w+|sav(?:e|ed|ings?)|saldo|balance|dolar\w*|dollars?|cordobas?)\b/;
const propio = (r: string | null) => (r && VECINAS.test(r) ? null : r);
export const residuoGasto = (t: string) => propio(residuo(t, LISTA_GASTO)), residuoEntrada = (t: string) => propio(residuo(t, LISTA_ENTRA)), residuoVenta = (t: string) => residuo(t, LISTA_ENTRA, LISTA_VENTA);
const RAIZ: Record<string, RegExp> = { deudas: /\b(deb|adeud|endeud|deud|acreed|prest|cobr|pag|devolv|devuel|cancel|liquid|reembols|ow(?:e|ing)|debt|indebt|credit|lend|lent|loan|borrow|pay|paid|repa|settl|collect|give back|outstanding|pendiente)/, gastos: /\b(gast|pag|desembols|inver|meti|puse|puesto|solt|costo|costado|cuesta|se (?:me )?(?:fue|ha ido|va|iba|han ido)|sali|spen|expens|cost|pay|paid|went|gone|put|outlay|run|bill|blown|(?:monto|total|cuanto|plata|dinero) (?:en|de)\b|(?:amount|total|money) (?:on|for)\b)/, entradas: /\b(entr|ingres|gan|recib|recog|hice|hecho|sac|percib|cay|caid|dej|pagaron|cobr|pagado|come|came|incom|earn|made|make|making|receiv|bring|brought|revenue|take|took|taken|pull|get|got|pay|paid|(?:plata|dinero|total) por\b|(?:money|total) from\b)/, ventas: /\b(vent|vend|sale|sold|sell)/ };
export const nombra = (t: string, q: string) => RAIZ[t].test(pliega(q));

/* ── EL TIEMPO DICHO (su lector, cotejado contra el
 * periodoDesglose de la casa en la batería de este frente:
 * cada frase que la fórmula emite la lee la casa al mismo
 * período sobre el libro de prueba) ── */
export type Clase = "nada" | "mes" | "corto" | "rango" | "quincena" | "tramo" | "dia" | "anio-pasado";
export type Per = { c: Clase; es: string; en: string };
const ES_M = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" "), EN_M = "January February March April May June July August September October November December".split(" ");
const MM = `(${[...ES_M, "setiembre", ...EN_M.map((x) => (x === "May" ? "may(?! i\\b)" : x.toLowerCase()))].join("|")})`, mesN = (s: string) => { const w = s === "setiembre" ? "septiembre" : s, i = ES_M.indexOf(w); return i >= 0 ? i : EN_M.findIndex((x) => x.toLowerCase() === w); };
const NUM: Record<string, number> = { un: 1, a: 1, one: 1, dos: 2, two: 2, tres: 3, three: 3, cuatro: 4, four: 4, cinco: 5, five: 5, seis: 6, six: 6 }, nES = ["", "", "dos", "tres", "cuatro", "cinco", "seis"], nEN = ["", "", "two", "three", "four", "five", "six"]; const cuantos = (s: string) => NUM[s] ?? +s;
const DES = "lunes martes miercoles jueves viernes sabado domingo".split(" "), DEN = "monday tuesday wednesday thursday friday saturday sunday".split(" "), DIA_ES = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]; const may = (s: string) => s[0].toUpperCase() + s.slice(1);
const per = (c: Clase, es: string, en: string): Per => ({ c, es, en });
const mesDe = (i: number, a: number, hoyA: number, hoyM: number): Per | null => (a > hoyA || (a === hoyA && i > hoyM) ? null : a === hoyA ? per("mes", `en ${ES_M[i]}`, `in ${EN_M[i]}`) : per("mes", `en ${ES_M[i]} de ${a}`, `in ${EN_M[i]} ${a}`));
const rangoDe = (a: number, b: number, m: number): Per | null => (a < 0 || b > m || a > b ? null : a === b ? per("mes", `en ${ES_M[a]}`, `in ${EN_M[a]}`) : per("rango", `entre ${ES_M[a]} y ${ES_M[b]}`, `between ${EN_M[a]} and ${EN_M[b]}`));
type Regla = [string, (m: RegExpMatchArray, y: number, mm: number) => Per | null];
const PP = "(?:en |de |durante |del |in |for |over |during |on |back in )?";
const ORD: Record<string, number> = { primer: 0, first: 0, segundo: 1, second: 1, tercer: 2, third: 2, cuarto: 3, fourth: 3 };
const REGLAS: Regla[] = [
  [`(?:entre el|del|desde el) (\\d{1,2}) (?:y el|al|hasta el) (\\d{1,2}) de ${MM}`, (m, _y, mm) => (+m[1] < +m[2] && mesN(m[3]) <= mm ? per("tramo", `entre el ${+m[1]} y el ${+m[2]} de ${ES_M[mesN(m[3])]}`, "") : null)],
  [`(?:from|between) ${MM} (\\d{1,2})(?:st|nd|rd|th)? (?:to|and|through) (?:${MM} )?(\\d{1,2})(?:st|nd|rd|th)?`, (m, _y, mm) => (+m[2] < +m[4] && mesN(m[1]) <= mm && (!m[3] || m[3] === m[1]) ? per("tramo", `entre el ${+m[2]} y el ${+m[4]} de ${ES_M[mesN(m[1])]}`, "") : null)],
  [`(?:desde|de|from) (?:el mes de )?${MM} (?:a|hasta|to|through|until) ${MM}|entre ${MM} y ${MM}|between ${MM} and ${MM}`, (m, _y, mm) => { const [a, b] = m.slice(1).filter(Boolean).map(mesN); return rangoDe(a, b, mm); }],
  [`(?:desde|a partir de|de) ${MM} (?:para aca|para ahora|hasta hoy|hasta ahora|a la fecha)|(?:desde|a partir de|since|from) (?:el mes de )?${MM}(?: on| onwards?| to date| until now)?(?! \\d)`, (m, _y, mm) => rangoDe(mesN(m[1] ?? m[2]), mm, mm)],
  [`${PP}(?:la )?primera quincena (?:de |del mes de )${MM}|${PP}(?:the )?first half of ${MM}`, (m, _y, mm) => { const i = mesN(m[1] ?? m[2]); return i <= mm ? per("quincena", `en la primera quincena de ${ES_M[i]}`, `in the first half of ${EN_M[i]}`) : null; }],
  [`(?:el (?:dia )?)?(\\d{1,2}) de ${MM}(?! (?:de|del) )|(?:on )?${MM} (\\d{1,2})(?:st|nd|rd|th)?(?! \\d)\\b|(?:on )?the (\\d{1,2})(?:st|nd|rd|th)? of ${MM}`, (m, _y, mm) => { const d = +(m[1] ?? m[4] ?? m[5]), i = mesN(m[2] ?? m[3] ?? m[6]); return i <= mm && d >= 1 && d <= 31 ? per("dia", `el ${d} de ${ES_M[i]}`, `on ${EN_M[i]} ${d}`) : null; }],
  [`${PP}${MM} (?:de |del |of )?(?:(20\\d\\d)|ano pasado|last year)`, (m, y, mm) => mesDe(mesN(m[1]), m[2] ? +m[2] : y - 1, y, mm)],
  [`${PP}(?:el |the )?(?:(primer|segundo|tercer|cuarto|first|second|third|fourth) (?:trimestre|quarter)(?: (?:del|de este|of the|of this) (?:ano|year))?)`, (m, _y, mm) => { const q = ORD[m[1]] * 3; return rangoDe(q, q + 2, mm); }],
  [`${PP}(?:el |the )?(?:trimestre (?:pasado|anterior)|(?:last|previous) quarter)`, (_m, _y, mm) => { const q = Math.floor(mm / 3) * 3 - 3; return rangoDe(q, q + 2, mm); }],
  [`${PP}(?:el |the )?(?:mes antepasado|month before last)`, () => per("mes", "el mes antepasado", "the month before last")],
  [`hace (dos|tres|cuatro|cinco|seis|[2-6]) meses|(two|three|four|five|six|[2-6]) months ago`, (m, y, mm) => { const n = cuantos(m[1] ?? m[2]), k = y * 12 + mm - n; return mesDe(k % 12, Math.floor(k / 12), y, mm); }],
  [`hace un mes|(?:a|one) month ago|${PP}(?:el |the )?(?:mes (?:pasado|anterior)|(?:last|previous) month)`, () => per("mes", "el mes pasado", "last month")],
  [`${PP}(?:los |the )?(?:ultimos|last|past) (dos|tres|cuatro|cinco|seis|two|three|four|five|six|[2-6]) (?:meses|months)`, (m) => { const n = cuantos(m[1]); return per("mes", `en los últimos ${nES[n]} meses`, `in the last ${nEN[n]} months`); }],
  [`${PP}(?:lo que (?:va|llevo|llevamos) (?:del|de este|de) (?:ano)|este ano|this year(?: so far)?|so far this year)`, () => per("mes", "este año", "this year")],
  [`${PP}(?:lo que (?:va|llevo|llevamos) (?:del|de este) mes|este mes|el mes (?:actual|en curso)|(?:so far )?this month(?: so far)?)`, () => per("mes", "este mes", "this month")],
  [`${PP}(?:el )?ano pasado|${PP}last year`, (_m, y) => per("anio-pasado", `en ${y - 1}`, `in ${y - 1}`)],
  [`${PP}(?:el ano )?(20\\d\\d)`, (m, y) => (+m[1] === y ? per("mes", "este año", "this year") : +m[1] < y ? per("anio-pasado", `en ${m[1]}`, `in ${m[1]}`) : null)],
  [`antier|anteayer|antes de ayer|the day before yesterday`, () => per("corto", "antier", "the day before yesterday")],
  [`${PP}(?:el )?(?:(?:fin de semana|finde) (?:pasado|anterior))|${PP}el (?:fin de semana|finde)|(?:last|over the|this past) weekend`, () => per("corto", "el fin de semana pasado", "last weekend")],
  [`(?:el (?:dia )?)?(${DES.join("|")}) (?:pasado|anterior)|el (${DES.join("|")})|(?:last|on) (${DEN.join("|")})`, (m) => { const i = m[3] ? DEN.indexOf(m[3]) : DES.indexOf(m[1] ?? m[2]); return per("corto", `el ${DIA_ES[i]} pasado`, `last ${may(DEN[i])}`); }],
  [`${PP}(?:la )?semana (?:pasada|anterior)|last week`, () => per("corto", "la semana pasada", "last week")], [`${PP}esta semana|this week`, () => per("corto", "esta semana", "this week")],
  [`(?:el dia de )?ayer|yesterday`, () => per("corto", "ayer", "yesterday")], [`(?:el dia de )?hoy|today`, () => per("corto", "hoy", "today")],
  [`(?:(?:en |de )?lo que va de |so far in |${PP.slice(3, -2)}|en el mes de )?${MM}`, (m, y, mm) => { const i = mesN(m[1]); return i <= mm ? mesDe(i, y, y, mm) : mesDe(i, y - 1, y, mm); }],
];
const RE_T = REGLAS.map(([s, f]) => [new RegExp(`(?<![\\w])(?:${s})(?![\\w])`), f] as const);
const AJENO = /\b(desde|hasta|entre|a partir|since|until|between|trimestre|semestre|quincena|bimestre|quarter|half|dias?|days?|noche|tonight|manana|tomorrow|proxim\w*|next|viene|que entra|antes|ago|before|atras|fin de semana|finde|weekend|lunes|martes|miercoles|jueves|viernes|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|siempre|ever|diari[oa]s?|semanal(?:es)?|mensual(?:es)?|anual(?:es)?|daily|weekly|monthly|yearly|annual|semanas?|weeks?|meses|months?|mes|anos?|years?|ayer|hoy|ahora|navidad|christmas|19\d\d|20\d\d)\b/;
export const limpioT = (s: string) => pliega(s).replace(/[¿?¡!.,;:«»"()]+(?=\s|$)|(?<=\s|^)[¿?¡!.,;:«»"()]+/g, " ").replace(/\s+/g, " ").trim();
export function tiempo(texto: string, hoy: string): { per: Per; resto: string } | null {
  let t = limpioT(texto).replace(/^(?:ahora|now)\b/, "").trim(), p: Per = per("nada", "", ""); const y = +hoy.slice(0, 4), mm = +hoy.slice(5, 7) - 1;
  for (const [re, f] of RE_T) { const m = t.match(re); if (!m) continue; const x = f(m, y, mm); if (!x) return null; p = x; t = (t.slice(0, m.index!) + " " + t.slice(m.index! + m[0].length)).replace(/\s+/g, " ").trim(); break; }
  return AJENO.test(t) || RE_T.some(([re]) => re.test(t)) ? null : { per: p, resto: t };
}

/* ── EL PUENTE DE NOMBRES (su puente de lenguas sobre los
 * resolvedores de la casa: la persona pregunta «electricity»
 * y su libro dice «Luz». Diccionario cerrado: los nombres
 * bilingües de la propia app — LABELS de defaults — y una
 * lista general de gastos y fuentes de una casa. Solo
 * traduce hacia un nombre que YA está en el libro; si no lo
 * hay, no inventa.) ── */
const LISTA = `luz,electricidad,energia,energia electrica,corriente,recibo de luz,recibo de la luz|electricity,electric bill,electricity bill,power bill,light bill,power
agua,recibo del agua|water,water bill
gas,gas propano,cilindro de gas|gas,cooking gas,propane
gasolina,combustible,nafta,diesel|gasoline,fuel,gas,petrol
internet,wifi|internet,wifi,internet bill
celular,movil,recarga,recargas,plan del celular|cell phone,mobile,phone,phone bill,cell
telefono,telefono fijo|phone,landline,telephone
cable,television,tele,tv|cable,tv,television
renta,alquiler,arriendo|rent
hipoteca|mortgage
despensa,super,supermercado,mandado,viveres|groceries,grocery,supermarket,food shopping
comida,alimentos,alimentacion|food
restaurante,comer afuera|restaurant,eating out,dining out,dining
comida rapida|fast food
cafe,cafecito,cafeteria|coffee
pan,panaderia|bread,bakery
pan dulce|sweet bread,pastry
leche|milk
carne,carniceria|meat,butcher
pollo|chicken
fruta,verdura,frutas y verduras|fruit,vegetable,produce
tortilla|tortilla
pizza|pizza
dulce,golosina|candy,sweet
refresco,gaseosa,bebida|soda,soft drink,drink
cerveza,cervecita,birra|beer
licor,trago|liquor,booze,alcohol
cigarro,cigarrillo|cigarette
taxi,carrera|taxi,cab,taxi ride
bus,autobus,pasaje|bus,bus fare
transporte|transport,transportation
transporte publico|public transport,transit
parqueo,estacionamiento|parking
mecanico,taller|mechanic,car repair
repuesto|part,spare part
llanta|tire
seguro|insurance
seguro del carro,seguro de auto|car insurance,auto insurance
medicina,medicamento,farmacia,remedio|medicine,med,medication,pharmacy,drugstore
medico,doctor|doctor,medical
dentista|dentist
hospital,clinica|hospital,clinic
salud|health
ropa|clothe,clothing
zapato|shoe
uniforme|uniform
colegio,escuela,colegiatura|school,tuition,school fee
universidad|college,university
utiles,utiles escolares|supply,school supply
libro|book
juguete|toy
panal|diaper
gimnasio,gym|gym,fitness
cine,pelicula|movie,cinema
concierto,evento|concert,event
fiesta|party
entretenimiento,diversion|entertainment,fun
suscripcion|subscription
viaje|travel,trip
hotel|hotel
boleto,entrada|ticket
regalo|gift,present
flor|flower
lavanderia|laundry
peluqueria,barberia,corte de pelo|haircut,barber,hairdresser
maquillaje|makeup
belleza|beauty,grooming
jabon|soap
higiene|toiletry,hygiene
limpieza|cleaning,cleaning supply
mueble|furniture
herramienta|tool
pintura|paint
reparacion|repair
mantenimiento|maintenance
mascota|pet
perro|dog
gato|cat
veterinario|vet
impuesto|tax
comision|fee,commission
remesa,envio|remittance,money sent home
ahorro|saving
negocio|business
inventario,mercaderia|inventory,stock
personal|personal
familia|family
casa,hogar|home,house
salario,sueldo,quincena,nomina|salary,paycheck,wage,pay
pension,jubilacion|pension,retirement
consultoria|consulting
reposteria,postre|baking,dessert
costura|sewing
clase,tutoria|tutoring,class,lesson
freelance,trabajo independiente|freelance
diseno|design
carpinteria|carpentry
jardineria|gardening
fotografia|photography
musica|music
mesada|allowance
beca|scholarship
bono,aguinaldo|bonus
propina|tip
venta|sale`;
const ART = /^(?:(?:el|la|los|las|lo|mi|mis|un|una|the|my|a) )+/;
const uno = (w: string) => { if (w.length < 4) return w; const x = w.replace(/y$/, "i"); return /ss$/.test(x) ? x : x.replace(/(?:es|s|e)$/, ""); };
export const raiz = (s: string) => pliega(s).replace(/[^\p{L}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim().replace(ART, "").split(" ").map(uno).join(" ");
const G = [...LISTA.split("\n").map((l) => { const [a, b] = l.split("|"); return { es: a.split(",").map(raiz), en: b.split(",").map(raiz) }; }), ...Object.values(LABELS).filter((x: any) => !/^(otros?|other)$/i.test(x.es)).map((x: any) => ({ es: x.es.split(" / ").map(raiz), en: x.en.split(" / ").map(raiz) }))];
const DONDE = new Map<string, number[]>(); G.forEach((g, i) => { for (const w of new Set([...g.es, ...g.en])) DONDE.set(w, [...(DONDE.get(w) ?? []), i]); });
export type Nombre = { nombre: string; nombreEs: string; nombreEn: string; raiz: string; lado: "gasto" | "entra"; orden: 0 | 1 | 2 };
export type LibroNombres = { nombres: Nombre[]; deben: string[]; debo: string[] };
/** Lo que las manos miran del libro: cómo se llaman las cosas y quién me debe. Ni montos ni fechas.
 * Los nombres de la estructura (categoría y subcategoría) guardan su etiqueta en las dos lenguas,
 * la oficial de la app; el concepto libre guarda solo su forma escrita. */
export function mira(libro: any): LibroNombres {
  const m = new Map<string, Nombre>(), pon = (n: string, lado: "gasto" | "entra", orden: 0 | 1 | 2, nEs?: string, nEn?: string) => { const r = raiz(n ?? ""); if (!r || /^(otro|other)$/.test(r)) return; const k = lado + r, v = m.get(k); if (!v || v.orden > orden) m.set(k, { nombre: (n ?? "").trim(), nombreEs: (nEs ?? n ?? "").trim(), nombreEn: (nEn ?? n ?? "").trim(), raiz: r, lado, orden }); }, lang: Lang = libro.settings?.lang ?? "es";
  const N = makeNamer(libro.structure, lang), NEs = makeNamer(libro.structure, "es"), NEn = makeNamer(libro.structure, "en");
  for (const x of Object.values(libro.months ?? {}) as any[]) for (const l of x.lines ?? []) { const lado = String(l.kind).startsWith("income") ? "entra" : "gasto"; pon(l.concept, lado, 0); if (lado === "gasto") { if (l.subId) pon(N.sub(l.subId), lado, 1, NEs.sub(l.subId), NEn.sub(l.subId)); if (l.categoryId) pon(N.cat(l.categoryId), lado, 2, NEs.cat(l.categoryId), NEn.cat(l.categoryId)); } }
  return { nombres: [...m.values()], deben: (libro.lent ?? []).map((x: any) => x.person), debo: (libro.loans ?? []).map((x: any) => x.lender) };
}
/* EL NOMBRE QUE LA PREGUNTA FORMULADA LLEVA (adaptación de
 * la casa, 2026-12-26): la persona lo nombró con su propia
 * palabra del libro → viaja tal como el libro lo escribe.
 * El puente lo tradujo o lo trajo por sinónimo → solo viaja
 * si es nombre de la estructura, con su etiqueta oficial en
 * la lengua de la pregunta; el concepto libre traducido no
 * viaja, porque el motor de la casa no lo lee en la otra
 * lengua y la mano serviría otra pregunta. Ahí la mano
 * calla: es la disciplina 1 leída sobre el nombre. */
export function nombrePara(n: Nombre, trozo: string, app: Lang): string | null {
  if (raiz(trozo) === n.raiz) return n.nombre;
  if (n.orden > 0) return app === "es" ? n.nombreEs : n.nombreEn;
  return null;
}
export function enLibro(palabra: string, L: LibroNombres, lado?: "gasto" | "entra"): Nombre | null {
  const r = raiz(palabra), N = L.nombres.filter((n) => !lado || n.lado === lado), ya = N.filter((n) => n.raiz === r); if (ya.length) return ya.length === 1 ? ya[0] : null;
  const g = DONDE.get(r) ?? [], c = N.filter((n) => g.some((i) => G[i].es.includes(n.raiz) || G[i].en.includes(n.raiz))); if (!c.length) return null; const o = Math.min(...c.map((n) => n.orden)), b = c.filter((n) => n.orden === o); return b.length === 1 ? b[0] : null;
}
export function halla(t: string, L: LibroNombres): { n: Nombre; trozo: string; resto: string } | null {
  const w = t.split(" "); for (let k = 4; k >= 1; k--) for (let i = 0; i + k <= w.length; i++) { const s = w.slice(i, i + k).join(" "); if (k > 1 && (ART.test(s + " ") && ART.test(w[i] + " ") || /^(de|del|en|a|por|on|in|for|of|to)$/.test(w[i]) || /^(de|del|en|a|por|on|in|for|of|to|el|la|the)$/.test(w[i + k - 1]))) continue; if (k === 1 && /^(gas(?:to|tos|te|ta|tado)?|pago|entradas?|ventas?|sales?|class|personal|part|pay|power|sweet|present|fun|book)$/.test(s) && !L.nombres.some((n) => n.raiz === raiz(s))) continue; const n = enLibro(s, L); if (n) return { n, trozo: s, resto: [...w.slice(0, i), n.lado === "gasto" ? "@gasto" : "@entra", ...w.slice(i + k)].join(" ") }; }
  return null;
}
const FES = new Set("el la los las de del que en mi mis cuanto cuanta cuantos cuantas quien quienes a con por para se me le les lo es son esta este estos un una y o si no gaste gasto gastos gastado pague debo debe deben he ha he sido fue plata dinero dame dime total mes ano ayer hoy semana pasado pasada".split(" ")), FEN = new Set("the of my in on for how much many did do does i have has what who is are was were to from it me give and this that last month week year spend spent spending money total owe owes yesterday today paid pay cost up out".split(" "));
export function lengua(q: string, app: Lang): Lang { let e = 0, i = 0; for (const w of pliega(q).replace(/[^a-z ]+/g, " ").split(/\s+/)) { if (FES.has(w)) e++; if (FEN.has(w)) i++; } return e > i ? "es" : i > e ? "en" : app; }

/* ── LAS TRES MANOS ── */
export type Tema = "gasto" | "concepto" | "ingreso" | "fuente" | "ventas";
/** La pregunta para el motor, en la lengua de la app; null donde el motor no tiene forma buena (sondeado). */
export function formula(tema: Tema, p: Per, l: Lang, nombre = ""): string | null {
  const e = l === "es", d = e ? p.es : p.en, x = nombre.toLowerCase(), j = (s: string) => `${s}${d ? " " + d : ""}?`; if (p.c !== "nada" && !d) return null;
  if (p.c === "dia") return tema === "gasto" ? j(e ? "¿Cuánto gasté" : "How much did I spend") : null;
  if (p.c === "tramo") return !e ? null : tema === "gasto" ? j("¿Cuánto gasté") : tema === "ingreso" ? j("¿Cuánto me entró") : null;
  if (tema === "gasto") return !e && p.c === "quincena" ? null : j(e ? "¿Cuánto gasté" : "How much did I spend");
  if (tema === "concepto") return e && p.c === "rango" ? `Gastos de ${x} ${d}` : j(e ? `¿Cuánto gasté en ${x}` : `How much did I spend on ${x}`);
  if (tema === "ingreso") return j(e ? "¿Cuánto me entró" : "How much came in"); if (tema === "fuente") return j(e ? `¿Cuánto me entró de ${x}` : `How much came in from ${x}`);
  return p.c === "corto" || p.c === "anio-pasado" ? j(e ? "¿Cuánto gané en ventas" : "How much came in from sales") : j(e ? "¿Cuánto vendí" : "How much did I sell");
}
const RE_VENTA = /\b(vent(?:a|as)|vend\w*|(?<!\b(?:me|se|que|te) )sales?|sell|selling|sold)\b/, RE_GASTO = /\b(gast\w*|desembols\w*|pague|pagado|pagamos|spen[dt]\w*|expens\w*|outlays?|paid|costs?|costo|costado|se (?:me )?(?:fue|ha ido|va)|went (?:out|on|to))\b/, RE_ENTRA = /\b(entro|entraron|entrado|entradas?|ingres\w*|gane|ganado|ganancias?|recibi\w*|cobre|cobrado|pagaron|came|come in|incomes?|earn\w*|made?|make|receiv\w*|revenue|took in|take in|br(?:ought|ing) in|dejo|dejaron)\b/;
const DEMAS = /\b(que cantidad|que monto|la cantidad|cantidad|amount|dinero|plata|money|se|en total|in total|overall)\b/g;
const OTRA = /\b(sobr\w+|qued\w+|left|ahorr\w+|sav\w+|mand\w+|envi\w+|sent|send|compr\w+|b(?:uy|ought)\w*|purchas\w*|quien\w*|who\w*|cuant[oa]s|how many|normal\w*|clear\w*|after|voy|van|vas|gonna|going(?! (?:to|into|on) (?:the |my )?cosa)|would|borr\w+|cheap\w*|barat\w+|car[oa]s?|expensive|presupuest\w*|budget\w*|cuentas?|accounts?|fuera de|sin|without|except|menos|salvo|mucho|demasiado|too much|a lot|i (?:need|want|plan) to(?! (?:know|see)))\b/;
const RAIZG = /\b(gast\w*|egres\w*|salidas?|pag(?:ue|ado|amos|os|ando)|desembols\w*|solt\w*|puse|puesto|met[ií]|metido|ech[eé]|echado|usado|use|invert\w*|cost\w*|sal(?:io|e|ido)|(?:fue|ido|va)|spen[dt]\w*|expens\w*|outgoings|outlays?|pa(?:id|y)|payments?|went|gone|put|handed?|laid?|lay|set me back|used?)\b/;
const otra = (t: string) => cambia(t) || OTRA.test(t), sinNombre = (t: string, L: LibroNombres) => halla(t, L)?.resto.replace(/@\w+/, "cosa") ?? t;
export type Mano = { tema: Tema; pregunta: string | null; por?: string };
const no = (por: string, tema: Tema = "gasto"): Mano => ({ tema, pregunta: null, por });
/** HISTORIA · solo contesta si TODAS las palabras de la frase le son conocidas. */
export function historia(q: string, app: Lang, L: LibroNombres, hoy: string): Mano {
  const t = tiempo(q, hoy); if (!t) return no("tiempo"); if (/\d/.test(t.resto)) return no("trae un monto"); if (otra(sinNombre(t.resto, L))) return no("pide otra cosa");
  const v = RE_VENTA.test(t.resto), h = halla(t.resto, L), n: Nombre | null = h?.n ?? null, llano = (h ? h.resto.replace(/@\w+/, " ") : t.resto).replace(/ '?s\b/g, " ").replace(/\s+/g, " ").trim(), g = RE_GASTO.test(llano), i = RE_ENTRA.test(llano), esVenta = !!n && n.lado === "entra" && RE_VENTA.test(pliega(h!.trozo));
  let tema: Tema; if (v && !g && (!n || esVenta)) tema = "ventas"; else if (g && !i && !v) { if (n && n.lado !== "gasto") return no("nombre del otro lado"); tema = n ? "concepto" : "gasto"; } else if (i && !g && !v) { if (n && n.lado !== "entra") return no("nombre del otro lado"); tema = n ? "fuente" : "ingreso"; }
  else if (!g && !i && !v && n) tema = n.lado === "gasto" ? "concepto" : "fuente"; else return no("sin tema claro");
  const r = llano.replace(DEMAS, " ").replace(/\s+/g, " ").trim(), sobra = tema === "ventas" ? residuoVenta(r) : tema === "ingreso" || tema === "fuente" ? residuoEntrada(r) : residuoGasto(r); if (sobra !== "") return no("palabra que no conozco", tema);
  const nom = n ? nombrePara(n, h!.trozo, app) : ""; if (n && nom === null) return no("nombre traducido sin forma", tema);
  const pregunta = formula(tema, t.per, app, nom ?? ""); return pregunta ? { tema, pregunta } : no("sin forma buena en el motor", tema);
}
/** GASTOS · busca el concepto en el libro (puente incluido) y no exige conocer el verbo. */
export function gasto(q: string, app: Lang, L: LibroNombres, hoy: string, lexico: Set<string>, p = 0): Mano {
  const t = tiempo(q, hoy); if (!t) return no("tiempo"); if (/\d/.test(t.resto)) return no("trae un monto"); if (otra(sinNombre(t.resto, L))) return no("pide otra cosa");
  const h = halla(t.resto, L); if (h && h.n.lado !== "gasto") return no("nombre del otro lado"); const resto = (h ? h.resto.replace(/@\w+/, " ") : t.resto).trim(); if (RE_VENTA.test(resto) || (RE_ENTRA.test(resto) && !RE_GASTO.test(resto))) return no("habla de entradas");
  if (/\b(deb|deud|prest|ow(?:e|ing)|debt|loan|lent|lend)\w*/.test(resto)) return no("habla de deudas"); if (!h && halla(resto, { ...L, nombres: L.nombres.filter((n) => n.lado === "entra") })) return no("nombre del otro lado");
  const raras = resto.replace(/[^\p{L}' ]+/gu, " ").split(/\s+/).filter((w) => w && !lexico.has(w)); const raizG = RAIZG.test(resto);
  if (!h && !raizG) return no("sin tema claro");
  /* «¿De cuánto fue el recibo?» pregunta por una cosa que
   * el libro no nombra: «recibo» pasa el residuo porque la
   * misma palabra es verbo conocido («recibo» de recibir),
   * y la mano formulaba la pregunta desnuda por el mes
   * entero. La cosa preguntada con su artículo y sin nombre
   * en el libro calla la mano. Medido en el campo contra
   * la 1084. */
  if (!h && /\b(?:fue|fueron|es|era|was|were)\s+(?:el|la|los|las|the)\s+\p{L}+\s*$/u.test(resto)) return no("pregunta por una cosa sin nombre en el libro");
  if (raras.length > (h && (raizG || p >= 0.95) ? 1 : 0)) return no("palabra que no conozco");
  const nom = h ? nombrePara(h.n, h.trozo, app) : ""; if (h && nom === null) return no("nombre traducido sin forma");
  const pregunta = formula(h ? "concepto" : "gasto", t.per, app, nom ?? ""); return pregunta ? { tema: h ? "concepto" : "gasto", pregunta } : no("sin forma buena en el motor");
}
/* LA SEGUNDA VERSIÓN · la categoría en dos cajones calla, y el rango español se formula «se me fue». */
/** Nombres de categoría que el libro usa en más de un cajón. */
export function dobles(libro: any): string[] {
  const N = makeNamer(libro.structure, libro.settings?.lang ?? "es"), m = new Map<string, Set<string>>();
  for (const x of Object.values(libro.months ?? {}) as any[]) for (const l of x.lines ?? []) if (l.categoryId && !String(l.kind).startsWith("income")) { const n = pliega(N.cat(l.categoryId) ?? "").trim(); if (n) m.set(n, (m.get(n) ?? new Set()).add(l.categoryId)); }
  return [...m].filter(([, ids]) => ids.size > 1).map(([n]) => n);
}
export function corrige<T extends { pregunta: string | null; por?: string; calla?: string }>(m: T, dos: string[]): T {
  if (!m.pregunta) return m; const z = pliega(m.pregunta); if (dos.some((n) => new RegExp(`\\b(?:en|de|on) ${n}\\b`).test(z))) return { ...m, pregunta: null, por: "categoría en dos cajones", calla: "categoría en dos cajones" };
  return { ...m, pregunta: m.pregunta.replace(/^¿Cuánto gasté (?=entre (?!el \d))/, "¿Cuánto se me fue ") };
}
/* LA TERCERA VERSIÓN · la pregunta que pide en qué, no cuánto, calla; la preposición colgando, siempre. */
const PREGUNTA_QUE = /^(?:¿ ?)?(?:y |and )?(?:(?:en|de|a|por) )?(?:que|donde|quien(?:es)?|what|where|who|which)\b(?! (?:cantidad|monto|amount|total|suma))/, SUMA = /\b(add up to|come (?:out )?to|came (?:out )?to|total|sum|suman?|amount|in all|altogether)\b/, COLGADA = /\b(?:on|in|for|from|at|with|en|de|por|con)$/;
export function pideQue(q: string, hoy: string, L: LibroNombres): boolean { const t = tiempo(q, hoy); if (!t) return false; const r = pliega(t.resto).replace(/[¿?¡!.,]/g, " ").replace(/\s+/g, " ").trim(); return COLGADA.test(r) || (PREGUNTA_QUE.test(r) && !SUMA.test(r) && !halla(t.resto, L)); }
export function afina<T extends { pregunta: string | null; por?: string; calla?: string }>(m: T, q: string, hoy: string, dos: string[], L: LibroNombres): T {
  const x = corrige(m, dos); return x.pregunta && pideQue(q, hoy, L) ? { ...x, pregunta: null, por: "pide en qué, no cuánto", calla: "pide en qué, no cuánto" } : x;
}
/* ME DEBEN · la frase tiene que decir que la plata viene hacia mí. */
const YO_DEBO = /\b(?:debo|debemos|adeudo|estoy debiendo|ando debiendo|debiendole\w*|quede debiendo|mis? deudas?|acreedor\w*|por pagar(?!me)|pagarles?|que (?:yo )?(?:le |les )?pague|devolverles?|me (?:ha |han )?prest(?:o|aron|ado)|me di(?:o|eron) prestad\w|estoy en deuda|endeudad\w|i (?:still )?owe|do i (?:still )?owe|am i in debt|am i owing|my debts?|creditors?|i borrow\w*|did i borrow|have i borrowed|(?:lent|loaned|lend|loan) me|i (?:have|need) to (?:pay|give)|waiting for me to pay|who(?:m)? is owed|by me)\b/;
const A_MI = /\b(a mi favor|in my favor|receivables|devuel\w+|devolv\w+|me (?:tienen?|falta) que (?:me )?d(?:ar|en)|gives? me|coming back to me|behind with me)\b/, HACIA_MI = /\b(me|(?:pagar|devolver|dar|cancelar)me|mi[oa]s?|a mi favor|conmigo|cobr\w+|prest(?:e|ad[oa]s?|amos)|deudor\w*|my|mine|len[dt]\w*|loan\w*|owed|collect|debtors?|receivables)\b/;
const CUANDO = /\b(cuando|when|desde|since|how long|hace cuanto|por que|why|como|how do|how can|how come|mas|menos|most|least|cuant[oa]s|how many|primero|first|interes\w*|interest|vence\w*|due (?:on|date|soon)|should|deberia\w*|conviene|puedo|can i|would|si|if|when|will|va a|van a|voy|going to|already|ya|disculpa|apology|explicacion|un favor|a favor|horas?|hour|abon\w*|pago|pagaron|paid me|gave|borra\w*|delete|remove|perdon\w*|forgive)\b/;
/* La cerca de dirección de la casa, sobre la de la mina:
 * «owed» a secas cuenta como dirección hacia mí en la lista
 * HACIA_MI de la mina, y sin cabeza delante la frase que
 * nombra lo debido SOBRE lo que yo debo («total owed on
 * loans», «la deuda con mi papá», «cuánto me falta pagar»)
 * pasaba por deuda a favor. Esos marcos callan la mano. */
const DEBO_MARCA = /\b(falta pagar|deuda con|mi deuda|my debt|i owe|owed on|owe on|anything owed|is owed|still owed|owed to (?!me\b))\b/;
const HACIA_MI_MARCA = /\b(me deben|me debe|owed to me|a mi favor)\b/;
export function mede(clase: string, q: string, app: Lang, L: LibroNombres, lexico: Set<string>): { pregunta: string | null; por?: string } {
  const t = limpioT(q), z = pliega(t).replace(/^(?:ya|si) /, ""), sinYa = z.replace(/\b(?:un|el|algun) pago\b/g, " ").replace(/\b(?:should|can|could) i (?=(?:be )?(?:collect|get|expect))|\b(?:puedo|deberia) (?=(?:cobr|recib|recuper))|\bshould (?=(?:\w+ ){0,2}(?:repay|give|pay) me)/g, " ").replace(/\b(?:has|have|hasn't|haven't|did|didn't) paid me\b/g, " "); if (/\d/.test(z)) return { pregunta: null, por: "trae un monto" }; if (YO_DEBO.test(z) || (DEBO_MARCA.test(z) && !HACIA_MI_MARCA.test(z))) return { pregunta: null, por: "la otra dirección" };
  if (!nombra("deudas", z) && !A_MI.test(z)) return { pregunta: null, por: "sin tema claro" }; if (CUANDO.test(sinYa)) return { pregunta: null, por: "pide otra cosa" };
  if (!HACIA_MI.test(z.replace(/^(?:dame|decime|dime|muestrame|show me|tell me|give me|can you tell me)\b/, " ")) && !L.deben.some((x) => z.includes(pliega(x)))) return { pregunta: null, por: "sin dirección" };
  const quienes = L.deben.filter((x) => new RegExp(`(?<![\\p{L}])${pliega(x)}(?![\\p{L}])`, "u").test(z)), e = app === "es";
  if (quienes.length > 1) return { pregunta: null, por: "dos personas" }; if (quienes.length === 1 && L.debo.some((x) => pliega(x) === pliega(quienes[0])) && !/\b(me|conmigo|owes?|lend|lent|preste|loaned)\b/.test(z)) return { pregunta: null, por: "nos debemos los dos" }; if (quienes.length === 1) return { pregunta: e ? `¿Cuánto me debe ${quienes[0]}?` : `How much does ${quienes[0]} owe me?` };
  const raras = z.replace(/[^\p{L}' ]+/gu, " ").split(/\s+/).filter((w) => w && !lexico.has(w)); if (raras.length) return { pregunta: null, por: clase === "pers" ? "persona que no me debe en el libro" : "palabra que no conozco" };
  return { pregunta: clase === "quien" || (clase === "pers" && /\b(quien\w*|who\w*)\b/.test(z)) ? (e ? "¿Quién me debe?" : "Who owes me?") : e ? "¿Cuánto me deben en total?" : "How much am I owed in total?" };
}

/* ── EL LÉXICO DE LA CASA: las palabras que las manos
 * conocen son las de sus propias listas cerradas, las del
 * diccionario del puente y los nombres del libro. ── */
function lexicoDe(L: LibroNombres): Set<string> {
  const s = new Set<string>([...RELLENO, ...COMUN, ...PERS, ...LISTA_GASTO, ...LISTA_ENTRA, ...LISTA_VENTA]);
  /* Solo entran las palabras de los grupos del puente que
   * el libro tiene: la palabra de un grupo ausente
   * («dentista» sin cajón de salud en el libro) es residuo
   * desconocido, no relleno conocido — con ella dentro, la
   * mano tiraba el concepto y formulaba la pregunta desnuda
   * por el mes entero. Medido en el campo contra la 1084:
   * «gaste en el dentista» y «spent money at the vet»
   * servían el total del mes. */
  const presentes = new Set(L.nombres.map((n) => n.raiz));
  for (const g of G) { if (![...g.es, ...g.en].some((w) => presentes.has(w))) continue; for (const w of [...g.es, ...g.en]) for (const t of w.split(" ")) s.add(t); }
  for (const n of L.nombres) for (const t of n.raiz.split(" ")) s.add(t);
  for (const p of [...L.deben, ...L.debo]) for (const t of pliega(p).split(" ")) s.add(t);
  for (const w of ["cantidad", "monto", "amount", "dinero", "plata", "money", "total", "mes", "ano", "semana", "ayer", "hoy", "pasado", "pasada", "month", "week", "year", "last", "yesterday", "today"]) s.add(w);
  return s;
}

/* ── EL VETO DE REMESAS Y LA CERCA DE LA DESPENSA ──
 * El veto va delante de todas las piezas, manos incluidas:
 * donde la frase trae marco de dinero enviado o recibido,
 * ninguna mano formula nada. La cerca de la despensa es el
 * mismo veto sobre su forma medida: «mandado» con marco de
 * llegada («lo que me han mandado») es remesa; el «mandado»
 * de la compra, con su verbo de gasto y sin ese marco, no. */
export function vetoRemesa(foldedRaw: string): boolean {
  const f = pliega(foldedRaw);
  if (/\b(remesas?|remittance|remittances)\b/.test(f)) return true;
  const envio = /\b(mand\w+|envi\w+|remit\w+|sent|send|sending)\b/.test(f);
  const dinero = /\b(dinero|plata|money|dolares|dollars|cordobas|pesos|sueldo|pago|paga)\b/.test(f);
  const haciaMi = /\b(me|a mi|para mi|to me|for me)\b/.test(f);
  if (envio && (dinero || haciaMi)) return true;
  if (/\bmandado\b/.test(f) && /\b(me|han|ha|recibi\w*|llego|llegaron)\b/.test(f)) return true;
  if (/\b(llego|llegaron) de\b/.test(f) && dinero) return true;
  return false;
}

/* ── LA ENTRADA DE LAS MANOS ──
 * La pregunta reformulada, o null. El asiento (en ask2) la
 * corre por la cascada entera una sola vez; si la cascada
 * también calla, el desconocido original queda en pie. */
/* El esqueleto de la casa: la mano solo reformula una
 * pregunta que trae su propio verbo de las familias que la
 * mano conoce, o su cabeza de cantidad con un nombre del
 * libro hallado en la frase. El fragmento sin verbo y sin
 * cabeza («transporte?», «y en comida», «how much») es
 * territorio del hilo de la conversación, no de la mano: en
 * la mina una cabeza ya lo había separado; aquí lo separa
 * esta cerca. Y el turno que abre con conjunción y trae un
 * marco vivo es continuación de ese marco: la mano calla. */
const VERBO_MANO = /\b(gast\w*|desembols\w*|salio|salieron|entro|entraron|ingres\w*|vend\w*|cobr\w*|recib\w*|llego|spent|spending|came in|went out|laid out|debe|deben|debiendo|owes?|owed|owing)\b/;
const CABEZA_MANO = /\b(cuanto|cuanta|cuantos|cuantas|how much|how many)\b/;
export function manoPara(libro: any, raw: string, app: Lang, hoy: string, conMarco = false): string | null {
  if (vetoRemesa(raw)) return null;
  const pleg = pliega(raw);
  if (conMarco && /^(y|and|e)\s/.test(pleg)) return null;
  const L = mira(libro);
  if (!VERBO_MANO.test(pleg) && !(CABEZA_MANO.test(pleg) && halla(raw, L))) return null;
  const lex = lexicoDe(L);
  const dos = dobles(libro);
  const h = afina(historia(raw, app, L, hoy), raw, hoy, dos, L);
  if (h.pregunta) return h.pregunta;
  /* En la mina la mano de gastos corría tras una cabeza que
   * ya había clasificado la frase; en la casa no hay cabeza
   * delante, así que la disciplina de la tercera versión
   * (la pregunta en qué y la preposición colgando) guarda
   * también a esta mano, por la misma afina. */
  const g = afina(gasto(raw, app, L, hoy, lex), raw, hoy, dos, L);
  if (g.pregunta) return g.pregunta;
  const clase = /\b(quien\w*|who)\b/.test(pliega(raw)) ? "quien" : "pers";
  const m = mede(clase, raw, lengua(raw, app), L, lex);
  return m.pregunta;
}
