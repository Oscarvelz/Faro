import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_SALDOS } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión del modelo de saldos', () => {
  test('19 filas: 6 de cifra, 3 de cita, 10 de cerca; ids únicos', () => {
    assert.equal(BANCO_SALDOS.length, 19);
    assert.equal(new Set(BANCO_SALDOS.map((f) => f.id)).size, 19);
    assert.equal(BANCO_SALDOS.filter((f) => f.clase === 'cifra').length, 6);
    assert.equal(BANCO_SALDOS.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_SALDOS.filter((f) => f.clase === 'cerca').length, 10);
    for (const f of BANCO_SALDOS) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra el libro recomputado', () => {
    for (const fila of BANCO_SALDOS) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_SALDOS) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('ninguna cuenta sin lectura trae posición y ninguna falta trae figuras', () => {
    for (const fila of BANCO_SALDOS) {
      for (const servida of fila.servida) {
        assert.ok(servida.posicion < fila.esperado.saldos.length, fila.id);
      }
      const conLectura = new Set(fila.esperado.saldos.map((p) => p.cuenta));
      for (const linea of fila.entrada.libro) {
        if (linea.tipo !== 'saldo' && linea.cuenta !== undefined && !conLectura.has(linea.cuenta)) {
          assert.ok(!fila.servida.some((f) => f.cita.sujeto === linea.cuenta), fila.id);
        }
      }
    }
  });
});
