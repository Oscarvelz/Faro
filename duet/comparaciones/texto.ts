// Lectura de la frase: normalización, idioma, supuestos, la forma, la medida, los dos lados y la moneda.
// Todo sobre texto normalizado.
// Copias declaradas (ver LEEME, «Lo copiado»): `normalizar`, `codigoMoneda`, `contienePalabra`, las marcas de
// supuesto (`esSupuesto`), `RE_GASTO`, `RE_AHORRO`, `RE_INGRESO`, `leerClase`, `leerMonedaFrase` y `RE_DIFERENCIA`
// son copia de duet/derivadas/texto.ts (rama duet/derivadas-v1, 66f5493), sin cambios. El resto es nuevo.

import type { Clase, Forma, Idioma, Medida } from './tipos.ts';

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

// ---------------------------------------------------------------- supuestos (puerta de no reconocido) · copia

const MARCA_ES = /\b(si (yo )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de haber)\b/;
const MARCA_EN = /(\bif (i|we)(?: had|'d| would have| would've)\b|^had (i|we)\b|\bwhat if i had\b)/;
const NEGATIVA_ES =
  /\b(si (yo )?no (le |les |lo |la |los |las |me |te |se |nos )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de no haber(le|lo|la)?)\b/;
const NEGATIVA_EN = /(\bif (i|we) (hadn't|had not|hadnt|didn't|did not|didnt|wouldn't have)\b|^had (i|we) not\b)/;
const CESE_ES = /\bsi (yo )?(dejo|dejara|dejase|dejaria|dejare|dejamos|dejaramos|dejasemos) de\b/;
const CESE_EN = /\bif (i|we) (stop|stopped|were to stop|quit|quitted|gave up|give up|cut out|cut back on)\b/;
const OTRO_SUPUESTO =
  /(\bsi (yo |nosotros |no )?[a-z]{2,}|\bsupon(go|gamos|iendo)\b|\b(ahorraria|tendria|gastaria|ganaria|pagaria|habria|sobraria|quedaria|podria)s?\b|\bif (i|we|you)\b|\bwhat if\b|\bsuppose\b|\bwould\b|\b(i|we)'d\b)/;

/** La frase trae un supuesto («si hubiera…», «si dejo de…», «if I had…», un condicional…): no es de este módulo. (Copia.) */
export function esSupuesto(n: string): { contrafactual: boolean; otro: boolean } {
  const contrafactual = [MARCA_ES, MARCA_EN, NEGATIVA_ES, NEGATIVA_EN, CESE_ES, CESE_EN].some((re) => re.test(n));
  return { contrafactual, otro: !contrafactual && OTRO_SUPUESTO.test(n) };
}

/** «Cuánto más / how much more»: la marca de la forma D3 de las derivadas. (Copia.) */
export const RE_DIFERENCIA = /\b(?:cuanto|cuanta|cuantos) (mas|menos)\b|\bhow much (more|less)\b/;

// ---------------------------------------------------------------- idioma (nuevo)

export function leerIdioma(n: string): Idioma {
  const en = (n.match(/\b(how|much|what|which|who|whom|my|did|do|does|have|has|spend|spent|more|less|or|than|owes|owe|lend|lent|loaned|on|in|the|came|from|account|card|this|last|month|i)\b/g) ?? []).length;
  const es = (n.match(/\b(cuanto|cual|que|quien|mi|mis|gaste|gasto|entro|tengo|debe|debo|preste|presto|mas|menos|en|por|el|la|las|los|del|de|cuenta|tarjeta|este|mes|o|u|le|me|a)\b/g) ?? []).length;
  return en > es ? 'en' : 'es';
}

// ---------------------------------------------------------------- clase (C1) · copia

const RE_GASTO =
  /\b(gasto|gaste|gastado|gastos|gastar|gastamos|gastas|se va|se van|se fue|se fueron|pago|pague|pagado|spend|spends|spent|spending|expenses?|costs?|goes to|go to|went to)\b/;
const RE_AHORRO = /\b(ahorro|ahorre|ahorrado|ahorros|ahorrar|guardo|guarde|save|saved|saving|savings)\b/;
const RE_INGRESO =
  /\b(ingresos?|ingrese|entro|entra|entraron|entran|gano|gane|ganado|cobro|cobre|sueldos?|salarios?|income|earn|earned|earnings|make|made|came in|comes in|come in|got paid|salary|paychecks?|wages)\b/;

/** Gasto si la frase nombra gasto; si no, ahorro; si no, ingreso; si no nombra ninguna, gasto (declarado). (Copia.) */
export function leerClase(n: string): { clase: Clase; porOmision: boolean } {
  if (RE_GASTO.test(n)) return { clase: 'gasto', porOmision: false };
  if (RE_AHORRO.test(n)) return { clase: 'ahorro', porOmision: false };
  if (RE_INGRESO.test(n)) return { clase: 'ingreso', porOmision: false };
  return { clase: 'gasto', porOmision: true };
}

// ---------------------------------------------------------------- moneda de la frase · copia

const RE_MONEDA_FRASE = /\b(?:en|in) (dolares|dolar|dollars|usd|cordobas|cordoba|nio|pesos|peso|euros|euro|eur|mxn)\b/;

/** «en dólares», «in córdobas»: la moneda en que la frase pide las cifras. (Copia.) */
export function leerMonedaFrase(n: string): { moneda: string; texto: string } | null {
  const m = RE_MONEDA_FRASE.exec(n);
  return m ? { moneda: codigoMoneda(m[1]), texto: m[0] } : null;
}

// ---------------------------------------------------------------- comparación: sentido y lados (nuevo)

/** La palabra comparativa: «más», «menos», «more», «less»… */
export const RE_COMPARATIVO = /\b(mas|menos|mayor|menor|more|less|higher|lower|bigger|larger|smaller|most|least)\b/;

export function leerSentido(n: string): 'mas' | 'menos' {
  const m = RE_COMPARATIVO.exec(n);
  return m && ['menos', 'menor', 'less', 'lower', 'smaller', 'least'].includes(m[1]) ? 'menos' : 'mas';
}

/** Lo que se quita de cada lado: artículos, preposiciones, posesivos, verbos y palabras genéricas. */
const LIGERAS = new Set([
  // español
  'en', 'por', 'a', 'al', 'la', 'el', 'las', 'los', 'lo', 'de', 'del', 'para', 'con', 'mi', 'mis', 'su', 'sus', 'tu', 'tus',
  'un', 'una', 'unos', 'unas', 'que', 'y', 'e', 'me', 'le', 'les', 'se', 'yo', 'es', 'fue', 'son', 'hay', 'tengo', 'tiene',
  'dinero', 'plata', 'gaste', 'gasto', 'gastado', 'gastos', 'gastar', 'entro', 'entraron', 'entra', 'gane', 'gano', 'cobre',
  'ahorre', 'ahorro', 'debe', 'deben', 'debo', 'debia', 'preste', 'presto', 'prestaron', 'prestado', 'cuenta', 'cuentas',
  'banco', 'tarjeta', 'tarjetas', 'credito', 'saldo', 'deuda', 'cual', 'quien', 'mas', 'menos', 'ese', 'esa', 'este', 'esta',
  'senor', 'senora', 'don', 'dona', 'total',
  // inglés
  'on', 'in', 'at', 'for', 'the', 'my', 'to', 'from', 'with', 'of', 'an', 'his', 'her', 'their', 'our', 'your', 'and',
  'money', 'cash', 'spend', 'spent', 'spending', 'came', 'come', 'earn', 'earned', 'made', 'make', 'save', 'saved',
  'owe', 'owes', 'owed', 'lend', 'lent', 'loaned', 'account', 'accounts', 'bank', 'card', 'cards', 'credit', 'balance', 'debt',
  'do', 'did', 'does', 'i', 'me', 'have', 'has', 'is', 'was', 'which', 'who', 'whom', 'more', 'less', 'it', 'one', 'mr', 'mrs', 'ms',
  'dolares', 'dollars', 'cordobas', 'pesos', 'euros', 'usd', 'nio', 'eur',
]);

export interface LadosLeidos {
  /** El trozo crudo de cada lado, normalizado, antes de quitar periodos y palabras ligeras. */
  readonly crudoA: string;
  readonly crudoB: string;
  /** Las marcas de cada lado (puede quedar vacía si el lado solo traía un periodo). */
  readonly marcasA: string[];
  readonly marcasB: string[];
}

function limpiarLado(crudo: string, quitar: readonly string[], extra?: ReadonlySet<string>): string[] {
  let t = ` ${crudo} `;
  for (const q of [...quitar].sort((a, b) => b.length - a.length)) if (q) t = t.split(` ${q} `).join(' ').split(q).join(' ');
  return t
    .split(/[\s,.;/]+/)
    .map((w) => w.replace(/'s$/, ''))
    .filter((w) => w.length >= 2 && !LIGERAS.has(w) && !extra?.has(w) && !/^[\d$%€]/.test(w));
}

const RE_DISYUNCION = /\s(o|u|or|versus|vs)\s/;
const RE_QUE = /\s(que|than)\s/;

/**
 * Los dos lados que compara la frase. Busca la disyunción («o», «u», «or», «vs») después de la palabra comparativa;
 * si no hay, «que» / «than»; si no hay después, una disyunción en cualquier parte («¿Carlos o Luis, quién…?»);
 * también «entre X y Y» / «between X and Y». El lado izquierdo empieza tras la última coma o tras la comparativa;
 * el derecho acaba en la primera coma. `quitar`: los trozos de periodo y de moneda.
 */
export function leerLados(n: string, quitar: readonly string[]): LadosLeidos | null {
  let crudoA: string | null = null;
  let crudoB: string | null = null;
  const entre = /\b(?:entre|between) (.+?) (?:y|and) (.+?)(?:,|$)/.exec(n);
  const c = RE_COMPARATIVO.exec(n);
  if (c) {
    const desde = c.index + c[0].length;
    const cola = n.slice(desde);
    const d = RE_DISYUNCION.exec(cola) ?? RE_QUE.exec(cola);
    if (d) {
      const izq = cola.slice(0, d.index);
      const der = cola.slice(d.index + d[0].length);
      crudoA = izq.slice(izq.lastIndexOf(',') + 1).trim();
      crudoB = der.split(',')[0].trim();
    }
  }
  if (crudoA === null && entre) {
    crudoA = entre[1].trim();
    crudoB = entre[2].trim();
  }
  if (crudoA === null) {
    const d = RE_DISYUNCION.exec(n);
    if (!d) return null;
    const izq = n.slice(0, d.index);
    const der = n.slice(d.index + d[0].length);
    crudoA = izq.slice(izq.lastIndexOf(',') + 1).trim();
    crudoB = der.split(',')[0].trim();
  }
  const b = crudoB ?? '';
  return { crudoA, crudoB: b, marcasA: limpiarLado(crudoA, quitar), marcasB: limpiarLado(b, quitar) };
}

// ---------------------------------------------------------------- forma y medida (nuevo)

const RE_PERSONA = /\b(quien|quienes|who|whom|whose)\b/;
const RE_POR_COBRAR = /\b(me debe|me deben|me debia|me debian|me adeuda|me adeudan|owes me|owe me|owed me|owing me)\b/;
const RE_RECIBIDO = /\b(me presto|me prestaron|me ha prestado|me han prestado|lent me|loaned me|lend me)\b/;
const RE_POR_PAGAR_PERSONA = /\b(le debo|les debo|le debia|les debia|le adeudo)\b/;
const RE_DEBO = /\b(debo|debia|debemos|owe|owed|do i owe|did i owe)\b/;
const RE_PRESTADO = /\b(le preste|les preste|preste|le he prestado|i lent|did i lend|lent|lend|loaned|did i loan|i loaned)\b/;
const RE_CUENTA = /\b(tarjetas?|cuentas?|bancos?|credito|cards?|accounts?|banks?|credit)\b/;
const RE_DEUDA_C3 = /\b(debo|debia|debemos|deuda|deudas|debe|owe|owed|owes|debt|debts)\b/;
const RE_TARJETA = /\b(tarjetas?|cards?|credito|credit)\b/;
const RE_SALDO = /\b(tengo|tenemos|tienes|tiene|hay|saldo|have|has|got|balance)\b/;

/**
 * La forma y la medida de una frase que compara dos lados. C2 si pregunta por personas («quién», «who») o con un
 * verbo de préstamo o deuda dirigido a una persona («me debe», «le debo», «le presté», «me prestó», «owes me», «lent me»);
 * «debo a / owe to» sin «quién» va a C2 solo si el lado empieza con «a» / «to». C3 si nombra cuentas o tarjetas, o
 * pregunta por lo que se tiene («tengo», «have») o por lo que se debe («debo», «owe») sin persona. Si no, C1.
 */
export function leerForma(n: string, crudoA: string): { forma: Forma; medida: Medida | null; claseOmision?: boolean } {
  const persona = RE_PERSONA.test(n);
  const medidaC2 = (): Medida | null => {
    if (RE_POR_COBRAR.test(n)) return 'por_cobrar';
    if (RE_RECIBIDO.test(n)) return 'recibido';
    if (RE_POR_PAGAR_PERSONA.test(n) || RE_DEBO.test(n)) return 'por_pagar';
    if (RE_PRESTADO.test(n)) return 'prestado';
    return null;
  };
  const conPersona = RE_POR_COBRAR.test(n) || RE_RECIBIDO.test(n) || RE_POR_PAGAR_PERSONA.test(n) || /\b(le|les) (preste|he prestado)\b/.test(n);
  const aPersona = /^(a|to)\s/.test(crudoA) && (RE_DEBO.test(n) || RE_PRESTADO.test(n));
  if (RE_CUENTA.test(n) && !persona && !conPersona) {
    return { forma: 'cuentas', medida: RE_DEUDA_C3.test(n) || RE_TARJETA.test(n) ? 'deuda_tarjeta' : 'saldo' };
  }
  if (persona || conPersona || aPersona || (RE_PRESTADO.test(n) && !RE_DEBO.test(n))) {
    return { forma: 'ciudadanos', medida: medidaC2() };
  }
  if (RE_DEBO.test(n) || RE_DEUDA_C3.test(n)) return { forma: 'cuentas', medida: 'deuda_tarjeta' };
  if (RE_SALDO.test(n)) return { forma: 'cuentas', medida: 'saldo' };
  const { clase, porOmision } = leerClase(n);
  return { forma: 'frentes', medida: clase, claseOmision: porOmision };
}

// ---------------------------------------------------------------- tajada 2 · la costumbre (forma C4, nuevo)

/**
 * La marca de la costumbre: sin ella, la frase no es C4. «de costumbre», «que lo normal / usual / habitual»,
 * «than usual», «than normal», «than I usually do»…
 */
export const RE_COSTUMBRE =
  /\b(?:que |de )?(?:de costumbre|lo normal|lo usual|lo habitual|lo acostumbrado)\b|\bthan (?:usual|normal|i usually do|i usually spend|i normally do|i normally spend|i typically do|i typically spend|typical|my usual|my normal)\b/;

/** Lo que se quita del frente de la C4, además de las palabras ligeras de los lados. */
const LIGERAS_C4 = new Set([
  'costumbre', 'normal', 'usual', 'habitual', 'acostumbrado', 'typical', 'usually', 'normally', 'typically',
  'lower', 'higher', 'bigger', 'larger', 'smaller', 'greater', 'mayor', 'menor', 'than', 'mucho', 'much', 'bit', 'poco',
  'were', 'are', 'be', 'been', 'cuanto', 'cuanta', 'how', 'gastos', 'expenses', 'ingresos', 'income', 'ahorros', 'savings', 'gaste', 'gasto',
]);

/** La C4: el frente de la frase (las marcas que quedan sin periodo, costumbre, moneda ni palabras ligeras). */
export function leerFrenteCostumbre(n: string, quitar: readonly string[]): string[] {
  const m = RE_COSTUMBRE.exec(n);
  const sin = m ? `${n.slice(0, m.index)} ${n.slice(m.index + m[0].length)}` : n;
  return limpiarLado(sin, quitar, LIGERAS_C4);
}
