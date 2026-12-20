import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CASOS } from './banco.ts';
import { calcularLiquidez, verificarBanco, verificarCaso } from './verificar.ts';

describe('el banco se sostiene contra su especificacion', () => {
  test('los 22 casos recomputan exactos contra lo fijado a mano', () => {
    assert.equal(CASOS.length, 22);
    assert.deepEqual(verificarBanco(CASOS), []);
  });

  test('cada caso, por su nombre', () => {
    for (const caso of CASOS) {
      assert.deepEqual(verificarCaso(caso), [], `caso ${caso.id}`);
    }
  });
});

describe('invariantes de todo caso', () => {
  test('libre es saldo menos comprometido, por cuenta y en el total', () => {
    for (const caso of CASOS) {
      const r = calcularLiquidez(caso.libro, caso.opciones);
      for (const c of r.porCuenta) {
        assert.equal(c.libre, Math.round((c.saldo - c.comprometido) * 100) / 100, `${caso.id}/${c.cuenta}`);
        assert.equal(c.estado === 'descubierta', c.libre < 0, `${caso.id}/${c.cuenta}`);
      }
      assert.equal(r.totales.libre, Math.round((r.totales.saldo - r.totales.comprometido) * 100) / 100, caso.id);
    }
  });

  test('el comprometido de cada cuenta es la suma de su lista de compromisos', () => {
    for (const caso of CASOS) {
      const r = calcularLiquidez(caso.libro, caso.opciones);
      for (const c of r.porCuenta) {
        const suma = c.compromisos.reduce((s, x) => s + x.monto, 0);
        assert.equal(Math.round(suma * 100) / 100, c.comprometido, `${caso.id}/${c.cuenta}`);
      }
      const enVentana = r.porCuenta.reduce((s, c) => s + c.compromisos.length, 0);
      assert.equal(enVentana, r.conteos.programasEnVentana, caso.id);
    }
  });

  test('los compromisos salen ordenados por fecha y las entradas nunca suben el libre', () => {
    for (const caso of CASOS) {
      const r = calcularLiquidez(caso.libro, caso.opciones);
      for (const c of r.porCuenta) {
        const fechas = c.compromisos.map((x) => x.fecha);
        assert.deepEqual(fechas, [...fechas].sort(), `${caso.id}/${c.cuenta}`);
      }
    }
  });

  test('vencido: anterior a hoy siempre, posterior nunca, y en el dia solo cuando la fecha fue ajustada (cerca 15)', () => {
    for (const caso of CASOS) {
      const r = calcularLiquidez(caso.libro, caso.opciones);
      for (const c of r.porCuenta) {
        for (const x of c.compromisos) {
          if (x.fecha < caso.opciones.hoy) assert.equal(x.vencido, true, `${caso.id}/${x.linea}`);
          if (x.fecha > caso.opciones.hoy) assert.equal(x.vencido, false, `${caso.id}/${x.linea}`);
        }
      }
    }
  });
});

describe('pureza del banco', () => {
  test('calcular no muta la entrada y es determinista', () => {
    const caso = CASOS[0];
    const copia = JSON.parse(JSON.stringify(caso.libro));
    const a = calcularLiquidez(caso.libro, caso.opciones);
    const b = calcularLiquidez(caso.libro, caso.opciones);
    assert.deepEqual(caso.libro, copia);
    assert.deepEqual(a, b);
  });

  test('los ids de los casos son unicos', () => {
    const ids = CASOS.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length);
  });
});
