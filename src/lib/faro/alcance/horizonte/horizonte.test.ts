// Pruebas de la forma H1 sobre el libro de prueba declarado (libro-prueba.ts, hoy = 2026-12-19).
// Cubren: el horizonte con su fecha exacta, el ritmo que no es de salida sin fecha inventada, el saldo ya en cero,
// la cuenta ausente, la ventana sin movimiento, la moneda sin tasa, la cuenta no nombrada, la tarjeta y el supuesto.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderHorizonte } from './horizonte.ts';
import { HOY, LIBRO, LIBRO_UNA } from './libro-prueba.ts';
import type { Resultado, ResultadoSeAcaba } from './tipos.ts';

const O = { hoy: HOY };

function seAcaba(r: Resultado): ResultadoSeAcaba {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  if (r.estado !== 'calculado') throw new Error('no calculado');
  assert.equal(r.veredicto, 'se_acaba', JSON.stringify(r));
  return r as ResultadoSeAcaba;
}

function faltan(r: Resultado): string[] {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r.estado === 'falta_dato' ? r.faltantes.map((f) => f.dato) : [];
}

describe('H1 · el horizonte con su fecha exacta', () => {
  it('Chase: saldo 1,450, neto 900 en 30 días, 30 al día, 48 días, 2027-02-05', () => {
    const r = seAcaba(responderHorizonte(LIBRO, '¿Cuándo se me acaba el dinero de la Chase?', O));
    assert.equal(r.cuenta, 'Chase');
    assert.equal(r.cuentaPor, 'frase');
    assert.deepEqual(r.saldo, { monto: 1450, moneda: 'USD' });
    assert.equal(r.lineasSaldo, 12);
    assert.deepEqual(r.ritmo.ventana, { desde: '2026-11-20', hasta: '2026-12-19', dias: 30 });
    assert.equal(r.ritmo.lineas, 8);
    assert.equal(r.ritmo.entradas.monto, 500);
    assert.equal(r.ritmo.salidas.monto, 1400);
    assert.equal(r.ritmo.neto.monto, 900);
    assert.equal(r.ritmo.diario.monto, 30);
    assert.equal(r.diasExactos, 48.33);
    assert.equal(r.dias, 48);
    assert.equal(r.fecha, '2027-02-05');
    assert.equal(r.esProyeccion, true);
    assert.match(r.resumen, /A este ritmo, con estas líneas/);
    assert.ok(r.declaraciones.some((d) => /1 línea\(s\) del libro con fecha después de hoy/.test(d)));
  });

  it('Banpro (NIO): saldo 10,350, neto 6,000, 200 al día, 51.75 → 51 días, 2027-02-08; la deuda no entra', () => {
    const r = seAcaba(responderHorizonte(LIBRO, '¿Para cuánto tiempo me alcanza lo de Banpro?', O));
    assert.deepEqual(r.saldo, { monto: 10350, moneda: 'NIO' });
    assert.equal(r.lineasSaldo, 6);
    assert.equal(r.ritmo.lineas, 4);
    assert.equal(r.ritmo.neto.monto, 6000);
    assert.equal(r.ritmo.diario.monto, 200);
    assert.equal(r.diasExactos, 51.75);
    assert.equal(r.dias, 51);
    assert.equal(r.fecha, '2027-02-08');
    assert.ok(r.declaraciones.some((d) => /1 línea\(s\) de deuda o compra a crédito/.test(d)));
  });

  it('BDF: la remesa recibida suma; saldo 540, 2 al día, 270 días, 2027-09-15', () => {
    const r = seAcaba(responderHorizonte(LIBRO, '¿Hasta cuándo me alcanza la plata de BDF?', O));
    assert.deepEqual(r.saldo, { monto: 540, moneda: 'USD' });
    assert.equal(r.ritmo.diario.monto, 2);
    assert.equal(r.dias, 270);
    assert.equal(r.fecha, '2027-09-15');
  });

  it('Avanz con la tasa NIO→USD 0.027: saldo 850.05, neto 149.95, 5.00 al día, 170.07 → 170 días, 2027-06-07', () => {
    const r = seAcaba(responderHorizonte(LIBRO, '¿Cuándo se me acaba lo de Avanz?', { hoy: HOY, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.027 }] }));
    assert.deepEqual(r.saldo, { monto: 850.05, moneda: 'USD' });
    assert.equal(r.ritmo.salidas.monto, 149.95);
    assert.equal(r.ritmo.diario.monto, 5);
    assert.equal(r.diasExactos, 170.07);
    assert.equal(r.dias, 170);
    assert.equal(r.fecha, '2027-06-07');
    assert.ok(r.declaraciones.some((d) => /Se convirtió NIO a USD solo con las tasas dadas/.test(d)));
  });

  it('ventana que coincide con un mes completo (hoy = 2026-11-30): el ritmo diario igual va por días', () => {
    const r = seAcaba(responderHorizonte(LIBRO, '¿Cuándo se me acaba el dinero de la Chase?', { hoy: '2026-11-30' }));
    assert.deepEqual(r.ritmo.ventana, { desde: '2026-11-01', hasta: '2026-11-30', dias: 30 });
    assert.deepEqual(r.saldo, { monto: 1900, moneda: 'USD' });
    assert.equal(r.ritmo.neto.monto, 700);
    assert.equal(r.ritmo.diario.monto, 23.33);
    assert.equal(r.diasExactos, 81.43);
    assert.equal(r.dias, 81);
    assert.equal(r.fecha, '2027-02-19');
    assert.ok(r.declaraciones.some((d) => /coincide con un mes completo/.test(d)));
  });

  it('Mini: el saldo no cubre ni un día de ritmo → 0 días, la fecha es hoy', () => {
    const r = seAcaba(responderHorizonte(LIBRO, '¿Cuándo se me acaba lo de Mini?', O));
    assert.deepEqual(r.saldo, { monto: 5, moneda: 'USD' });
    assert.equal(r.ritmo.diario.monto, 10);
    assert.equal(r.diasExactos, 0.5);
    assert.equal(r.dias, 0);
    assert.equal(r.fecha, HOY);
    assert.ok(r.declaraciones.some((d) => /no cubre ni un día entero/.test(d)));
  });

  it('el libro de entrada no se modifica', () => {
    const antes = JSON.stringify(LIBRO);
    responderHorizonte(LIBRO, '¿Cuándo se me acaba el dinero de la Chase?', O);
    responderHorizonte(LIBRO, 'When will my Banpro money run out?', O);
    assert.equal(JSON.stringify(LIBRO), antes);
  });
});

describe('H1 · el ritmo que no es de salida: sin fecha', () => {
  it('Ahorro BAC: solo entra (mover de entrada 300) → no se acaba, gana 10 al día, sin fecha', () => {
    const r = responderHorizonte(LIBRO, '¿Cuándo se me acaba lo de Ahorro BAC?', O);
    assert.equal(r.estado, 'calculado', JSON.stringify(r));
    if (r.estado !== 'calculado') return;
    assert.equal(r.veredicto, 'no_se_acaba');
    assert.deepEqual(r.saldo, { monto: 1300, moneda: 'USD' });
    assert.ok('ritmo' in r);
    if (!('ritmo' in r)) return;
    assert.equal(r.ritmo.entradas.monto, 300);
    assert.equal(r.ritmo.salidas.monto, 0);
    assert.equal(r.ritmo.neto.monto, -300);
    assert.equal(r.ritmo.diario.monto, -10);
    assert.equal('fecha' in r, false);
    assert.match(r.resumen, /gana 10\.00 USD al día/);
  });

  it('Neutra: entra lo mismo que sale → ritmo 0, no se acaba, sin fecha', () => {
    const r = responderHorizonte(LIBRO, '¿Cuándo se me acaba lo de Neutra?', O);
    assert.equal(r.estado, 'calculado', JSON.stringify(r));
    if (r.estado !== 'calculado' || !('ritmo' in r)) return assert.fail(JSON.stringify(r));
    assert.equal(r.veredicto, 'no_se_acaba');
    assert.equal(r.ritmo.neto.monto, 0);
    assert.equal(r.ritmo.diario.monto, 0);
    assert.equal('fecha' in r, false);
  });
});

describe('H1 · el saldo ya en cero o debajo: se declara, sin proyectar', () => {
  it('Lafise: saldo 0.00', () => {
    const r = responderHorizonte(LIBRO, '¿Cuándo se me acaba lo de Lafise?', O);
    assert.equal(r.estado, 'calculado', JSON.stringify(r));
    if (r.estado !== 'calculado') return;
    assert.equal(r.veredicto, 'ya_en_cero');
    assert.deepEqual(r.saldo, { monto: 0, moneda: 'USD' });
    assert.equal('ritmo' in r, false);
    assert.equal('fecha' in r, false);
  });

  it('Efectivo: saldo −30.00, con movimiento en la ventana, sin proyectar', () => {
    const r = responderHorizonte(LIBRO, 'When will my Efectivo money run out?', O);
    assert.equal(r.estado, 'calculado', JSON.stringify(r));
    if (r.estado !== 'calculado') return;
    assert.equal(r.veredicto, 'ya_en_cero');
    assert.deepEqual(r.saldo, { monto: -30, moneda: 'USD' });
    assert.equal('ritmo' in r, false);
    assert.equal(r.idioma, 'en');
  });
});

describe('H1 · faltas', () => {
  it('la cuenta ausente: Citi → falta la cuenta', () => {
    assert.deepEqual(faltan(responderHorizonte(LIBRO, '¿Cuándo se me acaba el dinero de la Citi?', O)), ['cuenta']);
  });

  it('la ventana sin movimiento: Ficohsa → falta el ritmo, sin otra ventana', () => {
    const r = responderHorizonte(LIBRO, '¿Cuándo se me acaba lo de Ficohsa?', O);
    assert.deepEqual(faltan(r), ['ritmo']);
    if (r.estado === 'falta_dato') assert.match(r.faltantes[0].detalle, /2026-11-20 al 2026-12-19/);
  });

  it('la moneda mezclada sin tasa: Avanz → falta la tasa NIO→USD', () => {
    const r = responderHorizonte(LIBRO, '¿Cuándo se me acaba lo de Avanz?', O);
    assert.deepEqual(faltan(r), ['tasa']);
    if (r.estado === 'falta_dato') assert.match(r.faltantes[0].detalle, /NIO→USD/);
  });

  it('la tasa dada al revés (USD→NIO) no se invierte: Avanz → falta la tasa NIO→USD', () => {
    const r = responderHorizonte(LIBRO, '¿Cuándo se me acaba lo de Avanz?', { hoy: HOY, tasas: [{ de: 'USD', a: 'NIO', tasa: 36.6 }] });
    assert.deepEqual(faltan(r), ['tasa']);
    if (r.estado === 'falta_dato') assert.match(r.faltantes[0].detalle, /NIO→USD/);
  });

  it('la moneda pedida sin tasa: Chase en córdobas → falta la tasa USD→NIO', () => {
    const r = responderHorizonte(LIBRO, '¿Cuándo se me acaba el dinero de la Chase en córdobas?', O);
    assert.deepEqual(faltan(r), ['tasa']);
    if (r.estado === 'falta_dato') assert.match(r.faltantes[0].detalle, /USD→NIO/);
  });

  it('la cuenta que casa con dos: «BAC» → falta la cuenta, con las dos nombradas', () => {
    const r = responderHorizonte(LIBRO, '¿Cuándo se me acaba lo del BAC?', O);
    assert.deepEqual(faltan(r), ['cuenta']);
    if (r.estado === 'falta_dato') {
      assert.match(r.faltantes[0].detalle, /Ahorro BAC/);
      assert.match(r.faltantes[0].detalle, /BAC Credomatic/);
    }
  });

  // TOQUE de signos (ley 1 de la casa, 19 dic): EXPECTATIVA MOVIDA. Antes: falta `signo` (la venta no tenía signo dicho).
  // Ahora la venta suma: saldo 200 + 300 = 500; en la ventana solo entra la venta → no se acaba.
  it('[TOQUE, expectativa movida por la ley 1] Tienda: la venta suma → saldo 500.00, no se acaba', () => {
    const r = responderHorizonte(LIBRO, '¿Cuándo se me acaba lo de Tienda?', O);
    assert.equal(r.estado, 'calculado', JSON.stringify(r));
    if (r.estado !== 'calculado' || !('ritmo' in r)) return assert.fail(JSON.stringify(r));
    assert.equal(r.veredicto, 'no_se_acaba');
    assert.deepEqual(r.saldo, { monto: 500, moneda: 'USD' });
    assert.equal(r.ritmo.entradas.monto, 300);
    assert.equal(r.ritmo.neto.monto, -300);
  });
});

describe('H1 · la cuenta no nombrada («el sueldo»)', () => {
  it('libro con 12 cuentas de dinero → falta la cuenta, con las 12 nombradas', () => {
    const r = responderHorizonte(LIBRO, '¿Hasta cuándo me alcanza el sueldo?', O);
    assert.deepEqual(faltan(r), ['cuenta']);
    if (r.estado === 'falta_dato') assert.match(r.faltantes[0].detalle, /12 cuentas de dinero/);
  });

  it('en inglés: «When will my money run out?» → falta la cuenta', () => {
    const r = responderHorizonte(LIBRO, 'When will my money run out?', O);
    assert.deepEqual(faltan(r), ['cuenta']);
    if (r.estado === 'falta_dato') assert.match(r.faltantes[0].detalle, /12 money accounts/);
  });

  it('libro con una sola cuenta de dinero → se toma esa, declarado', () => {
    const r = seAcaba(responderHorizonte(LIBRO_UNA, '¿Hasta cuándo me alcanza el sueldo?', O));
    assert.equal(r.cuenta, 'Banpro');
    assert.equal(r.cuentaPor, 'unica_del_libro');
    assert.equal(r.fecha, '2027-02-08');
    assert.ok(r.declaraciones.some((d) => /no nombra una cuenta; el libro trae una sola cuenta de dinero/.test(d)));
  });
});

describe('H1 · la tarjeta se declara fuera', () => {
  for (const [q, nota] of [
    ['¿Cuándo se me acaba lo de la Visa?', 'por la palabra'],
    ['When will my credit card run out?', 'por la palabra, en inglés'],
    ['¿Cuándo se me acaba lo de Siman?', 'por sus líneas (todas de tarjeta)'],
  ] as const) {
    it(`«${q}» (${nota})`, () => {
      const r = responderHorizonte(LIBRO, q, O);
      assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
      if (r.estado === 'no_reconocida') assert.equal(r.razon, 'tarjeta');
    });
  }
});

describe('H1 · el supuesto no es «a su ritmo»', () => {
  for (const q of [
    'Si gasto 20 al día, ¿cuándo se me acaba lo de la Chase?',
    'Si hubiera ahorrado más, ¿cuándo se me acabaría lo de la Chase?',
    'What if I spend less, when will my Chase money run out?',
  ]) {
    it(`«${q}»`, () => {
      const r = responderHorizonte(LIBRO, q, O);
      assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
      if (r.estado === 'no_reconocida') assert.equal(r.razon, 'supuesto');
    });
  }
});

describe('H1 · la entrada', () => {
  it('sin hoy, el módulo no lee el reloj: lanza', () => {
    assert.throws(() => responderHorizonte(LIBRO, '¿Cuándo se me acaba lo de la Chase?', { hoy: '' }), TypeError);
  });
});
