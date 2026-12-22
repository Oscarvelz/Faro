import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_SESION } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión del modelo del estado de sesión', () => {
  test('18 filas: 6 de cifra, 3 de cita, 9 de cerca; ids únicos', () => {
    assert.equal(BANCO_SESION.length, 18);
    assert.equal(new Set(BANCO_SESION.map((f) => f.id)).size, 18);
    assert.equal(BANCO_SESION.filter((f) => f.clase === 'cifra').length, 6);
    assert.equal(BANCO_SESION.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_SESION.filter((f) => f.clase === 'cerca').length, 9);
    for (const f of BANCO_SESION) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra el registro recomputado', () => {
    for (const fila of BANCO_SESION) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_SESION) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('ninguna sesión trae temas ni cosas repetidos, y el día nulo viene con todo vacío', () => {
    for (const fila of BANCO_SESION) {
      const s = fila.esperado.sesion;
      assert.equal(new Set(s.temas).size, s.temas.length, fila.id);
      assert.equal(new Set(s.cosas).size, s.cosas.length, fila.id);
      if (s.dia === null) {
        assert.equal(s.esDeHoy, false, fila.id);
        assert.equal(s.foco, null, fila.id);
        assert.equal(s.temas.length, 0, fila.id);
        assert.equal(s.cosas.length, 0, fila.id);
        assert.equal(fila.servida.length, 0, fila.id);
      } else {
        assert.equal(s.esDeHoy, s.dia === fila.entrada.hoy, fila.id);
      }
    }
  });
});
