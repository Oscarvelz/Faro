import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CASOS } from './banco.ts';
import { leerCorte } from './corte.ts';

describe('la bateria del banco: los 14 casos, exactos', () => {
  test('son 14 casos y cada uno da la salida fijada a mano', () => {
    assert.equal(CASOS.length, 14);
    for (const caso of CASOS) {
      const r = leerCorte(caso.libro, caso.opciones);
      assert.deepEqual(r.tarjetas, caso.esperado.tarjetas, `${caso.id}: tarjetas`);
      assert.deepEqual(r.conteos, caso.esperado.conteos, `${caso.id}: conteos`);
      assert.deepEqual(
        r.faltas.map((f) => ({ dato: f.dato, linea: f.linea, cuenta: f.cuenta })),
        caso.esperado.faltas.map((f) => ({ dato: f.dato, linea: f.linea, cuenta: f.cuenta })),
        `${caso.id}: faltas (dato, linea y cuenta; el texto es del modulo)`,
      );
    }
  });

  test('cada caso, por su nombre', () => {
    for (const caso of CASOS) {
      const r = leerCorte(caso.libro, caso.opciones);
      assert.deepEqual(r.tarjetas, caso.esperado.tarjetas, caso.id);
    }
  });
});

describe('el modulo como modulo', () => {
  test('toda falta trae su texto: ninguna sale vacia', () => {
    for (const caso of CASOS) {
      const r = leerCorte(caso.libro, caso.opciones);
      for (const f of r.faltas) {
        assert.equal(typeof f.detalle, 'string', `${caso.id}/${f.dato}`);
        assert.ok(f.detalle.length > 10, `${caso.id}/${f.dato}`);
      }
    }
  });

  test('no muta la entrada y es determinista', () => {
    const caso = CASOS[0];
    const antes = JSON.parse(JSON.stringify(caso.libro));
    const a = leerCorte(caso.libro, caso.opciones);
    const b = leerCorte(caso.libro, caso.opciones);
    assert.deepEqual(caso.libro, antes);
    assert.deepEqual(a, b);
  });
});
