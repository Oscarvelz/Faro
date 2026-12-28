// Ayudas de las pruebas: variantes de una frase y lectores de resultado. Datos 100 % sintéticos.
// Adaptado de duet/calculadora/ayuda-prueba.ts (8c5fed1): las variantes salen siempre tres, con su etiqueta.

import assert from 'node:assert/strict';
import type { Resultado, ResultadoFaltaDato, ResultadoNoReconocido, ResultadoRepartido } from './tipos.ts';

export const sinSignos = (s: string): string => s.replace(/[¿?¡!]/g, '').trim();
/** Dictada: sin signos, sin tildes, en minúsculas. Las comas se quedan (son separadores, como en la calculadora). */
export const dictada = (s: string): string => sinSignos(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Siempre tres: con signos, sin signos y dictada (aunque dos coincidan, para que el conteo sea fijo). */
export const variantes = (q: string): [string, string][] => [
  ['con signos', q],
  ['sin signos', sinSignos(q)],
  ['dictada', dictada(q)],
];
/** Para comparar nombres en la variante dictada. */
export const plano = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function repartido(r: Resultado): ResultadoRepartido {
  assert.equal(r.estado, 'repartido', JSON.stringify(r));
  const x = r as ResultadoRepartido;
  assert.equal(x.reconciliacion.cierra, true, 'la reconciliación no cierra');
  return x;
}
export function falta(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
export function noReconocida(r: Resultado): ResultadoNoReconocido {
  assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
  return r as ResultadoNoReconocido;
}
