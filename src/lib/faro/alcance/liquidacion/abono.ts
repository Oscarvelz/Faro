// El abono fijo de la frase: «abono 200 al mes», «150 mensuales», «200 a month», «$200 monthly», «pay 200 on the
// Visa every month». La cifra se lee con la lectura de cifras copiada del reparto (dígitos con los separadores del
// idioma, palabras en los dos idiomas, moneda pegada o dicha); la frecuencia, con las marcas de mes de la D1.
// Nuevo en este módulo; usa `palabras`, `piezaEn` (cifras.ts) y `aNumero` (exacto.ts), copiados sin cambios.

import { palabras, piezaEn } from './cifras.ts';
import { aNumero } from './exacto.ts';
import { redondear } from './libro.ts';
import type { Idioma } from './tipos.ts';

export type LecturaAbono =
  /** La frase no trae ninguna cifra: el abono no se nombra. */
  | { readonly tipo: 'ninguno' }
  /** La frase nombra un abono mensual. `moneda` null: la cifra no dice su moneda. */
  | { readonly tipo: 'leido'; readonly monto: number; readonly moneda: string | null; readonly texto: string }
  /** La frase trae una cifra, pero no se lee como abono mensual. */
  | { readonly tipo: 'falta'; readonly texto: string; readonly detalle: readonly [string, string] };

/** Las marcas de mes de la D1 (duet/derivadas/texto.ts, `UNIDADES`, la del mes), al empezar el trozo que sigue a la cifra. */
const MES_SIGUE = /^(al mes|por mes|mensual(?:es|mente)?|cada mes|a month|per month|monthly|each month|every month)\b/;
/** Las mismas, en cualquier parte de la frase. */
const MES_EN_FRASE = /\b(al mes|por mes|mensual(?:es|mente)?|cada mes|a month|per month|monthly|each month|every month)\b/;
/** Otras frecuencias (día, semana, quincena, año). Con ellas el abono no es mensual. */
const OTRA =
  '(a la semana|por semana|semanal(?:es|mente)?|cada semana|a la quincena|por quincena|quincenal(?:es|mente)?|cada quincena|al dia|por dia|diario|diarios|cada dia|al ano|por ano|anual(?:es|mente)?|cada ano|a week|per week|weekly|each week|every week|every two weeks|every other week|biweekly|a day|per day|daily|each day|every day|a year|per year|yearly|annually|each year|every year)';
const OTRA_SIGUE = new RegExp(`^${OTRA}\\b`);
const OTRA_EN_FRASE = new RegExp(`\\b${OTRA}\\b`);

const MOTIVO_AMBIGUA: Readonly<Record<string, [string, string]>> = {
  coma_tres: [
    'en español la coma es decimal, y tres cifras tras la coma son miles al modo inglés: no se sabe cuál es',
    'in Spanish the comma is the decimal mark, and three digits after it are thousands the English way: it is unclear which',
  ],
  punto_tres: [
    'en inglés el punto es decimal, y tres cifras tras el punto son miles al modo español: no se sabe cuál es',
    'in English the period is the decimal mark, and three digits after it are thousands the Spanish way: it is unclear which',
  ],
  otro_idioma: ['sus separadores no son los del idioma de la frase', 'its separators are not those of the sentence language'],
};

interface CifraLeida {
  readonly monto: number;
  readonly moneda: string | null;
  readonly texto: string;
  readonly fin: number;
}

/** Lee el abono mensual de la frase normalizada (sin la cerca del interés: esa sale antes). */
export function leerAbono(n: string, idioma: Idioma): LecturaAbono {
  const ws = palabras(n, idioma);
  const cifras: CifraLeida[] = [];
  const ambiguas: { texto: string; motivo: string }[] = [];
  let i = 0;
  while (i < ws.length) {
    const { pieza, largo } = piezaEn(ws, i, idioma);
    if (pieza.tipo === 'cifra') cifras.push({ monto: aNumero(pieza.valor), moneda: pieza.moneda, texto: pieza.texto, fin: i + largo });
    else if (pieza.tipo === 'ambigua') ambiguas.push({ texto: pieza.texto, motivo: pieza.motivo });
    i += largo;
  }

  if (ambiguas.length) {
    const a = ambiguas[0];
    const [es, en] = MOTIVO_AMBIGUA[a.motivo];
    return {
      tipo: 'falta',
      texto: a.texto,
      detalle: [`La cifra «${a.texto}» no se lee sin duda: ${es}. Dila de otro modo.`, `The figure "${a.texto}" can't be read for sure: ${en}. Say it another way.`],
    };
  }
  if (cifras.length === 0) return { tipo: 'ninguno' };

  // La cerca del plazo (corrección de la v1, orden de la casa): una cifra seguida de «meses» o «months» es un
  // plazo y nunca se lee como abono. Sale de las candidatas; si era la única cifra, el abono no se nombra y
  // manda el ritmo del libro o su falta, como en cualquier frase sin abono.
  const candidatas = cifras.filter((c) => !/^(meses|months)\b/.test(ws.slice(c.fin, c.fin + 2).join(' ')));
  if (candidatas.length === 0) return { tipo: 'ninguno' };

  const sigue = (c: CifraLeida) => ws.slice(c.fin, c.fin + 4).join(' ');
  const conMes = candidatas.filter((c) => MES_SIGUE.test(sigue(c)));
  const conOtra = candidatas.filter((c) => OTRA_SIGUE.test(sigue(c)));
  let elegida: CifraLeida | null = null;
  let textoMarca = '';
  if (conMes.length === 1) {
    elegida = conMes[0];
    textoMarca = MES_SIGUE.exec(sigue(elegida))?.[0] ?? '';
  } else if (conMes.length > 1) {
    const lista = conMes.map((c) => `«${c.texto}»`).join(', ');
    return {
      tipo: 'falta',
      texto: conMes.map((c) => c.texto).join(' '),
      detalle: [`La frase nombra varios abonos al mes (${lista}); esta forma usa uno.`, `The sentence names several monthly payments (${lista.replace(/[«»]/g, '"')}); this form uses one.`],
    };
  } else if (conOtra.length > 0 || (OTRA_EN_FRASE.test(n) && !MES_EN_FRASE.test(n))) {
    const c = conOtra[0] ?? candidatas[0];
    const marca = (OTRA_SIGUE.exec(sigue(c)) ?? OTRA_EN_FRASE.exec(n))?.[0] ?? '';
    return {
      tipo: 'falta',
      texto: c.texto,
      detalle: [
        `El abono «${c.texto}» viene «${marca}», no al mes: esta pieza liquida con un abono mensual, y pasarlo a meses sería una convención mía. Dilo al mes.`,
        `The payment "${c.texto}" comes "${marca}", not monthly: this piece pays off with a monthly payment, and turning it into months would be a convention of mine. Say it per month.`,
      ],
    };
  } else if (MES_EN_FRASE.test(n) && candidatas.length === 1) {
    elegida = candidatas[0];
    textoMarca = MES_EN_FRASE.exec(n)?.[0] ?? '';
  } else {
    const lista = candidatas.map((c) => `«${c.texto}»`).join(', ');
    return {
      tipo: 'falta',
      texto: candidatas.map((c) => c.texto).join(' '),
      detalle: [
        `La frase trae ${lista} pero no dice cada cuánto se abona: esta pieza liquida con un abono al mes («200 al mes», «150 mensuales»).`,
        `The sentence has ${lista.replace(/[«»]/g, '"')} but doesn't say how often it is paid: this piece pays off with a monthly payment ("200 a month", "150 monthly").`,
      ],
    };
  }

  const monto = redondear(elegida.monto);
  if (!(monto > 0)) {
    return {
      tipo: 'falta',
      texto: elegida.texto,
      detalle: [`El abono «${elegida.texto}» es cero: con él la deuda no se liquida nunca.`, `The payment "${elegida.texto}" is zero: with it the debt is never paid off.`],
    };
  }
  return { tipo: 'leido', monto, moneda: elegida.moneda, texto: `${elegida.texto} ${textoMarca}`.trim() };
}
