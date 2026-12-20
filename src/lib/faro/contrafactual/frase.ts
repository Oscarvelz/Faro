// Lectura de la frase: idioma, montos, monedas, porcentajes, horas, tarifas,
// frecuencias, periodos y nombre de cuenta. Todo sobre texto normalizado.

import {
  finDeMes,
  inicioDeMes,
  lunesDe,
  sumarDias,
  sumarMeses,
} from './fechas.ts';
import type { Idioma } from './tipos.ts';

/** Minúsculas, sin acentos, sin signos ¿?¡!, comillas tipográficas a rectas, espacios simples. */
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

// ---------------------------------------------------------------- marcas

// Toque de la v3 (19 dic): la marca afirmativa admite una clítica antepuesta al auxiliar
// («si le hubiera abonado…»), como ya la admitía la negada («si no le hubiera…»).
const MARCA_ES = /\b(si (yo )?(le |les |lo |la |los |las |me |te |se |nos )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de haber)\b/;
const MARCA_EN = /(\bif (i|we)(?: had|'d| would have| would've)\b|^had (i|we)\b|\bwhat if i had\b)/;
export const NEGATIVA_ES =
  /\b(si (yo )?no (le |les |lo |la |los |las |me |te |se |nos )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de no haber(le|lo|la)?)\b/;
export const NEGATIVA_EN = /(\bif (i|we) (hadn't|had not|hadnt|didn't|did not|didnt|wouldn't have)\b|^had (i|we) not\b)/;
/** El cese: «si dejo de…», «si dejara de…», «if I stop…». */
export const CESE_ES = /\bsi (yo )?(dejo|dejara|dejase|dejaria|dejare|dejamos|dejaramos|dejasemos) de\b/;
export const CESE_EN = /\bif (i|we) (stop|stopped|were to stop|quit|quitted|gave up|give up|cut out|cut back on)\b/;
/** El cese en pasado («si hubiera dejado de…»): fuera de las formas de esta tajada. */
const CESE_PASADO = /\b(si (yo )?(hubiera|hubiese) dejado de|de haber dejado de|if (i|we) had (stopped|quit|given up|cut out))\b/;

export interface Marca {
  readonly contrafactual: boolean;
  readonly negativa: boolean;
  readonly cese: boolean;
  readonly cesePasado: boolean;
  readonly idioma: Idioma;
}

export function leerMarca(n: string): Marca {
  const es = MARCA_ES.test(n) || NEGATIVA_ES.test(n) || CESE_ES.test(n);
  const en = MARCA_EN.test(n) || NEGATIVA_EN.test(n) || CESE_EN.test(n);
  let idioma: Idioma;
  if (en && !es) idioma = 'en';
  else if (es && !en) idioma = 'es';
  else idioma = contarIngles(n) > contarEspanol(n) ? 'en' : 'es';
  return {
    contrafactual: MARCA_ES.test(n) || MARCA_EN.test(n) || NEGATIVA_ES.test(n) || NEGATIVA_EN.test(n),
    negativa: NEGATIVA_ES.test(n) || NEGATIVA_EN.test(n),
    cese: CESE_ES.test(n) || CESE_EN.test(n),
    cesePasado: CESE_PASADO.test(n),
    idioma,
  };
}

function contarIngles(n: string): number {
  return (n.match(/\b(how|much|would|have|my|the|if|i|money|saved|spent)\b/g) ?? []).length;
}
function contarEspanol(n: string): number {
  return (n.match(/\b(cuanto|cuanta|hubiera|mi|mis|el|la|de|dinero|si|tendria)\b/g) ?? []).length;
}

// ---------------------------------------------------------------- números

const PALABRAS_NUMERO: Readonly<Record<string, number>> = {
  un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7,
  ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20,
  one: 1, a: 1, an: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
};
const PALABRA_NUMERO_RE =
  'un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty';

const NUM = '\\d{1,3}(?:[.,]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?';

/** '2,300' → 2300; '2.300' → 2300; '1,500.50' → 1500.5; '12,5' → 12.5. */
export function leerNumero(s: string): number {
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return Number(s.replace(/[.,]/g, ''));
  const m = /^(\d{1,3}(?:[.,]\d{3})+)[.,](\d{1,2})$/.exec(s);
  if (m) return Number(m[1].replace(/[.,]/g, '') + '.' + m[2]);
  return Number(s.replace(',', '.'));
}

function leerCantidad(s: string): number {
  return s in PALABRAS_NUMERO ? PALABRAS_NUMERO[s] : leerNumero(s);
}

// ---------------------------------------------------------------- monedas

/**
 * Moneda nombrada en la frase o en una línea → código.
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

const PREFIJO = '(us\\$|u\\$s|c\\$|\\$|€)';
const SUFIJO = '(dolares|dolar|dollars|dollar|bucks|usd|cordobas|cordoba|nio|pesos|peso|euros|euro|eur|mxn)';

export interface Monto {
  readonly monto: number;
  /** null si la frase no trae moneda. */
  readonly moneda: string | null;
  readonly inicio: number;
  readonly fin: number;
  /** El monto va seguido de «la hora», «an hour»… */
  readonly porHora: boolean;
}

const RE_POR_HORA =
  /^\s*(?:(?:la|por|a la|an|per|the|cada|each|una)\s+(?:hora|hour)\b|\/\s*(?:hora|hour|hr|h)\b|hourly\b|por cada hora\b)/;

const UNIDADES_NO_DINERO =
  /^\s*(?:%|por ?ciento|porciento|percent|per cent|pct|horas?\b|hours?\b|hrs?\b|meses\b|mes\b|months?\b|semanas?\b|weeks?\b|dias?\b|days?\b|anos?\b|years?\b|veces\b|times\b|de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\b)/;

/** Todos los montos de dinero de la frase, en orden. Los números con unidad de tiempo o de porcentaje no son dinero. */
export function leerMontos(n: string): Monto[] {
  const salida: Monto[] = [];
  const re = new RegExp(`${PREFIJO}\\s*(${NUM})(?:\\s*${SUFIJO}\\b)?|(${NUM})\\s*${SUFIJO}\\b|(${NUM})`, 'g');
  for (let m = re.exec(n); m; m = re.exec(n)) {
    const inicio = m.index;
    const fin = inicio + m[0].length;
    let monto: number;
    let moneda: string | null;
    if (m[2] !== undefined) {
      monto = leerNumero(m[2]);
      const pre = codigoMoneda(m[1]);
      moneda = m[3] ? (pre === 'USD' && codigoMoneda(m[3]) !== 'USD' ? codigoMoneda(m[3]) : pre) : pre;
    } else if (m[4] !== undefined) {
      monto = leerNumero(m[4]);
      moneda = codigoMoneda(m[5]);
    } else {
      const resto = n.slice(fin);
      if (UNIDADES_NO_DINERO.test(resto)) continue;
      // Un año suelto (2025, 2026…) precedido de «en», «de», «in», «of» no es dinero.
      if (/^(19|20)\d{2}$/.test(m[6]) && new RegExp(`\\b(en|de|del|in|of|since|desde|${MESES_RE})\\s*$`).test(n.slice(0, inicio))) continue;
      monto = leerNumero(m[6]);
      moneda = null;
    }
    if (!Number.isFinite(monto)) continue;
    salida.push({ monto, moneda, inicio, fin, porHora: RE_POR_HORA.test(n.slice(fin)) });
  }
  return salida;
}

// ---------------------------------------------------------------- porcentaje, horas

export function leerPorcentaje(n: string): number | null {
  const m = new RegExp(`(${NUM})\\s*(?:%|por ?ciento|porciento|percent|per cent|pct)`).exec(n);
  return m ? leerNumero(m[1]) : null;
}

export interface Horas {
  readonly horas: number | null;
  /** Las horas vienen por día o por semana y la frase no dice cuántos días/semanas. */
  readonly porUnidad: string | null;
}

export function leerHoras(n: string): Horas {
  const re = new RegExp(`\\b(${NUM}|${PALABRA_NUMERO_RE})\\s*(?:(?:extra|more|overtime|additional)\\s+)?(?:horas?|hours?|hrs?)\\b(?:\\s*(?:extras?|de (?:tiempo )?extra|extra|overtime|more|mas))?(\\s*(?:al dia|diarias|por dia|cada dia|a day|per day|each day|daily|a la semana|por semana|semanales|a week|per week|each week|weekly))?`);
  const m = re.exec(n);
  if (!m) return { horas: null, porUnidad: null };
  // «una hora» después de «la/por/a» es la unidad de la tarifa, no una cantidad de horas.
  const antes = n.slice(0, m.index);
  if (/^(un|una|a|an)$/.test(m[1]) && /\b(la|por|a|per|the|cada)\s*$/.test(antes)) return { horas: null, porUnidad: null };
  return { horas: leerCantidad(m[1]), porUnidad: m[2] ? m[2].trim() : null };
}

export const RE_TIEMPO_EXTRA =
  /\b(tiempo extra|horas? extras?|horas? de mas|sobretiempo|sobre tiempo|overtime|extra hours|extra time|more hours|extra shift|turno extra)\b/;

// ---------------------------------------------------------------- frecuencia

export type Frecuencia = 'diaria' | 'semanal' | 'catorcenal' | 'quincenal' | 'mensual' | 'anual';

const FRECUENCIAS: ReadonlyArray<[Frecuencia, RegExp]> = [
  ['quincenal', /\b(quincenal(es|mente)?|cada quincena|por quincena|a la quincena|cada quince dias)\b/],
  ['catorcenal', /\b(biweekly|bi-weekly|every two weeks|every other week|cada dos semanas)\b/],
  ['mensual', /\b(mensual(es|mente)?|al mes|por mes|cada mes|todos los meses|monthly|a month|per month|every month|each month)\b/],
  ['semanal', /\b(semanal(es|mente)?|a la semana|por semana|cada semana|todas las semanas|weekly|a week|per week|every week|each week)\b/],
  ['diaria', /\b(diario|diaria|diarios|diarias|diariamente|al dia|por dia|cada dia|todos los dias|daily|a day|per day|every day|each day)\b/],
  ['anual', /\b(anual(es|mente)?|al ano|por ano|cada ano|yearly|annually|a year|per year|every year|each year)\b/],
];

export function leerFrecuencia(n: string): Frecuencia | null {
  for (const [f, re] of FRECUENCIAS) if (re.test(n)) return f;
  return null;
}

// ---------------------------------------------------------------- periodo

export interface Rango {
  readonly desde: string;
  readonly hasta: string;
  readonly texto: string;
}

export interface PeriodoFrase {
  /** El rango que la frase nombra, si nombra uno. */
  readonly rango: Rango | null;
  /** La frase lleva la cuenta hasta hoy («hasta ahora», «hoy», «so far»…). */
  readonly hastaHoy: boolean;
  readonly textoHastaHoy: string;
  /** «la vez pasada», «last time». */
  readonly vezPasada: boolean;
}

const MESES: Readonly<Record<string, number>> = {
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8,
  septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8,
  september: 9, october: 10, november: 11, december: 12,
};
const MESES_RE = Object.keys(MESES).join('|');

const RE_HASTA_HOY =
  /\b(hasta (ahora|hoy|la fecha|el dia de hoy)|a la fecha|al dia de hoy|a estas alturas|hoy en dia|hoy|so far|until now|till now|up to now|up until now|by now|to date|as of today|today|right now|ahora)\b/;

export function leerPeriodo(n: string, hoy: string): PeriodoFrase {
  const hh = RE_HASTA_HOY.exec(n);
  const vezPasada = /\b(la (vez|ultima vez) pasada|la ultima vez|last time|the last time)\b/.test(n);
  return { rango: leerRango(n, hoy), hastaHoy: hh !== null, textoHastaHoy: hh ? hh[0] : '', vezPasada };
}

function leerRango(n: string, hoy: string): Rango | null {
  let m: RegExpExecArray | null;
  if ((m = /\b((a|al|para|hasta|por) (el )?fin(al)? de(l)? mes|fin de mes|(at|by) the end of (the|this) month|by (the )?month'?s? end|end of the month|end of this month)\b/.exec(n))) {
    return { desde: inicioDeMes(hoy), hasta: finDeMes(hoy), texto: m[0] };
  }
  if ((m = /\b((el )?mes pasado|(el )?ultimo mes|last month|the previous month)\b/.exec(n))) {
    const ini = inicioDeMes(sumarMeses(inicioDeMes(hoy), -1));
    return { desde: ini, hasta: finDeMes(ini), texto: m[0] };
  }
  if ((m = /\b((en )?lo que va del mes|(en )?este mes|this month|so far this month)\b/.exec(n))) {
    return { desde: inicioDeMes(hoy), hasta: hoy, texto: m[0] };
  }
  if ((m = /\b((la )?semana pasada|(la )?ultima semana|last week|the previous week)\b/.exec(n))) {
    const lunes = sumarDias(lunesDe(hoy), -7);
    return { desde: lunes, hasta: sumarDias(lunes, 6), texto: m[0] };
  }
  if ((m = /\b((en )?esta semana|this week)\b/.exec(n))) {
    return { desde: lunesDe(hoy), hasta: hoy, texto: m[0] };
  }
  if ((m = /\b((el )?ano pasado|last year|the previous year)\b/.exec(n))) {
    const a = Number(hoy.slice(0, 4)) - 1;
    return { desde: `${a}-01-01`, hasta: `${a}-12-31`, texto: m[0] };
  }
  if ((m = /\b((en )?lo que va del ano|(en )?este ano|this year|so far this year)\b/.exec(n))) {
    return { desde: `${hoy.slice(0, 4)}-01-01`, hasta: hoy, texto: m[0] };
  }
  const nRe = `${NUM}|${PALABRA_NUMERO_RE}`;
  if ((m = new RegExp(`\\b(?:(?:los|en los) )?ultimos (${nRe}) meses\\b|\\b(?:the )?(?:last|past) (${nRe}) months\\b`).exec(n))) {
    const k = leerCantidad(m[1] ?? m[2]);
    return { desde: sumarDias(sumarMeses(hoy, -k), 1), hasta: hoy, texto: m[0] };
  }
  if ((m = new RegExp(`\\b(?:(?:las|en las) )?ultimas (${nRe}) semanas\\b|\\b(?:the )?(?:last|past) (${nRe}) weeks\\b`).exec(n))) {
    const k = leerCantidad(m[1] ?? m[2]);
    return { desde: sumarDias(hoy, -7 * k + 1), hasta: hoy, texto: m[0] };
  }
  // Tajada 3: un mes nombrado («en noviembre», «in November 2025»): el más reciente que ya empezó, o el del año dado.
  if ((m = new RegExp(`\\b(?:en|in|durante|during) (?:el mes de |the month of )?(${MESES_RE})(?:(?: de| del|,)? (\\d{4}))?\\b`).exec(n))) {
    const mes = MESES[m[1]];
    const anioHoy = Number(hoy.slice(0, 4));
    const mesHoy = Number(hoy.slice(5, 7));
    const anio = m[2] ? Number(m[2]) : mes <= mesHoy ? anioHoy : anioHoy - 1;
    const ini = `${anio}-${String(mes).padStart(2, '0')}-01`;
    return { desde: ini, hasta: finDeMes(ini), texto: m[0] };
  }
  if ((m = new RegExp(`\\b(?:desde|a partir de|since|starting in|from) (?:el mes de |principios de |inicios de )?(${MESES_RE})\\b`).exec(n))) {
    const mes = MESES[m[1]];
    const anioHoy = Number(hoy.slice(0, 4));
    const mesHoy = Number(hoy.slice(5, 7));
    const anio = mes <= mesHoy ? anioHoy : anioHoy - 1;
    return { desde: `${anio}-${String(mes).padStart(2, '0')}-01`, hasta: hoy, texto: m[0] };
  }
  return null;
}

// ---------------------------------------------------------------- cuenta

const NO_NOMBRE = new Set([
  'de', 'del', 'en', 'el', 'la', 'mi', 'hoy', 'ahora', 'que', 'a', 'al', 'para', 'y', 'o',
  'today', 'now', 'by', 'in', 'at', 'the', 'my', 'and', 'or', 'si', 'if', 'tendria', 'tuviera',
  'hubiera', 'habria', 'would', 'how', 'much', 'cuanto',
]);

/**
 * El nombre de cuenta que la frase menciona tras «cuenta de/en …» o antes de «account».
 * Devuelve '' si la frase dice «cuenta/account» sin nombre, y null si no dice cuenta.
 */
export function leerNombreCuenta(n: string): string | null {
  let m = /\bcuenta (?:de ahorros? |de cheques |corriente )?(?:de |del |en |en el |en la )?([a-z0-9&.'-]+(?: [a-z0-9&.'-]+){0,2})/.exec(n);
  if (m) {
    const tokens: string[] = [];
    for (const t of m[1].split(' ')) {
      if (NO_NOMBRE.has(t) || /^\d/.test(t)) break;
      tokens.push(t);
    }
    return tokens.join(' ');
  }
  m = /\b(?:my|the|in|into|to) ((?:[a-z0-9&.'-]+ ){0,2}?)(?:savings |checking |bank )?account\b/.exec(n);
  if (m) {
    const tokens = m[1].trim().split(' ').filter((t) => t && !NO_NOMBRE.has(t) && !/^\d/.test(t));
    return tokens.join(' ');
  }
  if (/\b(cuenta|account)\b/.test(n)) return '';
  return null;
}

// ---------------------------------------------------------------- verbos

export const RE_VERBO_DEPOSITO =
  /\b(metido|depositado|puesto|transferido|mandado|enviado|ingresado|guardado|ahorrado|apartado|abonado|put|deposited|transferred|sent|moved|added|saved|stashed|set aside|put aside)\b/;

export const RE_VERBO_AHORRO =
  /\b(guardad[oa]|ahorrad[oa]|apartad[oa]|separad[oa]|guardar|ahorrar|apartar|saved|save|set aside|put aside|put away|stashed)\b/;

export const RE_VERBO_GASTO = /\b(gastad[oa]|gastar|gasto|spent|spend|spending)\b/;

export const RE_VERBO_GANAR = /\b(ganad[oa]|ganar|cobrad[oa]|earned|earn|made|make)\b/;

export const RE_BASE_INGRESOS =
  /\b(ingresos?|sueldos?|salarios?|lo que (gano|gane|me entra|me entro|me pagan|me pagaron)|mis entradas|income|incomes|earnings|salary|paychecks?|wages|what i (earn|earned|make|made))\b/;

/** La parte de la frase que hace la pregunta («¿cuánto…?», «how much…»), o la frase entera. */
export function partePregunta(n: string): string {
  const m = /\b(cuanto|cuanta|cuantos|how much|what would|what'd)\b/.exec(n);
  return m ? n.slice(m.index) : n;
}

// ---------------------------------------------------------------- cláusula y términos

/** La cláusula del supuesto: desde el fin de la marca hasta la coma o la pregunta. */
export function clausula(n: string, marca: RegExp): { texto: string; resto: string } | null {
  const m = marca.exec(n);
  if (!m) return null;
  const inicio = m.index + m[0].length;
  const fines = [n.length];
  const coma = n.indexOf(',', inicio);
  if (coma >= 0) fines.push(coma);
  const p = /\b(cuanto|cuanta|cuantos|how much|what would|what'd)\b/.exec(n.slice(inicio));
  if (p) fines.push(inicio + p.index);
  const fin = Math.min(...fines);
  return { texto: n.slice(inicio, fin).trim(), resto: (n.slice(0, m.index) + ' ' + n.slice(fin)).trim() };
}

const VACIAS = new Set([
  'a', 'al', 'el', 'la', 'los', 'las', 'lo', 'le', 'les', 'un', 'una', 'unos', 'unas', 'de', 'del', 'en', 'mi', 'mis',
  'me', 'con', 'para', 'por', 'que', 'y', 'o', 'su', 'sus', 'ese', 'esa', 'eso', 'esos', 'esas', 'este', 'esta', 'esto',
  'tanto', 'tanta', 'dinero', 'plata', 'ya', 'nunca', 'ayer', 'hoy', 'ahora', 'tan', 'mas', 'nada', 'todo', 'cosas', 'cosa',
  'to', 'the', 'an', 'my', 'on', 'for', 'of', 'with', 'in', 'at', 'some', 'money', 'it', 'that', 'this', 'those', 'these',
  'yesterday', 'today', 'now', 'ever', 'again', 'more', 'so', 'much', 'any', 'all', 'and', 'or', 'his', 'her', 'their',
  'him', 'them', 'out', 'up', 'back', 'away', 'cash',
  'dolares', 'dolar', 'dollars', 'dollar', 'bucks', 'usd', 'cordobas', 'cordoba', 'nio', 'pesos', 'peso', 'euros', 'euro',
]);

/**
 * Las palabras de contenido de la cláusula: sin montos, sin el verbo, sin palabras vacías,
 * sin los trozos de periodo dados. Son las marcas con que se busca en el libro.
 */
export function terminos(texto: string, quitar: readonly string[], verbo: RegExp | null): string[] {
  let t = ` ${texto} `;
  for (const m of [...leerMontos(texto)].reverse()) t = t.slice(0, m.inicio + 1) + ' ' + t.slice(m.fin + 1);
  for (const q of quitar) if (q) t = t.split(q).join(' ');
  if (verbo) t = t.replace(new RegExp(verbo.source, 'g'), ' ');
  return t
    .split(/[\s,.;]+/)
    .filter((w) => w.length >= 2 && !VACIAS.has(w) && !/^[\d$%€]/.test(w));
}

/** ¿Contiene el texto normalizado la palabra (o su singular/plural en -s / -es)? */
export function contienePalabra(textoNormalizado: string, palabra: string): boolean {
  const p = palabra.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Tajada 3: «restaurantes» casa con «restaurante» (quitar solo la -s) y con «restaurant».
  const formas = new Set([p, p.replace(/s$/, ''), p.replace(/es$/, ''), `${p}s`, `${p}es`].filter(Boolean));
  return new RegExp(`\\b(${[...formas].join('|')})\\b`).test(textoNormalizado);
}

/** Un periodo que la frase nombra pero que no se puede fijar en fechas («en las vacaciones», «over the holidays»). */
export const RE_PERIODO_NO_RESUELTO =
  /\b(?:en|durante|para|in|during|over|for) (?:las |la |el |los |mis |mi |the |my )?(vacaciones|navidad|navidades|semana santa|verano|invierno|primavera|otono|temporada|fiestas|quincena|cumpleanos|holidays|holiday|vacation|christmas|summer|winter|spring|fall|autumn|season|break|birthday)\b/;

// ---------------------------------------------------------------- horizonte (forma 6)

export type Horizonte =
  | { readonly tipo: 'meses'; readonly n: number; readonly texto: string }
  | { readonly tipo: 'dias'; readonly n: number; readonly texto: string; readonly hasta?: string };

export function leerHorizonte(n: string, hoy: string): Horizonte | null {
  const nRe = `${NUM}|${PALABRA_NUMERO_RE}`;
  let m = new RegExp(`\\b(?:en|durante|por|dentro de|in|over|for|within|after) (?:los proximos |las proximas |the next )?(${nRe}|a|an) (meses|mes|months?|semanas?|weeks?|anos?|years?|dias?|days?)\\b`).exec(n);
  if (m) {
    const k = m[1] === 'a' || m[1] === 'an' ? 1 : leerCantidad(m[1]);
    const u = m[2];
    if (/^(mes|month)/.test(u)) return { tipo: 'meses', n: k, texto: m[0] };
    if (/^(ano|year)/.test(u)) return { tipo: 'meses', n: 12 * k, texto: m[0] };
    if (/^(semana|week)/.test(u)) return { tipo: 'dias', n: 7 * k, texto: m[0] };
    return { tipo: 'dias', n: k, texto: m[0] };
  }
  m = /\b((a|al|para|hasta|por) (el )?fin(al)? de(l)? ano|fin de ano|(at|by) the end of (the|this) year|by year'?s? end|end of the year|end of this year)\b/.exec(n);
  if (m) {
    const hasta = `${hoy.slice(0, 4)}-12-31`;
    return { tipo: 'dias', n: diasDespues(hoy, hasta), texto: m[0], hasta };
  }
  m = /\b((a|al|para|hasta|por) (el )?fin(al)? de(l)? mes|fin de mes|(at|by) the end of (the|this) month|end of the month)\b/.exec(n);
  if (m) {
    const hasta = finDeMes(hoy);
    return { tipo: 'dias', n: diasDespues(hoy, hasta), texto: m[0], hasta };
  }
  if ((m = /\b(al mes|por mes|cada mes|a month|per month|monthly|every month)\b/.exec(n))) return { tipo: 'meses', n: 1, texto: m[0] };
  if ((m = /\b(al ano|por ano|cada ano|a year|per year|yearly|every year)\b/.exec(n))) return { tipo: 'meses', n: 12, texto: m[0] };
  if ((m = /\b(a la semana|por semana|cada semana|a week|per week|weekly|every week)\b/.exec(n))) return { tipo: 'dias', n: 7, texto: m[0] };
  return null;
}

/** Días después de hoy hasta `hasta`, inclusive (hoy no cuenta). */
function diasDespues(hoy: string, hasta: string): number {
  let k = 0;
  for (let d = sumarDias(hoy, 1); d <= hasta; d = sumarDias(d, 1)) k++;
  return k;
}

// ---------------------------------------------------------------- mes como nombre (regla de la remesa)

const NOMBRES_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const NOMBRES_EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

export interface MesComoNombre {
  /** El trozo de la frase que lo dio, normalizado. */
  readonly texto: string;
  /** 1 a 12. */
  readonly mes: number;
  readonly anio: number;
  /** El mes en español y en inglés, como se busca en la nota. */
  readonly nombres: readonly [string, string];
  /** «el mes en curso», «el mes pasado» o '' si la frase nombró el mes. */
  readonly relativo: '' | 'en_curso' | 'pasado';
}

/**
 * Regla estricta de la casa (19 dic): el mes pegado al nombre del hecho («la remesa de
 * noviembre», «la de este mes», «November's remittance», «the remittance for last month»)
 * es un nombre, y se busca en la nota de la línea, nunca en su fecha. «En noviembre» sigue
 * siendo periodo. Quedan fuera los giros de fecha: «a partir de», «principios de»,
 * «el mes de», «15 de noviembre».
 */
export function leerMesComoNombre(n: string, hoy: string): MesComoNombre | null {
  const anioHoy = Number(hoy.slice(0, 4));
  const mesHoy = Number(hoy.slice(5, 7));
  const construir = (texto: string, mes: number, anio: number, relativo: MesComoNombre['relativo']): MesComoNombre => ({
    texto,
    mes,
    anio,
    nombres: [NOMBRES_ES[mes - 1], NOMBRES_EN[mes - 1]],
    relativo,
  });
  const relativoA = (r: 'en_curso' | 'pasado', texto: string) =>
    r === 'en_curso'
      ? construir(texto, mesHoy, anioHoy, 'en_curso')
      : construir(texto, mesHoy === 1 ? 12 : mesHoy - 1, mesHoy === 1 ? anioHoy - 1 : anioHoy, 'pasado');
  let m = /\b(de este mes|del mes en curso|this month's|for this month|of this month)\b/.exec(n);
  if (m) return relativoA('en_curso', m[0]);
  m = /\b(del mes pasado|de el mes pasado|last month's|for last month|of last month)\b/.exec(n);
  if (m) return relativoA('pasado', m[0]);
  m = new RegExp(`(^|[^\\d\\s]\\s*)\\b(de|del|of|for) (${MESES_RE})(?:(?: de| del|,)? (\\d{4}))?\\b`).exec(n);
  if (m) {
    const antes = n.slice(0, m.index + m[1].length);
    if (!/\b(partir|principios|inicios|finales|fines|fin|mediados|mes|month|end|start|beginning|middle)\s*$/.test(antes) && !/\d\s*$/.test(antes)) {
      const mes = MESES[m[3]];
      const anio = m[4] ? Number(m[4]) : mes <= mesHoy ? anioHoy : anioHoy - 1;
      return construir(m[0].slice(m[1].length).trim(), mes, anio, '');
    }
  }
  m = new RegExp(`\\b(${MESES_RE})'s\\b`).exec(n);
  if (m) {
    const mes = MESES[m[1]];
    return construir(m[0], mes, mes <= mesHoy ? anioHoy : anioHoy - 1, '');
  }
  return null;
}
