import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CASOS } from './casos-banco.ts';
import { liquidezComprometida } from './liquidez.ts';

describe('la bateria del banco cerrado (v1.2): los 20 casos, exactos', () => {
  test('son 20 casos y cada uno da la salida fijada a mano', () => {
    assert.equal(CASOS.length, 20);
    for (const caso of CASOS) {
      const r = liquidezComprometida(caso.libro, caso.opciones);
      assert.deepEqual(r.porCuenta, caso.esperado.porCuenta, `${caso.id}: porCuenta`);
      assert.deepEqual(r.totales, caso.esperado.totales, `${caso.id}: totales`);
      assert.deepEqual(r.conteos, caso.esperado.conteos, `${caso.id}: conteos`);
      assert.deepEqual(
        r.faltas.map((f) => ({ dato: f.dato, linea: f.linea ?? null, cuenta: f.cuenta ?? null })),
        caso.esperado.faltas.map((f) => ({ dato: f.dato, linea: f.linea ?? null, cuenta: f.cuenta ?? null })),
        `${caso.id}: faltas (dato, linea y cuenta; el texto es del modulo)`,
      );
    }
  });

  test('cada caso, por su nombre', () => {
    for (const caso of CASOS) {
      const r = liquidezComprometida(caso.libro, caso.opciones);
      assert.deepEqual(r.totales, caso.esperado.totales, caso.id);
    }
  });
});

describe('el modulo como modulo', () => {
  test('toda falta trae su texto: ninguna sale vacia', () => {
    for (const caso of CASOS) {
      const r = liquidezComprometida(caso.libro, caso.opciones);
      for (const f of r.faltas) {
        assert.equal(typeof f.detalle, 'string', `${caso.id}/${f.dato}`);
        assert.ok(f.detalle.length > 10, `${caso.id}/${f.dato}`);
      }
    }
  });

  test('libre es saldo menos comprometido, por cuenta y en el total, en todos los casos', () => {
    for (const caso of CASOS) {
      const r = liquidezComprometida(caso.libro, caso.opciones);
      for (const c of r.porCuenta) {
        assert.equal(c.libre, Math.round((c.saldo - c.comprometido) * 100) / 100, `${caso.id}/${c.cuenta}`);
        assert.equal(c.estado === 'descubierta', c.libre < 0, `${caso.id}/${c.cuenta}`);
      }
      assert.equal(r.totales.libre, Math.round((r.totales.saldo - r.totales.comprometido) * 100) / 100, caso.id);
    }
  });

  test('no muta la entrada y es determinista', () => {
    const caso = CASOS[0];
    const antes = JSON.parse(JSON.stringify(caso.libro));
    const a = liquidezComprometida(caso.libro, caso.opciones);
    const b = liquidezComprometida(caso.libro, caso.opciones);
    assert.deepEqual(caso.libro, antes);
    assert.deepEqual(a, b);
  });
});
