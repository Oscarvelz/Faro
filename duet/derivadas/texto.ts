// Lectura de la frase: normalización, idioma, marcas de supuesto, forma, clase,
// unidad, moneda y marcas de búsqueda. Todo sobre texto normalizado.
// `normalizar`, `codigoMoneda` y `contienePalabra` son copia de duet/contrafactual/frase.ts
// (rama duet/contrafactual-v3, 821ed9b); las marcas de supuesto copian las de ese módulo
// para poder rechazarlas. El resto es nuevo. Ver LEEME.md, «Lo copiado».

import type { Clase, Idioma, Unidad } from './tipos.ts';

/** Minúsculas, sin acentos, sin signos ¿?¡!, comillas tipográficas a rectas, espacios simples. (Copia.) */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\u2018\u2019\u00b4`]/g, "'")
    .replace(/[\u201c\u201d«»"]/g, ' ')
    .replace(/[¿?¡!;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Moneda nombrada en la frase o en una línea → código. (Copia.)
 * 'PESOS' se deja así a propósito: nunca se vuelve otra moneda por sí solo (ley de la casa, 19 dic).
 */
export function codigoMoneda(s: string): string {
  const t = normalizar(s).replace(/\s+/g, '');
  if (['$', 'us$', 'u$s', 'usd', 'dolar', 'dolares', 'dollar', 'dollars', 'bucks'].includes(t)) return 'USD';
  if (['c$', 'nio', 'cordoba', 'cordobas'].includes(t)) return 'NIO';
  if (['€', 'eur', 'euro', 'euros'].includes(t)) return 'EUR';
  if (['peso', 'pesos'].includes(t)) return 'PESOS';
  return s.trim().toUpperCase();
}

/** ¿Contiene el texto normalizado la palabra (o su singular/plural en -s / -es)? (Copia.) */
export function contienePalabra(textoNormalizado: string, palabra: string): boolean {
  const p = palabra.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const formas = new Set([p, p.replace(/s$/, ''), p.replace(/es$/, ''), `${p}s`, `${p}es`].filter(Boolean));
  return new RegExp(`\\b(${[...formas].join('|')})\\b`).test(textoNormalizado);
}

// ---------------------------------------------------------------- supuestos (puerta de no reconocido)

// Copia de las marcas del módulo de contrafactuales: aquí sirven solo para sacar la frase.
const MARCA_ES = /\b(si (yo )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de haber)\b/;
const MARCA_EN = /(\bif (i|we)(?: had|'d| would have| would've)\b|^had (i|we)\b|\bwhat if i had\b)/;
const NEGATIVA_ES =
  /\b(si (yo )?no (le |les |lo |la |los |las |me |te |se |nos )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de no haber(le|lo|la)?)\b/;
const NEGATIVA_EN = /(\bif (i|we) (hadn't|had not|hadnt|didn't|did not|didnt|wouldn't have)\b|^had (i|we) not\b)/;
const CESE_ES = /\bsi (yo )?(dejo|dejara|dejase|dejaria|dejare|dejamos|dejaramos|dejasemos) de\b/;
const CESE_EN = /\bif (i|we) (stop|stopped|were to stop|quit|quitted|gave up|give up|cut out|cut back on)\b/;
/** Nuevo: otros supuestos que tampoco son cantidades del libro («si gasto menos…», «what if…», condicional). */
const OTRO_SUPUESTO =
  /(\bsi (yo |nosotros |no )?[a-z]{2,}|\bsupon(go|gamos|iendo)\b|\b(ahorraria|tendria|gastaria|ganaria|pagaria|habria|sobraria|quedaria|podria)s?\b|\bif (i|we|you)\b|\bwhat if\b|\bsuppose\b|\bwould\b|\b(i|we)'d\b)/;

/** La frase trae un supuesto («si hubiera…», «si dejo de…», «if I had…», un condicional…): no es de este módulo. */
export function esSupuesto(n: string): { contrafactual: boolean; otro: boolean } {
  const contrafactual = [MARCA_ES, MARCA_EN, NEGATIVA_ES, NEGATIVA_EN, CESE_ES, CESE_EN].some((re) => re.test(n));
  return { contrafactual, otro: !contrafactual && OTRO_SUPUESTO.test(n) };
}

// ---------------------------------------------------------------- idioma

export function leerIdioma(n: string): Idioma {
  const en = (n.match(/\b(how|much|what|what's|whats|my|per|average|share|percentage|percent|spend|spent|spending|did|do|does|than|last|this|week|month|year|on|of|is|goes|to|income|more|less|came|the|if|i)\b/g) ?? []).length;
  const es = (n.match(/\b(cuanto|cuanta|cual|que|mi|mis|por|promedio|porcentaje|parte|gasto|gaste|gastos|mes|semana|ano|mas|menos|del|de|la|el|se|va|fue|entro|ingreso|si|lo)\b/g) ?? []).length;
  return en > es ? 'en' : 'es';
}

// ---------------------------------------------------------------- forma

export const RE_DIFERENCIA = /\b(?:cuanto|cuanta|cuantos) (mas|menos)\b|\bhow much (more|less)\b/;
export const RE_PARTE =
  /\b(porcentaje|por ?ciento|que parte|que porcion|que proporcion|que fraccion|cuanto de (mi|mis|lo que)|share|portion|percentage|percent|proportion|fraction|what part|how much of (my|what))\b/;
export const RE_PROMEDIO = /\b(promedio|en promedio|media|average|avg|on average|mean)\b/;

// ---------------------------------------------------------------- unidad (D1)

const UNIDADES: ReadonlyArray<[Unidad, RegExp]> = [
  ['dia', /\b(al dia|por dia|diario|diaria|diariamente|cada dia|a day|per day|daily|each day|every day)\b/],
  ['semana', /\b(a la semana|por semana|semanal(?:es|mente)?|cada semana|a week|per week|weekly|each week|every week)\b/],
  ['mes', /\b(al mes|por mes|mensual(?:es|mente)?|cada mes|a month|per month|monthly|each month|every month)\b/],
  ['ano', /\b(al ano|por ano|anual(?:es|mente)?|cada ano|a year|per year|yearly|annual|annually|each year|every year)\b/],
];

/** Las unidades que nombra la frase, con su trozo de texto. */
export function leerUnidades(n: string): { unidad: Unidad; texto: string }[] {
  const out: { unidad: Unidad; texto: string }[] = [];
  for (const [u, re] of UNIDADES) {
    const m = re.exec(n);
    if (m) out.push({ unidad: u, texto: m[0] });
  }
  return out;
}

// ---------------------------------------------------------------- clase

const RE_GASTO =
  /\b(gasto|gaste|gastado|gastos|gastar|gastamos|gastas|se va|se van|se fue|se fueron|pago|pague|pagado|spend|spends|spent|spending|expenses?|costs?|goes to|go to|went to)\b/;
const RE_AHORRO = /\b(ahorro|ahorre|ahorrado|ahorros|ahorrar|guardo|guarde|save|saved|saving|savings)\b/;
const RE_INGRESO =
  /\b(ingresos?|ingrese|entro|entra|entraron|entran|gano|gane|ganado|cobro|cobre|sueldos?|salarios?|income|earn|earned|earnings|make|made|came in|comes in|come in|got paid|salary|paychecks?|wages)\b/;

/**
 * La clase que mide una frase de ritmo o de diferencia: gasto si nombra gasto; si no, ahorro
 * si nombra ahorro; si no, ingreso si nombra ingreso; si no nombra ninguna, gasto (declarado).
 */
export function leerClase(n: string): { clase: Clase; porOmision: boolean } {
  if (RE_GASTO.test(n)) return { clase: 'gasto', porOmision: false };
  if (RE_AHORRO.test(n)) return { clase: 'ahorro', porOmision: false };
  if (RE_INGRESO.test(n)) return { clase: 'ingreso', porOmision: false };
  return { clase: 'gasto', porOmision: true };
}

/** D2: la base del total que nombra la frase, con el trozo de texto que la da. */
export function leerBaseTotal(n: string): { clase: Clase; texto: string } | null {
  let m = /\b(?:de|of) (?:mi |mis |my |los |the |todo lo que |todo mi |all my |what i |lo que )?(ingresos?|sueldos?|salarios?|income|earnings|salary|paychecks?|wages|gano|gane|me entra|me entro|earn|earned|make|made)\b(?: (?:mensual(?:es)?|monthly|semanal(?:es)?|weekly|anual(?:es)?|yearly))?/.exec(n);
  if (m) return { clase: 'ingreso', texto: m[0] };
  m = /\b(?:de|of) (?:mi |mis |my |los |the |todo lo que |todo mi |all my |what i |lo que |everything i )?(gastos?|gaste|gasto|gastado|spending|spend|spent|expenses?)\b(?: (?:mensual(?:es)?|monthly|semanal(?:es)?|weekly|anual(?:es)?|yearly))?/.exec(n);
  if (m) return { clase: 'gasto', texto: m[0] };
  return null;
}

/** D2: la clase de la parte. Ahorro si la frase lo nombra fuera de la base; si no, gasto. */
export function leerClaseParte(resto: string): Clase {
  return RE_AHORRO.test(resto) ? 'ahorro' : 'gasto';
}

// ---------------------------------------------------------------- moneda de la frase

const RE_MONEDA_FRASE = /\b(?:en|in) (dolares|dolar|dollars|usd|cordobas|cordoba|nio|pesos|peso|euros|euro|eur|mxn)\b/;

/** «en dólares», «in córdobas»: la moneda en que la frase pide la cifra. */
export function leerMonedaFrase(n: string): { moneda: string; texto: string } | null {
  const m = RE_MONEDA_FRASE.exec(n);
  return m ? { moneda: codigoMoneda(m[1]), texto: m[0] } : null;
}

// ---------------------------------------------------------------- marcas de búsqueda

const VACIAS = new Set([
  // español
  'cuanto', 'cuanta', 'cuantos', 'cuantas', 'cual', 'cuales', 'que', 'es', 'son', 'era', 'fue', 'fueron', 'mi', 'mis', 'me', 'yo',
  'nos', 'en', 'el', 'la', 'los', 'las', 'lo', 'le', 'de', 'del', 'al', 'a', 'por', 'para', 'con', 'se', 'va', 'van', 'un', 'una',
  'unos', 'unas', 'este', 'esta', 'esto', 'ese', 'esa', 'eso', 'y', 'o', 'u', 'como', 'su', 'sus', 'tu', 'tus',
  'gasto', 'gaste', 'gastado', 'gastos', 'gastar', 'gastamos', 'gastas', 'pago', 'pague', 'pagado',
  'promedio', 'media', 'medio', 'normalmente', 'usualmente', 'generalmente', 'aproximadamente', 'mas', 'menos',
  'porcentaje', 'ciento', 'parte', 'proporcion', 'fraccion', 'ingreso', 'ingresos', 'ingrese', 'entro', 'entra', 'entraron',
  'entran', 'gano', 'gane', 'ganado', 'cobro', 'cobre', 'sueldo', 'sueldos', 'salario', 'salarios', 'dinero', 'plata',
  'ahorro', 'ahorre', 'ahorrado', 'ahorros', 'ahorrar', 'guardo', 'guarde',
  'dia', 'dias', 'diario', 'diaria', 'diariamente', 'semana', 'semanas', 'semanal', 'semanales', 'semanalmente',
  'mes', 'meses', 'mensual', 'mensuales', 'mensualmente', 'ano', 'anos', 'anual', 'anuales', 'anualmente', 'cada',
  'pasado', 'pasada', 'anterior', 'ultimo', 'ultima', 'total', 'todo', 'tengo', 'hay', 'mas', 'ahora', 'hoy',
  // inglés
  'how', 'much', 'many', 'what', "what's", 'whats', 'which', 'is', 'are', 'was', 'were', 'my', 'i', 'me', 'we', 'our', 'do', 'does',
  'did', 'in', 'on', 'of', 'to', 'for', 'the', 'an', 'per', 'average', 'avg', 'mean', 'typical', 'typically', 'usually',
  'normally', 'spend', 'spends', 'spent', 'spending', 'expense', 'expenses', 'cost', 'costs', 'income', 'earnings', 'earn',
  'earned', 'make', 'made', 'salary', 'paycheck', 'paychecks', 'wages', 'goes', 'go', 'went', 'share', 'percentage',
  'percent', 'portion', 'porcion', 'proportion', 'fraction', 'part', 'more', 'less', 'than', 'this', 'last', 'that', 'day', 'days', 'daily',
  'week', 'weeks', 'weekly', 'month', 'months', 'monthly', 'year', 'years', 'yearly', 'annual', 'annually', 'each',
  'every', 'money', 'cash', 'saved', 'save', 'saving', 'savings', 'came', 'comes', 'come', 'paid', 'get', 'got', 'all',
  'and', 'or', 'so', 'far', 'am', 'im', "i'm", 'at', 'out', 'up', 'there', 'it', 'be', 'been', 'have', 'has', 'had', 'previous',
  'dolares', 'dolar', 'dollars', 'dollar', 'bucks', 'usd', 'cordobas', 'cordoba', 'nio', 'pesos', 'peso', 'euros', 'euro',
  'eur', 'mxn',
]);

/**
 * Las palabras de contenido de la frase: sin los trozos dados (periodos, unidad, base, moneda),
 * sin números, sin palabras vacías. Son las marcas con que se busca en cuenta/destino y nota.
 */
export function marcas(n: string, quitar: readonly string[]): string[] {
  let t = ` ${n} `;
  for (const q of [...quitar].sort((a, b) => b.length - a.length)) if (q) t = t.split(q).join(' ');
  return t
    .split(/[\s,.;/]+/)
    .map((w) => w.replace(/'s$/, ''))
    .filter((w) => w.length >= 2 && !VACIAS.has(w) && !/^[\d$%€]/.test(w));
}
