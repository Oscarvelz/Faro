import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_HORAS } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión del modelo de horas', () => {
  test('18 filas: 6 de cifra, 3 de cita, 9 de cerca; ids únicos', () => {
    assert.equal(BANCO_HORAS.length, 18);
    assert.equal(new Set(BANCO_HORAS.map((f) => f.id)).size, 18);
    assert.equal(BANCO_HORAS.filter((f) => f.clase === 'cifra').length, 6);
    assert.equal(BANCO_HORAS.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_HORAS.filter((f) => f.clase === 'cerca').length, 9);
    for (const f of BANCO_HORAS) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra el libro recomputado', () => {
    for (const fila of BANCO_HORAS) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_HORAS) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('el por hora nulo nunca trae figura y los días nunca pasan de los asientos', () => {
    for (const fila of BANCO_HORAS) {
      fila.esperado.porTrabajo.forEach((t, i) => {
        const servidas = fila.servida.filter((f) => f.posicion === i);
        if (t.porHora === null) {
          assert.ok(!servidas.some((f) => f.campo === 'porHora'), fila.id);
        }
        assert.ok(t.dias <= t.asientos, fila.id);
      });
    }
  });
});
