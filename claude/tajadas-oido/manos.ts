/* LAS MANOS · sacan de la frase los datos que la pregunta fija del oído perdía (monto, tasa, periodo, concepto, persona) y arman una pregunta
 * que el motor ya sabe contestar. Puras y sin libro. Lo que no entienden con certeza lo devuelven como null, y entonces la tajada calla. */
export type Lang = "es" | "en";
export const pliega = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{Mn}/gu, "").replace(/[’`]/g, "'");
const limpia = (s: string) => s.replace(/[¿?¡!.,;:«»"()]+(?=\s|$)|(?<=\s|^)[¿?¡!.,;:«»"()]+/g, " ").replace(/\s+/g, " ").trim();

/* ── EL PERIODO ── */
const MES_ES = "enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre".split(" "), MES_EN = "january february march april may june july august september october november december".split(" ");
const N_ES: Record<string, string> = { "2": "dos", "3": "tres", "4": "cuatro", "5": "cinco", "6": "seis" }, N_EN: Record<string, string> = { "2": "two", "3": "three", "4": "four", "5": "five", "6": "six" };
const num = (l: Lang, n: string) => (l === "es" ? N_ES : N_EN)[n] ?? n;
const PERIODOS: [RegExp, (l: Lang, m: RegExpMatchArray) => string][] = [
  [/\b(?:en |durante |over |in |for |during )?(?:los |the )?(?:ultimos|last|past) (dos|tres|cuatro|cinco|seis|two|three|four|five|six|[2-6]) (?:meses|months)\b/, (l, m) => (l === "es" ? `en los últimos ${num(l, m[1])} meses` : `in the last ${num(l, m[1])} months`)],
  [/\b(?:en )?(?:lo )?que (?:va|llevo|llevamos) (?:del|de este) ano\b|\b(?:en |de )?este ano\b|\bthis year(?: so far)?\b|\bso far this year\b/, (l) => (l === "es" ? "este año" : "this year")],
  [new RegExp(`\\b(?:en |in )?(?:lo que va de |so far in |back in |en |in |durante |during |de |del mes de |for )?(${[...MES_ES, ...MES_EN].join("|")})\\b`), (l, m) => (l === "es" ? `en ${m[1]}` : `in ${m[1][0].toUpperCase()}${m[1].slice(1)}`)],
  [/\b(?:en )?(?:lo )?que (?:va|llevo|llevamos) (?:del|de este) mes\b|\b(?:en |de )?(?:este mes|el mes actual|el mes en curso)\b|\b(?:so far )?this month(?: so far)?\b/, (l) => (l === "es" ? "este mes" : "this month")],
  [/\b(?:en |de )?(?:el |del )?(?:mes (?:pasado|anterior)|otro mes)\b|\b(?:in |for )?(?:the )?(?:last|previous) month\b/, (l) => (l === "es" ? "el mes pasado" : "last month")],
  [/\b(?:en |de )?(?:la )?semana (?:pasada|anterior)\b|\blast week\b/, (l) => (l === "es" ? "la semana pasada" : "last week")],
  [/\b(?:en |de )?esta semana\b|\bthis week\b/, (l) => (l === "es" ? "esta semana" : "this week")], [/\b(?:el dia de )?(?:ayer)\b|\byesterday\b/, (l) => (l === "es" ? "ayer" : "yesterday")], [/\b(?:el dia de )?hoy\b|\btoday\b/, (l) => (l === "es" ? "hoy" : "today")],
];
/** Tiempo que el motor no contesta bien (especies 9 a 13 y 25 del libro nuevo) o que no es un periodo único: se calla. */
const TIEMPO_AJENO = /\b(desde|hasta|entre|a partir|since|until|between|from .* to|trimestre|semestre|quincena|bimestre|quarter|dias?|days?|noche|proxim\w*|next|viene|que entra|ano pasado|last year|antes?|ago|antier|anteayer|fin de semana|finde|weekend|lunes|martes|miercoles|jueves|viernes|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|siempre|ever|diari[oa]s?|semanal(?:es)?|mensual(?:es)?|anual(?:es)?|daily|weekly|monthly|yearly|annual|semanas?|weeks?|meses|months?|mes|anos?|years?|19\d\d|20\d\d)\b/;
export type Periodo = { dice: string; resto: string } | null;
/** El periodo dicho de otro modo y la frase sin él. dice = "" si no hay periodo. null = hay tiempo que no sé tratar. */
export function periodo(texto: string, l: Lang): Periodo {
  let t = limpia(pliega(texto)), dice = "";
  for (const [re, f] of PERIODOS) { const m = t.match(re); if (m) { dice = f(l, m); t = limpia(t.slice(0, m.index!) + " " + t.slice(m.index! + m[0].length)); break; } }
  if (TIEMPO_AJENO.test(t) || PERIODOS.some(([re]) => re.test(t))) return null;
  return { dice, resto: t };
}

/* ── EL DINERO ── */
const USD = "(?:dolar(?:es)?|dollars?|usd|bucks|verdes)", NIO = "(?:cordobas?|cords?|nio)", N = "\\d[\\d,]*(?:\\.\\d+)?";
const OTRA = /\b(euros?|pesos?|colon(?:es)?|lempiras?|quetzal(?:es)?|soles|libras?|pounds?|yen(?:es)?|reales|bitcoins?|mil|millones|thousand|million|k)\b|[€£%]/;
export function cambio(texto: string, l: Lang): string | null {
  const t = pliega(texto).replace(/c\$\s*/g, "c$").replace(/\bus\$\s*/g, "$").replace(/(^|[^c])\$\s+/g, "$1$"); if (OTRA.test(t)) return null;
  const montos: { n: string; cur: "USD" | "NIO"; i: number; f: number }[] = [];
  for (const m of t.matchAll(new RegExp(`(c\\$|\\$)?(${N})(?:\\s*(${USD}|${NIO})\\b)?`, "g"))) { const c = m[3] ? (new RegExp(`^${USD}$`).test(m[3]) ? "USD" : "NIO") : m[1] === "c$" ? "NIO" : m[1] === "$" ? "USD" : null; montos.push({ n: m[2].replace(/,/g, "").replace(/\.$/, ""), cur: c as any, i: m.index!, f: m.index! + m[0].length }); }
  const con = montos.filter((m) => m.cur), sin = montos.filter((m) => !m.cur); if (con.length !== 1 || sin.length > 1) return null;
  const a = con[0], fuera = t.slice(0, a.i) + " " + t.slice(a.f), meta = new RegExp(`\\b${a.cur === "USD" ? NIO : USD}\\b`).test(fuera); const u = a.cur === "USD";
  if (sin.length) {
    const r = sin[0], antes = t.slice(Math.max(0, r.i - 22), r.i), despues = t.slice(r.f, r.f + 14);
    if (!/(?:\ba|\bat|\bde|\bof|\ben|\bis|=|\bpagan|\bdan|\bpay)\s*$/.test(antes) && !/^\s*(?:por|per|x|cada|el|a|the) /.test(despues)) return null; if (Number(r.n) <= 1) return null;
    return l === "es" ? `¿Cuánto es ${a.n} ${u ? "por" : "entre"} ${r.n}?` : (u ? `How much is ${a.n} times ${r.n}?` : `How much is ${a.n} / ${r.n}?`);
  }
  if (!meta) return null;
  return l === "es" ? `¿Cuánto es ${a.n} ${u ? "dólares en córdobas" : "córdobas en dólares"}?` : `How much is ${a.n} ${u ? "dollars in cordobas" : "cordobas in dollars"}?`;
}

/* ── LO QUE SOBRA · quitadas las palabras cerradas del territorio, queda el nombre propio, el concepto o la fuente ── */
const W = (s: string) => new Set(s.split(/\s+/));
const RELLENO = W("a ver oye mira porfa por favor dime decime contame cuentame quiero saber una pregunta hey please so ok tell me can you quick question let know ahorita ahora now right todavia still aun ya pues entonces bueno fijate necesito i want to need");
const COMUN = W("cuanto cuanta cuantos cuantas que tanto tanta de del en el la los las lo un una al y fue fueron es son era ha han he haber hay se me mi mis yo a por para con total suma sumame sumar todo toda todos junto juntando how much many totales figures what what's whats did does do is was were are the of in on for from to my i have has had been be it that and all add up total sum altogether get got as at out");
const PERS = W("debo debes debe deben debiendo deber debia adeudo adeuda le les falta faltan pagar pagarle pagarme pagarles paga pago pagado devolver devolverme devolverle devuelva devuelve tiene tienen tengo tenia ando anda andan estoy esta estan quedo quede queda cobrar cobrarle cobro cobre prestado preste prestamo dar darme deuda deudas cuenta cuentas saldo plata dinero mano owe owes owed owing pay paid back give return still left debt debts balance money lent loan supposed will would by endeudado endeudada adeudado acreedor acreedores deudor deudores persona personas gente alguien nadie todos lista nombre nombres quien quienes cual cuales prestamos presto prestaron preste prestando prestarle reembolsar reembolsarme cancelar cancelarle liquidar liquidarle pendiente pendientes ajena ajeno propia monto cifra numero lleva llevo hoy tenga tendria sigo sigue siguen all everyone everybody anyone anybody someone somebody people person persons list name names who whom which borrow borrowed borrowing lend lending loaned loans repay repaid settle outstanding due collect indebted totales creditors creditor debtors debtor amount figure number they them he she him her his their me us does much altogether anything something him tan como pague paguen pagan den dieron dio dimos di prestar esperando otros demas gave given overall entire everybody's everyone's");
const GASTO = W("inverti invertimos desembolsado gaste gasto gastos gastado gastando gastar pague pago pagado pagos pagando solte soltado fue ido iba van va llevo llevamos plata dinero cobres metido meti puse puesto invertido salio salieron salido salidas costo costado cuesta comido comio desembolse desembolso monto cifra ascendio llego spent spend spending expenses expense cost costs costed paid pay paying went gone go money outlay put into blown run bill");
const ENTRA = W("entro entraron entrado entrada entradas ingreso ingresos ingresado ingrese gane ganado gano ganancias recibi recibido recogi hice hecho saque sacado percibi plata dinero cayo caido dejo dejaron dejado pagaron pagado cobre cobrado llevo monto cifra come came coming income earn earned earnings make made making receive received bring brought money paid take took taken revenue pull pulled");
const VENTA = W("venta ventas vendi vendido vendio vendimos vender sale sales sold sell selling hechas vendida vendidas figures logre salio fue estuvieron estuvo anduvieron anduvo go went como did do");
/** Sin el pronombre pegado: «debiéndole» → «debiendo», «cobrarles» → «cobrar». */
const suelta = (w: string) => w.replace(/(ando|iendo|ar|er|ir)(?:me|le|les|melo|selo|noslo)$/, "$1");
/** Palabras que cambian la pregunta aunque el resto suene igual: cuándo, dónde, por qué, en qué, cuántas veces, promedios, topes, permisos y comparaciones. */
const CAMBIA = /\b(cuando|donde|como|por que|porque|para que|(?:en|a|de) que (?!llev|va\b|me |les |le |tengo|personas|gente)|en que (?:se )?(?:me )?(?:gast|va|fue)|cuant[oa]s (?:veces|gastos|pagos|ventas|clientes|compras)|promedio|average|typical\w*|usual\w*|normalmente|max\w*|min\w*|mas|menos|mayor|menor|mejor|peor|more|most|less|least|best|worst|biggest|smallest|than|vs|versus|contra|puedo|podria|deberia|debiera|can i|could|should|will|if|si|when|where|why|how often|how many|which|porcentaje|percent\w*|ganancias? (?:neta|limpia)|utilidad|profit|margin|net|neto|limpio|limite|presupuesto|budget|limit|meta|goal|estable|stable|seguro|steady|borra|borrar|cambia|cambiar|quita|anota|apunta|delete|remove|change|add|log|record)\b/;
export const cambia = (t: string) => CAMBIA.test(limpia(pliega(t)).replace(/^si /, ""));
/** Trozo contiguo que queda al quitar las palabras cerradas; "" si no queda nada; null si quedan trozos sueltos o demasiado largos. */
export function residuo(t: string, ...cerradas: Set<string>[]): string | null {
  const p = limpia(t).split(" ").filter(Boolean), fuera = p.map((w) => !(RELLENO.has(w) || COMUN.has(w) || cerradas.some((c) => c.has(w.replace(/'s$/, "")) || c.has(suelta(w))))); const a = fuera.indexOf(true), b = fuera.lastIndexOf(true);
  if (a < 0) return ""; if (b - a > 2) return null; const huecos = p.slice(a, b + 1).filter((_, i) => !fuera[a + i]); if (huecos.some((h) => !/^(de|del|la|el|los|of|the|and|y)$/.test(h))) return null;
  return (["mi", "my"].includes(p[a - 1]) && cerradas.includes(PERS) ? p[a - 1] + " " : "") + p.slice(a, b + 1).join(" ").replace(/'s$/, "");
}
/** El dato propio no puede ser una palabra de otro territorio: «total de ingresos» no es un gasto en ingresos. */
const VECINAS = /\b(gast\w+|ingres\w+|entrada\w*|vend\w+|gan(?:e|o|ado|ancia\w*)|deb\w+|deud\w+|adeud\w+|prest\w+|loan\w*|debt\w*|owe\w*|spen\w+|expens\w+|incom\w+|earn\w*|made?|make|receiv\w*|recib\w+|sold|sell|ahorr\w+|sav(?:e|ed|ings?)|saldo|balance|dolar\w*|dollars?|cordobas?)\b/;
const propio = (r: string | null) => (r && VECINAS.test(r) ? null : r);
export const residuoPersona = (t: string) => residuo(pliega(t), PERS), residuoGasto = (t: string) => propio(residuo(t, GASTO)), residuoEntrada = (t: string) => propio(residuo(t, ENTRA)), residuoVenta = (t: string) => residuo(t, ENTRA, VENTA);
/** ¿La frase es solo un nombre, sin verbo ni palabra del territorio? */
export const nombreSuelto = (t: string) => { const p = limpia(t).split(" ").filter((w) => w && !RELLENO.has(w) && !/^(de|del|la|el|los|las|mi|mis|my|the|of|and|y)$/.test(w)); return p.length <= 3 && p.every((w) => !COMUN.has(w) && !GASTO.has(w) && !ENTRA.has(w) && !VENTA.has(w)); };
/** La frase tiene que nombrar su territorio: sin una de estas raíces no hay de qué hablar. */
const RAIZ: Record<string, RegExp> = { deudas: /\b(deb|adeud|endeud|deud|acreed|prest|cobr|pag|devolv|devuel|cancel|liquid|reembols|ow(?:e|ing)|debt|indebt|credit|lend|lent|loan|borrow|pay|paid|repa|settl|collect|give back|outstanding|pendiente)/, gastos: /\b(gast|pag|desembols|inver|meti|puse|puesto|solt|costo|costado|cuesta|se (?:me )?(?:fue|ha ido|va|iba|han ido)|sali|spen|expens|cost|pay|paid|went|gone|put|outlay|run|bill|blown|(?:monto|total|cuanto|plata|dinero) (?:en|de)\b|(?:amount|total|money) (?:on|for)\b)/, entradas: /\b(entr|ingres|gan|recib|recog|hice|hecho|sac|percib|cay|caid|dej|pagaron|cobr|pagado|come|came|incom|earn|made|make|making|receiv|bring|brought|revenue|take|took|taken|pull|get|got|pay|paid|(?:plata|dinero|total) por\b|(?:money|total) from\b)/, ventas: /\b(vent|vend|sale|sold|sell)/ };
export const nombra = (t: string, q: string) => RAIZ[t].test(pliega(q));
/** Devuelve el trozo tal como lo escribió la persona, con sus tildes y mayúsculas. */
export function comoEscrito(texto: string, trozo: string): string { const f = [...texto].map((c) => pliega(c) || c).join(""), i = f.indexOf(trozo); return i >= 0 && f.length === texto.length ? texto.slice(i, i + trozo.length) : trozo; }
