/**
 * Normalización de la cuenta o persona del pago/aporte.
 *
 * Recorte, minúsculas, pliegue y retiro de artículos/posesivos de borde.
 * El prefijo genérico se conserva cuando acompaña un nombre propio
 * (`cuenta chase`, `tarjeta visa`) para no perder el instrumento.
 *
 * Vacío o genérico estructural suelto → `null`.
 */

const ARTICULOS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
  'mi', 'mis', 'tu', 'tus', 'su', 'sus',
  'nuestro', 'nuestra', 'nuestros', 'nuestras',
  'the', 'a', 'an', 'my', 'your', 'our',
]);

const GENERICOS_SUELTOS = new Set([
  'cuenta', 'cuentas', 'tarjeta', 'tarjetas', 'banco', 'bancos',
  'billetera', 'billeteras', 'cartera', 'carteras', 'chequera', 'chequeras',
  'account', 'accounts', 'card', 'cards', 'bank', 'banks',
  'wallet', 'wallets',
]);

const GENERICOS_COMPUESTOS: readonly (readonly string[])[] = [
  ['cuenta', 'de'],
  ['cuentas', 'de'],
  ['tarjeta', 'de'],
  ['tarjetas', 'de'],
  ['cuenta', 'bancaria'],
  ['cuenta', 'corriente'],
  ['cuenta', 'de', 'ahorros'],
  ['cuenta', 'de', 'ahorro'],
  ['tarjeta', 'de', 'credito'],
  ['tarjeta', 'de', 'debito'],
  ['bank', 'account'],
  ['bank', 'accounts'],
  ['credit', 'card'],
  ['credit', 'cards'],
  ['debit', 'card'],
  ['debit', 'cards'],
  ['savings', 'account'],
  ['savings', 'accounts'],
  ['checking', 'account'],
  ['checking', 'accounts'],
];

const PRONOMBRES = new Set([
  'eso', 'esto', 'aquello', 'ello', 'esa', 'ese', 'esta', 'este',
  'alguien', 'nadie', 'it', 'that', 'this', 'someone', 'somebody',
  'yo', 'i', 'me',
]);

const RESIDUO = new Set([
  'y', 'e', 'and', 'o', 'u', 'or',
  'ayer', 'hoy', 'manana', 'yesterday', 'today', 'tomorrow',
  'cada', 'every', 'luego', 'then', 'despues', 'after',
  'desde', 'starting',
]);

function mismaFrase(tokens: readonly string[], frase: readonly string[]): boolean {
  if (tokens.length !== frase.length) return false;
  return frase.every((palabra, i) => tokens[i] === palabra);
}

function esGenericoPuro(tokens: readonly string[]): boolean {
  if (tokens.length === 1 && GENERICOS_SUELTOS.has(tokens[0]!)) return true;
  return GENERICOS_COMPUESTOS.some((frase) => mismaFrase(tokens, frase));
}

function quitarArticulosDeBorde(tokens: readonly string[]): string[] {
  let i = 0;
  let j = tokens.length;
  while (i < j && ARTICULOS.has(tokens[i]!)) i += 1;
  while (j > i && ARTICULOS.has(tokens[j - 1]!)) j -= 1;
  return tokens.slice(i, j);
}

const PUNTUACION_FINAL = /[.,;!?]+$/u;

/**
 * Normaliza un sujeto ya tokenizado (tokens plegados).
 * `null` si queda vacío, es solo genérico, o es un pronombre.
 */
export function normalizarSujeto(tokens: readonly string[]): string | null {
  if (tokens.length === 0) return null;

  const limpios = tokens.map((t, i) =>
    i === tokens.length - 1 ? t.replace(PUNTUACION_FINAL, '') : t,
  ).filter((t) => t.length > 0);

  let t = quitarArticulosDeBorde(limpios);
  if (t.length === 0) return null;
  if (esGenericoPuro(t)) return null;
  if (t.length === 1 && PRONOMBRES.has(t[0]!)) return null;
  if (t.every((x) => ARTICULOS.has(x))) return null;
  if (t.some((x) => RESIDUO.has(x) || PRONOMBRES.has(x))) return null;
  if (t.length === 1 && /^[0-9.,]+$/u.test(t[0]!)) return null;

  const nombre = t.join(' ').replace(/\s+/gu, ' ').trim();
  if (nombre.length === 0) return null;
  return nombre;
}
