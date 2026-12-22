import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BANCO_ULTIMO_APARTADO } from './banco.ts';
import { leerMetasExtendidas } from './metas-extendidas.ts';
import { verificarFila } from './verificar.ts';

describe('integridad del banco de precisión de la extensión', () => {
  test('20 filas: 7 de cifra, 3 de cita, 10 de cerca; ids únicos', () => {
    assert.equal(BANCO_ULTIMO_APARTADO.length, 20);
    assert.equal(new Set(BANCO_ULTIMO_APARTADO.map((f) => f.id)).size, 20);
    assert.equal(BANCO_ULTIMO_APARTADO.filter((f) => f.clase === 'cifra').length, 7);
    assert.equal(BANCO_ULTIMO_APARTADO.filter((f) => f.clase === 'cita').length, 3);
    assert.equal(BANCO_ULTIMO_APARTADO.filter((f) => f.clase === 'cerca').length, 10);
    for (const f of BANCO_ULTIMO_APARTADO) {
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.prohibidas.length >= 1, f.id);
    }
  });

  test('cada esperado se sostiene contra la especificación recomputada', () => {
    for (const fila of BANCO_ULTIMO_APARTADO) {
      const problemas = verificarFila(fila).filter((p) => p.includes('recomputada'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });

  test('el módulo extendido da el esperado entero de cada fila', () => {
    for (const fila of BANCO_ULTIMO_APARTADO) {
      const obtenido = leerMetasExtendidas(fila.libro);
      assert.deepEqual(
        JSON.parse(JSON.stringify(obtenido)),
        JSON.parse(JSON.stringify(fila.esperado)),
        fila.id,
      );
    }
  });

  test('cada universo servido es el de su esperado, figura por figura y cita por cita', () => {
    for (const fila of BANCO_ULTIMO_APARTADO) {
      const problemas = verificarFila(fila).filter((p) => !p.includes('recomputada'));
      assert.deepEqual(problemas, [], `${fila.id}: ${problemas.join(' · ')}`);
    }
  });
});
