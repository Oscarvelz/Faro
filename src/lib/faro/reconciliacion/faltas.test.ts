// Las faltas: cada movimiento sin su tasa sale por su falta nombrada, nunca con una tasa inventada; las tasas de
// apertura y cierre faltan por posición. Material sintético.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { reconciliar } from './reconciliacion.ts';
import { LIBRO_A_MANO, OPCIONES_A_MANO } from './libro-prueba.ts';
import type { Linea } from './tipos.ts';

/** El libro del caso a mano con dos gastos más en dólares sin tasa guardada (índices 8 y 9). */
const CON_FALTAS: Linea[] = [
  ...LIBRO_A_MANO,
  { fecha: '2026-11-28', monto: 50, moneda: 'USD', tipo: 'gasto', cuenta: 'Cuenta Garza', id: 'g-sin-tasa-1' },
  { fecha: '2026-11-29', monto: 12.4, moneda: 'USD', tipo: 'gasto', cuenta: 'Cuenta Garza' },
];

describe('la falta de tasa se nombra por movimiento', () => {
  const r = reconciliar(CON_FALTAS, OPCIONES_A_MANO);

  it('dos faltas, una por movimiento, con su posición en el libro, su id y su par', () => {
    assert.equal(r.faltas.length, 2);
    assert.deepEqual(
      r.faltas.map((f) => [f.dato, f.linea, f.id, f.cuenta, f.par]),
      [
        ['tasa', 8, 'g-sin-tasa-1', 'Cuenta Garza', 'USD→NIO'],
        ['tasa', 9, null, 'Cuenta Garza', 'USD→NIO'],
      ],
    );
    assert.match(r.faltas[0].detalle, /^movimiento 8 \(2026-11-28, gasto 50\.00 USD, Cuenta Garza\): su tasa propia USD→NIO no está/);
    assert.match(r.faltas[1].detalle, /movimiento 9 \(2026-11-29, gasto 12\.40 USD/);
  });

  it('los movimientos con falta salen de las cifras: el resto es el caso a mano', () => {
    const garza = r.cuentas.find((c) => c.cuenta === 'Cuenta Garza')!;
    assert.deepEqual(garza.netoReal, { monto: 5552.34, moneda: 'NIO' });
    assert.deepEqual(garza.efectoCambiario, { monto: 275.02, moneda: 'NIO' });
    assert.deepEqual(garza.posiciones[0].saldoFinal, { monto: 1150.2, moneda: 'USD' });
    assert.equal(garza.posiciones[0].completa, false);
    assert.deepEqual(r.total.netoReal, { monto: 7161.84, moneda: 'NIO' });
  });

  it('la billetera, sin faltas, queda completa; se declara cuántos salieron', () => {
    const lirio = r.cuentas.find((c) => c.cuenta === 'Billetera Lirio')!;
    assert.equal(lirio.posiciones[0].completa, true);
    assert.ok(r.declaraciones.includes('2 movimientos quedaron fuera por su falta; su posición se reconcilia sin ellos (completa: false).'));
  });

  it('una tasa con más de seis decimales no se redondea a escondidas: falta, y lo dice', () => {
    const r2 = reconciliar(
      [{ fecha: '2026-11-05', monto: 10, moneda: 'USD', tipo: 'gasto', cuenta: 'Cuenta Garza', tasas: [{ de: 'USD', a: 'NIO', tasa: 36.12345678 }] }],
      OPCIONES_A_MANO,
    );
    assert.equal(r2.faltas[0].dato, 'tasa');
    assert.match(r2.faltas[0].detalle, /más de seis decimales/);
  });
});

describe('tasas de apertura y de cierre', () => {
  it('sin tasa de cierre: falta por posición, efecto null, el neto real sigue', () => {
    const r = reconciliar(LIBRO_A_MANO, { ...OPCIONES_A_MANO, tasasCierre: undefined });
    assert.deepEqual(r.faltas.map((f) => [f.dato, f.linea, f.cuenta, f.par]), [['tasa_cierre', null, 'Cuenta Garza', 'USD→NIO']]);
    assert.match(r.faltas[0].detalle, /saldo final es 1150\.20 USD/);
    const garza = r.cuentas.find((c) => c.cuenta === 'Cuenta Garza')!;
    assert.equal(garza.efectoCambiario, null);
    assert.equal(garza.valorFinal, null);
    assert.deepEqual(garza.netoReal, { monto: 5552.34, moneda: 'NIO' });
    assert.equal(r.total.efectoCambiario, null);
    assert.equal(r.total.valorFinal, null);
    assert.deepEqual(r.total.netoReal, { monto: 7161.84, moneda: 'NIO' });
  });

  it('sin tasa de apertura: falta solo porque la posición abre con saldo', () => {
    const r = reconciliar(LIBRO_A_MANO, { ...OPCIONES_A_MANO, tasasApertura: undefined });
    assert.deepEqual(r.faltas.map((f) => [f.dato, f.par]), [['tasa_apertura', 'USD→NIO']]);
    assert.equal(r.total.efectoCambiario, null);
    assert.equal(r.total.valorInicial, null);
  });

  it('una posición en otra moneda que abre y cierra en cero no pide tasa de apertura ni de cierre', () => {
    const r = reconciliar(
      [
        { fecha: '2026-11-03', monto: 80, moneda: 'USD', tipo: 'ingreso', cuenta: 'Cuenta Garza', tasas: [{ de: 'USD', a: 'NIO', tasa: 36.6 }] },
        { fecha: '2026-11-04', monto: 80, moneda: 'USD', tipo: 'gasto', cuenta: 'Cuenta Garza', tasas: [{ de: 'USD', a: 'NIO', tasa: 36.65 }] },
      ],
      { moneda: 'NIO', desde: '2026-11-01', hasta: '2026-11-30' },
    );
    // A MANO: +2.928,00 − 2.932,00 = −4,00 de neto real; saldos 0 y 0; efecto = 0 − 0 − (−4,00) = +4,00.
    assert.deepEqual(r.faltas, []);
    assert.deepEqual(r.total.netoReal, { monto: -4, moneda: 'NIO' });
    assert.deepEqual(r.total.efectoCambiario, { monto: 4, moneda: 'NIO' });
  });
});

describe('otras faltas por movimiento', () => {
  const base = { moneda: 'NIO', desde: '2026-11-01', hasta: '2026-11-30' } as const;

  it('remesa sin palabra de dirección: falta «signo», no se adivina', () => {
    const r = reconciliar([{ fecha: '2026-11-06', monto: 300, moneda: 'NIO', tipo: 'remesa', cuenta: 'Banco Tordo' }], base);
    assert.deepEqual(r.faltas.map((f) => [f.dato, f.linea]), [['signo', 0]]);
    assert.match(r.faltas[0].detalle, /la dirección no se adivina/);
  });

  it('remesa enviada resta y remesa recibida suma (firman por dirección)', () => {
    const r = reconciliar(
      [
        { fecha: '2026-11-06', monto: 300, moneda: 'NIO', tipo: 'remesa', cuenta: 'Banco Tordo', nota: 'remesa enviada a la prima Nube' },
        { fecha: '2026-11-07', monto: 1000, moneda: 'NIO', tipo: 'remesa_recibida', cuenta: 'Banco Tordo' },
      ],
      base,
    );
    assert.deepEqual(r.faltas, []);
    assert.deepEqual(r.total.netoReal, { monto: 700, moneda: 'NIO' });
  });

  it('un tipo que la casa no ha dicho: falta «signo»', () => {
    const r = reconciliar([{ fecha: '2026-11-06', monto: 300, moneda: 'NIO', tipo: 'propina_rara', cuenta: 'Banco Tordo' }], base);
    assert.equal(r.faltas[0].dato, 'signo');
    assert.match(r.faltas[0].detalle, /«propina_rara»/);
  });

  it('un movimiento sin cuenta: falta «cuenta»', () => {
    const r = reconciliar([{ fecha: '2026-11-06', monto: 300, moneda: 'NIO', tipo: 'gasto' }], base);
    assert.deepEqual(r.faltas.map((f) => [f.dato, f.cuenta]), [['cuenta', null]]);
  });

  it('líneas ilegibles: cada una nombrada con su causa', () => {
    const r = reconciliar(
      [
        { fecha: 'ayer', monto: 10, moneda: 'NIO', tipo: 'gasto', cuenta: 'Banco Tordo' },
        { fecha: '2026-11-06', monto: 10.555, moneda: 'NIO', tipo: 'gasto', cuenta: 'Banco Tordo' },
        { fecha: '2026-11-06', monto: 10, moneda: '', tipo: 'gasto', cuenta: 'Banco Tordo' },
      ],
      base,
    );
    assert.deepEqual(r.faltas.map((f) => [f.dato, f.linea]), [['linea_ilegible', 0], ['linea_ilegible', 1], ['linea_ilegible', 2]]);
    assert.match(r.faltas[0].detalle, /fecha inválida/);
    assert.match(r.faltas[1].detalle, /más de dos decimales/);
    assert.match(r.faltas[2].detalle, /sin moneda/);
  });

  it('un movimiento sin signo antes del período también falta: el saldo inicial no se adivina', () => {
    const r = reconciliar([{ fecha: '2026-10-06', monto: 300, moneda: 'NIO', tipo: 'remesa', cuenta: 'Banco Tordo' }], base);
    assert.equal(r.faltas[0].dato, 'signo');
    assert.equal(r.cuentas[0].posiciones[0].completa, false);
  });
});
