import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_RITMO } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión del ritmo', () => {
  test('17 filas: 7 de cifra, 2 de cita, 8 de cerca; ids únicos', () => {
    assert.equal(BANCO_RITMO.length, 17);
    assert.equal(new Set(BANCO_RITMO.map((f) => f.id)).size, 17);
    assert.equal(BANCO_RITMO.filter((f) => f.clase === 'cifra').length, 7);
    assert.equal(BANCO_RITMO.filter((f) => f.clase === 'cita').length, 2);
    assert.equal(BANCO_RITMO.filter((f) => f.clase === 'cerca').length, 8);
    for (const f of BANCO_RITMO) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra la regla recomputada', () => {
    for (const fila of BANCO_RITMO) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputada'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_RITMO) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputada'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada crítico es su magnitud: la firma decide el disparo sin banco nuevo', () => {
    for (const fila of BANCO_RITMO) {
      for (const ritmo of fila.esperado.ritmos) {
        assert.equal(ritmo.criticos.desviacion, ritmo.desviacion, fila.id);
        assert.equal(ritmo.criticos.porcentajeDelTope, ritmo.porcentajeDelTope, fila.id);
        assert.equal(ritmo.criticos.porcentajeDelRitmo, ritmo.porcentajeDelRitmo, fila.id);
      }
    }
  });
});
