// Tajada 2 · lectura de la frase para la proyección: la marca de proyección, la marca de meta,
// el horizonte (D4), la fecha de la meta (D5) y la cifra de la meta. Todo sobre texto normalizado.
// Nada aquí lee el reloj: todo se cuenta desde el «hoy» que entra como parámetro.

import { diasDelMes, finDeMes, sumarDias, sumarMeses } from './fechas.ts';
import { RE_PERIODO_NO_RESUELTO } from './periodo.ts';
import { codigoMoneda } from './texto.ts';
import type { Horizonte, Unidad } from './tipos.ts';

// ---------------------------------------------------------------- marcas

/** «a este ritmo», «si sigo así», «at this rate», «if I keep going»…: un ritmo sin supuesto. */
export const RE_PROYECCION =
  /\b(a este ritmo|al ritmo que voy|al paso que voy|a como voy|si sigo (asi|igual|como voy|gastando|ahorrando|ganando)|si (las cosas )?siguen (asi|igual)|siguiendo asi|at this rate|at the current rate|at my current rate|at this pace|if i keep (going|this up|it up|spending|saving|earning)( like this| this way)?|if things (stay|keep going|continue)|keeping this up)\b/;

/** Verbos en futuro de gasto, ingreso o ahorro: también piden proyección. */
export const RE_FUTURO =
  /\b(gastare|gastaremos|ahorrare|ganare|voy a gastar|voy a ahorrar|voy a ganar|will i spend|will i save|will i earn|will i make|am i going to spend|i'm going to spend|i will spend|i'll spend)\b/;

/** Verbos de meta: «llego a», «junto», «reach»… Con ellos la frase pregunta por una meta (D5). */
export const RE_META =
  /\b(llego a|llegare a|llegar a|alcanzo|alcanzare|alcanzar|junto|juntare|juntar|reuno|reunire|logro|lograre|voy a tener|tendre|will i reach|will i hit|will i get to|will i have|will i make it to|can i reach|am i going to reach|reach|hit)\b/;

/** Palabras de estas formas que no son marcas de búsqueda (se suman a las vacías de la tajada 1, solo aquí). */
export const VACIAS_PROYECCION = new Set([
  'ritmo', 'paso', 'sigo', 'siguen', 'siguiendo', 'asi', 'igual', 'voy', 'como', 'cosas', 'gastare', 'gastaremos', 'ahorrare',
  'ganare', 'gastando', 'ahorrando', 'ganando', 'tendre', 'tener', 'llego', 'llegare', 'llegar', 'alcanzo', 'alcanzare',
  'alcanzar', 'junto', 'juntare', 'juntar', 'reuno', 'reunire', 'logro', 'lograre', 'completo', 'completare', 'ahorrados',
  'ahorradas', 'ahorrado', 'ahorrada', 'meta', 'objetivo', 'para', 'antes', 'hasta', 'mil', 'fin', 'finales', 'proximos',
  'proximas', 'proximo', 'dentro', 'durante', 'medido', 'medida', 'segun', 'contando', 'basado', 'basada',
  'rate', 'current', 'pace', 'keep', 'keeping', 'going', 'things', 'stay', 'continue', 'like', 'way', 'will', 'am', "i'll",
  'reach', 'hit', 'get', 'make', 'can', 'saved', 'by', 'before', 'until', 'thousand', 'end', 'next', 'over', 'within',
  'goal', 'target', 'up', 'spending', 'saving', 'earning', 'have', 'measured', 'based', 'counting',
]);

// ---------------------------------------------------------------- fechas

const MESES: Readonly<Record<string, number>> = {
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8,
  septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8,
  september: 9, october: 10, november: 11, december: 12,
};
const MESES_RE = Object.keys(MESES).join('|');

const PALABRAS_NUMERO: Readonly<Record<string, number>> = {
  un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12,
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
};
const N_RE = `\\d{1,3}|${Object.keys(PALABRAS_NUMERO).join('|')}`;
const cantidad = (s: string): number => (s in PALABRAS_NUMERO ? PALABRAS_NUMERO[s] : Number(s));

/** Días después de hoy hasta `hasta`, inclusive (hoy no cuenta). */
export function diasDespues(hoy: string, hasta: string): number {
  let k = 0;
  for (let d = sumarDias(hoy, 1); d <= hasta; d = sumarDias(d, 1)) k++;
  return k;
}

export type Fecha =
  | { readonly fecha: string; readonly texto: string; readonly porOmision: readonly string[] }
  | { readonly pasada: string; readonly texto: string }
  | { readonly noResuelta: string };

/**
 * Una fecha nombrada como límite: «para marzo», «by March 15, 2027», «para el 15 de marzo», «a fin de año»,
 * «by the end of the month», «en 6 meses». Un mes sin año es el próximo de ese nombre (el mes en curso cuenta
 * si su fecha aún no pasó); un mes sin día es su último día. Una fecha anterior a hoy sale como pasada.
 */
export function leerFechaLimite(n: string, hoy: string): Fecha | null {
  const anioHoy = Number(hoy.slice(0, 4));
  const mesHoy = Number(hoy.slice(5, 7));
  const pre = '(?:para|antes de|hasta|by|before|until)';
  let m: RegExpExecArray | null;
  if ((m = new RegExp(`\\b${pre} (?:el )?(?:fin(?:al)?(?:es)? de(?:l)? ano|fin de ano|the end of (?:the|this) year|year'?s? end|the end of the year)\\b`).exec(n))) {
    return { fecha: `${anioHoy}-12-31`, texto: m[0], porOmision: [] };
  }
  if ((m = new RegExp(`\\b${pre} (?:el )?(?:fin(?:al)?(?:es)? de(?:l)? mes|fin de mes|the end of (?:the|this) month|month'?s? end)\\b`).exec(n))) {
    return { fecha: finDeMes(hoy), texto: m[0], porOmision: [] };
  }
  // «para el 15 de marzo (de 2027)», «by March 15(, 2027)», «para marzo (de 2027)», «by March (2027)», «para finales de marzo».
  const reEs = new RegExp(`\\b${pre} (?:el |finales de |fin de )?(?:(\\d{1,2}) de )?(${MESES_RE})(?:(?: de| del|,)? (\\d{4}))?\\b`);
  const reEn = new RegExp(`\\b${pre} (?:the end of )?(${MESES_RE})(?: (\\d{1,2})(?:st|nd|rd|th)?)?(?:,? (\\d{4}))?\\b`);
  let dia: number | null = null;
  let mes = 0;
  let anio: number | null = null;
  const mEs = reEs.exec(n);
  const mEn = reEn.exec(n);
  // Gana la lectura que toma más de la frase («by March 15» es inglés; «para el 15 de marzo», español).
  if (mEs && (!mEn || mEs[0].length >= mEn[0].length)) {
    m = mEs;
    dia = m[1] ? Number(m[1]) : null;
    mes = MESES[m[2]];
    anio = m[3] ? Number(m[3]) : null;
  } else if (mEn) {
    m = mEn;
    mes = MESES[m[1]];
    dia = m[2] ? Number(m[2]) : null;
    anio = m[3] ? Number(m[3]) : null;
  }
  if (m) {
    const porOmision: string[] = [];
    if (anio === null) {
      anio = mes > mesHoy ? anioHoy : mes < mesHoy ? anioHoy + 1 : anioHoy;
      porOmision.push('anio');
    }
    const ultimo = diasDelMes(anio, mes);
    if (dia === null) {
      dia = ultimo;
      porOmision.push('dia');
    }
    if (dia < 1 || dia > ultimo) return { noResuelta: m[0] };
    let fecha = `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    // Mes en curso sin año y con un día ya pasado: el próximo de ese nombre es el del año que viene.
    if (fecha < hoy && porOmision.includes('anio')) {
      anio += 1;
      fecha = `${anio}-${String(mes).padStart(2, '0')}-${String(Math.min(dia, diasDelMes(anio, mes))).padStart(2, '0')}`;
    }
    if (fecha < hoy) return { pasada: fecha, texto: m[0] };
    return { fecha, texto: m[0], porOmision };
  }
  // «en 6 meses», «in 6 months», «dentro de un año»: la fecha es hoy + N.
  if ((m = new RegExp(`\\b(?:en|dentro de|in|within) (${N_RE}) (meses|mes|months?|anos?|years?|semanas?|weeks?)\\b`).exec(n))) {
    const k = cantidad(m[1]);
    const u = m[2];
    const fecha = /^(mes|month)/.test(u) ? sumarMeses(hoy, k) : /^(ano|year)/.test(u) ? sumarMeses(hoy, 12 * k) : sumarDias(hoy, 7 * k);
    return { fecha, texto: m[0], porOmision: [] };
  }
  const nr = RE_PERIODO_NO_RESUELTO.exec(n) ?? new RegExp(`\\b${pre} (?:las |la |el |mis |mi |the |my )?(vacaciones|navidad|navidades|semana santa|verano|invierno|cumpleanos|holidays|vacation|christmas|summer|winter|spring|fall|birthday)\\b`).exec(n);
  if (nr) return { noResuelta: nr[0] };
  return null;
}

// ---------------------------------------------------------------- horizonte (D4)

export type LecturaHorizonte = { readonly horizonte: Horizonte } | { readonly faltante: string; readonly texto: string } | null;

/**
 * El horizonte de la D4: «en un año», «en 3 meses», «in 6 weeks», una fecha límite («hasta marzo», «by the end of
 * the year»), o, si la frase no trae ninguno, la unidad («al mes» = un mes, «al año» = doce meses, «a la semana» =
 * 7 días, «al día» = 1 día). Meses y años son meses; semanas y días son días; una fecha cuenta los días de mañana a ella.
 */
export function leerHorizonte(n: string, hoy: string, unidades: readonly { unidad: Unidad; texto: string }[]): LecturaHorizonte {
  let m = new RegExp(`\\b(?:en|durante|dentro de|in|over|for|within) (?:los proximos |las proximas |the next )?(${N_RE}) (meses|mes|months?|anos?|years?|semanas?|weeks?|dias?|days?)\\b`).exec(n);
  if (m) {
    const k = cantidad(m[1]);
    const u = m[2];
    if (/^(mes|month)/.test(u)) return { horizonte: { tipo: 'meses', n: k, texto: m[0] } };
    if (/^(ano|year)/.test(u)) return { horizonte: { tipo: 'meses', n: 12 * k, texto: m[0] } };
    if (/^(semana|week)/.test(u)) return { horizonte: { tipo: 'dias', n: 7 * k, texto: m[0] } };
    return { horizonte: { tipo: 'dias', n: k, texto: m[0] } };
  }
  const f = leerFechaLimite(n, hoy);
  if (f && 'fecha' in f) return { horizonte: { tipo: 'dias', n: diasDespues(hoy, f.fecha), texto: f.texto, hasta: f.fecha } };
  if (f && 'pasada' in f) return { faltante: `«${f.texto}» (${f.pasada}) ya pasó`, texto: f.texto };
  if (f && 'noResuelta' in f) return { faltante: `«${f.noResuelta}» no se puede fijar en fechas`, texto: f.noResuelta };
  if (unidades.length === 1) {
    const u = unidades[0];
    if (u.unidad === 'mes') return { horizonte: { tipo: 'meses', n: 1, texto: u.texto } };
    if (u.unidad === 'ano') return { horizonte: { tipo: 'meses', n: 12, texto: u.texto } };
    if (u.unidad === 'semana') return { horizonte: { tipo: 'dias', n: 7, texto: u.texto } };
    return { horizonte: { tipo: 'dias', n: 1, texto: u.texto } };
  }
  return null;
}

// ---------------------------------------------------------------- la cifra de la meta (D5)

const NUM = '\\d{1,3}(?:[.,]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?';
const PREFIJO = '(us\\$|u\\$s|c\\$|\\$|€)';
const SUFIJO = '(dolares|dolar|dollars|dollar|bucks|usd|cordobas|cordoba|nio|pesos|peso|euros|euro|eur|mxn)';
const PALABRA_MIL = '(?:(un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|a|one|two|three|four|five|six|seven|eight|nine|ten) )?(mil|thousand)';

/** '2,000' → 2000; '2.000' → 2000; '1,500.50' → 1500.5; '12,5' → 12.5. (Como la tajada 1 de los contrafactuales.) */
function leerNumero(s: string): number {
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return Number(s.replace(/[.,]/g, ''));
  const m = /^(\d{1,3}(?:[.,]\d{3})+)[.,](\d{1,2})$/.exec(s);
  if (m) return Number(m[1].replace(/[.,]/g, '') + '.' + m[2]);
  return Number(s.replace(',', '.'));
}

export interface CifraMeta {
  readonly monto: number;
  /** null si la frase no trae moneda. */
  readonly moneda: string | null;
  readonly texto: string;
}

/** La cifra de la meta: «mil dólares», «los 2.000», «$1,500», «1,000», «two thousand», «3 mil córdobas». */
export function leerCifraMeta(n: string): CifraMeta | null {
  const re = new RegExp(
    `${PREFIJO}\\s*(${NUM})(?:\\s*(mil|thousand|k)\\b)?(?:\\s*${SUFIJO}\\b)?` +
      `|\\b(${NUM})(?:\\s*(mil|thousand|k)\\b)?(?:\\s*${SUFIJO}\\b)?` +
      `|\\b${PALABRA_MIL}\\b(?:\\s*(?:de )?${SUFIJO}\\b)?`,
  );
  const m = re.exec(n);
  if (!m) return null;
  let monto: number;
  let moneda: string | null = null;
  if (m[2] !== undefined) {
    monto = leerNumero(m[2]) * (m[3] ? 1000 : 1);
    moneda = codigoMoneda(m[1]);
    if (m[4] && moneda === 'USD' && codigoMoneda(m[4]) !== 'USD') moneda = codigoMoneda(m[4]);
  } else if (m[5] !== undefined) {
    monto = leerNumero(m[5]) * (m[6] ? 1000 : 1);
    moneda = m[7] ? codigoMoneda(m[7]) : null;
  } else {
    const k = m[8] ? (PALABRAS_NUMERO[m[8]] ?? 1) : 1;
    monto = k * 1000;
    moneda = m[10] ? codigoMoneda(m[10]) : null;
  }
  if (!Number.isFinite(monto) || monto <= 0) return null;
  return { monto, moneda, texto: m[0] };
}
