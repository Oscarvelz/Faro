import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_RECONCILIACION } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión de la reconciliación', () => {
  test('18 filas: 6 de cifra, 3 de cita, 9 de cerca; ids únicos', () => {
    assert.equal(BANCO_RECONCILIACION.length, 18);
    assert.equal(new Set(BANCO_RECONCILIACION.map((f) => f.id)).size, 18);
    assert.equal(BANCO_RECONCILIACION.filter((f) => f.clase === 'cifra').length, 6);
    assert.equal(BANCO_RECONCILIACION.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_RECONCILIACION.filter((f) => f.clase === 'cerca').length, 9);
    for (const f of BANCO_RECONCILIACION) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra la vista recomputada', () => {
    for (const fila of BANCO_RECONCILIACION) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputada') || p.includes('filtro'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_RECONCILIACION) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputada') && !p.includes('filtro'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('ninguna diferencia servida trae efecto cero y ninguna falta trae figuras', () => {
    for (const fila of BANCO_RECONCILIACION) {
      for (const diferencia of fila.esperado.diferencias) {
        assert.notEqual(diferencia.efecto, 0, fila.id);
      }
      const figurasDeFaltas = fila.servida.filter((f) => f.diferencia >= fila.esperado.diferencias.length);
      assert.deepEqual(figurasDeFaltas, [], fila.id);
    }
  });
});
