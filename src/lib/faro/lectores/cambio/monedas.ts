import type { CodigoMoneda, Idioma } from './tipos.ts';

export type ConsumoMoneda =
  | { ok: true; codigo: CodigoMoneda; n: number; singular: boolean }
  | { ok: false; razon: 'ambigua' | 'ausente' | 'ajena' };

type Entrada = {
  tokens: string[];
  codigo: CodigoMoneda;
  idiomas: readonly Idioma[] | 'ambos';
  singular: boolean;
};

/**
 * Nombres inequívocos. `pesos`/`peso` no entran: son ambiguos (MXN/COP/ARS/…).
 * `córdobas` se acepta en ambos idiomas: el dictado nicaragüense lo mezcla.
 */
const ENTRADAS: Entrada[] = [
  // USD
  { tokens: ['dolares', 'estadounidenses'], codigo: 'USD', idiomas: ['es'], singular: false },
  { tokens: ['dolar', 'estadounidense'], codigo: 'USD', idiomas: ['es'], singular: true },
  { tokens: ['dolares', 'americanos'], codigo: 'USD', idiomas: ['es'], singular: false },
  { tokens: ['dolar', 'americano'], codigo: 'USD', idiomas: ['es'], singular: true },
  { tokens: ['us', 'dollars'], codigo: 'USD', idiomas: ['en'], singular: false },
  { tokens: ['us', 'dollar'], codigo: 'USD', idiomas: ['en'], singular: true },
  { tokens: ['american', 'dollars'], codigo: 'USD', idiomas: ['en'], singular: false },
  { tokens: ['american', 'dollar'], codigo: 'USD', idiomas: ['en'], singular: true },
  { tokens: ['dolares'], codigo: 'USD', idiomas: ['es'], singular: false },
  { tokens: ['dolar'], codigo: 'USD', idiomas: ['es'], singular: true },
  { tokens: ['dollars'], codigo: 'USD', idiomas: ['en'], singular: false },
  { tokens: ['dollar'], codigo: 'USD', idiomas: ['en'], singular: true },

  // NIO
  { tokens: ['cordobas', 'nicaraguenses'], codigo: 'NIO', idiomas: 'ambos', singular: false },
  { tokens: ['cordoba', 'nicaraguense'], codigo: 'NIO', idiomas: 'ambos', singular: true },
  { tokens: ['cordobas'], codigo: 'NIO', idiomas: 'ambos', singular: false },
  { tokens: ['cordoba'], codigo: 'NIO', idiomas: 'ambos', singular: true },

  // EUR
  { tokens: ['euros'], codigo: 'EUR', idiomas: 'ambos', singular: false },
  { tokens: ['euro'], codigo: 'EUR', idiomas: 'ambos', singular: true },

  // CRC — colón costarricense, vivo en la región
  { tokens: ['colones', 'costarricenses'], codigo: 'CRC', idiomas: ['es'], singular: false },
  { tokens: ['colon', 'costarricense'], codigo: 'CRC', idiomas: ['es'], singular: true },
  { tokens: ['costa', 'rican', 'colones'], codigo: 'CRC', idiomas: ['en'], singular: false },
  { tokens: ['costa', 'rican', 'colon'], codigo: 'CRC', idiomas: ['en'], singular: true },
  { tokens: ['colones'], codigo: 'CRC', idiomas: 'ambos', singular: false },
  { tokens: ['colon'], codigo: 'CRC', idiomas: 'ambos', singular: true },

  // MXN — solo con país
  { tokens: ['pesos', 'mexicanos'], codigo: 'MXN', idiomas: ['es'], singular: false },
  { tokens: ['peso', 'mexicano'], codigo: 'MXN', idiomas: ['es'], singular: true },
  { tokens: ['mexican', 'pesos'], codigo: 'MXN', idiomas: ['en'], singular: false },
  { tokens: ['mexican', 'peso'], codigo: 'MXN', idiomas: ['en'], singular: true },

  // COP / ARS / UYU / DOP / CUP / CLP — también con país, nunca «pesos» a secas
  { tokens: ['pesos', 'colombianos'], codigo: 'COP', idiomas: ['es'], singular: false },
  { tokens: ['peso', 'colombiano'], codigo: 'COP', idiomas: ['es'], singular: true },
  { tokens: ['colombian', 'pesos'], codigo: 'COP', idiomas: ['en'], singular: false },
  { tokens: ['colombian', 'peso'], codigo: 'COP', idiomas: ['en'], singular: true },
  { tokens: ['pesos', 'argentinos'], codigo: 'ARS', idiomas: ['es'], singular: false },
  { tokens: ['peso', 'argentino'], codigo: 'ARS', idiomas: ['es'], singular: true },
  { tokens: ['argentine', 'pesos'], codigo: 'ARS', idiomas: ['en'], singular: false },
  { tokens: ['argentine', 'peso'], codigo: 'ARS', idiomas: ['en'], singular: true },
  { tokens: ['argentinian', 'pesos'], codigo: 'ARS', idiomas: ['en'], singular: false },
  { tokens: ['argentinian', 'peso'], codigo: 'ARS', idiomas: ['en'], singular: true },

  // GBP
  { tokens: ['libras', 'esterlinas'], codigo: 'GBP', idiomas: ['es'], singular: false },
  { tokens: ['libra', 'esterlina'], codigo: 'GBP', idiomas: ['es'], singular: true },
  { tokens: ['pounds', 'sterling'], codigo: 'GBP', idiomas: ['en'], singular: false },
  { tokens: ['pound', 'sterling'], codigo: 'GBP', idiomas: ['en'], singular: true },
  { tokens: ['british', 'pounds'], codigo: 'GBP', idiomas: ['en'], singular: false },
  { tokens: ['british', 'pound'], codigo: 'GBP', idiomas: ['en'], singular: true },
  { tokens: ['libras'], codigo: 'GBP', idiomas: ['es'], singular: false },
  { tokens: ['libra'], codigo: 'GBP', idiomas: ['es'], singular: true },
  { tokens: ['pounds'], codigo: 'GBP', idiomas: ['en'], singular: false },
  { tokens: ['pound'], codigo: 'GBP', idiomas: ['en'], singular: true },

  // CAD
  { tokens: ['dolares', 'canadienses'], codigo: 'CAD', idiomas: ['es'], singular: false },
  { tokens: ['dolar', 'canadiense'], codigo: 'CAD', idiomas: ['es'], singular: true },
  { tokens: ['canadian', 'dollars'], codigo: 'CAD', idiomas: ['en'], singular: false },
  { tokens: ['canadian', 'dollar'], codigo: 'CAD', idiomas: ['en'], singular: true },

  // GTQ
  { tokens: ['quetzales'], codigo: 'GTQ', idiomas: 'ambos', singular: false },
  { tokens: ['quetzal'], codigo: 'GTQ', idiomas: 'ambos', singular: true },

  // HNL
  { tokens: ['lempiras'], codigo: 'HNL', idiomas: 'ambos', singular: false },
  { tokens: ['lempira'], codigo: 'HNL', idiomas: 'ambos', singular: true },

  // BRL
  { tokens: ['reales'], codigo: 'BRL', idiomas: ['es'], singular: false },
  { tokens: ['real'], codigo: 'BRL', idiomas: ['es'], singular: true },
  { tokens: ['reais'], codigo: 'BRL', idiomas: ['en'], singular: false },
  { tokens: ['reals'], codigo: 'BRL', idiomas: ['en'], singular: false },

  // JPY
  { tokens: ['yenes'], codigo: 'JPY', idiomas: ['es'], singular: false },
  { tokens: ['yen'], codigo: 'JPY', idiomas: 'ambos', singular: true },

  // Otras plazas frecuentes, solo por nombre inequívoco o ISO
  { tokens: ['soles'], codigo: 'PEN', idiomas: ['es'], singular: false },
  { tokens: ['sol'], codigo: 'PEN', idiomas: ['es'], singular: true },
  { tokens: ['francos', 'suizos'], codigo: 'CHF', idiomas: ['es'], singular: false },
  { tokens: ['franco', 'suizo'], codigo: 'CHF', idiomas: ['es'], singular: true },
  { tokens: ['swiss', 'francs'], codigo: 'CHF', idiomas: ['en'], singular: false },
  { tokens: ['swiss', 'franc'], codigo: 'CHF', idiomas: ['en'], singular: true },
];

const ISO = new Set([
  'usd', 'nio', 'eur', 'crc', 'mxn', 'gbp', 'cad', 'gtq', 'hnl', 'brl', 'jpy',
  'cop', 'ars', 'uyu', 'dop', 'cup', 'clp', 'pen', 'chf', 'cny', 'sek', 'nok',
  'dkk', 'aud', 'nzd', 'hkd', 'sgd', 'krw', 'inr', 'zar', 'try', 'pln', 'czk',
  'huf', 'ron', 'ils', 'aed', 'sar', 'thb', 'myr', 'idr', 'php', 'twd', 'vnd',
  'bob', 'pyg', 'pab', 'bzd', 'svc',
]);

const AMBIGUAS = new Set(['peso', 'pesos', '$']);

const AJENAS_ES = new Set([
  'dollar', 'dollars', 'pound', 'pounds', 'mexican', 'canadian', 'british',
  'american', 'swiss', 'francs', 'franc', 'reais', 'reals',
]);

const AJENAS_EN = new Set([
  'dolar', 'dolares', 'libra', 'libras', 'esterlina', 'esterlinas',
  'mexicano', 'mexicanos', 'canadiense', 'canadienses', 'estadounidense',
  'estadounidenses', 'americano', 'americanos', 'reales', 'yenes',
  'costarricense', 'costarricenses', 'nicaraguense', 'nicaraguenses',
  'colombiano', 'colombianos', 'argentino', 'argentinos', 'suizo', 'suizos',
  'francos', 'franco', 'soles',
]);

const ORDENADAS = [...ENTRADAS].sort((a, b) => b.tokens.length - a.tokens.length);

function idiomaEncaja(entrada: Entrada, idioma: Idioma): boolean {
  return entrada.idiomas === 'ambos' || entrada.idiomas.includes(idioma);
}

function coincide(tokens: string[], i: number, pieza: string[]): boolean {
  if (i + pieza.length > tokens.length) return false;
  for (let k = 0; k < pieza.length; k++) {
    if (tokens[i + k] !== pieza[k]) return false;
  }
  return true;
}

export function esTokenAmbiguoMoneda(token: string): boolean {
  return AMBIGUAS.has(token);
}

export function haySimboloAmbiguo(tokens: string[]): boolean {
  return tokens.some((t) => t === '$' || t === '€' || t === '£' || t === '¥');
}

export function hayMonedaAmbigua(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (!AMBIGUAS.has(t)) continue;
    if (t === '$') return true;
    const sig = tokens[i + 1];
    if (sig === undefined) return true;
    // «pesos mexicanos» / «mexican pesos» no es ambiguo; «pesos» a secas sí.
    const calificadoEs = ['mexicanos', 'mexicano', 'colombianos', 'colombiano', 'argentinos', 'argentino'].includes(sig);
    const prev = tokens[i - 1];
    const calificadoEn = prev !== undefined && ['mexican', 'colombian', 'argentine', 'argentinian'].includes(prev);
    if (!calificadoEs && !calificadoEn) return true;
  }
  return false;
}

export function hayMonedaAjena(tokens: string[], idioma: Idioma): boolean {
  const ajenas = idioma === 'es' ? AJENAS_ES : AJENAS_EN;
  return tokens.some((t) => ajenas.has(t));
}

export function consumirMoneda(tokens: string[], i: number, idioma: Idioma): ConsumoMoneda {
  if (i >= tokens.length) return { ok: false, razon: 'ausente' };
  const t = tokens[i]!;
  if (t === '$' || t === '€' || t === '£') return { ok: false, razon: 'ambigua' };

  for (const entrada of ORDENADAS) {
    if (!coincide(tokens, i, entrada.tokens)) continue;
    if (!idiomaEncaja(entrada, idioma)) return { ok: false, razon: 'ajena' };
    return { ok: true, codigo: entrada.codigo, n: entrada.tokens.length, singular: entrada.singular };
  }

  if (ISO.has(t)) {
    return { ok: true, codigo: t.toUpperCase(), n: 1, singular: true };
  }

  if (AMBIGUAS.has(t)) return { ok: false, razon: 'ambigua' };
  const ajenas = idioma === 'es' ? AJENAS_ES : AJENAS_EN;
  if (ajenas.has(t)) return { ok: false, razon: 'ajena' };
  return { ok: false, razon: 'ausente' };
}

/** La moneda de origen en `por <M1>` / `per <M1>` tiene que coincidir. */
export function mismaMoneda(a: CodigoMoneda, b: CodigoMoneda): boolean {
  return a === b;
}
