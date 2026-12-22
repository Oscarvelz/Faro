import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_METAS_PLAZO } from './banco.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión del modelo de metas con plazo', () => {
  test('18 filas: 6 de cifra, 3 de cita, 9 de cerca; ids únicos', () => {
    assert.equal(BANCO_METAS_PLAZO.length, 18);
    assert.equal(new Set(BANCO_METAS_PLAZO.map((f) => f.id)).size, 18);
    assert.equal(BANCO_METAS_PLAZO.filter((f) => f.clase === 'cifra').length, 6);
    assert.equal(BANCO_METAS_PLAZO.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_METAS_PLAZO.filter((f) => f.clase === 'cerca').length, 9);
    for (const f of BANCO_METAS_PLAZO) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra el libro recomputado', () => {
    for (const fila of BANCO_METAS_PLAZO) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_METAS_PLAZO) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputado'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('el ritmo nulo nunca trae figura y el restante nunca pasa del blanco ni baja de cero', () => {
    for (const fila of BANCO_METAS_PLAZO) {
      fila.esperado.metas.forEach((m, i) => {
        if (m.ritmoDiarioNecesario === null) {
          assert.equal(m.estado, 'vencida', fila.id);
          assert.ok(!fila.servida.some((f) => f.posicion === i && f.campo === 'ritmo'), fila.id);
        }
        assert.ok(m.restante >= 0 && m.restante <= m.blanco, fila.id);
        assert.equal(m.restante, Math.round((Math.max(0, m.blanco - m.apartado) + Number.EPSILON) * 100) / 100, fila.id);
      });
    }
  });
});
