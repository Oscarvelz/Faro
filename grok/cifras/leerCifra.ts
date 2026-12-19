/**
 * Lector de cifras dictadas.
 *
 * Recibe un fragmento y un idioma; si el fragmento entero es un número
 * limpio (con signo inicial y/o moneda nombrada), devuelve `{ valor }`
 * o `{ valor, moneda }`. Si hay duda, basura o dos lecturas, devuelve `null`.
 */

import { aNumero, conCentavos, negar } from './decimal.ts';
import { leerDigitos, pareceDigitos } from './digitos.ts';
import { esMonedaAjena, monedaDe, tieneSimboloAmbiguo } from './moneda.ts';
import { partirPalabras, plegar, quitarBordes, recortar } from './normalizar.ts';
import {
  esAnioIngles,
  esCientosYuxtapuestos,
  hayMezclaDeLengua,
  leerCentavosPalabras,
  leerConMitad,
  leerEnteroPalabras,
  leerPalabras,
  partirDineroEn,
} from './palabras.ts';
import type { CifraLeida, DecimalExacto, Idioma } from './tipos.ts';

export type { CifraLeida, Idioma } from './tipos.ts';

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function armar(valor: DecimalExacto, moneda: string | null): CifraLeida {
  const n = aNumero(valor);
  if (moneda === null) return { valor: n };
  return { valor: n, moneda };
}

function negativoAlFrente(
  texto: string,
  idioma: Idioma,
): { resto: string; negativo: boolean } | null {
  const t = recortar(texto);
  if (t.startsWith('-')) {
    const resto = recortar(t.slice(1));
    if (resto.length === 0) return null;
    if (tieneGuionDeMenos(resto) || /(^|\s)(menos|minus)(\s|$)/u.test(plegar(resto))) return null;
    return { resto, negativo: true };
  }

  const palabras = partirPalabras(t);
  const marca = idioma === 'es' ? 'menos' : 'minus';
  const otra = idioma === 'es' ? 'minus' : 'menos';
  if (palabras.includes(otra)) return null;
  const veces = palabras.filter((p) => p === marca).length;
  if (veces > 1) return null;
  if (veces === 1 && palabras[0] !== marca) return null;
  if (palabras[0] === marca) {
    if (palabras.length === 1) return null;
    const restoPal = palabras.slice(1);
    if (restoPal.some((p) => p === marca || p === otra)) return null;
    const resto = recortar(t.replace(/^[^\s]+\s+/u, ''));
    if (tieneGuionDeMenos(resto)) return null;
    return { resto, negativo: true };
  }

  if (tieneGuionDeMenos(t) || /(^|\s)(menos|minus)(\s|$)/u.test(plegar(t))) return null;
  return { resto: t, negativo: false };
}

/** El guion de «twenty-five» une letras; cualquier otro `-` es signo o resta. */
function tieneGuionDeMenos(texto: string): boolean {
  return /-(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])/u.test(texto) || /(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])-/u.test(texto);
}

function pelarMoneda(
  texto: string,
  idioma: Idioma,
): { nucleo: string; moneda: string | null } | null {
  const tokens = partirPalabras(texto);
  if (tokens.length === 0) return { nucleo: texto, moneda: null };

  const ultimo = tokens[tokens.length - 1]!;
  if (esMonedaAjena(ultimo, idioma)) return null;
  const moneda = monedaDe(ultimo, idioma);
  if (moneda === null) {
    if (tokens.some((tok) => monedaDe(tok, idioma) !== null || esMonedaAjena(tok, idioma))) {
      return null;
    }
    return { nucleo: texto, moneda: null };
  }
  if (tokens.length === 1) return null;
  if (tokens.slice(0, -1).some((tok) => monedaDe(tok, idioma) !== null || esMonedaAjena(tok, idioma))) {
    return null;
  }

  const nucleo = recortar(texto.replace(/\s+\S+\s*$/u, ''));
  if (nucleo.length === 0) return null;
  return { nucleo, moneda };
}

function leerNucleo(nucleo: string, idioma: Idioma): DecimalExacto | null {
  const compacto = recortar(nucleo);
  const plegado = recortar(plegar(quitarBordes(compacto)));

  if (pareceDigitos(plegado.replace(/\s+/gu, ''))) {
    if (/\s/u.test(plegado)) return null;
    return leerDigitos(plegado, idioma);
  }

  const tokens = partirPalabras(compacto);
  if (tokens.length === 0) return null;
  if (hayMezclaDeLengua(tokens, idioma)) return null;
  if (tokens.some((t) => /^[0-9]+$/u.test(t))) {
    // Dígitos y palabras en el mismo núcleo: no se mezclan, salvo el dinero con «con» en español.
    if (!(idioma === 'es' && tokens.includes('con'))) return null;
  }

  const mitad = leerConMitad(tokens, idioma);
  if (mitad !== null) return mitad;

  if (idioma === 'es') {
    const dinero = leerDineroEs(tokens);
    if (dinero !== null) return dinero;
  }

  const palabras = leerPalabras(tokens, idioma);
  if (palabras !== null) return palabras;

  if (idioma === 'en') return leerDineroEn(tokens);
  return null;
}

function leerDineroEs(tokens: string[]): DecimalExacto | null {
  const i = tokens.indexOf('con');
  if (i <= 0 || i !== tokens.lastIndexOf('con') || i === tokens.length - 1) return null;
  const izq = tokens.slice(0, i);
  const der = tokens.slice(i + 1);

  let entera: bigint | null = null;
  if (izq.length === 1 && /^[0-9]+$/u.test(izq[0]!)) {
    entera = BigInt(izq[0]!);
  } else if (izq.every((t) => !/^[0-9.,]+$/u.test(t))) {
    entera = leerEnteroPalabras(izq, 'es');
  }
  if (entera === null) return null;

  let cents: number | null = null;
  if (der.length === 1 && /^[0-9]{1,2}$/u.test(der[0]!)) {
    const raw = der[0]!;
    if (raw.length === 1) return null; // «5» ambiguo entre 05 y 50
    cents = Number(raw);
  } else if (der.every((t) => !/^[0-9.,]+$/u.test(t))) {
    cents = leerCentavosPalabras(der, 'es');
  }
  if (cents === null || cents < 0 || cents > 99) return null;
  return conCentavos(entera, cents);
}

function leerDineroEn(tokens: string[]): DecimalExacto | null {
  if (tokens.some((t) => /^[0-9.,]+$/u.test(t))) return null;
  const corte = partirDineroEn(tokens);
  if (corte === null) return null;
  const dolares = leerEnteroPalabras(corte.izq, 'en');
  const cents = leerCentavosPalabras(corte.der, 'en');
  if (dolares === null || cents === null) return null;
  if (esAnioIngles(dolares, cents)) return null;
  if (esCientosYuxtapuestos(dolares, cents)) return null;
  return conCentavos(dolares, cents);
}

/**
 * Lee un fragmento dictado como una sola cifra.
 * @returns `{ valor }` o `{ valor, moneda }`, o `null` si no es una cifra limpia.
 */
export function leerCifra(fragmento: string, idioma: 'es' | 'en'): CifraLeida | null {
  if (!esIdioma(idioma)) return null;
  if (typeof fragmento !== 'string') return null;

  const crudo = recortar(fragmento);
  if (crudo.length === 0) return null;
  if (tieneSimboloAmbiguo(crudo)) return null;

  const sinBordes = recortar(quitarBordes(crudo));
  if (sinBordes.length === 0) return null;

  const signo = negativoAlFrente(sinBordes, idioma);
  if (signo === null) return null;

  const pelado = pelarMoneda(signo.resto, idioma);
  if (pelado === null) return null;

  const nucleo = recortar(quitarBordes(pelado.nucleo));
  if (nucleo.length === 0) return null;

  // Reloj, fechas con barra, dos cifras separadas por espacio.
  if (/[:/]/u.test(nucleo)) return null;
  if (/[0-9]\s+[0-9]/u.test(nucleo)) return null;

  const leido = leerNucleo(nucleo, idioma);
  if (leido === null) return null;

  const valor = signo.negativo ? negar(leido) : leido;
  return armar(valor, pelado.moneda);
}

export { leerCifra as default };
