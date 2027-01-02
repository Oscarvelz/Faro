import type { Idioma, Moneda } from './tipos.ts';

export type ConsumoMoneda =
  | { ok: true; codigo: Moneda; n: number }
  | { ok: false; razon: 'ambigua' | 'ausente' | 'ajena' };

type Entrada = {
  tokens: string[];
  codigo: Moneda;
  idiomas: readonly Idioma[] | 'ambos';
};

/**
 * Nombres y símbolos inequívocos. `pesos`/`peso` no entran: son ambiguos.
 * `$` desnudo tampoco. `córdobas`, `euros`, ISO, `us$`, `c$` y `€` valen
 * en ambos idiomas. `dólares` solo con `es`; `dollars` solo con `en`.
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

  { tokens: ['soles'], codigo: 'PEN', idiomas: ['es'] },
  { tokens: ['sol'], codigo: 'PEN', idiomas: ['es'] },
  { tokens: ['soles', 'peruanos'], codigo: 'PEN', idiomas: ['es'] },
  { tokens: ['peruvian', 'soles'], codigo: 'PEN', idiomas: ['en'] },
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

  { tokens: ['pesos', 'dominicanos'], codigo: 'DOP', idiomas: ['es'] },
  { tokens: ['peso', 'dominicano'], codigo: 'DOP', idiomas: ['es'] },
  { tokens: ['dominican', 'pesos'], codigo: 'DOP', idiomas: ['en'] },
  { tokens: ['dominican', 'peso'], codigo: 'DOP', idiomas: ['en'] },
  { tokens: ['dop'], codigo: 'DOP', idiomas: 'ambos' },

  { tokens: ['pesos', 'uruguayos'], codigo: 'UYU', idiomas: ['es'] },
  { tokens: ['peso', 'uruguayo'], codigo: 'UYU', idiomas: ['es'] },
  { tokens: ['uruguayan', 'pesos'], codigo: 'UYU', idiomas: ['en'] },
  { tokens: ['uruguayan', 'peso'], codigo: 'UYU', idiomas: ['en'] },
  { tokens: ['uyu'], codigo: 'UYU', idiomas: 'ambos' },

  { tokens: ['dolares', 'canadienses'], codigo: 'CAD', idiomas: ['es'] },
  { tokens: ['dolar', 'canadiense'], codigo: 'CAD', idiomas: ['es'] },
  { tokens: ['canadian', 'dollars'], codigo: 'CAD', idiomas: ['en'] },
  { tokens: ['canadian', 'dollar'], codigo: 'CAD', idiomas: ['en'] },
  { tokens: ['cad'], codigo: 'CAD', idiomas: 'ambos' },

  { tokens: ['reales'], codigo: 'BRL', idiomas: ['es'] },
  { tokens: ['real'], codigo: 'BRL', idiomas: ['es'] },
  { tokens: ['reais'], codigo: 'BRL', idiomas: ['en'] },
  { tokens: ['brl'], codigo: 'BRL', idiomas: 'ambos' },

  { tokens: ['yenes'], codigo: 'JPY', idiomas: ['es'] },
  { tokens: ['yen'], codigo: 'JPY', idiomas: 'ambos' },
  { tokens: ['jpy'], codigo: 'JPY', idiomas: 'ambos' },

  { tokens: ['francos', 'suizos'], codigo: 'CHF', idiomas: ['es'] },
  { tokens: ['franco', 'suizo'], codigo: 'CHF', idiomas: ['es'] },
  { tokens: ['swiss', 'francs'], codigo: 'CHF', idiomas: ['en'] },
  { tokens: ['swiss', 'franc'], codigo: 'CHF', idiomas: ['en'] },
  { tokens: ['chf'], codigo: 'CHF', idiomas: 'ambos' },
];

const AMBIGUAS = new Set(['peso', 'pesos', '$']);

const CALIFICADOR_PESO_ES = new Set([
  'mexicanos', 'mexicano', 'colombianos', 'colombiano',
  'argentinos', 'argentino', 'chilenos', 'chileno',
  'dominicanos', 'dominicano', 'uruguayos', 'uruguayo',
]);

const CALIFICADOR_PESO_EN = new Set([
  'mexican', 'colombian', 'argentine', 'argentinian',
  'chilean', 'dominican', 'uruguayan',
]);

const AJENAS_ES = new Set([
  'dollar', 'dollars', 'pound', 'pounds', 'mexican', 'canadian', 'british',
  'american', 'swiss', 'francs', 'franc', 'reais', 'chilean', 'dominican',
  'uruguayan', 'colombian', 'argentine', 'argentinian', 'peruvian',
]);

const AJENAS_EN = new Set([
  'dolar', 'dolares', 'libra', 'libras', 'esterlina', 'esterlinas',
  'mexicano', 'mexicanos', 'canadiense', 'canadienses', 'estadounidense',
  'estadounidenses', 'americano', 'americanos', 'reales', 'yenes',
  'costarricense', 'costarricenses', 'nicaraguense', 'nicaraguenses',
  'colombiano', 'colombianos', 'argentino', 'argentinos', 'suizo', 'suizos',
  'francos', 'franco', 'soles', 'chileno', 'chilenos', 'dominicano',
  'dominicanos', 'uruguayo', 'uruguayos', 'peruanos',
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

export function pareceMoneda(tokens: string[], i: number, idioma: Idioma): boolean {
  return consumirMoneda(tokens, i, idioma).ok;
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

  if (AMBIGUAS.has(t)) return { ok: false, razon: 'ambigua' };
  const ajenas = idioma === 'es' ? AJENAS_ES : AJENAS_EN;
  if (ajenas.has(t)) return { ok: false, razon: 'ajena' };
  return { ok: false, razon: 'ausente' };
}

/** Cuenta menciones de moneda inequívoca o ambigua en la frase. */
export function contarMencionesMoneda(tokens: string[], idioma: Idioma): number {
  let n = 0;
  let i = 0;
  while (i < tokens.length) {
    const mon = consumirMoneda(tokens, i, idioma);
    if (mon.ok) {
      n += 1;
      i += mon.n;
      continue;
    }
    if (tokens[i] === '$' || tokens[i] === 'peso' || tokens[i] === 'pesos') n += 1;
    i += 1;
  }
  return n;
}
