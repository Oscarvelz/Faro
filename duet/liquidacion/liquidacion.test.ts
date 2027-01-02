// La forma P1 sobre el libro de prueba: la liquidación con abono nombrado, el último pago menor, la fecha final y la
// regla del día, el abono tomado del ritmo del libro, la deuda en cero y a favor, las faltas (entidad, deuda, tasa,
// abono) y que nada se escribe. Las cifras esperadas están hechas a mano en PRONOSTICO.md.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderLiquidacion } from './liquidacion.ts';
import { HOY, LIBRO, LIBRO_UNA } from './libro-prueba.ts';
import type { Resultado, ResultadoAFavor, ResultadoFaltaDato, ResultadoSeLiquida, ResultadoYaEnCero } from './tipos.ts';

const O = { hoy: HOY };
const TASA_USD_NIO = { de: 'USD', a: 'NIO', tasa: 36.6 };

function liquida(r: Resultado): ResultadoSeLiquida {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  assert.equal((r as ResultadoSeLiquida).veredicto, 'se_liquida', JSON.stringify(r));
  return r as ResultadoSeLiquida;
}
function faltaDe(r: Resultado, datos: string[]): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  const f = r as ResultadoFaltaDato;
  assert.deepEqual(f.faltantes.map((x) => x.dato), datos, JSON.stringify(r));
  return f;
}

describe('liquidación con abono nombrado', () => {
  it('Visa con 200 al mes: deuda 4,737.00, 24 pagos, 23 de 200.00 y un último de 137.00, el 2028-12-19', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?', O));
    assert.equal(r.entidad, 'Visa');
    assert.equal(r.entidadPor, 'frase');
    assert.deepEqual(r.deuda, { monto: 4737, moneda: 'USD' });
    assert.deepEqual(r.registrado, { monto: 5337, moneda: 'USD' });
    assert.deepEqual(r.abonado, { monto: 600, moneda: 'USD' });
    assert.equal(r.lineasDeuda, 5);
    assert.equal(r.abono.origen, 'frase');
    assert.deepEqual(r.abono.mensual, { monto: 200, moneda: 'USD' });
    assert.equal(r.pagos, 24);
    assert.equal(r.pagosCompletos, 23);
    assert.equal(r.exacto, false);
    assert.deepEqual(r.ultimoPago, { monto: 137, moneda: 'USD' });
    assert.equal(r.primerPago, '2027-01-19');
    assert.equal(r.fechaUltimoPago, '2028-12-19');
    assert.equal(r.sinInteres, true);
    assert.equal(r.esProyeccion, true);
  });

  it('el último pago menor se declara en el resumen, con la frase del interés', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?', O));
    assert.match(r.resumen, /24 pago\(s\): 23 de 200\.00 USD y un último de 137\.00 USD, el último el 2028-12-19/);
    assert.match(r.resumen, /sin interés: tu libro no registra interés para esta deuda/i);
    assert.ok(r.declaraciones.some((d) => /hacia arriba/.test(d)));
  });

  it('la línea futura de la Visa no entra, y se declara', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?', O));
    assert.ok(r.declaraciones.some((d) => /1 línea\(s\) del libro con fecha después de hoy/.test(d)));
  });

  it('el abono sin moneda se lee en la moneda de la deuda, declarado', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?', O));
    assert.equal(r.abono.leido?.monedaDeLaFrase, false);
    assert.ok(r.declaraciones.some((d) => /no dice su moneda: se lee en la moneda de la deuda, USD/.test(d)));
  });

  it('Carlos con 150 mensuales: 1,500.00 (un abono entra por su nota), 10 pagos exactos de 150.00, el 2027-10-19', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?', O));
    assert.equal(r.entidad, 'Carlos');
    assert.deepEqual(r.deuda, { monto: 1500, moneda: 'USD' });
    assert.equal(r.lineasDeuda, 3);
    assert.equal(r.pagos, 10);
    assert.equal(r.pagosCompletos, 10);
    assert.equal(r.exacto, true);
    assert.deepEqual(r.ultimoPago, { monto: 150, moneda: 'USD' });
    assert.equal(r.fechaUltimoPago, '2027-10-19');
    assert.ok(r.declaraciones.some((d) => /1 abono\(s\) de otra cuenta entran porque su nota nombra a Carlos: Efectivo 2026-11-01/.test(d)));
    assert.match(r.resumen, /10 pago\(s\) de 150\.00 USD, el último el 2027-10-19/);
  });

  it('Mastercard Black con 200 al mes: 500.00, 3 pagos, 2 de 200.00 y un último de 100.00, el 2027-03-19', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Si abono 200 al mes a la Mastercard Black, ¿cuándo termino de pagarla?', O));
    assert.equal(r.entidad, 'Mastercard Black');
    assert.equal(r.pagos, 3);
    assert.deepEqual(r.ultimoPago, { monto: 100, moneda: 'USD' });
    assert.equal(r.fechaUltimoPago, '2027-03-19');
  });

  it('Claro: la deuda (120.00) es menor que el abono (200): un solo pago de 120.00, el 2027-01-19', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Si abono 200 al mes a Claro, ¿cuándo termino de pagarlo?', O));
    assert.equal(r.pagos, 1);
    assert.equal(r.pagosCompletos, 0);
    assert.deepEqual(r.ultimoPago, { monto: 120, moneda: 'USD' });
    assert.equal(r.fechaUltimoPago, '2027-01-19');
    assert.ok(r.declaraciones.some((d) => /basta un solo pago de 120\.00 USD/.test(d)));
  });

  it('Marta con 100 al mes (sin abonos en la ventana, pero la frase lo nombra): 5 pagos exactos, el 2027-05-19', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Si abono 100 al mes a Marta, ¿cuándo termino de pagarle?', O));
    assert.deepEqual(r.deuda, { monto: 500, moneda: 'USD' });
    assert.equal(r.pagos, 5);
    assert.equal(r.exacto, true);
    assert.equal(r.fechaUltimoPago, '2027-05-19');
  });
});

describe('la fecha final y la regla del día', () => {
  it('con hoy = 2027-01-31, Carlos a 150: primer pago 2027-02-28, último 2027-11-30 (el mes sin día 31 toma su último día)', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?', { hoy: '2027-01-31' }));
    assert.equal(r.pagos, 10);
    assert.equal(r.primerPago, '2027-02-28');
    assert.equal(r.fechaUltimoPago, '2027-11-30');
    assert.ok(r.declaraciones.some((d) => /no tiene día 31: el pago cae el 2027-11-30/.test(d)));
    assert.ok(r.declaraciones.some((d) => /hoy \+ k meses/.test(d)));
  });
});

describe('el abono tomado del ritmo del libro (la D1 copiada, declarada)', () => {
  it('Visa sin abono: 150.00 al mes (450.00 ÷ 3, del 2026-09-01 al 2026-11-30), 32 pagos, 31 de 150.00 y un último de 87.00, el 2029-08-19', () => {
    const r = liquida(responderLiquidacion(LIBRO, '¿Cuándo termino de pagar la Visa?', O));
    assert.equal(r.abono.origen, 'ritmo_del_libro');
    assert.deepEqual(r.abono.mensual, { monto: 150, moneda: 'USD' });
    assert.deepEqual(r.abono.ritmo?.ventana, { desde: '2026-09-01', hasta: '2026-11-30', meses: 3 });
    assert.deepEqual(r.abono.ritmo?.total, { monto: 450, moneda: 'USD' });
    assert.equal(r.abono.ritmo?.lineas, 3);
    assert.equal(r.pagos, 32);
    assert.equal(r.pagosCompletos, 31);
    assert.deepEqual(r.ultimoPago, { monto: 87, moneda: 'USD' });
    assert.equal(r.fechaUltimoPago, '2029-08-19');
    assert.match(r.resumen, /a tu ritmo de abonos de 150\.00 USD al mes/);
    assert.ok(r.declaraciones.some((d) => /la D1 de las derivadas sobre sus abonos, copiada/.test(d)));
  });

  it('Carlos sin abono: 100.00 al mes (300.00 ÷ 3, uno por su nota), 15 pagos exactos, el 2028-03-19', () => {
    const r = liquida(responderLiquidacion(LIBRO, '¿Cuándo termino de pagarle a Carlos?', O));
    assert.deepEqual(r.abono.mensual, { monto: 100, moneda: 'USD' });
    assert.equal(r.abono.ritmo?.lineas, 2);
    assert.equal(r.pagos, 15);
    assert.equal(r.exacto, true);
    assert.equal(r.fechaUltimoPago, '2028-03-19');
  });

  it('Marta sin abono: no trae abonos en la ventana → falta el abono, sin otra ventana', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, '¿Cuándo termino de pagarle a Marta?', O), ['abono']);
    assert.match(f.faltantes[0].detalle, /no trae abonos en la ventana del ritmo \(del 2026-09-01 al 2026-11-30/);
  });

  it('libro que no cubre la ventana: falta el abono, con el historial nombrado', () => {
    const f = faltaDe(responderLiquidacion(LIBRO_UNA, '¿Cuándo salgo de mi deuda?', O), ['abono']);
    assert.match(f.faltantes[0].detalle, /el libro empieza el 2026-11-01: no la cubre entera/);
  });
});

describe('la deuda en cero, a favor y la entidad sin deuda', () => {
  it('Luis: la deuda ya está en cero; se declara tal cual, sin pagos', () => {
    const r = responderLiquidacion(LIBRO, '¿Cuándo termino de pagarle a Luis?', O) as ResultadoYaEnCero;
    assert.equal(r.estado, 'calculado');
    assert.equal(r.veredicto, 'ya_en_cero');
    assert.deepEqual(r.deuda, { monto: 0, moneda: 'USD' });
    assert.equal('pagos' in r, false);
    assert.match(r.resumen, /ya está en cero a hoy \(registrado 400\.00 USD, abonado 400\.00 USD\): no hay pagos que hacer/);
  });

  it('Ana: abonado de más; la deuda queda negativa y el exceso (50.00) se nombra', () => {
    const r = responderLiquidacion(LIBRO, 'When will I be done paying Ana?', O) as ResultadoAFavor;
    assert.equal(r.estado, 'calculado');
    assert.equal(r.veredicto, 'a_favor');
    assert.deepEqual(r.deuda, { monto: -50, moneda: 'USD' });
    assert.deepEqual(r.exceso, { monto: 50, moneda: 'USD' });
    assert.equal('pagos' in r, false);
    assert.match(r.resumen, /exceeds what was recorded \(300\.00 USD\) by 50\.00 USD/);
  });

  it('Luis en cero aunque la frase traiga un abono: no se inventan pagos', () => {
    const r = responderLiquidacion(LIBRO, 'Si abono 100 al mes a Luis, ¿cuándo termino de pagarle?', O) as ResultadoYaEnCero;
    assert.equal(r.veredicto, 'ya_en_cero');
  });

  it('Pedro: está en el libro, pero sin líneas de deuda → falta la deuda', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, 'Si abono 50 al mes a Pedro, ¿cuándo termino de pagarle?', O), ['deuda']);
    assert.match(f.faltantes[0].detalle, /Pedro está en el libro, pero sin ninguna línea de tipo deuda/);
  });

  it('Roberto: no está en el libro → falta la entidad', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, 'Si abono 50 al mes a Roberto, ¿cuándo termino de pagarle?', O), ['entidad']);
    assert.match(f.faltantes[0].detalle, /«roberto» no está en el libro como deuda/);
  });

  it('Sofía: una línea de gasto en su cuenta → falta la deuda (no sé si sube o baja)', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, 'Si abono 100 al mes a Sofía, ¿cuándo termino de pagarle?', O), ['deuda']);
    assert.match(f.faltantes[0].detalle, /1 línea\(s\) de tipo gasto, y no sé si suben o bajan/);
  });
});

describe('la entidad no nombrada o ambigua', () => {
  it('«Mastercard» casa con dos deudas → falta la entidad, con las dos', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, '¿Cuándo termino de pagar la Mastercard si abono 100 al mes?', O), ['entidad']);
    assert.match(f.faltantes[0].detalle, /Mastercard Clásica, Mastercard Black/);
  });

  it('«mi deuda» en un libro de diez deudas → falta la entidad, con las diez', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, '¿Cuándo termino de pagar mi deuda?', O), ['entidad']);
    assert.match(f.faltantes[0].detalle, /el libro trae 10 deudas/);
  });

  it('«mi deuda» en un libro de una sola deuda → Lafise, declarada: 750.00, 8 pagos, 7 de 100.00 y un último de 50.00, el 2027-08-19', () => {
    const r = liquida(responderLiquidacion(LIBRO_UNA, 'Si abono 100 al mes, ¿cuándo termino de pagar mi deuda?', O));
    assert.equal(r.entidad, 'Lafise');
    assert.equal(r.entidadPor, 'unica_del_libro');
    assert.deepEqual(r.deuda, { monto: 750, moneda: 'USD' });
    assert.equal(r.pagos, 8);
    assert.deepEqual(r.ultimoPago, { monto: 50, moneda: 'USD' });
    assert.equal(r.fechaUltimoPago, '2027-08-19');
    assert.ok(r.declaraciones.some((d) => /el libro trae una sola, Lafise, y se toma esa/.test(d)));
  });
});

describe('la moneda y la tasa', () => {
  it('Banpro sin tasa: falta la tasa USD→NIO', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, 'Si abono 3.000 córdobas al mes a Banpro, ¿cuándo termino de pagarlo?', O), ['tasa']);
    assert.match(f.faltantes[0].detalle, /falta la tasa USD→NIO/);
  });

  it('Banpro con la tasa al revés (NIO→USD) sola: sigue faltando USD→NIO, sin invertirla', () => {
    const f = faltaDe(
      responderLiquidacion(LIBRO, 'Si abono 3.000 córdobas al mes a Banpro, ¿cuándo termino de pagarlo?', { hoy: HOY, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.0273 }] }),
      ['tasa'],
    );
    assert.match(f.faltantes[0].detalle, /USD→NIO/);
  });

  it('Banpro con USD→NIO 36.6 y 3.000 córdobas al mes: 14,340.00 NIO, 5 pagos, 4 de 3,000.00 y un último de 2,340.00, el 2027-05-19', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Si abono 3.000 córdobas al mes a Banpro, ¿cuándo termino de pagarlo?', { hoy: HOY, tasas: [TASA_USD_NIO] }));
    assert.deepEqual(r.deuda, { monto: 14340, moneda: 'NIO' });
    assert.equal(r.pagos, 5);
    assert.deepEqual(r.ultimoPago, { monto: 2340, moneda: 'NIO' });
    assert.equal(r.fechaUltimoPago, '2027-05-19');
    assert.ok(r.declaraciones.some((d) => /varias monedas; se cuenta en NIO, la de más líneas/.test(d)));
  });

  it('Banpro con abono de 100 dólares al mes y USD→NIO 36.6: abono 3,660.00 NIO, 4 pagos, 3 de 3,660.00 y un último de 3,360.00, el 2027-04-19', () => {
    const r = liquida(responderLiquidacion(LIBRO, 'Si abono 100 dólares al mes a Banpro, ¿cuándo termino de pagarlo?', { hoy: HOY, tasas: [TASA_USD_NIO] }));
    assert.deepEqual(r.abono.mensual, { monto: 3660, moneda: 'NIO' });
    assert.deepEqual(r.abono.leido?.cifra, { monto: 100, moneda: 'USD' });
    assert.equal(r.pagos, 4);
    assert.deepEqual(r.ultimoPago, { monto: 3360, moneda: 'NIO' });
    assert.equal(r.fechaUltimoPago, '2027-04-19');
  });

  it('Visa pedida en córdobas: falta la tasa USD→NIO', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, 'Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla en córdobas?', O), ['tasa']);
    assert.match(f.faltantes[0].detalle, /se cuenta en NIO: falta la tasa USD→NIO/);
  });
});

describe('el abono de la frase que no se lee', () => {
  it('«1,500» en español es ambiguo → falta el abono', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, 'Si abono 1,500 al mes a Carlos, ¿cuándo termino de pagarle?', O), ['abono']);
    assert.match(f.faltantes[0].detalle, /«1,500» no se lee sin duda/);
  });

  it('un abono por semana → falta el abono al mes, sin convertirlo', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, 'Si abono 50 a la semana a la Visa, ¿cuándo termino de pagarla?', O), ['abono']);
    assert.match(f.faltantes[0].detalle, /viene «a la semana», no al mes/);
  });

  it('una cifra sin frecuencia → falta el abono', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, 'Si abono 200 a la Visa, ¿cuándo termino de pagarla?', O), ['abono']);
    assert.match(f.faltantes[0].detalle, /no dice cada cuánto se abona/);
  });
});

describe('nada se asienta ni se escribe', () => {
  it('el libro de entrada queda igual', () => {
    const antes = JSON.stringify(LIBRO);
    responderLiquidacion(LIBRO, 'Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?', O);
    responderLiquidacion(LIBRO, '¿Cuándo termino de pagar la Visa?', O);
    assert.equal(JSON.stringify(LIBRO), antes);
  });

  it('sin «hoy» válido no hay respuesta: lanza TypeError (no lee el reloj)', () => {
    assert.throws(() => responderLiquidacion(LIBRO, '¿Cuándo termino de pagar la Visa?', { hoy: '' }), TypeError);
    assert.throws(() => responderLiquidacion(LIBRO, '¿Cuándo termino de pagar la Visa?', { hoy: '2026-02-30' }), TypeError);
  });
});
