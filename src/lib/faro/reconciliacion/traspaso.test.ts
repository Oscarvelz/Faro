// Los traspasos entre cuentas de distinta moneda cuentan una sola vez. Material sintético.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { reconciliar } from './reconciliacion.ts';
import { LIBRO_A_MANO, OPCIONES_A_MANO } from './libro-prueba.ts';
import type { Linea } from './tipos.ts';

const NOV = { desde: '2026-11-01', hasta: '2026-11-30' } as const;

const traspaso = (extra: Partial<Linea> = {}): Linea => ({
  fecha: '2026-11-10',
  monto: 100,
  moneda: 'USD',
  tipo: 'transferencia',
  cuenta: 'Cuenta Garza',
  hacia: 'Billetera Lirio',
  monedaHacia: 'NIO',
  tasas: [{ de: 'USD', a: 'NIO', tasa: 36.6 }],
  ...extra,
});

describe('el traspaso entre monedas cuenta una vez', () => {
  it('en el caso a mano, el total de traspasos es cero y el neto real total es solo lo externo', () => {
    const r = reconciliar(LIBRO_A_MANO, OPCIONES_A_MANO);
    assert.deepEqual(r.total.traspasos, { monto: 0, moneda: 'NIO' });
    // Externo, a mano: +16.522,34 − 7.310,00 − 1.250,50 − 800,00 = 7.161,84
    assert.deepEqual(r.total.netoReal, { monto: 7161.84, moneda: 'NIO' });
  });

  it('sin el traspaso, el neto real total no cambia (el traspaso no es consumo ni ingreso)', () => {
    const sin = LIBRO_A_MANO.filter((l) => l.tipo !== 'transferencia');
    const a = reconciliar(LIBRO_A_MANO, OPCIONES_A_MANO);
    const b = reconciliar(sin, OPCIONES_A_MANO);
    assert.deepEqual(a.total.netoReal, b.total.netoReal);
  });

  it('un solo traspaso: sale 100,00 USD y entran 3.660,00 NIO; un solo valor, 3.660,00 NIO, a los dos lados', () => {
    const r = reconciliar([traspaso()], { moneda: 'NIO', ...NOV, tasasCierre: [{ de: 'USD', a: 'NIO', tasa: 36.8 }] });
    const garza = r.cuentas.find((c) => c.cuenta === 'Cuenta Garza')!.posiciones[0];
    const lirio = r.cuentas.find((c) => c.cuenta === 'Billetera Lirio')!.posiciones[0];
    assert.deepEqual(garza.saldoFinal, { monto: -100, moneda: 'USD' });
    assert.deepEqual(lirio.saldoFinal, { monto: 3660, moneda: 'NIO' });
    assert.deepEqual(garza.traspasos, { monto: -3660, moneda: 'NIO' });
    assert.deepEqual(lirio.traspasos, { monto: 3660, moneda: 'NIO' });
    assert.deepEqual(r.total.netoReal, { monto: 0, moneda: 'NIO' });
    assert.equal(garza.movimientos + lirio.movimientos, 2);
    // A mano, efecto de Garza: −100,00 × 36,80 − 0 − (−3.660,00) = −20,00 (la cuenta debe dólares que subieron)
    assert.deepEqual(r.total.efectoCambiario, { monto: -20, moneda: 'NIO' });
  });

  it('reportado en la moneda de salida (USD): el valor es el monto que sale, 100,00 USD, sin invertir la tasa', () => {
    const r = reconciliar([traspaso()], { moneda: 'USD', ...NOV, tasasCierre: [{ de: 'NIO', a: 'USD', tasa: 0.0272 }] });
    assert.deepEqual(r.faltas, []);
    assert.deepEqual(r.total.traspasos, { monto: 0, moneda: 'USD' });
    const lirio = r.cuentas.find((c) => c.cuenta === 'Billetera Lirio')!;
    assert.deepEqual(lirio.netoReal, { monto: 100, moneda: 'USD' });
    // A mano: la billetera cierra con 3.660,00 NIO × 0,0272 = 99,552 → 99,55 USD; efecto 99,55 − 0 − 100,00 = −0,45
    assert.deepEqual(lirio.valorFinal, { monto: 99.55, moneda: 'USD' });
    assert.deepEqual(lirio.efectoCambiario, { monto: -0.45, moneda: 'USD' });
  });

  it('reportado en una tercera moneda: necesita su tasa propia de salida a esa moneda', () => {
    const conTasa = traspaso({ tasas: [{ de: 'USD', a: 'NIO', tasa: 36.6 }, { de: 'USD', a: 'EUR', tasa: 0.92 }] });
    const r = reconciliar([conTasa], { moneda: 'EUR', ...NOV, tasasCierre: [{ de: 'USD', a: 'EUR', tasa: 0.92 }, { de: 'NIO', a: 'EUR', tasa: 0.0251 }] });
    assert.deepEqual(r.faltas, []);
    assert.deepEqual(r.total.traspasos, { monto: 0, moneda: 'EUR' });
    assert.deepEqual(r.cuentas.find((c) => c.cuenta === 'Billetera Lirio')!.netoReal, { monto: 92, moneda: 'EUR' });

    const r2 = reconciliar([traspaso()], { moneda: 'EUR', ...NOV });
    assert.deepEqual(r2.faltas.map((f) => [f.dato, f.par]), [['tasa', 'USD→EUR']]);
    assert.deepEqual(r2.cuentas.map((c) => c.posiciones[0].completa), [false, false]);
  });

  it('sin su tasa propia de cambio, el traspaso sale de las dos cuentas por su falta', () => {
    const r = reconciliar([traspaso({ tasas: [] })], { moneda: 'NIO', ...NOV });
    assert.deepEqual(r.faltas.map((f) => [f.dato, f.linea, f.par]), [['tasa', 0, 'USD→NIO']]);
    assert.match(r.faltas[0].detalle, /sale de las dos cuentas/);
    for (const c of r.cuentas) {
      assert.deepEqual(c.posiciones[0].saldoFinal.monto, 0);
      assert.equal(c.posiciones[0].completa, false);
    }
  });

  it('un traspaso anterior al período mueve solo los saldos iniciales', () => {
    const r = reconciliar([traspaso({ fecha: '2026-10-10' })], {
      moneda: 'NIO',
      ...NOV,
      tasasApertura: [{ de: 'USD', a: 'NIO', tasa: 36.5 }],
      tasasCierre: [{ de: 'USD', a: 'NIO', tasa: 36.8 }],
    });
    const garza = r.cuentas.find((c) => c.cuenta === 'Cuenta Garza')!.posiciones[0];
    const lirio = r.cuentas.find((c) => c.cuenta === 'Billetera Lirio')!.posiciones[0];
    assert.deepEqual(garza.saldoInicial, { monto: -100, moneda: 'USD' });
    assert.deepEqual(lirio.saldoInicial, { monto: 3660, moneda: 'NIO' });
    assert.deepEqual(r.total.traspasos, { monto: 0, moneda: 'NIO' });
    assert.equal(garza.movimientos + lirio.movimientos, 0);
    // A mano: Garza −100 × (36,80 − 36,50) = −30,00 de efecto
    assert.deepEqual(r.total.efectoCambiario, { monto: -30, moneda: 'NIO' });
  });

  it('un traspaso en la misma moneda entre dos cuentas no necesita tasa si es la de reporte', () => {
    const r = reconciliar(
      [{ fecha: '2026-11-03', monto: 2500, moneda: 'NIO', tipo: 'mover', cuenta: 'Banco Tordo', hacia: 'Caja Sauce' }],
      { moneda: 'NIO', ...NOV },
    );
    assert.deepEqual(r.faltas, []);
    assert.deepEqual(r.cuentas.map((c) => [c.cuenta, c.netoReal.monto]), [['Banco Tordo', -2500], ['Caja Sauce', 2500]]);
    assert.deepEqual(r.total.netoReal, { monto: 0, moneda: 'NIO' });
  });
});
