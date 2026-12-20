import type { Idioma } from './tipos.ts';

/**
 * Normalización de acreedor / deudor / tarjeta / cuenta.
 *
 * 1. Los tokens ya vienen plegados (minúsculas, sin diacríticos).
 * 2. Se recortan artículos y posesivos al frente, de forma repetida.
 * 3. Envoltorios de tarjeta o cuenta se quitan **solo** si queda un nombre propio:
 *    `mi tarjeta Visa` → `visa`, `my Visa card` → `visa`,
 *    `mi cuenta de Banpro` → `banpro`.
 * 4. Un tipo genérico se conserva: `tarjeta de credito`, `credit card`.
 * 5. Vacío, número suelto, `tarjeta`/`card`/`cuenta`/`account` a secas,
 *    o un pronombre (`eso`, `it`, `alguien`, `someone`) → inválido (`null`).
 *
 * Este lector no resuelve el nombre contra el libro mayor ni contra contactos.
 */

const ARTICULOS_ES = new Set([
  'la', 'el', 'las', 'los', 'un', 'una',
  'mi', 'mis', 'tu', 'tus', 'su', 'sus',
  'nuestra', 'nuestro', 'nuestras', 'nuestros',
]);

const ARTICULOS_EN = new Set([
  'my', 'the', 'a', 'an', 'our',
]);

const GENERICOS_ES = new Set([
  'credito', 'debito', 'ahorros', 'ahorro', 'corriente', 'cheques', 'cheque',
  'nomina', 'inversion', 'inversiones',
]);

const GENERICOS_EN = new Set([
  'credit', 'debit', 'savings', 'checking', 'current', 'deposit',
  'investment', 'payroll',
]);

const PRONOMBRES = new Set([
  'eso', 'esto', 'aquello', 'ello', 'esa', 'ese', 'esta', 'este',
  'alguien', 'nadie', 'quien', 'quienes',
  'it', 'that', 'this', 'these', 'those',
  'someone', 'somebody', 'anyone', 'anybody', 'nobody', 'everyone', 'everybody',
  'yo', 'i', 'me', 'you', 'he', 'she', 'they', 'we', 'him', 'her', 'them',
  'nosotros', 'ellos', 'ellas', 'el', 'ella',
]);

const SOLO_ENVOLTORIO = new Set([
  'tarjeta', 'tarjetas', 'card', 'cards',
  'cuenta', 'cuentas', 'account', 'accounts',
]);

const RESIDUO_EN_SUJETO = new Set([
  'desde', 'hasta', 'por', 'para', 'con', 'sin', 'sobre', 'tras',
  'for', 'since', 'until', 'because', 'about', 'after', 'before',
  'ayer', 'hoy', 'manana', 'yesterday', 'today', 'tomorrow',
  'cada', 'every',
]);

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

function quitarEnvoltorioEs(tokens: string[]): string[] | null {
  let t = tokens;
  if (t.length === 0) return t;

  if ((t[0] === 'tarjeta' || t[0] === 'tarjetas') && t.length > 1) {
    let resto = t[1] === 'de' ? t.slice(2) : t.slice(1);
    resto = recortarArticulos(resto, 'es');
    if (resto.length === 0) return null;
    if (esGenerico(resto, 'es')) {
      t = t[1] === 'de' ? ['tarjeta', 'de', ...resto] : ['tarjeta', ...resto];
    } else {
      t = resto;
    }
  }

  if ((t[0] === 'cuenta' || t[0] === 'cuentas') && t[1] === 'de' && t.length > 2) {
    const resto = recortarArticulos(t.slice(2), 'es');
    if (resto.length === 0) return null;
    t = esGenerico(resto, 'es') ? ['cuenta', 'de', ...resto] : resto;
  } else if ((t[0] === 'cuenta' || t[0] === 'cuentas') && t.length > 1 && t[1] !== 'de') {
    const resto = recortarArticulos(t.slice(1), 'es');
    if (resto.length === 0) return null;
    t = esGenerico(resto, 'es') ? ['cuenta', ...resto] : resto;
  }

  return t;
}

function quitarEnvoltorioEn(tokens: string[]): string[] | null {
  let t = tokens;
  if (t.length > 1 && (t[t.length - 1] === 'card' || t[t.length - 1] === 'cards')) {
    const resto = recortarArticulos(t.slice(0, -1), 'en');
    if (resto.length === 0) return null;
    t = esGenerico(resto, 'en') ? [...resto, 'card'] : resto;
  }
  if (t.length > 1 && (t[t.length - 1] === 'account' || t[t.length - 1] === 'accounts')) {
    const resto = recortarArticulos(t.slice(0, -1), 'en');
    if (resto.length === 0) return null;
    t = esGenerico(resto, 'en') ? [...resto, 'account'] : resto;
  }
  return t;
}

export function normalizarSujeto(tokens: string[], idioma: Idioma): string | null {
  if (tokens.length === 0) return null;
  if (tokens.some((t) => /^[0-9.,]+$/u.test(t))) return null;
  if (tokens.some((t) => t === 'y' || t === 'and' || t === 'o' || t === 'or')) return null;
  if (tokens.some((t) => RESIDUO_EN_SUJETO.has(t))) return null;

  let t = recortarArticulos(tokens, idioma);
  if (t.length === 0) return null;

  const sinEnvoltorio = idioma === 'es' ? quitarEnvoltorioEs(t) : quitarEnvoltorioEn(t);
  if (sinEnvoltorio === null) return null;
  t = recortarArticulos(sinEnvoltorio, idioma);
  if (t.length === 0) return null;

  if (t.length === 1 && (PRONOMBRES.has(t[0]!) || SOLO_ENVOLTORIO.has(t[0]!))) return null;
  if (t.every((x) => PRONOMBRES.has(x))) return null;

  const nombre = t.join(' ');
  if (nombre.length === 0) return null;
  return nombre;
}
