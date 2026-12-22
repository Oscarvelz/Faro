import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_CAMBIO } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión del modelo de cambio', () => {
  test('18 filas: 6 de cifra, 3 de cita, 9 de cerca; ids únicos', () => {
    assert.equal(BANCO_CAMBIO.length, 18);
    assert.equal(new Set(BANCO_CAMBIO.map((f) => f.id)).size, 18);
    assert.equal(BANCO_CAMBIO.filter((f) => f.clase === 'cifra').length, 6);
    assert.equal(BANCO_CAMBIO.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_CAMBIO.filter((f) => f.clase === 'cerca').length, 9);
    for (const f of BANCO_CAMBIO) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra el libro recomputado', () => {
    for (const fila of BANCO_CAMBIO) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_CAMBIO) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('sin vigente no hay figuras y la variación exige dos días de serie', () => {
    for (const fila of BANCO_CAMBIO) {
      if (fila.esperado.vigente === null) assert.deepEqual(fila.servida, [], fila.id);
      if (fila.esperado.serie.length < 2) assert.equal(fila.esperado.variacion, null, fila.id);
      if (fila.esperado.variacion !== null) {
        assert.equal(fila.esperado.variacion.desde, fila.esperado.serie[0].tasa, fila.id);
        assert.equal(fila.esperado.variacion.hasta, fila.esperado.serie[fila.esperado.serie.length - 1].tasa, fila.id);
      }
    }
  });
});
