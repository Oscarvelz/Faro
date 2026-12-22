import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_FRECUENCIAS } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión del modelo de frecuencias', () => {
  test('18 filas: 6 de cifra, 3 de cita, 9 de cerca; ids únicos', () => {
    assert.equal(BANCO_FRECUENCIAS.length, 18);
    assert.equal(new Set(BANCO_FRECUENCIAS.map((f) => f.id)).size, 18);
    assert.equal(BANCO_FRECUENCIAS.filter((f) => f.clase === 'cifra').length, 6);
    assert.equal(BANCO_FRECUENCIAS.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_FRECUENCIAS.filter((f) => f.clase === 'cerca').length, 9);
    for (const f of BANCO_FRECUENCIAS) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra el libro recomputado', () => {
    for (const fila of BANCO_FRECUENCIAS) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_FRECUENCIAS) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('las veces son las ocurrencias, en orden y dentro de la ventana, y la próxima cae en o después de hoy', () => {
    for (const fila of BANCO_FRECUENCIAS) {
      for (const cosa of fila.esperado.frecuencias) {
        assert.equal(cosa.veces, cosa.ocurrencias.length, fila.id);
        assert.ok(cosa.proxima >= fila.entrada.hoy, fila.id);
        cosa.ocurrencias.forEach((fecha, i) => {
          assert.ok(fecha >= fila.entrada.desde && fecha <= fila.entrada.hasta, fila.id);
          if (i > 0) assert.ok(fecha > cosa.ocurrencias[i - 1], fila.id);
        });
      }
    }
  });
});
