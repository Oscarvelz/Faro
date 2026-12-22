import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_DURACIONES } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión del modelo de duraciones', () => {
  test('18 filas: 6 de cifra, 3 de cita, 9 de cerca; ids únicos', () => {
    assert.equal(BANCO_DURACIONES.length, 18);
    assert.equal(new Set(BANCO_DURACIONES.map((f) => f.id)).size, 18);
    assert.equal(BANCO_DURACIONES.filter((f) => f.clase === 'cifra').length, 6);
    assert.equal(BANCO_DURACIONES.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_DURACIONES.filter((f) => f.clase === 'cerca').length, 9);
    for (const f of BANCO_DURACIONES) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra el libro recomputado', () => {
    for (const fila of BANCO_DURACIONES) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_DURACIONES) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('en cada cosa los transcurridos y los restantes suman el tramo y el estado sale de ellos', () => {
    for (const fila of BANCO_DURACIONES) {
      for (const cosa of fila.esperado.duraciones) {
        assert.equal(cosa.diasTranscurridos + cosa.diasRestantes, cosa.diasTotales, fila.id);
        assert.ok(cosa.diasTranscurridos >= 0 && cosa.diasRestantes >= 0, fila.id);
        if (cosa.estado === 'por_empezar') assert.equal(cosa.diasTranscurridos, 0, fila.id);
        if (cosa.estado === 'vencida') assert.equal(cosa.diasRestantes, 0, fila.id);
      }
    }
  });
});
