import type { Idioma, PeriodoInteres } from './tipos.ts';

export type MarcaPorcentaje = { inicio: number; fin: number };

export type PeriodoHallado = {
  periodo: PeriodoInteres | null;
  contradictorio: boolean;
  noSoportado: boolean;
  usados: Set<number>;
};

const INTERES_ES = new Set(['interes', 'intereses', 'tasa', 'tasas']);
const INTERES_EN = new Set(['interest', 'rate', 'rates']);

const COBRO_ES = new Set(['cobra', 'cobran', 'cobro', 'cobras', 'cobramos']);
const COBRO_EN = new Set(['charge', 'charges', 'charged', 'charging']);

const MES_PALABRA_ES = new Set(['mensual', 'mensuales', 'mensualmente']);
const ANIO_PALABRA_ES = new Set(['anual', 'anuales', 'anualmente', 'tea', 'tna']);
const MES_PALABRA_EN = new Set(['monthly']);
const ANIO_PALABRA_EN = new Set(['annual', 'annually', 'yearly', 'apr', 'apy']);

const NO_SOPORTADO_ES = new Set([
  'diario', 'diaria', 'diarios', 'diarias', 'diariamente',
  'semanal', 'semanales', 'semanalmente',
  'quincenal', 'quincenales', 'quincenalmente',
  'trimestral', 'trimestrales', 'trimestralmente',
  'semestral', 'semestrales', 'semestralmente',
]);

const NO_SOPORTADO_EN = new Set([
  'daily', 'weekly', 'biweekly', 'quarterly', 'semiannual', 'semiannually',
  'fortnightly',
]);

const NO_FINANCIERO = [
  ['no', 'tengo', 'interes'],
  ['perdi', 'el', 'interes'],
  ['perdi', 'interes'],
  ['me', 'interesa'],
  ['te', 'interesa'],
  ['le', 'interesa'],
  ['nos', 'interesa'],
  ['me', 'interesan'],
  ['have', 'no', 'interest'],
  ['has', 'no', 'interest'],
  ['lost', 'interest'],
  ['lose', 'interest'],
  ['sounds', 'interesting'],
  ['interesting'],
  ['interesante'],
  ['interesan'],
  ['interesa'],
];

const NO_INTERES_ES = new Set([
  'descuento', 'descuentos', 'rebaja', 'rebajas', 'rebajado',
  'propina', 'propinas',
  'iva', 'comision', 'comisiones', 'inflacion', 'cashback',
  'impuesto', 'impuestos', 'meta', 'metas', 'bateria',
  'ahorre', 'ahorrado', 'ahorro', 'ahorros',
  'estadistica', 'estadisticas',
]);

const NO_INTERES_EN = new Set([
  'discount', 'discounts', 'off',
  'tip', 'tips',
  'tax', 'taxes', 'commission', 'commissions', 'inflation', 'cashback',
  'fee', 'fees', 'goal', 'goals', 'battery',
  'saved', 'save', 'saving', 'savings',
  'statistic', 'statistics',
]);

const MONEDA = new Set([
  'dolar', 'dolares', 'dollar', 'dollars',
  'cordoba', 'cordobas', 'euro', 'euros',
  'peso', 'pesos', 'colon', 'colones',
  'libra', 'libras', 'pound', 'pounds',
  'quetzal', 'quetzales', 'lempira', 'lempiras',
  'sol', 'soles',
  'usd', 'nio', 'eur', 'crc', 'mxn', 'gbp', 'cad',
  'cop', 'ars', 'clp', 'pen', 'gtq', 'hnl',
  '$', 'us$', 'u$s', 'c$', '€', '£',
]);

const RANGO = new Set(['entre', 'between', 'desde']);

const AJENA_ES = new Set([
  'percent', 'interest', 'rate', 'rates', 'monthly', 'annual', 'annually',
  'yearly', 'apr', 'apy', 'annum', 'charge', 'charges', 'charged',
  'discount', 'tip', 'tax', 'inflation', 'daily', 'weekly', 'biweekly',
  'quarterly', 'semiannual',
]);

const AJENA_EN = new Set([
  'porciento', 'interes', 'intereses', 'tasa', 'tasas',
  'mensual', 'mensuales', 'mensualmente', 'anual', 'anuales', 'anualmente',
  'tea', 'tna', 'cobra', 'cobran',
  'descuento', 'rebaja', 'propina', 'iva', 'comision', 'inflacion',
  'diario', 'semanal', 'quincenal', 'trimestral', 'semestral',
]);

function contieneSecuencia(tokens: string[], seq: readonly string[]): boolean {
  if (seq.length === 0 || tokens.length < seq.length) return false;
  for (let i = 0; i <= tokens.length - seq.length; i++) {
    let ok = true;
    for (let j = 0; j < seq.length; j++) {
      if (tokens[i + j] !== seq[j]) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

export function hayInteresNoFinanciero(tokens: string[]): boolean {
  for (const seq of NO_FINANCIERO) {
    if (contieneSecuencia(tokens, seq)) return true;
  }
  return false;
}

export function hayPorcentajeAjeno(tokens: string[], idioma: Idioma): boolean {
  const tabla = idioma === 'es' ? NO_INTERES_ES : NO_INTERES_EN;
  for (const t of tokens) {
    if (tabla.has(t)) return true;
  }
  if (idioma === 'es' && contieneSecuencia(tokens, ['de', 'descuento'])) return true;
  if (idioma === 'en' && (contieneSecuencia(tokens, ['sales', 'tax']) || tokens.includes('off'))) {
    return true;
  }
  return false;
}

export function hayMoneda(tokens: string[]): boolean {
  return tokens.some((t) => MONEDA.has(t));
}

export function hayRangoOConjuncionDeTasas(tokens: string[]): boolean {
  if (tokens.some((t) => RANGO.has(t))) return true;
  if (contieneSecuencia(tokens, ['to'])) {
    const i = tokens.indexOf('to');
    if (i > 0 && tokens[i - 1] === '%') return true;
  }
  return false;
}

export function hayLenguaAjena(tokens: string[], idioma: Idioma): boolean {
  if (idioma === 'es') {
    if (tokens.includes('percent')) return true;
    if (contieneSecuencia(tokens, ['per', 'cent'])) return true;
    if (contieneSecuencia(tokens, ['per', 'month']) || contieneSecuencia(tokens, ['per', 'year'])) return true;
    if (contieneSecuencia(tokens, ['per', 'annum'])) return true;
    if (contieneSecuencia(tokens, ['a', 'month']) || contieneSecuencia(tokens, ['a', 'year'])) return true;
    return tokens.some((t) => AJENA_ES.has(t));
  }
  if (contieneSecuencia(tokens, ['por', 'ciento'])) return true;
  if (tokens.includes('porciento') || tokens.includes('ciento') && tokens.includes('por')) return true;
  if (contieneSecuencia(tokens, ['al', 'mes']) || contieneSecuencia(tokens, ['al', 'ano'])) return true;
  if (contieneSecuencia(tokens, ['por', 'mes']) || contieneSecuencia(tokens, ['por', 'ano'])) return true;
  return tokens.some((t) => AJENA_EN.has(t));
}

export function hallarMarcasPorcentaje(tokens: string[], idioma: Idioma): MarcaPorcentaje[] {
  const marcas: MarcaPorcentaje[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t === '%') {
      marcas.push({ inicio: i, fin: i + 1 });
      continue;
    }
    if (idioma === 'es') {
      if (t === 'porciento') {
        marcas.push({ inicio: i, fin: i + 1 });
        continue;
      }
      if (t === 'por' && tokens[i + 1] === 'ciento') {
        marcas.push({ inicio: i, fin: i + 2 });
        i += 1;
      }
    } else {
      if (t === 'percent') {
        marcas.push({ inicio: i, fin: i + 1 });
        continue;
      }
      if (t === 'per' && tokens[i + 1] === 'cent') {
        marcas.push({ inicio: i, fin: i + 2 });
        i += 1;
      }
    }
  }
  return marcas;
}

function marcar(usados: Set<number>, desde: number, hasta: number): void {
  for (let i = desde; i < hasta; i++) usados.add(i);
}

function coincide(tokens: string[], i: number, seq: readonly string[]): boolean {
  if (i + seq.length > tokens.length) return false;
  for (let j = 0; j < seq.length; j++) {
    if (tokens[i + j] !== seq[j]) return false;
  }
  return true;
}

export function hallarPeriodo(tokens: string[], idioma: Idioma): PeriodoHallado {
  const usados = new Set<number>();
  let mes = false;
  let anio = false;
  let noSoportado = false;

  const mesSeqEs: readonly (readonly string[])[] = [
    ['al', 'mes'], ['por', 'mes'], ['cada', 'mes'], ['/', 'mes'],
  ];
  const anioSeqEs: readonly (readonly string[])[] = [
    ['al', 'ano'], ['por', 'ano'], ['cada', 'ano'], ['/', 'ano'],
  ];
  const mesSeqEn: readonly (readonly string[])[] = [
    ['per', 'month'], ['a', 'month'], ['each', 'month'], ['every', 'month'],
    ['/', 'month'], ['/', 'mo'],
  ];
  const anioSeqEn: readonly (readonly string[])[] = [
    ['per', 'year'], ['a', 'year'], ['each', 'year'], ['every', 'year'],
    ['per', 'annum'],
    ['/', 'year'], ['/', 'yr'],
  ];
  const noSeqEs: readonly (readonly string[])[] = [
    ['al', 'dia'], ['por', 'dia'], ['cada', 'dia'], ['/', 'dia'],
    ['a', 'la', 'semana'], ['por', 'semana'], ['cada', 'semana'], ['/', 'semana'],
    ['al', 'dia'],
  ];
  const noSeqEn: readonly (readonly string[])[] = [
    ['per', 'day'], ['a', 'day'], ['each', 'day'], ['every', 'day'], ['/', 'day'],
    ['per', 'week'], ['a', 'week'], ['each', 'week'], ['every', 'week'], ['/', 'week'],
    ['bi', 'weekly'], ['semi', 'annual'], ['semi', 'annually'],
  ];

  const mesSeq = idioma === 'es' ? mesSeqEs : mesSeqEn;
  const anioSeq = idioma === 'es' ? anioSeqEs : anioSeqEn;
  const noSeq = idioma === 'es' ? noSeqEs : noSeqEn;
  const mesPal = idioma === 'es' ? MES_PALABRA_ES : MES_PALABRA_EN;
  const anioPal = idioma === 'es' ? ANIO_PALABRA_ES : ANIO_PALABRA_EN;
  const noPal = idioma === 'es' ? NO_SOPORTADO_ES : NO_SOPORTADO_EN;

  for (let i = 0; i < tokens.length; i++) {
    for (const seq of noSeq) {
      if (coincide(tokens, i, seq)) {
        noSoportado = true;
        marcar(usados, i, i + seq.length);
      }
    }
    for (const seq of mesSeq) {
      if (coincide(tokens, i, seq)) {
        mes = true;
        marcar(usados, i, i + seq.length);
      }
    }
    for (const seq of anioSeq) {
      if (coincide(tokens, i, seq)) {
        anio = true;
        marcar(usados, i, i + seq.length);
      }
    }
    const t = tokens[i]!;
    if (noPal.has(t)) {
      noSoportado = true;
      usados.add(i);
    }
    if (mesPal.has(t)) {
      mes = true;
      usados.add(i);
    }
    if (anioPal.has(t)) {
      anio = true;
      usados.add(i);
    }
  }

  const contradictorio = mes && anio;
  let periodo: PeriodoInteres | null = null;
  if (!contradictorio && !noSoportado) {
    if (mes) periodo = 'mes';
    else if (anio) periodo = 'anio';
  }

  return { periodo, contradictorio, noSoportado, usados };
}

export function hayContextoDeTasa(tokens: string[], idioma: Idioma, periodo: PeriodoHallado): boolean {
  if (periodo.periodo !== null || periodo.usados.size > 0) return true;
  const interes = idioma === 'es' ? INTERES_ES : INTERES_EN;
  const cobro = idioma === 'es' ? COBRO_ES : COBRO_EN;
  if (tokens.some((t) => interes.has(t) || cobro.has(t))) return true;
  if (idioma === 'es' && (tokens.includes('al') || tokens.includes('del'))) return true;
  if (idioma === 'en' && (tokens.includes('at') || contieneSecuencia(tokens, ['it', 'is']))) return true;
  return false;
}

export function esPalabraDeInteres(token: string, idioma: Idioma): boolean {
  return (idioma === 'es' ? INTERES_ES : INTERES_EN).has(token);
}

export function esVerboDeCobro(token: string, idioma: Idioma): boolean {
  return (idioma === 'es' ? COBRO_ES : COBRO_EN).has(token);
}

export const RELLENO_ES = new Set([
  'al', 'a', 'es', 'son', 'esta', 'estan', 'me', 'te', 'le', 'se', 'nos',
  'tiene', 'tienen', 'hay', 'con', 'en', 'por', 'para', 'que',
  'cobra', 'cobran', 'cobro', 'cobras', 'cobramos',
  'interes', 'intereses', 'tasa', 'tasas',
  'paga', 'pagan', 'pago', 'yo',
]);

export const RELLENO_EN = new Set([
  'on', 'at', 'is', 'are', 'it', 'in', 'for', 'with',
  'charge', 'charges', 'charged', 'charging',
  'has', 'have', 'interest', 'rate', 'rates',
  'pays', 'pay', 'i', 'we',
]);

export const ARTICULOS_SUELTOS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'mi', 'mis', 'su', 'sus',
  'the', 'a', 'an', 'my', 'our', 'their', 'your',
]);

export const RESIDUO = new Set([
  'desde', 'hasta', 'ayer', 'hoy', 'manana', 'yesterday', 'today', 'tomorrow',
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre',
  'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august',
  'september', 'october', 'november', 'december',
  'y', 'e', 'and', 'o', 'u', 'or', 'entre', 'between',
]);
