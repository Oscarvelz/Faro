import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CASOS } from './banco.ts';
import { calcularMetas, verificarBanco, verificarCaso } from './verificar.ts';

describe('el banco se sostiene contra su especificacion', () => {
  test('los 15 casos recomputan exactos contra lo fijado a mano', () => {
    assert.equal(CASOS.length, 15);
    assert.deepEqual(verificarBanco(CASOS), []);
  });

  test('cada caso, por su nombre', () => {
    for (const caso of CASOS) {
      assert.deepEqual(verificarCaso(caso), [], `caso ${caso.id}`);
    }
  });
});

describe('invariantes de todo caso', () => {
  test('el apartado nunca es negativo y el objetivo siempre es mayor que cero', () => {
    for (const caso of CASOS) {
      const r = calcularMetas(caso.libro);
      for (const m of r.metas) {
        assert.ok(m.apartado >= 0, `${caso.id}/${m.nombre}`);
        assert.ok(m.objetivo > 0, `${caso.id}/${m.nombre}`);
        assert.ok(m.plazo >= m.inicio, `${caso.id}/${m.nombre}`);
      }
      assert.equal(r.conteos.metas, r.metas.length, caso.id);
      assert.equal(r.conteos.lineasLibro, caso.libro.length, caso.id);
    }
  });
});

describe('pureza del banco', () => {
  test('calcular no muta la entrada y es determinista', () => {
    const caso = CASOS[0];
    const copia = JSON.parse(JSON.stringify(caso.libro));
    const a = calcularMetas(caso.libro);
    const b = calcularMetas(caso.libro);
    assert.deepEqual(caso.libro, copia);
    assert.deepEqual(a, b);
  });

  test('los ids de los casos son unicos', () => {
    const ids = CASOS.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length);
  });
});
