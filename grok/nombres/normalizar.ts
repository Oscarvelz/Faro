import {
  CONJUNTO_ARTICULOS,
  FRASES_DE_BORDE,
  FRASES_GENERICAS_PURAS,
} from './listas.ts';

/**
 * Espacios declarados: espacio, tab, saltos de línea, retorno, form feed,
 * tab vertical y NBSP (`U+00A0`). Se colapsan a un solo espacio ASCII.
 */
const ESPACIOS = /[ \t\n\r\f\v\u00A0]+/gu;

export function colapsarEspacios(texto: string): string {
  return texto.replace(ESPACIOS, ' ').trim();
}

/** Minúsculas y plegado NFD: se eliminan marcas diacríticas (`á`→`a`, `ñ`→`n`, `ü`→`u`). */
export function plegar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
}

export function partir(texto: string): readonly string[] {
  if (texto.length === 0) return [];
  return texto.split(' ');
}

export function quitarArticulosDeInicio(tokens: readonly string[]): readonly string[] {
  let i = 0;
  while (i < tokens.length && CONJUNTO_ARTICULOS.has(tokens[i]!)) i += 1;
  return tokens.slice(i);
}

function mismaFrase(tokens: readonly string[], frase: readonly string[]): boolean {
  if (tokens.length !== frase.length) return false;
  return frase.every((palabra, i) => tokens[i] === palabra);
}

function empiezaCon(tokens: readonly string[], frase: readonly string[]): boolean {
  if (tokens.length < frase.length) return false;
  return frase.every((palabra, i) => tokens[i] === palabra);
}

function terminaCon(tokens: readonly string[], frase: readonly string[]): boolean {
  if (tokens.length < frase.length) return false;
  const offset = tokens.length - frase.length;
  return frase.every((palabra, i) => tokens[offset + i] === palabra);
}

/** El texto entero, ya sin artículos de inicio, es solo un genérico declarado. */
export function esGenericoPuro(tokens: readonly string[]): boolean {
  if (tokens.length === 0) return false;
  return FRASES_GENERICAS_PURAS.some((frase) => mismaFrase(tokens, frase));
}

/**
 * Nivel 1: recorte, colapso, pliegue y artículos/posesivos de borde al inicio.
 * Los genéricos se dejan intactos. `null` si queda vacío o genérico puro.
 */
export function claveNivel1(texto: string): string | null {
  const tokens = quitarArticulosDeInicio(partir(plegar(colapsarEspacios(texto))));
  if (tokens.length === 0) return null;
  if (esGenericoPuro(tokens)) return null;
  return tokens.join(' ');
}

function recortarPrefijo(tokens: readonly string[]): readonly string[] | null {
  for (const frase of FRASES_DE_BORDE) {
    if (tokens.length > frase.length && empiezaCon(tokens, frase)) {
      return tokens.slice(frase.length);
    }
  }
  return null;
}

function recortarSufijo(tokens: readonly string[]): readonly string[] | null {
  for (const frase of FRASES_DE_BORDE) {
    if (tokens.length > frase.length && terminaCon(tokens, frase)) {
      return tokens.slice(0, tokens.length - frase.length);
    }
  }
  return null;
}

/**
 * Nivel 2: núcleo propio tras quitar solo genéricos estructurales de borde.
 * Se vuelve a quitar artículos de inicio por si el envoltorio los tapaba
 * (`cuenta de la Chase` → `chase`). `null` si no queda núcleo propio.
 */
export function claveNivel2(texto: string): string | null {
  let tokens = quitarArticulosDeInicio(partir(plegar(colapsarEspacios(texto))));
  if (tokens.length === 0 || esGenericoPuro(tokens)) return null;

  let cambio = true;
  while (cambio) {
    cambio = false;
    const sinPrefijo = recortarPrefijo(tokens);
    if (sinPrefijo !== null) {
      const resto = quitarArticulosDeInicio(sinPrefijo);
      if (resto.length > 0 && !esGenericoPuro(resto)) {
        tokens = resto;
        cambio = true;
        continue;
      }
    }
    const sinSufijo = recortarSufijo(tokens);
    if (sinSufijo !== null) {
      const resto = quitarArticulosDeInicio(sinSufijo);
      if (resto.length > 0 && !esGenericoPuro(resto)) {
        tokens = resto;
        cambio = true;
      }
    }
  }

  if (tokens.length === 0 || esGenericoPuro(tokens)) return null;
  return tokens.join(' ');
}
