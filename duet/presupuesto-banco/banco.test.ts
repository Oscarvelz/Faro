import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CASOS } from './banco.ts';
import { calcularPresupuesto, verificarBanco, verificarCaso } from './verificar.ts';

describe('el banco se sostiene contra su especificacion', () => {
  test('los 18 casos recomputan exactos contra lo fijado a mano', () => {
    assert.equal(CASOS.length, 18);
    const fallos = verificarBanco(CASOS);
    assert.deepEqual(fallos, []);
  });

  test('cada caso, por su nombre', () => {
    for (const caso of CASOS) {
      assert.deepEqual(verificarCaso(caso), [], `caso ${caso.id}`);
    }
  });
});

describe('invariantes de todo caso', () => {
  test('los totales son la suma de las categorias con presupuesto', () => {
    for (const caso of CASOS) {
      const r = calcularPresupuesto(caso.libro, caso.presupuestos, caso.opciones);
      const tope = r.porCategoria.reduce((s, c) => s + c.tope, 0);
      const gastado = r.porCategoria.reduce((s, c) => s + c.gastado, 0);
      assert.equal(Math.round(tope * 100) / 100, r.totales.tope, caso.id);
      assert.equal(Math.round(gastado * 100) / 100, r.totales.gastado, caso.id);
      assert.equal(r.totales.restante, Math.round((r.totales.tope - r.totales.gastado) * 100) / 100, caso.id);
    }
  });

  test('el gasto sin presupuesto es la suma de su lista, y no toca los totales contra tope', () => {
    for (const caso of CASOS) {
      const r = calcularPresupuesto(caso.libro, caso.presupuestos, caso.opciones);
      const suma = r.sinPresupuesto.reduce((s, c) => s + c.gastado, 0);
      assert.equal(Math.round(suma * 100) / 100, r.totales.gastadoSinPresupuesto, caso.id);
    }
  });

  test('aplicadas + noAplican + las faltas de tasa y de monto = lineas en periodo', () => {
    for (const caso of CASOS) {
      const r = calcularPresupuesto(caso.libro, caso.presupuestos, caso.opciones);
      const sinTasa = r.faltas.filter((f) => f.dato === 'tasa').length;
      const sinMonto = r.faltas.filter((f) => f.dato === 'monto').length;
      assert.equal(r.conteos.aplicadas + r.conteos.noAplican + sinTasa + sinMonto, r.conteos.enPeriodo, caso.id);
    }
  });

  test('ningun porcentaje sale de 0 a 100 sin que el estado lo diga: pasado es gastado mayor que tope', () => {
    for (const caso of CASOS) {
      const r = calcularPresupuesto(caso.libro, caso.presupuestos, caso.opciones);
      for (const c of r.porCategoria) {
        assert.equal(c.estado === 'pasado', c.gastado > c.tope, `${caso.id}/${c.categoria}`);
        assert.equal(c.restante, Math.round((c.tope - c.gastado) * 100) / 100, `${caso.id}/${c.categoria}`);
      }
    }
  });
});

describe('pureza del banco', () => {
  test('calcular no muta las entradas y es determinista', () => {
    const caso = CASOS[0];
    const copia = JSON.parse(JSON.stringify({ libro: caso.libro, presupuestos: caso.presupuestos }));
    const a = calcularPresupuesto(caso.libro, caso.presupuestos, caso.opciones);
    const b = calcularPresupuesto(caso.libro, caso.presupuestos, caso.opciones);
    assert.deepEqual({ libro: caso.libro, presupuestos: caso.presupuestos }, copia);
    assert.deepEqual(a, b);
  });

  test('los ids de los casos son unicos', () => {
    const ids = CASOS.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length);
  });
});
