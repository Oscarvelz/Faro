// El caso a mano: un libro de dos monedas con sus tasas guardadas, reconciliado al centavo contra un cálculo a mano
// escrito aquí mismo. Material sintético.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { reconciliar } from './reconciliacion.ts';
import { LIBRO_A_MANO, OPCIONES_A_MANO } from './libro-prueba.ts';
import type { Linea } from './tipos.ts';

/*
 * CÁLCULO A MANO (moneda de reporte NIO, noviembre de 2026; apertura USD→NIO 36,50; cierre USD→NIO 36,80)
 *
 * Cuenta Garza (USD)
 *   saldo inicial: 1.000,00 USD (el ingreso del 15 oct)                  → a 36,50 = 36.500,00 NIO
 *   movimientos del período, a su tasa propia:
 *     gasto 200,00 USD × 36,55                                           = −7.310,00 NIO
 *     traspaso 100,00 USD a la billetera × 36,60                          = −3.660,00 NIO
 *     ingreso 450,20 USD × 36,70                                         = +16.522,34 NIO
 *   neto real = −7.310,00 − 3.660,00 + 16.522,34                          =  5.552,34 NIO
 *   saldo final: 1.000,00 − 200,00 − 100,00 + 450,20 = 1.150,20 USD       → a 36,80 = 42.327,36 NIO
 *   efecto cambiario = 42.327,36 − 36.500,00 − 5.552,34                   =    275,02 NIO
 *   comprobación por partes (cada cifra desde su tasa hasta la de cierre):
 *     saldo inicial 1.000,00 × (36,80 − 36,50) = +300,00
 *     gasto −200,00 × (36,80 − 36,55)            =  −50,00
 *     traspaso −100,00 × (36,80 − 36,60)         =  −20,00
 *     ingreso 450,20 × (36,80 − 36,70)           =  +45,02
 *     suma                                       = +275,02  ✓
 *
 * Billetera Lirio (NIO = moneda de reporte: tasa 1, efecto cero)
 *   saldo inicial 5.000,00; traspaso +3.660,00; gasto −1.250,50; gasto −800,00
 *   neto real = 1.609,50; saldo final = 6.609,50; efecto = 0,00
 *
 * Total
 *   entradas externas: 16.522,34 · salidas externas: 7.310,00 + 1.250,50 + 800,00 = 9.360,50
 *   traspasos: −3.660,00 + 3.660,00 = 0,00 (cuenta una vez)
 *   neto real = 16.522,34 − 9.360,50 = 7.161,84 (= 5.552,34 + 1.609,50)
 *   efecto cambiario = 275,02
 *   valor inicial = 36.500,00 + 5.000,00 = 41.500,00 · valor final = 42.327,36 + 6.609,50 = 48.936,86
 *   41.500,00 + 7.161,84 + 275,02 = 48.936,86  ✓
 */

const r = reconciliar(LIBRO_A_MANO, OPCIONES_A_MANO);
const garza = r.cuentas.find((c) => c.cuenta === 'Cuenta Garza')!;
const lirio = r.cuentas.find((c) => c.cuenta === 'Billetera Lirio')!;

describe('caso a mano: libro de dos monedas con tasas guardadas', () => {
  it('reporta en NIO, ve las dos monedas y no nombra ninguna falta', () => {
    assert.equal(r.forma, 'reconciliacion');
    assert.equal(r.moneda, 'NIO');
    assert.equal(r.bimoneda, true);
    assert.deepEqual(r.faltas, []);
    assert.deepEqual(r.lineas, { libro: 8, enPeriodo: 5, posteriores: 1, fueraDelSaldo: 0 });
    assert.deepEqual(r.cuentas.map((c) => c.cuenta), ['Cuenta Garza', 'Billetera Lirio']);
  });

  it('Cuenta Garza: saldos nativos en USD y tasas de apertura y cierre', () => {
    assert.equal(garza.posiciones.length, 1);
    const p = garza.posiciones[0];
    assert.deepEqual(p.saldoInicial, { monto: 1000, moneda: 'USD' });
    assert.deepEqual(p.saldoFinal, { monto: 1150.2, moneda: 'USD' });
    assert.equal(p.tasaApertura, 36.5);
    assert.equal(p.tasaCierre, 36.8);
    assert.deepEqual(p.valorInicial, { monto: 36500, moneda: 'NIO' });
    assert.deepEqual(p.valorFinal, { monto: 42327.36, moneda: 'NIO' });
  });

  it('Cuenta Garza: movimientos a su tasa propia, neto real 5.552,34 NIO', () => {
    const p = garza.posiciones[0];
    assert.deepEqual(p.entradas, { monto: 16522.34, moneda: 'NIO' });
    assert.deepEqual(p.salidas, { monto: 7310, moneda: 'NIO' });
    assert.deepEqual(p.traspasos, { monto: -3660, moneda: 'NIO' });
    assert.deepEqual(p.netoReal, { monto: 5552.34, moneda: 'NIO' });
    assert.deepEqual(garza.netoReal, { monto: 5552.34, moneda: 'NIO' });
    assert.equal(p.movimientos, 3);
    assert.equal(p.completa, true);
  });

  it('Cuenta Garza: efecto cambiario 275,02 NIO, igual a la comprobación por partes', () => {
    assert.deepEqual(garza.efectoCambiario, { monto: 275.02, moneda: 'NIO' });
    // Por partes, en centavos y milésimas de tasa, a mano: (36800−36500)·1000,00 + (36800−36550)·(−200,00)
    // + (36800−36600)·(−100,00) + (36800−36700)·450,20, todo ÷ 1000.
    const porPartes = (300 * 100000 + 250 * -20000 + 200 * -10000 + 100 * 45020) / 1000;
    assert.equal(porPartes, 27502); // centavos
    assert.equal(Math.round(garza.efectoCambiario!.monto * 100), porPartes);
  });

  it('Billetera Lirio: moneda de reporte, efecto cero, neto real 1.609,50 NIO', () => {
    const p = lirio.posiciones[0];
    assert.equal(p.moneda, 'NIO');
    assert.deepEqual(p.saldoInicial, { monto: 5000, moneda: 'NIO' });
    assert.deepEqual(p.saldoFinal, { monto: 6609.5, moneda: 'NIO' });
    assert.equal(p.tasaApertura, null);
    assert.equal(p.tasaCierre, null);
    assert.deepEqual(p.traspasos, { monto: 3660, moneda: 'NIO' });
    assert.deepEqual(p.salidas, { monto: 2050.5, moneda: 'NIO' });
    assert.deepEqual(lirio.netoReal, { monto: 1609.5, moneda: 'NIO' });
    assert.deepEqual(lirio.efectoCambiario, { monto: 0, moneda: 'NIO' });
  });

  it('total: neto real 7.161,84 NIO, efecto 275,02 NIO, traspasos 0', () => {
    assert.deepEqual(r.total.entradas, { monto: 16522.34, moneda: 'NIO' });
    assert.deepEqual(r.total.salidas, { monto: 9360.5, moneda: 'NIO' });
    assert.deepEqual(r.total.traspasos, { monto: 0, moneda: 'NIO' });
    assert.deepEqual(r.total.netoReal, { monto: 7161.84, moneda: 'NIO' });
    assert.deepEqual(r.total.efectoCambiario, { monto: 275.02, moneda: 'NIO' });
    assert.deepEqual(r.total.valorInicial, { monto: 41500, moneda: 'NIO' });
    assert.deepEqual(r.total.valorFinal, { monto: 48936.86, moneda: 'NIO' });
  });

  it('la identidad cierra al centavo en cada cuenta y en el total', () => {
    const c = (x: number) => Math.round(x * 100);
    for (const cu of [garza, lirio]) {
      assert.equal(c(cu.valorFinal!.monto), c(cu.valorInicial!.monto) + c(cu.netoReal.monto) + c(cu.efectoCambiario!.monto));
    }
    const t = r.total;
    assert.equal(c(t.valorFinal!.monto), c(t.valorInicial!.monto) + c(t.netoReal.monto) + c(t.efectoCambiario!.monto));
  });

  it('cada cifra en la moneda de reporte lleva su moneda; los saldos nativos, la suya', () => {
    for (const cu of r.cuentas) {
      for (const p of cu.posiciones) {
        for (const d of [p.entradas, p.salidas, p.traspasos, p.netoReal, p.efectoCambiario, p.valorInicial, p.valorFinal]) {
          assert.equal(d!.moneda, 'NIO');
        }
        assert.equal(p.saldoInicial.moneda, p.moneda);
        assert.equal(p.saldoFinal.moneda, p.moneda);
      }
    }
  });

  it('declara la regla de tasas, la del traspaso y la frontera (no proyecta)', () => {
    const todo = r.declaraciones.join('\n');
    assert.match(todo, /tasa propia/);
    assert.match(todo, /divide entre la tasa misma del libro/);
    assert.match(todo, /nunca se inventa una tasa para un par que el libro no cotiza/);
    assert.match(todo, /opciones explícitas de la entrada/);
    assert.match(todo, /cuenta una sola vez/);
    assert.match(todo, /no proyecta nada/);
  });

  it('la tasa propia del ingreso anterior al período no cambia nada: el saldo inicial va a la tasa de apertura', () => {
    const otro: Linea[] = LIBRO_A_MANO.map((l, i) => (i === 0 ? { ...l, tasas: [{ de: 'USD', a: 'NIO', tasa: 30 }] } : l));
    const r2 = reconciliar(otro, OPCIONES_A_MANO);
    assert.deepEqual(r2.total, r.total);
  });
});

describe('redondeo al centavo', () => {
  /*
   * A MANO: 0,15 USD de ingreso a 36,70 = 5,505 NIO → 5,51 (la mitad lejos del cero). Saldo inicial cero; cierre 36,80.
   * Saldo final 0,15 USD × 36,80 = 5,52 NIO. Efecto = 5,52 − 0 − 5,51 = 0,01.
   * Por partes sería 0,15 × 0,10 = 0,015: la diferencia (media milésima por debajo) es el redondeo de la conversión,
   * a lo sumo medio centavo por movimiento convertido; el efecto la absorbe para que la identidad cierre.
   */
  it('la conversión redondea la mitad lejos del cero y el efecto absorbe el redondeo', () => {
    const r3 = reconciliar(
      [{ fecha: '2026-11-03', monto: 0.15, moneda: 'USD', tipo: 'ingreso', cuenta: 'Cuenta Garza', tasas: [{ de: 'USD', a: 'NIO', tasa: 36.7 }] }],
      { ...OPCIONES_A_MANO, tasasApertura: [] },
    );
    assert.deepEqual(r3.total.netoReal, { monto: 5.51, moneda: 'NIO' });
    assert.deepEqual(r3.total.valorFinal, { monto: 5.52, moneda: 'NIO' });
    assert.deepEqual(r3.total.efectoCambiario, { monto: 0.01, moneda: 'NIO' });
    assert.ok(Math.abs(r3.total.efectoCambiario!.monto - 0.015) <= 0.005 + 1e-9);
  });

  it('una tasa de cuatro decimales (como la que guarda el app) convierte exacta: 1.234,56 USD × 36,6243 = 45.214,90 NIO', () => {
    // 1.234,56 × 36,6243 = 45.214,895... → a mano: 123456 × 366243 = 45.214.895.808 (diezmilésimas de centavo) → 45.214,90
    assert.equal(123456 * 366243, 45214895808);
    const r4 = reconciliar(
      [{ fecha: '2026-11-03', monto: 1234.56, moneda: 'USD', tipo: 'gasto', cuenta: 'Cuenta Garza', tasas: [{ de: 'USD', a: 'NIO', tasa: 36.6243 }] }],
      { moneda: 'NIO', desde: '2026-11-01', hasta: '2026-11-30', tasasCierre: [{ de: 'USD', a: 'NIO', tasa: 36.6243 }] },
    );
    assert.deepEqual(r4.total.salidas, { monto: 45214.9, moneda: 'NIO' });
    assert.deepEqual(r4.total.valorFinal, { monto: -45214.9, moneda: 'NIO' });
    assert.deepEqual(r4.total.efectoCambiario, { monto: 0, moneda: 'NIO' });
  });
});
