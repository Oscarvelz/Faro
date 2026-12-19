import type { Idioma } from './tipos.ts';

/**
 * Normalización de nombres de cuenta.
 *
 * 1. Los tokens ya vienen plegados (minúsculas, sin diacríticos).
 * 2. Se recortan envoltorios de artículo/posesivo al frente, de forma repetida.
 * 3. Español: `cuenta de` / `cuentas de` se quitan solo si el resto es un nombre
 *    propio de institución (`mi cuenta de Banpro` → `banpro`). Si el resto es un
 *    tipo genérico (`ahorros`, `corriente`, …), se conserva `cuenta de ahorros`.
 * 4. Inglés: el sufijo `account` se quita solo si el resto es un nombre propio
 *    (`my Banpro account` → `banpro`). Si el resto es un tipo genérico, se
 *    conserva `savings account`.
 * 5. El resultado es la unión de tokens con un espacio. Vacío, solo dígitos,
 *    pronombre o la palabra `cuenta`/`account` a secas → inválido (`null`).
 *
 * Este lector no resuelve el nombre contra el libro mayor.
 */

const ARTICULOS_ES = new Set([
  'la', 'el', 'las', 'los', 'un', 'una', 'unos', 'unas',
  'mi', 'mis', 'tu', 'tus', 'su', 'sus',
  'nuestra', 'nuestro', 'nuestras', 'nuestros',
]);

const ARTICULOS_EN = new Set([
  'my', 'the', 'a', 'an', 'our',
]);

const GENERICOS_ES = new Set([
  'ahorros', 'ahorro', 'corriente', 'cheques', 'cheque',
  'nomina', 'inversion', 'inversiones', 'credito',
]);

const GENERICOS_EN = new Set([
  'savings', 'checking', 'current', 'deposit', 'investment', 'payroll',
]);

const PRONOMBRES = new Set([
  'eso', 'esto', 'aquello', 'ello', 'esa', 'ese', 'esta', 'este',
  'it', 'that', 'this', 'these', 'those', 'yo', 'i', 'me', 'you',
]);

const SOLO_ENVOLTORIO = new Set(['cuenta', 'cuentas', 'account', 'accounts']);

function recortarArticulos(tokens: string[], idioma: Idioma): string[] {
  const arts = idioma === 'es' ? ARTICULOS_ES : ARTICULOS_EN;
  let i = 0;
  while (i < tokens.length && arts.has(tokens[i]!)) i += 1;
  return tokens.slice(i);
}

function esGenerico(tokens: string[], idioma: Idioma): boolean {
  if (tokens.length === 0) return false;
  const tabla = idioma === 'es' ? GENERICOS_ES : GENERICOS_EN;
  return tokens.every((t) => tabla.has(t) || t === 'de' || t === 'of');
}

export function normalizarCuenta(tokens: string[], idioma: Idioma): string | null {
  if (tokens.length === 0) return null;
  if (tokens.some((t) => /^[0-9.,]+$/u.test(t))) return null;
  if (tokens.some((t) => t === 'y' || t === 'and' || t === 'o' || t === 'or')) return null;

  let t = recortarArticulos(tokens, idioma);
  if (t.length === 0) return null;

  if (idioma === 'es') {
    if ((t[0] === 'cuenta' || t[0] === 'cuentas') && t[1] === 'de' && t.length > 2) {
      const resto = recortarArticulos(t.slice(2), idioma);
      if (resto.length === 0) return null;
      if (esGenerico(resto, 'es')) {
        t = ['cuenta', 'de', ...resto];
      } else {
        t = resto;
      }
    } else if ((t[0] === 'cuenta' || t[0] === 'cuentas') && t.length > 1 && t[1] !== 'de') {
      const resto = recortarArticulos(t.slice(1), idioma);
      if (resto.length === 0) return null;
      t = esGenerico(resto, 'es') ? ['cuenta', ...resto] : resto;
    }
  } else {
    if (t.length > 1 && t[t.length - 1] === 'account') {
      const resto = recortarArticulos(t.slice(0, -1), idioma);
      if (resto.length === 0) return null;
      if (esGenerico(resto, 'en')) {
        t = [...resto, 'account'];
      } else {
        t = resto;
      }
    }
  }

  t = recortarArticulos(t, idioma);
  if (t.length === 0) return null;
  if (t.length === 1 && (PRONOMBRES.has(t[0]!) || SOLO_ENVOLTORIO.has(t[0]!))) return null;
  if (t.every((x) => PRONOMBRES.has(x))) return null;

  const nombre = t.join(' ');
  if (nombre.length === 0) return null;
  return nombre;
}
