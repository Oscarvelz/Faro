import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CASOS } from './banco.ts';
import { leerMetas } from './metas.ts';

describe('la bateria del banco: los 12 casos, exactos', () => {
  test('son 12 casos y cada uno da la salida fijada a mano', () => {
    assert.equal(CASOS.length, 12);
    for (const caso of CASOS) {
      const r = leerMetas(caso.libro);
      assert.deepEqual(r.metas, caso.esperado.metas, `${caso.id}: metas`);
      assert.deepEqual(r.conteos, caso.esperado.conteos, `${caso.id}: conteos`);
      assert.deepEqual(
        r.faltas.map((f) => ({ dato: f.dato, linea: f.linea })),
        caso.esperado.faltas.map((f) => ({ dato: f.dato, linea: f.linea })),
        `${caso.id}: faltas (dato y linea; el texto es del modulo)`,
      );
    }
  });

  test('cada caso, por su nombre', () => {
    for (const caso of CASOS) {
      const r = leerMetas(caso.libro);
      assert.deepEqual(r.metas, caso.esperado.metas, caso.id);
    }
  });
});

describe('el modulo como modulo', () => {
  test('toda falta trae su texto: ninguna sale vacia', () => {
    for (const caso of CASOS) {
      const r = leerMetas(caso.libro);
      for (const f of r.faltas) {
        assert.equal(typeof f.detalle, 'string', `${caso.id}/${f.dato}`);
        assert.ok(f.detalle.length > 10, `${caso.id}/${f.dato}`);
      }
    }
  });

  test('no muta la entrada y es determinista', () => {
    const caso = CASOS[0];
    const antes = JSON.parse(JSON.stringify(caso.libro));
    const a = leerMetas(caso.libro);
    const b = leerMetas(caso.libro);
    assert.deepEqual(caso.libro, antes);
    assert.deepEqual(a, b);
  });
});
