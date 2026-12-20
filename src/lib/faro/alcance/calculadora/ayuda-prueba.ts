// Ayudas de las pruebas: variantes de una frase y lectores de resultado. Datos 100 % sintéticos.

import assert from 'node:assert/strict';
import type { Resultado, ResultadoCalculado, ResultadoFaltaDato, ResultadoNoReconocido } from './tipos.ts';

export const sinSignos = (s: string): string => s.replace(/[¿?¡!]/g, '').trim();
/** Dictada: sin signos, sin tildes, en minúsculas. Las comas de las cifras se quedan (son separadores). */
export const dictada = (s: string): string => sinSignos(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** La frase con signos, sin signos y dictada (sin repetir). */
export const variantes = (q: string): string[] => [...new Set([q, sinSignos(q), dictada(q)])];

export function calculado(r: Resultado): ResultadoCalculado {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  return r as ResultadoCalculado;
}
export function falta(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
export function noReconocida(r: Resultado): ResultadoNoReconocido {
  assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
  return r as ResultadoNoReconocido;
}
