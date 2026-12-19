import type { Idioma } from './tipos.ts';

export type ConsumoMoneda =
  | { ok: true; codigo: string; n: number }
  | { ok: false; razon: 'ambigua' | 'ausente' | 'ajena' };

type Entrada = {
  tokens: string[];
  codigo: string;
  idiomas: readonly Idioma[] | 'ambos';
};

/**
 * Nombres y símbolos inequívocos. `pesos`/`peso` no entran: son ambiguos.
 * `$` desnudo tampoco. `córdobas`, `euros`, ISO, `us$`, `u$s`, `c$`, `€` y `£`
 * valen en ambos idiomas. `dólares` solo con `es`; `dollars` solo con `en`.
 * Copia interna adaptada de la línea `grok/deudas` / `grok/transferencias`.
 */
const ENTRADAS: Entrada[] = [
  { tokens: ['dolares', 'estadounidenses'], codigo: 'USD', idiomas: ['es'] },
  { tokens: ['dolar', 'estadounidense'], codigo: 'USD', idiomas: ['es'] },
  { tokens: ['dolares', 'americanos'], codigo: 'USD', idiomas: ['es'] },
  { tokens: ['dolar', 'americano'], codigo: 'USD', idiomas: ['es'] },
  { tokens: ['us', 'dollars'], codigo: 'USD', idiomas: ['en'] },
  { tokens: ['us', 'dollar'], codigo: 'USD', idiomas: ['en'] },
  { tokens: ['american', 'dollars'], codigo: 'USD', idiomas: ['en'] },
  { tokens: ['american', 'dollar'], codigo: 'USD', idiomas: ['en'] },
  { tokens: ['dolares'], codigo: 'USD', idiomas: ['es'] },
  { tokens: ['dolar'], codigo: 'USD', idiomas: ['es'] },
  { tokens: ['dollars'], codigo: 'USD', idiomas: ['en'] },
  { tokens: ['dollar'], codigo: 'USD', idiomas: ['en'] },
  { tokens: ['us$'], codigo: 'USD', idiomas: 'ambos' },
  { tokens: ['u$s'], codigo: 'USD', idiomas: 'ambos' },
  { tokens: ['usd'], codigo: 'USD', idiomas: 'ambos' },

  { tokens: ['cordobas', 'nicaraguenses'], codigo: 'NIO', idiomas: 'ambos' },
  { tokens: ['cordoba', 'nicaraguense'], codigo: 'NIO', idiomas: 'ambos' },
  { tokens: ['cordobas'], codigo: 'NIO', idiomas: 'ambos' },
  { tokens: ['cordoba'], codigo: 'NIO', idiomas: 'ambos' },
  { tokens: ['c$'], codigo: 'NIO', idiomas: 'ambos' },
  { tokens: ['nio'], codigo: 'NIO', idiomas: 'ambos' },

  { tokens: ['euros'], codigo: 'EUR', idiomas: 'ambos' },
  { tokens: ['euro'], codigo: 'EUR', idiomas: 'ambos' },
  { tokens: ['€'], codigo: 'EUR', idiomas: 'ambos' },
  { tokens: ['eur'], codigo: 'EUR', idiomas: 'ambos' },

  { tokens: ['libras', 'esterlinas'], codigo: 'GBP', idiomas: ['es'] },
  { tokens: ['libra', 'esterlina'], codigo: 'GBP', idiomas: ['es'] },
  { tokens: ['pounds', 'sterling'], codigo: 'GBP', idiomas: ['en'] },
  { tokens: ['pound', 'sterling'], codigo: 'GBP', idiomas: ['en'] },
  { tokens: ['british', 'pounds'], codigo: 'GBP', idiomas: ['en'] },
  { tokens: ['british', 'pound'], codigo: 'GBP', idiomas: ['en'] },
  { tokens: ['libras'], codigo: 'GBP', idiomas: ['es'] },
  { tokens: ['libra'], codigo: 'GBP', idiomas: ['es'] },
  { tokens: ['pounds'], codigo: 'GBP', idiomas: ['en'] },
  { tokens: ['pound'], codigo: 'GBP', idiomas: ['en'] },
  { tokens: ['£'], codigo: 'GBP', idiomas: 'ambos' },
  { tokens: ['gbp'], codigo: 'GBP', idiomas: 'ambos' },

  { tokens: ['pesos', 'mexicanos'], codigo: 'MXN', idiomas: ['es'] },
  { tokens: ['peso', 'mexicano'], codigo: 'MXN', idiomas: ['es'] },
  { tokens: ['mexican', 'pesos'], codigo: 'MXN', idiomas: ['en'] },
  { tokens: ['mexican', 'peso'], codigo: 'MXN', idiomas: ['en'] },
  { tokens: ['mxn'], codigo: 'MXN', idiomas: 'ambos' },

  { tokens: ['pesos', 'colombianos'], codigo: 'COP', idiomas: ['es'] },
  { tokens: ['peso', 'colombiano'], codigo: 'COP', idiomas: ['es'] },
  { tokens: ['colombian', 'pesos'], codigo: 'COP', idiomas: ['en'] },
  { tokens: ['colombian', 'peso'], codigo: 'COP', idiomas: ['en'] },
  { tokens: ['cop'], codigo: 'COP', idiomas: 'ambos' },

  { tokens: ['pesos', 'argentinos'], codigo: 'ARS', idiomas: ['es'] },
  { tokens: ['peso', 'argentino'], codigo: 'ARS', idiomas: ['es'] },
  { tokens: ['argentine', 'pesos'], codigo: 'ARS', idiomas: ['en'] },
  { tokens: ['argentine', 'peso'], codigo: 'ARS', idiomas: ['en'] },
  { tokens: ['argentinian', 'pesos'], codigo: 'ARS', idiomas: ['en'] },
  { tokens: ['argentinian', 'peso'], codigo: 'ARS', idiomas: ['en'] },
  { tokens: ['ars'], codigo: 'ARS', idiomas: 'ambos' },

  { tokens: ['pesos', 'chilenos'], codigo: 'CLP', idiomas: ['es'] },
  { tokens: ['peso', 'chileno'], codigo: 'CLP', idiomas: ['es'] },
  { tokens: ['chilean', 'pesos'], codigo: 'CLP', idiomas: ['en'] },
  { tokens: ['chilean', 'peso'], codigo: 'CLP', idiomas: ['en'] },
  { tokens: ['clp'], codigo: 'CLP', idiomas: 'ambos' },

  { tokens: ['soles', 'peruanos'], codigo: 'PEN', idiomas: ['es'] },
  { tokens: ['sol', 'peruano'], codigo: 'PEN', idiomas: ['es'] },
  { tokens: ['soles'], codigo: 'PEN', idiomas: ['es'] },
  { tokens: ['sol'], codigo: 'PEN', idiomas: ['es'] },
  { tokens: ['peruvian', 'soles'], codigo: 'PEN', idiomas: ['en'] },
  { tokens: ['peruvian', 'sol'], codigo: 'PEN', idiomas: ['en'] },
  { tokens: ['pen'], codigo: 'PEN', idiomas: 'ambos' },

  { tokens: ['colones', 'costarricenses'], codigo: 'CRC', idiomas: ['es'] },
  { tokens: ['colon', 'costarricense'], codigo: 'CRC', idiomas: ['es'] },
  { tokens: ['costa', 'rican', 'colones'], codigo: 'CRC', idiomas: ['en'] },
  { tokens: ['colones'], codigo: 'CRC', idiomas: 'ambos' },
  { tokens: ['colon'], codigo: 'CRC', idiomas: 'ambos' },
  { tokens: ['crc'], codigo: 'CRC', idiomas: 'ambos' },

  { tokens: ['quetzales'], codigo: 'GTQ', idiomas: 'ambos' },
  { tokens: ['quetzal'], codigo: 'GTQ', idiomas: 'ambos' },
  { tokens: ['gtq'], codigo: 'GTQ', idiomas: 'ambos' },

  { tokens: ['lempiras'], codigo: 'HNL', idiomas: 'ambos' },
  { tokens: ['lempira'], codigo: 'HNL', idiomas: 'ambos' },
  { tokens: ['hnl'], codigo: 'HNL', idiomas: 'ambos' },

  { tokens: ['dolares', 'canadienses'], codigo: 'CAD', idiomas: ['es'] },
  { tokens: ['dolar', 'canadiense'], codigo: 'CAD', idiomas: ['es'] },
  { tokens: ['canadian', 'dollars'], codigo: 'CAD', idiomas: ['en'] },
  { tokens: ['canadian', 'dollar'], codigo: 'CAD', idiomas: ['en'] },
  { tokens: ['cad'], codigo: 'CAD', idiomas: 'ambos' },
];

const ISO = new Set([
  'usd', 'nio', 'eur', 'crc', 'mxn', 'gbp', 'cad', 'gtq', 'hnl', 'brl', 'jpy',
  'cop', 'ars', 'uyu', 'dop', 'cup', 'clp', 'pen', 'chf', 'cny', 'sek', 'nok',
  'dkk', 'aud', 'nzd', 'hkd', 'sgd', 'krw', 'inr', 'zar', 'try', 'pln', 'czk',
  'huf', 'ron', 'ils', 'aed', 'sar', 'thb', 'myr', 'idr', 'php', 'twd', 'vnd',
  'bob', 'pyg', 'pab', 'bzd', 'svc',
]);

const AMBIGUAS = new Set(['peso', 'pesos', '$']);

const CALIFICADOR_PESO_ES = new Set([
  'mexicanos', 'mexicano', 'colombianos', 'colombiano',
  'argentinos', 'argentino', 'chilenos', 'chileno',
]);

const CALIFICADOR_PESO_EN = new Set([
  'mexican', 'colombian', 'argentine', 'argentinian', 'chilean',
]);

const AJENAS_ES = new Set([
  'dollar', 'dollars', 'pound', 'pounds', 'mexican', 'canadian', 'british',
  'american', 'chilean', 'colombian', 'argentine', 'argentinian', 'peruvian',
]);

const AJENAS_EN = new Set([
  'dolar', 'dolares', 'libra', 'libras', 'esterlina', 'esterlinas',
  'mexicano', 'mexicanos', 'canadiense', 'canadienses', 'estadounidense',
  'estadounidenses', 'americano', 'americanos',
  'costarricense', 'costarricenses', 'nicaraguense', 'nicaraguenses',
  'colombiano', 'colombianos', 'argentino', 'argentinos',
  'chileno', 'chilenos', 'soles', 'peruano', 'peruanos',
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

export function haySimboloAmbiguo(tokens: string[]): boolean {
  return tokens.some((t) => t === '$');
}

export function hayMonedaAmbigua(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (!AMBIGUAS.has(t)) continue;
    if (t === '$') return true;
    const sig = tokens[i + 1];
    const prev = tokens[i - 1];
    const calificadoEs = sig !== undefined && CALIFICADOR_PESO_ES.has(sig);
    const calificadoEn = prev !== undefined && CALIFICADOR_PESO_EN.has(prev);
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
  if (t === '$') return { ok: false, razon: 'ambigua' };

  for (const entrada of ORDENADAS) {
    if (!coincide(tokens, i, entrada.tokens)) continue;
    if (!idiomaEncaja(entrada, idioma)) return { ok: false, razon: 'ajena' };
    return { ok: true, codigo: entrada.codigo, n: entrada.tokens.length };
  }

  if (ISO.has(t)) {
    return { ok: true, codigo: t.toUpperCase(), n: 1 };
  }

  if (AMBIGUAS.has(t)) return { ok: false, razon: 'ambigua' };
  const ajenas = idioma === 'es' ? AJENAS_ES : AJENAS_EN;
  if (ajenas.has(t)) return { ok: false, razon: 'ajena' };
  return { ok: false, razon: 'ausente' };
}
