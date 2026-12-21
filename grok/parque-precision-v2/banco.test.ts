import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_PRECISION_V2 } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión v2', () => {
  test('34 filas: 13 de cifra, 8 de cita, 13 de cerca; ids únicos', () => {
    assert.equal(BANCO_PRECISION_V2.length, 34);
    assert.equal(new Set(BANCO_PRECISION_V2.map((f) => f.id)).size, 34);
    assert.equal(BANCO_PRECISION_V2.filter((f) => f.clase === 'cifra').length, 13);
    assert.equal(BANCO_PRECISION_V2.filter((f) => f.clase === 'cita').length, 8);
    assert.equal(BANCO_PRECISION_V2.filter((f) => f.clase === 'cerca').length, 13);
    for (const f of BANCO_PRECISION_V2) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra la especificación recomputada', () => {
    for (const fila of BANCO_PRECISION_V2) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputad'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_PRECISION_V2) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputad'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('los siete tipos del universo disparan en el banco, y ninguna fila repite libro', () => {
    const tipos = new Set(
      BANCO_PRECISION_V2.flatMap((f) => f.esperado.consejos.map((c) => c.tipo)),
    );
    assert.equal(tipos.size, 7);
    const huellas = BANCO_PRECISION_V2.map((f) => JSON.stringify(f.entrada));
    assert.equal(new Set(huellas).size, huellas.length);
  });
});
