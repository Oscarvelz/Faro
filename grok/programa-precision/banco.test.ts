import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_PROGRAMA } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión del programa sin saldo', () => {
  test('19 filas: 7 de cifra, 3 de cita, 9 de cerca; ids únicos', () => {
    assert.equal(BANCO_PROGRAMA.length, 19);
    assert.equal(new Set(BANCO_PROGRAMA.map((f) => f.id)).size, 19);
    assert.equal(BANCO_PROGRAMA.filter((f) => f.clase === 'cifra').length, 7);
    assert.equal(BANCO_PROGRAMA.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_PROGRAMA.filter((f) => f.clase === 'cerca').length, 9);
    for (const f of BANCO_PROGRAMA) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra la vista recomputada', () => {
    for (const fila of BANCO_PROGRAMA) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputada') || p.includes('regla de cobertura'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_PROGRAMA) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputada') && !p.includes('regla de cobertura'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('ningún programa cubierto trae figuras y ninguna falta trae veredicto', () => {
    for (const fila of BANCO_PROGRAMA) {
      for (const servida of fila.servida) {
        if (servida.programa >= 0) {
          assert.equal(fila.esperado.sinSaldo[servida.programa]?.veredicto, 'sin_saldo', fila.id);
        }
      }
      for (const falta of fila.esperado.faltas) {
        assert.ok(!fila.esperado.sinSaldo.some((p) => p.nombre === falta.nombre), fila.id);
      }
    }
  });
});
