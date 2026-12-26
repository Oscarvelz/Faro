/**
 * Lector de días de pago dictados.
 *
 * Recibe una frase y un idioma. Si la frase nombra una marca de pago del
 * idioma pedido y un único día del mes o de la semana, devuelve esa lectura.
 * Si falta la marca, hay cruce de lengua, dos días, fin de mes, un monto,
 * una fecha de calendario, un ritmo sin día o cualquier residuo, `null`.
 */

import { diaSemana, esTokenDiaSemanaEn, esTokenDiaSemanaEs } from './dias.ts';
import { contarMarcas, hallarMarca, hayMarca } from './marcadores.ts';
import { normalizarFrase, partirPalabras } from './normalizar.ts';
import { esDiaDelMesValido, leerDiaMes } from './numeros.ts';
import type { DiaDeSemana, Idioma, LecturaDiaPago } from './tipos.ts';

export type { DiaDeSemana, Idioma, LecturaDiaPago } from './tipos.ts';

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

const MESES_ES = new Set([
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'setiembre',
  'octubre',
  'noviembre',
  'diciembre',
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
]);

const MESES_EN = new Set([
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
  'jan',
  'feb',
  'mar',
  'apr',
  'jun',
  'jul',
  'aug',
  'sep',
  'sept',
  'oct',
  'nov',
  'dec',
]);

const RELATIVOS_ES = new Set([
  'hoy',
  'ayer',
  'manana',
  'anteayer',
  'antier',
  'proximo',
  'proxima',
  'proximos',
  'proximas',
  'pasado',
  'pasada',
  'pasados',
  'pasadas',
  'este',
  'esta',
  'estos',
  'estas',
]);

const RELATIVOS_EN = new Set([
  'today',
  'tomorrow',
  'yesterday',
  'tonight',
  'next',
  'last',
  'this',
  'coming',
]);

const RITMO_ES = new Set([
  'semanal',
  'semanalmente',
  'quincenal',
  'quincenalmente',
  'mensual',
  'mensualmente',
  'diario',
  'diaria',
  'diariamente',
  'anual',
  'anualmente',
  'bisemanal',
]);

const RITMO_EN = new Set([
  'weekly',
  'biweekly',
  'monthly',
  'daily',
  'yearly',
  'annually',
  'fortnightly',
  'semimonthly',
]);

const MONEDA = new Set([
  'dolar',
  'dolares',
  'dollar',
  'dollars',
  'euro',
  'euros',
  'peso',
  'pesos',
  'libra',
  'libras',
  'pound',
  'pounds',
  'usd',
  'eur',
  'gbp',
  'nio',
  'mxn',
  'cordoba',
  'cordobas',
  'centavo',
  'centavos',
  'cent',
  'cents',
  'buck',
  'bucks',
  'quetzal',
  'quetzales',
  'lempira',
  'lempiras',
  'colon',
  'colones',
  'sol',
  'soles',
  'real',
  'reales',
  'yen',
  'yenes',
]);

const PEGAMENTO_ES = new Set([
  'es',
  'son',
  'el',
  'la',
  'los',
  'las',
  'un',
  'una',
  'dia',
  'dias',
  'de',
  'del',
  'cada',
  'mes',
  'meses',
  'todos',
  'todas',
  'en',
  'al',
  'la',
  'quincena',
]);

const PEGAMENTO_EN = new Set(['is', 'on', 'the', 'of', 'every', 'each', 'month', 'a', 'an']);

const ARTICULO_DIA_ES = new Set(['el', 'los', 'dia', 'dias', 'del']);
const ARTICULO_DIA_EN = new Set(['the', 'on']);

function haySimboloMoneda(texto: string): boolean {
  return /[$€£¥₡]/.test(texto);
}

function hayAnio(tokens: readonly string[]): boolean {
  return tokens.some((t) => /^\d{4}$/u.test(t));
}

function hayMes(tokens: readonly string[], idioma: Idioma): boolean {
  const meses = idioma === 'es' ? MESES_ES : MESES_EN;
  return tokens.some((t) => meses.has(t));
}

function hayRelativo(tokens: readonly string[], idioma: Idioma): boolean {
  if (idioma === 'es') {
    if (tokens.some((t) => RELATIVOS_ES.has(t))) return true;
    for (let i = 0; i < tokens.length - 1; i += 1) {
      if (tokens[i] === 'que' && tokens[i + 1] === 'viene') return true;
      if (tokens[i] === 'pasado' && tokens[i + 1] === 'manana') return true;
    }
    return false;
  }
  return tokens.some((t) => RELATIVOS_EN.has(t));
}

function hayFinDeMes(tokens: readonly string[], idioma: Idioma): boolean {
  const frase = tokens.join(' ');
  if (idioma === 'es') {
    return (
      /\bfin(?:ales)? de mes\b/u.test(frase) ||
      /\bfinal(?:es)? de mes\b/u.test(frase) ||
      /\bultimo dia(?: del mes)?\b/u.test(frase) ||
      /\ba fin(?:ales)? de mes\b/u.test(frase)
    );
  }
  return (
    /\bend of (?:the )?month\b/u.test(frase) ||
    /\blast day of (?:the )?month\b/u.test(frase)
  );
}

function hayRitmoNombrado(tokens: readonly string[], idioma: Idioma): boolean {
  const ritmo = idioma === 'es' ? RITMO_ES : RITMO_EN;
  return tokens.some((t) => ritmo.has(t));
}

function hayCruceDeLengua(tokens: readonly string[], idioma: Idioma): boolean {
  if (idioma === 'es') {
    if (hayMarca(tokens, 'en')) return true;
    if (tokens.some((t) => esTokenDiaSemanaEn(t))) return true;
    if (tokens.some((t) => MESES_EN.has(t) && !MESES_ES.has(t))) return true;
    const ingles = new Set([
      'on',
      'the',
      'every',
      'each',
      'payday',
      'paid',
      'friday',
      'fridays',
      'monday',
      'paycheck',
    ]);
    return tokens.some((t) => ingles.has(t));
  }
  if (hayMarca(tokens, 'es')) return true;
  if (tokens.some((t) => esTokenDiaSemanaEs(t))) return true;
  if (tokens.some((t) => MESES_ES.has(t) && !MESES_EN.has(t))) return true;
  const espanol = new Set(['el', 'los', 'las', 'dia', 'cobro', 'pagan', 'viernes', 'lunes']);
  return tokens.some((t) => espanol.has(t));
}

type HallazgoDia =
  | { clase: 'mes'; dia: number; inicio: number; n: number; fueraDeRango: boolean }
  | { clase: 'semana'; dia: DiaDeSemana; inicio: number; n: number };

function recolectarDias(tokens: string[], idioma: Idioma): HallazgoDia[] | null {
  const hallados: HallazgoDia[] = [];
  let i = 0;
  while (i < tokens.length) {
    const semana = diaSemana(tokens[i]!, idioma);
    if (semana !== null) {
      hallados.push({ clase: 'semana', dia: semana, inicio: i, n: 1 });
      i += 1;
      continue;
    }
    const mes = leerDiaMes(tokens, i, idioma);
    if (mes !== null) {
      hallados.push({
        clase: 'mes',
        dia: mes.dia,
        inicio: i,
        n: mes.n,
        fueraDeRango: mes.fueraDeRango,
      });
      i += mes.n;
      continue;
    }
    i += 1;
  }
  return hallados;
}

function tokensCubiertos(hallazgos: HallazgoDia[], marcaInicio: number, marcaN: number): Set<number> {
  const cubiertos = new Set<number>();
  for (let k = 0; k < marcaN; k += 1) cubiertos.add(marcaInicio + k);
  for (const h of hallazgos) {
    for (let k = 0; k < h.n; k += 1) cubiertos.add(h.inicio + k);
  }
  return cubiertos;
}

function hayMonto(
  tokens: readonly string[],
  texto: string,
  hallazgos: HallazgoDia[],
  cubiertos: Set<number>,
): boolean {
  if (haySimboloMoneda(texto)) return true;
  if (tokens.some((t) => MONEDA.has(t))) return true;
  if (tokens.some((t) => t === 'mil' || t === 'hundred' || t === 'thousand' || t === 'millon' || t === 'millones' || t === 'million')) {
    return true;
  }

  const diasMes = hallazgos.filter((h) => h.clase === 'mes');
  for (let i = 0; i < tokens.length; i += 1) {
    if (cubiertos.has(i)) continue;
    const t = tokens[i]!;
    if (/^\d/u.test(t) || /[$€£¥₡]/u.test(t)) return true;
  }

  // Un número de día sin artículo (`me pagan 15`) se oye también como monto.
  if (diasMes.length === 1) {
    const d = diasMes[0]!;
    const previo = d.inicio > 0 ? tokens[d.inicio - 1] : undefined;
    const token = tokens[d.inicio]!;
    const esPalabra = !/^\d/u.test(token);
    const tieneSufijo = /^\d+(?:st|nd|rd|th|ro|er|do|to|mo|vo|no|º|ª)$/u.test(token);
    if (!esPalabra && !tieneSufijo) {
      const articulos = tokens.some((x) => ARTICULO_DIA_ES.has(x) || ARTICULO_DIA_EN.has(x));
      const envueltoMes =
        tokens.includes('cada') || tokens.includes('every') || tokens.includes('each');
      if (!articulos && !envueltoMes && previo !== 'el' && previo !== 'the' && previo !== 'dia') {
        return true;
      }
    }
  }

  return false;
}

function hayRitmoSinAnclaMensual(
  tokens: readonly string[],
  hallazgos: HallazgoDia[],
  idioma: Idioma,
): boolean {
  if (hayRitmoNombrado(tokens, idioma)) return true;

  const frase = tokens.join(' ');
  if (idioma === 'es') {
    if (/\bcada (?:dos|2|tres|3|\d+) (?:semanas?|dias?|meses)\b/u.test(frase)) return true;
    if (/\bcada dos semanas\b/u.test(frase)) return true;
    if (/\bcada semana\b/u.test(frase)) return true;
    if (/\btodas las semanas\b/u.test(frase)) return true;
  } else {
    if (/\bevery (?:two|2|three|3|\d+) (?:weeks?|days?|months)\b/u.test(frase)) return true;
    if (/\bevery other (?:week|day|month)\b/u.test(frase)) return true;
    if (/\bevery week\b/u.test(frase)) return true;
  }

  const tieneDiaMes = hallazgos.some((h) => h.clase === 'mes' && !h.fueraDeRango);
  const tieneSemana = hallazgos.some((h) => h.clase === 'semana');

  if (idioma === 'es') {
    const mensual = tokens.includes('cada') && tokens.includes('mes');
    const todosMeses = frase.includes('todos los meses');
    if ((mensual || todosMeses) && !tieneDiaMes) return true;
    if ((mensual || todosMeses) && tieneSemana) return true;
  } else {
    const mensual =
      (tokens.includes('every') || tokens.includes('each')) && tokens.includes('month');
    if (mensual && !tieneDiaMes) return true;
    if (mensual && tieneSemana) return true;
  }

  return false;
}

function residuoEsPegamento(
  tokens: readonly string[],
  cubiertos: Set<number>,
  idioma: Idioma,
): boolean {
  const pegamento = idioma === 'es' ? PEGAMENTO_ES : PEGAMENTO_EN;
  for (let i = 0; i < tokens.length; i += 1) {
    if (cubiertos.has(i)) continue;
    if (!pegamento.has(tokens[i]!)) return false;
  }
  return true;
}

function hayConjuncionDeDias(tokens: readonly string[], idioma: Idioma): boolean {
  if (idioma === 'es') return tokens.includes('y') || tokens.includes('e') || tokens.includes('o') || tokens.includes('u');
  return tokens.includes('and') || tokens.includes('or');
}

export function leerDiaPago(frase: string, idioma: Idioma): LecturaDiaPago | null {
  if (typeof frase !== 'string') return null;
  if (!esIdioma(idioma)) return null;

  const texto = normalizarFrase(frase);
  if (texto.length === 0) return null;

  const tokens = partirPalabras(texto);
  if (tokens.length === 0) return null;

  if (hayCruceDeLengua(tokens, idioma)) return null;
  if (contarMarcas(tokens, idioma) !== 1) return null;

  const marca = hallarMarca(tokens, idioma);
  if (marca === null) return null;

  if (hayMes(tokens, idioma) || hayAnio(tokens)) return null;
  if (hayRelativo(tokens, idioma)) return null;
  if (hayFinDeMes(tokens, idioma)) return null;

  const hallazgos = recolectarDias(tokens, idioma);
  if (hallazgos === null) return null;

  if (hallazgos.some((h) => h.clase === 'mes' && h.fueraDeRango)) return null;

  const cubiertos = tokensCubiertos(hallazgos, marca.inicio, marca.n);

  if (hayMonto(tokens, texto, hallazgos, cubiertos)) return null;
  if (hayRitmoSinAnclaMensual(tokens, hallazgos, idioma)) return null;

  if (hallazgos.length === 0) return null;
  if (hallazgos.length > 1) return null;

  // `treinta y uno` consume su propia `y`; cualquier otra conjunción lista días.
  const unico = hallazgos[0]!;
  if (hayConjuncionDeDias(tokens, idioma)) {
    const ysPropias = unico.clase === 'mes' && unico.n === 3 && tokens[unico.inicio] === 'treinta';
    if (!ysPropias) return null;
  }

  if (!residuoEsPegamento(tokens, cubiertos, idioma)) return null;

  if (unico.clase === 'semana') return { diaDeSemana: unico.dia };
  if (!esDiaDelMesValido(unico.dia)) return null;
  return { diaDelMes: unico.dia };
}
