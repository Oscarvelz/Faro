import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CASOS } from './banco.ts';
import { calcularCorte, verificarBanco, verificarCaso } from './verificar.ts';

describe('el banco se sostiene contra su especificacion', () => {
  test('los 13 casos recomputan exactos contra lo fijado a mano', () => {
    assert.equal(CASOS.length, 13);
    assert.deepEqual(verificarBanco(CASOS), []);
  });

  test('cada caso, por su nombre', () => {
    for (const caso of CASOS) {
      assert.deepEqual(verificarCaso(caso), [], `caso ${caso.id}`);
    }
  });
});

describe('invariantes de todo caso', () => {
  test('toda tarjeta de la salida trae un corte de 1 a 31 y los conteos cuadran', () => {
    for (const caso of CASOS) {
      const r = calcularCorte(caso.libro, caso.opciones);
      for (const t of r.tarjetas) {
        assert.ok(Number.isInteger(t.corte) && t.corte >= 1 && t.corte <= 31, `${caso.id}/${t.nombre}`);
      }
      assert.equal(r.conteos.tarjetas, r.tarjetas.length, caso.id);
      assert.equal(r.conteos.lineasLibro, caso.libro.length, caso.id);
      assert.ok(r.conteos.lineasDeuda <= caso.libro.length, caso.id);
    }
  });
});

describe('pureza del banco', () => {
  test('calcular no muta la entrada y es determinista', () => {
    const caso = CASOS[0];
    const copia = JSON.parse(JSON.stringify(caso.libro));
    const a = calcularCorte(caso.libro, caso.opciones);
    const b = calcularCorte(caso.libro, caso.opciones);
    assert.deepEqual(caso.libro, copia);
    assert.deepEqual(a, b);
  });

  test('los ids de los casos son unicos', () => {
    const ids = CASOS.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length);
  });
});
