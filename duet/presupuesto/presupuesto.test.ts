import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CASOS } from './casos-banco.ts';
import { presupuestoPorCategoria } from './presupuesto.ts';

describe('la bateria del banco cerrado (v1.1): los 15 casos, exactos', () => {
  test('son 15 casos y cada uno da la salida fijada a mano', () => {
    assert.equal(CASOS.length, 15);
    for (const caso of CASOS) {
      const r = presupuestoPorCategoria(caso.libro, caso.presupuestos, caso.opciones);
      assert.deepEqual(r.porCategoria, caso.esperado.porCategoria, `${caso.id}: porCategoria`);
      assert.deepEqual(r.sinPresupuesto, caso.esperado.sinPresupuesto, `${caso.id}: sinPresupuesto`);
      assert.deepEqual(r.totales, caso.esperado.totales, `${caso.id}: totales`);
      assert.deepEqual(r.conteos, caso.esperado.conteos, `${caso.id}: conteos`);
      assert.deepEqual(
        r.faltas.map((f) => ({ dato: f.dato, linea: f.linea ?? null })),
        caso.esperado.faltas.map((f) => ({ dato: f.dato, linea: f.linea ?? null })),
        `${caso.id}: faltas (dato y linea; el texto es del modulo)`,
      );
    }
  });

  test('cada caso, por su nombre', () => {
    for (const caso of CASOS) {
      const r = presupuestoPorCategoria(caso.libro, caso.presupuestos, caso.opciones);
      assert.deepEqual(r.totales, caso.esperado.totales, caso.id);
    }
  });
});

describe('el modulo como modulo', () => {
  test('toda falta trae su texto: ninguna sale vacia', () => {
    for (const caso of CASOS) {
      const r = presupuestoPorCategoria(caso.libro, caso.presupuestos, caso.opciones);
      for (const f of r.faltas) {
        assert.equal(typeof f.detalle, 'string', `${caso.id}/${f.dato}`);
        assert.ok(f.detalle.length > 10, `${caso.id}/${f.dato}`);
      }
    }
  });

  test('no muta la entrada y es determinista', () => {
    const caso = CASOS[0];
    const libroAntes = JSON.parse(JSON.stringify(caso.libro));
    const presAntes = JSON.parse(JSON.stringify(caso.presupuestos));
    const a = presupuestoPorCategoria(caso.libro, caso.presupuestos, caso.opciones);
    const b = presupuestoPorCategoria(caso.libro, caso.presupuestos, caso.opciones);
    assert.deepEqual(caso.libro, libroAntes);
    assert.deepEqual(caso.presupuestos, presAntes);
    assert.deepEqual(a, b);
  });

  test('los estados salen de la salida, no de un calculo aparte: pasado solo si gastado supera al tope', () => {
    for (const caso of CASOS) {
      const r = presupuestoPorCategoria(caso.libro, caso.presupuestos, caso.opciones);
      for (const c of r.porCategoria) {
        assert.equal(c.estado === 'pasado', c.gastado > c.tope, `${caso.id}/${c.categoria}`);
        if (c.porcentaje !== null && c.porcentaje >= 80 && c.gastado <= c.tope && c.porcentaje < 100) {
          assert.equal(c.estado, 'cerca_del_tope', `${caso.id}/${c.categoria}`);
        }
      }
    }
  });
});
