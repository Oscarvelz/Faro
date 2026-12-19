import type { Idioma } from './tipos.ts';

/**
 * Tabla de normalización.
 * USD: cualquier forma de dólar/dollar.
 * El resto queda en el nombre canónico pedido.
 */
const MONEDA_ES: Record<string, string> = {
  dolar: 'USD',
  dolares: 'USD',
  peso: 'pesos',
  pesos: 'pesos',
  euro: 'euros',
  euros: 'euros',
  cordoba: 'córdobas',
  cordobas: 'córdobas',
};

const MONEDA_EN: Record<string, string> = {
  dollar: 'USD',
  dollars: 'USD',
  peso: 'pesos',
  pesos: 'pesos',
  euro: 'euros',
  euros: 'euros',
  cordoba: 'córdobas',
  cordobas: 'córdobas',
};

/** Formas del otro idioma: si aparecen, el fragmento es mixto. */
const MONEDA_AJENA_ES = new Set(['dollar', 'dollars']);
const MONEDA_AJENA_EN = new Set(['dolar', 'dolares']);

export function monedaDe(token: string, idioma: Idioma): string | null {
  const tabla = idioma === 'es' ? MONEDA_ES : MONEDA_EN;
  return tabla[token] ?? null;
}

export function esMonedaAjena(token: string, idioma: Idioma): boolean {
  return idioma === 'es' ? MONEDA_AJENA_ES.has(token) : MONEDA_AJENA_EN.has(token);
}

export function esTokenMoneda(token: string): boolean {
  return (
    token in MONEDA_ES ||
    token in MONEDA_EN ||
    token === 'dollar' ||
    token === 'dollars' ||
    token === 'dolar' ||
    token === 'dolares'
  );
}

/** `$` no nombra una moneda única. */
export function tieneSimboloAmbiguo(texto: string): boolean {
  return texto.includes('$') || texto.includes('€') || texto.includes('£');
}
