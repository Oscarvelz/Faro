// El plazo de la pregunta inversa: «en 12 meses», «in a year», «in 6 months», «para salir en diciembre»,
// «by December». Nuevo en la corrección de la v1 (orden de la casa): la inversa es la misma familia preguntada
// del otro lado, y el plazo es su dato, como el abono es el dato de la forma directa.
// La lectura de cifras es la misma de `abono.ts` (palabras y piezaEn de la copia del reparto).

import { palabras, piezaEn } from './cifras.ts';
import { aNumero } from './exacto.ts';
import type { Idioma, Plazo } from './tipos.ts';

export type LecturaPlazo =
  /** La frase no trae ningún plazo. */
  | { readonly tipo: 'ninguno' }
  /** El plazo se lee: por conteo o por mes nombrado. */
  | ({ readonly tipo: 'leido' } & Plazo)
  /** La frase trae un plazo, pero no sirve: cero, no entero, o en pasado con año (sin rueda posible). */
  | { readonly tipo: 'falta'; readonly texto: string; readonly detalle: readonly [string, string] };

/** Los meses del año por su nombre, en los dos idiomas (texto ya normalizado, sin acentos). */
const MESES: Readonly<Record<string, number>> = {
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8,
  septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8,
  september: 9, october: 10, november: 11, december: 12,
};

/** «in a year», «en un año», «en un mes»: el plazo de un solo período, dicho sin cifra. */
const RE_UN_PERIODO = /\b(?:en|in) (?:un|una|a|an) (ano|anos|year|years|mes|month)\b/;

function falta(texto: string, es: string, en: string): LecturaPlazo {
  return { tipo: 'falta', texto, detalle: [es, en] };
}

/** Lee el plazo de la frase normalizada, contra `hoy` ('AAAA-MM-DD'). Sin reloj: `hoy` viene dado. */
export function leerPlazo(n: string, idioma: Idioma, hoy: string): LecturaPlazo {
  const ws = palabras(n, idioma);

  // 1. El conteo con cifra: una cifra seguida de «meses»/«months» (×1) o de «años»/«years» (×12).
  //    Es la misma cifra que la cerca de la forma directa manda no leer como abono.
  let i = 0;
  while (i < ws.length) {
    const { pieza, largo } = piezaEn(ws, i, idioma);
    if (pieza.tipo === 'cifra') {
      const siguiente = ws[i + largo] ?? '';
      const factor = ['meses', 'months', 'mes', 'month'].includes(siguiente) ? 1 : ['anos', 'years', 'ano', 'year'].includes(siguiente) ? 12 : 0;
      if (factor > 0) {
        const valor = aNumero(pieza.valor);
        const texto = `${pieza.texto} ${siguiente}`;
        if (!Number.isInteger(valor) || valor < 0) {
          return falta(texto, `El plazo «${texto}» no es un número entero de meses: no hay pagos que contar. Dilo en meses enteros.`, `The term "${texto}" is not a whole number of months: there are no payments to count. Say it in whole months.`);
        }
        if (valor === 0) {
          return falta(texto, `El plazo «${texto}» es cero: en cero meses no cabe ningún pago. Di un plazo mayor que cero.`, `The term "${texto}" is zero: no payment fits in zero months. Say a term greater than zero.`);
        }
        return { tipo: 'leido', pagos: valor * factor, origen: 'conteo', texto };
      }
    }
    i += largo;
  }

  // 2. El conteo sin cifra: «in a year», «en un año», «en un mes».
  const un = RE_UN_PERIODO.exec(n);
  if (un) {
    const esAnio = ['ano', 'anos', 'year', 'years'].includes(un[1]);
    return { tipo: 'leido', pagos: esAnio ? 12 : 1, origen: 'conteo', texto: un[0] };
  }

  // 3. El mes nombrado: los pagos se cuentan desde el mes siguiente a hoy hasta ese mes inclusive.
  //    Si en el año en curso ese mes no queda después del mes de hoy, el plazo rueda al año siguiente
  //    (declarado en el resultado). Con año explícito no hay rueda: un mes ya pasado sale como falta.
  const hoyAnio = Number(hoy.slice(0, 4));
  const hoyMes = Number(hoy.slice(5, 7));
  for (let k = 0; k < ws.length; k++) {
    const mes = MESES[ws[k]];
    if (!mes) continue;
    // «may» suelto en inglés es verbo modal; como mes solo vale tras «by»/«in»/«before»/«until».
    if (ws[k] === 'may' && !['by', 'in', 'before', 'until'].includes(ws[k - 1] ?? '')) continue;
    let anioExplicito: number | null = null;
    const tras = ws.slice(k + 1, k + 4);
    const conDe = tras[0] === 'de' || tras[0] === 'of' ? tras[1] : tras[0];
    if (conDe && /^\d{4}$/.test(conDe)) anioExplicito = Number(conDe);
    const texto = anioExplicito ? `${ws[k]} ${anioExplicito}` : ws[k];
    if (anioExplicito !== null) {
      const pagos = (anioExplicito * 12 + mes) - (hoyAnio * 12 + hoyMes);
      if (pagos <= 0) {
        return falta(texto, `El plazo «${texto}» ya pasó: el primer pago cae el mes que viene, y ese mes trae año, así que no rueda al año siguiente. Di un mes por venir.`, `The term "${texto}" has already passed: the first payment falls next month, and that month carries a year, so it does not roll to the next year. Say a month to come.`);
      }
      return { tipo: 'leido', pagos, origen: 'mes_nombrado', texto, mes, anio: anioExplicito, rueda: false };
    }
    const rueda = mes <= hoyMes;
    const anio = rueda ? hoyAnio + 1 : hoyAnio;
    const pagos = (anio * 12 + mes) - (hoyAnio * 12 + hoyMes);
    return { tipo: 'leido', pagos, origen: 'mes_nombrado', texto, mes, anio, rueda };
  }

  return { tipo: 'ninguno' };
}
