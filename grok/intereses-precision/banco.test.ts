import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_INTERESES } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión del modelo de intereses', () => {
  test('18 filas: 6 de cifra, 3 de cita, 9 de cerca; ids únicos', () => {
    assert.equal(BANCO_INTERESES.length, 18);
    assert.equal(new Set(BANCO_INTERESES.map((f) => f.id)).size, 18);
    assert.equal(BANCO_INTERESES.filter((f) => f.clase === 'cifra').length, 6);
    assert.equal(BANCO_INTERESES.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_INTERESES.filter((f) => f.clase === 'cerca').length, 9);
    for (const f of BANCO_INTERESES) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra el libro recomputado', () => {
    for (const fila of BANCO_INTERESES) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_INTERESES) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('los totales por moneda son la suma de los totales de sus deudas y ninguna deuda sin lecturas en la ventana trae figuras', () => {
    for (const fila of BANCO_INTERESES) {
      for (const total of fila.esperado.totales) {
        const suma = fila.esperado.porDeuda
          .filter((d) => d.moneda === total.moneda)
          .reduce((s, d) => s + d.totalPeriodo, 0);
        assert.equal(total.monto, Math.round((suma + Number.EPSILON) * 100) / 100, fila.id);
      }
      for (const servida of fila.servida) {
        if (servida.campo !== 'totalMoneda') {
          assert.ok(servida.posicion < fila.esperado.porDeuda.length, fila.id);
        }
      }
    }
  });
});
