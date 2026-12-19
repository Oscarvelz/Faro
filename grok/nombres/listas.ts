/**
 * Listas cerradas del resolvedor. Cualquier palabra fuera de estas listas
 * se trata como núcleo propio: no se recorta y no se considera genérica.
 *
 * Tras el plegado, `crédito` → `credito`, `débito` → `debito`.
 */

/** Artículos y posesivos de borde al inicio, español e inglés. */
export const ARTICULOS_Y_POSESIVOS: readonly string[] = [
  'el',
  'la',
  'los',
  'las',
  'un',
  'una',
  'unos',
  'unas',
  'mi',
  'mis',
  'tu',
  'tus',
  'su',
  'sus',
  'nuestro',
  'nuestra',
  'nuestros',
  'nuestras',
  'the',
  'a',
  'an',
  'my',
  'your',
  'our',
];

/**
 * Palabras genéricas estructurales sueltas de cuenta o instrumento.
 * `efectivo` y `cash` no están aquí: son nombres concretos de caja.
 */
export const GENERICOS_SUELTOS: readonly string[] = [
  'cuenta',
  'cuentas',
  'tarjeta',
  'tarjetas',
  'banco',
  'bancos',
  'billetera',
  'billeteras',
  'cartera',
  'carteras',
  'chequera',
  'chequeras',
  'account',
  'accounts',
  'card',
  'cards',
  'bank',
  'banks',
  'wallet',
  'wallets',
];

/**
 * Frases genéricas compuestas. Cuentan como genérico puro si ocupan
 * todo el texto, y como envoltorio de borde si dejan un núcleo propio.
 */
export const GENERICOS_COMPUESTOS: readonly (readonly string[])[] = [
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

export const CONJUNTO_ARTICULOS: ReadonlySet<string> = new Set(ARTICULOS_Y_POSESIVOS);

/** Frases de borde, de la más larga a la más corta, para recortar el envoltorio. */
export const FRASES_DE_BORDE: readonly (readonly string[])[] = [
  ...GENERICOS_COMPUESTOS,
  ...GENERICOS_SUELTOS.map((palabra) => [palabra]),
].sort((a, b) => {
  if (b.length !== a.length) return b.length - a.length;
  const izquierda = a.join(' ');
  const derecha = b.join(' ');
  if (izquierda < derecha) return -1;
  if (izquierda > derecha) return 1;
  return 0;
});

export const FRASES_GENERICAS_PURAS: readonly (readonly string[])[] = [
  ...GENERICOS_COMPUESTOS,
  ...GENERICOS_SUELTOS.map((palabra) => [palabra]),
];
