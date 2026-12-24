// La corrección de la v1: la pregunta inversa como forma propia (`liquidacion_inversa`) y la cerca del plazo
// en la forma directa. Las tres frases medidas del hueco 3 se vuelven pruebas de la forma inversa.
// Las cifras esperadas están hechas a mano en PRONOSTICO-CORRECCION.md, registrado antes de correr.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderLiquidacion } from './liquidacion.ts';
import { HOY, LIBRO, LIBRO_UNA } from './libro-prueba.ts';
import type { Resultado, ResultadoFaltaDato, ResultadoSeLiquida, ResultadoYaEnCero } from './tipos.ts';

const O = { hoy: HOY };

function liquidaInv(r: Resultado): ResultadoSeLiquida {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  const s = r as ResultadoSeLiquida;
  assert.equal(s.veredicto, 'se_liquida', JSON.stringify(r));
  assert.equal(s.forma, 'liquidacion_inversa', JSON.stringify(r));
  assert.equal(s.abono.origen, 'plazo', JSON.stringify(r));
  return s;
}
function faltaDe(r: Resultado, datos: string[]): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  const f = r as ResultadoFaltaDato;
  assert.equal(f.forma, 'liquidacion_inversa', JSON.stringify(r));
  assert.deepEqual(f.faltantes.map((x) => x.dato), datos, JSON.stringify(r));
  return f;
}

describe('las tres frases del hueco 3, como forma inversa', () => {
  it('«¿Cuánto tengo que abonar al mes para salir de la deuda de la Visa en 12 meses?» → 12 pagos de 394.75, exacto, el 2027-12-19 (hoy da 395 pagos)', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar al mes para salir de la deuda de la Visa en 12 meses?', O));
    assert.equal(r.entidad, 'Visa');
    assert.deepEqual(r.deuda, { monto: 4737, moneda: 'USD' });
    assert.deepEqual(r.abono.mensual, { monto: 394.75, moneda: 'USD' });
    assert.equal(r.pagos, 12);
    assert.equal(r.pagosCompletos, 12);
    assert.equal(r.exacto, true);
    assert.deepEqual(r.ultimoPago, { monto: 394.75, moneda: 'USD' });
    assert.equal(r.primerPago, '2027-01-19');
    assert.equal(r.fechaUltimoPago, '2027-12-19');
    assert.equal(r.plazo?.origen, 'conteo');
    assert.equal(r.plazo?.pagos, 12);
    assert.match(r.resumen, /12 pago\(s\) de 394\.75 USD, el último el 2027-12-19/);
    assert.ok(r.declaraciones.some((d) => /hacia arriba al centavo/.test(d)));
    assert.ok(r.declaraciones.some((d) => /todos los pagos son iguales/.test(d)));
  });

  it('«How much do I need to pay a month to pay off the Visa in a year?» → lo mismo, en inglés (hoy responde al ritmo del libro)', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO, 'How much do I need to pay a month to pay off the Visa in a year?', O));
    assert.equal(r.idioma, 'en');
    assert.deepEqual(r.abono.mensual, { monto: 394.75, moneda: 'USD' });
    assert.equal(r.pagos, 12);
    assert.equal(r.exacto, true);
    assert.equal(r.fechaUltimoPago, '2027-12-19');
  });

  it('«¿Cuánto tengo que abonar para terminar de pagar la Visa en 12 meses?» → lo mismo (hoy da falta de abono)', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar para terminar de pagar la Visa en 12 meses?', O));
    assert.deepEqual(r.abono.mensual, { monto: 394.75, moneda: 'USD' });
    assert.equal(r.pagos, 12);
    assert.equal(r.fechaUltimoPago, '2027-12-19');
  });
});

describe('la forma inversa: el abono sale del plazo', () => {
  it('Marta en 12 meses: la división no es exacta: abono 41.67 (hacia arriba al centavo), 11 completos y un último de 41.63', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar para terminar de pagarle a Marta en 12 meses?', O));
    assert.deepEqual(r.deuda, { monto: 500, moneda: 'USD' });
    assert.deepEqual(r.abono.mensual, { monto: 41.67, moneda: 'USD' });
    assert.equal(r.pagos, 12);
    assert.equal(r.pagosCompletos, 11);
    assert.equal(r.exacto, false);
    assert.deepEqual(r.ultimoPago, { monto: 41.63, moneda: 'USD' });
    assert.ok(r.ultimoPago.monto <= r.abono.mensual.monto);
    assert.equal(r.fechaUltimoPago, '2027-12-19');
    assert.ok(r.declaraciones.some((d) => /último pago es lo que queda tras los 11 pagos completos: 41\.63/.test(d)));
  });

  it('Visa en 6 meses: 789.50 exacto, 6 pagos, el 2027-06-19', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO, '¿Cuánto debo abonar para salir de la deuda de la Visa en 6 meses?', O));
    assert.deepEqual(r.abono.mensual, { monto: 789.5, moneda: 'USD' });
    assert.equal(r.pagos, 6);
    assert.equal(r.exacto, true);
    assert.equal(r.fechaUltimoPago, '2027-06-19');
  });

  it('Visa in 6 months: lo mismo, en inglés', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO, 'How much do I need to pay to pay off the Visa in 6 months?', O));
    assert.equal(r.idioma, 'en');
    assert.deepEqual(r.abono.mensual, { monto: 789.5, moneda: 'USD' });
    assert.equal(r.pagos, 6);
    assert.equal(r.fechaUltimoPago, '2027-06-19');
  });

  it('Carlos, «how much should I pay … in 10 months»: 150.00 exacto, 10 pagos, el 2027-10-19', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO, 'How much should I pay a month to pay off Carlos in 10 months?', O));
    assert.equal(r.entidad, 'Carlos');
    assert.deepEqual(r.abono.mensual, { monto: 150, moneda: 'USD' });
    assert.equal(r.pagos, 10);
    assert.equal(r.exacto, true);
    assert.equal(r.fechaUltimoPago, '2027-10-19');
  });

  it('Lafise (libro de una sola deuda) en 10 meses: 75.00 exacto, entidad por única del libro', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO_UNA, '¿Cuánto tengo que abonar para salir de mi deuda en 10 meses?', O));
    assert.equal(r.entidad, 'Lafise');
    assert.equal(r.entidadPor, 'unica_del_libro');
    assert.deepEqual(r.abono.mensual, { monto: 75, moneda: 'USD' });
    assert.equal(r.pagos, 10);
    assert.equal(r.fechaUltimoPago, '2027-10-19');
  });
});

describe('la forma inversa: el plazo como mes nombrado', () => {
  it('«para salir en diciembre» con hoy en diciembre: rueda al año siguiente, declarado: 12 pagos de 394.75, el 2027-12-19', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar para salir de la deuda de la Visa en diciembre?', O));
    assert.equal(r.plazo?.origen, 'mes_nombrado');
    assert.equal(r.plazo?.mes, 12);
    assert.equal(r.plazo?.anio, 2027);
    assert.equal(r.plazo?.rueda, true);
    assert.equal(r.pagos, 12);
    assert.deepEqual(r.abono.mensual, { monto: 394.75, moneda: 'USD' });
    assert.equal(r.fechaUltimoPago, '2027-12-19');
    assert.ok(r.declaraciones.some((d) => /rueda al año siguiente, 2027/.test(d)));
  });

  it('«by December», en inglés: lo mismo, con la rueda declarada en inglés', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO, 'How much do I need to pay to pay off the Visa by December?', O));
    assert.equal(r.plazo?.rueda, true);
    assert.equal(r.pagos, 12);
    assert.deepEqual(r.abono.mensual, { monto: 394.75, moneda: 'USD' });
    assert.equal(r.fechaUltimoPago, '2027-12-19');
    assert.ok(r.declaraciones.some((d) => /rolls to the next year, 2027/.test(d)));
  });

  it('mes nombrado sin rueda: con hoy = 2027-01-15, «en marzo» cuenta febrero y marzo: 2 pagos; Carlos sale en 750.00, el 2027-03-15', () => {
    const r = liquidaInv(responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar para terminar de pagarle a Carlos en marzo?', { hoy: '2027-01-15' }));
    assert.equal(r.plazo?.origen, 'mes_nombrado');
    assert.equal(r.plazo?.rueda, false);
    assert.equal(r.pagos, 2);
    assert.deepEqual(r.abono.mensual, { monto: 750, moneda: 'USD' });
    assert.equal(r.primerPago, '2027-02-15');
    assert.equal(r.fechaUltimoPago, '2027-03-15');
  });

  it('mes nombrado con año ya pasado («en diciembre de 2026»): no rueda, falta el plazo', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar para terminar de pagar la Visa en diciembre de 2026?', O), ['plazo']);
    assert.match(f.faltantes[0].detalle, /ya pasó/);
  });
});

describe('la forma inversa: las faltas y las cercas heredadas', () => {
  it('sin plazo: falta el plazo, solo', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar al mes para terminar de pagar la Visa?', O), ['plazo']);
    assert.match(f.faltantes[0].detalle, /no trae el plazo/);
  });

  it('plazo en cero («en 0 meses»): falta el plazo', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar para terminar de pagar la Visa en 0 meses?', O), ['plazo']);
    assert.match(f.faltantes[0].detalle, /es cero/);
  });

  it('la cerca del interés se hereda: la inversa con interés nombrado sale con su motivo', () => {
    const r = responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar para terminar de pagar la Visa en 12 meses, con un interés del 3 %?', O);
    assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
    assert.equal((r as { razon?: string }).razon, 'interes');
  });

  it('la entidad ambigua se hereda: «Mastercard» sola en la inversa → falta la entidad, con las dos', () => {
    const f = faltaDe(responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar para terminar de pagar la Mastercard en 12 meses?', O), ['entidad']);
    assert.match(f.faltantes[0].detalle, /Mastercard Clásica, Mastercard Black/);
  });

  it('la deuda en cero se hereda: Luis en la inversa → ya en cero, con la forma inversa y sin pagos', () => {
    const r = responderLiquidacion(LIBRO, '¿Cuánto tengo que abonar para terminar de pagarle a Luis en 12 meses?', O) as ResultadoYaEnCero;
    assert.equal(r.estado, 'calculado');
    assert.equal(r.veredicto, 'ya_en_cero');
    assert.equal(r.forma, 'liquidacion_inversa');
    assert.equal('pagos' in r, false);
  });
});

describe('la cerca del plazo en la forma directa', () => {
  it('«¿Cuándo termino de pagar la Visa en 12 meses?» (sin marca inversa): el 12 es plazo, no abono: manda el ritmo del libro, 150.00 y 32 pagos', () => {
    const r = responderLiquidacion(LIBRO, '¿Cuándo termino de pagar la Visa en 12 meses?', O) as ResultadoSeLiquida;
    assert.equal(r.estado, 'calculado', JSON.stringify(r));
    assert.equal(r.forma, 'liquidacion');
    assert.equal(r.abono.origen, 'ritmo_del_libro');
    assert.deepEqual(r.abono.mensual, { monto: 150, moneda: 'USD' });
    assert.equal(r.pagos, 32);
    assert.equal(r.fechaUltimoPago, '2029-08-19');
  });
});
