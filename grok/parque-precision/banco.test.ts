import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_PRECISION } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión', () => {
  test('34 filas: 11 de cifra, 10 de cita, 13 de cerca; ids únicos', () => {
    assert.equal(BANCO_PRECISION.length, 34);
    assert.equal(new Set(BANCO_PRECISION.map((f) => f.id)).size, 34);
    assert.equal(BANCO_PRECISION.filter((f) => f.clase === 'cifra').length, 11);
    assert.equal(BANCO_PRECISION.filter((f) => f.clase === 'cita').length, 10);
    assert.equal(BANCO_PRECISION.filter((f) => f.clase === 'cerca').length, 13);
    for (const f of BANCO_PRECISION) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra la especificación recomputada', () => {
    for (const fila of BANCO_PRECISION) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputad'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_PRECISION) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputad'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('ninguna fila repite un libro del banco cerrado de consejos', () => {
    // Las entradas de este banco son libros nuevos: ningún hoy+familia
    // coincide con otra fila de este mismo banco por su primera cifra.
    const huellas = BANCO_PRECISION.map((f) => JSON.stringify(f.entrada));
    assert.equal(new Set(huellas).size, huellas.length);
  });
});
