import type { Idioma } from './tipos.ts';

/**
 * Normalización del sujeto de la tasa.
 *
 * Convención: minúsculas, sin diacríticos (ASCII), espacios colapsados.
 * `préstamo` → `prestamo`. `La Visa` → `visa`.
 *
 * 1. Se recortan artículos y posesivos al frente, de forma repetida.
 * 2. Envoltorios de tarjeta o cuenta se quitan solo si queda un nombre propio.
 * 3. Un tipo genérico se conserva: `tarjeta de credito`, `credit card`.
 * 4. Vacío, número suelto o un pronombre → inválido.
 * 5. El instrumento genérico a secas se conserva: `my card` → `card`.
 * 6. Artículos o conectores colgados al final (`visa el`) se recortan.
 */

const ARTICULOS_ES = new Set([
  'la', 'el', 'las', 'los', 'un', 'una',
  'mi', 'mis', 'tu', 'tus', 'su', 'sus',
  'nuestra', 'nuestro', 'nuestras', 'nuestros',
]);

const ARTICULOS_EN = new Set([
  'my', 'the', 'a', 'an', 'our', 'their', 'your',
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

const COLGANTES_ES = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'de', 'del', 'al',
]);

const COLGANTES_EN = new Set([
  'the', 'a', 'an', 'of',
]);

function recortarArticulos(tokens: string[], idioma: Idioma): string[] {
  const arts = idioma === 'es' ? ARTICULOS_ES : ARTICULOS_EN;
  let i = 0;
  while (i < tokens.length && arts.has(tokens[i]!)) i += 1;
  return tokens.slice(i);
}

/** Recorta artículos y conectores colgados al final, p. ej. `visa el`. */
export function recortarColgantesFinales(tokens: string[], idioma: Idioma): string[] {
  const colgantes = idioma === 'es' ? COLGANTES_ES : COLGANTES_EN;
  let j = tokens.length;
  while (j > 0 && colgantes.has(tokens[j - 1]!)) j -= 1;
  return tokens.slice(0, j);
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

export function esPronombre(token: string): boolean {
  return PRONOMBRES.has(token);
}

export function normalizarSujeto(tokens: string[], idioma: Idioma): string | null {
  if (tokens.length === 0) return null;
  if (tokens.some((t) => /^[0-9.,]+$/u.test(t))) return null;
  if (tokens.some((t) => t === 'y' || t === 'and' || t === 'o' || t === 'or')) return null;

  let t = recortarColgantesFinales(recortarArticulos(tokens, idioma), idioma);
  if (t.length === 0) return null;

  const sinEnvoltorio = idioma === 'es' ? quitarEnvoltorioEs(t) : quitarEnvoltorioEn(t);
  if (sinEnvoltorio === null) return null;
  t = recortarColgantesFinales(recortarArticulos(sinEnvoltorio, idioma), idioma);
  if (t.length === 0) return null;

  if (t.length === 1 && PRONOMBRES.has(t[0]!)) return null;
  if (t.every((x) => PRONOMBRES.has(x))) return null;
  if (t.length === 1 && SOLO_ENVOLTORIO.has(t[0]!)) return t[0]!;

  const nombre = t.join(' ').replace(/\s+/gu, ' ').trim();
  if (nombre.length === 0) return null;
  return nombre;
}
