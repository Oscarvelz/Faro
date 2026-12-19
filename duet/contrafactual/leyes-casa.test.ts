// Pruebas de las respuestas de la casa del 19 dic, aplicadas en la tajada 2:
// «pesos», remesa con dirección y base de la forma 4. Datos sintéticos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderContrafactual as responder } from './contrafactual.ts';
import { HOY, LIBRO } from './libro-prueba.ts';
import type { Linea, Resultado, ResultadoCalculado, ResultadoFaltaDato } from './tipos.ts';

const O = { hoy: HOY };
function calc(r: Resultado): ResultadoCalculado {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  return r as ResultadoCalculado;
}
function falta(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
const datos = (r: ResultadoFaltaDato) => r.faltantes.map((f) => f.dato);

describe('«pesos»: nunca se convierte solo; sin tasa, falta la tasa', () => {
  it('ni con la cuenta en MXN: falta PESOS→MXN; con la tasa dada, calcula', () => {
    const libro: Linea[] = [
      { fecha: '2026-12-01', monto: 5000, moneda: 'MXN', tipo: 'ingreso', cuenta: 'Banco Demo MX' },
      { fecha: '2026-12-02', monto: 700, moneda: 'MXN', tipo: 'gasto', cuenta: 'Banco Demo MX' },
    ];
    const q = 'Si hubiera metido 2300 pesos, ¿cuánto tendría en mi cuenta de Banco Demo MX?';
    const r = falta(responder(libro, q, O));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /PESOS→MXN/);
    const c = calc(responder(libro, q, { hoy: HOY, tasas: [{ de: 'PESOS', a: 'MXN', tasa: 1 }] }));
    assert.deepEqual(c.hipotetica, { monto: 6600, moneda: 'MXN' });
  });

  it('sin cuenta: falta la cuenta, no la moneda', () => {
    const r = falta(responder(LIBRO, 'Si hubiera metido 2300 pesos, ¿cuánto tendría?', O));
    assert.deepEqual(datos(r), ['cuenta']);
  });

  it('forma 1: la cifra queda en PESOS y la real pide su tasa', () => {
    const r = calc(responder(LIBRO, 'Si hubiera guardado 500 pesos al mes, ¿cuánto tendría a fin de mes?', O));
    assert.deepEqual(r.hipotetica, { monto: 500, moneda: 'PESOS' });
    assert.equal(r.real.disponible, false);
    assert.match(r.real.motivo ?? '', /USD→PESOS/);
  });

  it('una tasa dada al revés no se invierte (córdobas)', () => {
    const r = falta(responder(LIBRO, 'Si hubiera metido C$500, ¿cuánto tendría en mi cuenta de Chase?', { hoy: HOY, tasas: [{ de: 'USD', a: 'NIO', tasa: 36 }] }));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /NIO→USD/);
  });
});

describe('remesa: el signo sale de la dirección', () => {
  const base: Linea[] = [{ fecha: '2026-12-01', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase' }];
  const q = 'Si hubiera depositado $100 en mi cuenta de Chase, ¿cuánto tendría hoy?';
  it('recibida suma', () => {
    const r = calc(responder([...base, { fecha: '2026-12-02', monto: 50, moneda: 'USD', tipo: 'remesa_recibida', cuenta: 'Chase' }], q, O));
    assert.deepEqual(r.real.cifra, { monto: 1050, moneda: 'USD' });
  });
  it('enviada resta', () => {
    const r = calc(responder([...base, { fecha: '2026-12-02', monto: 50, moneda: 'USD', tipo: 'remesa_enviada', cuenta: 'Chase' }], q, O));
    assert.deepEqual(r.real.cifra, { monto: 950, moneda: 'USD' });
  });
  it('sin dirección: falta el saldo, no se supone', () => {
    const r = falta(responder([...base, { fecha: '2026-12-02', monto: 50, moneda: 'USD', tipo: 'remesa', cuenta: 'Chase' }], q, O));
    assert.deepEqual(datos(r), ['saldo']);
  });
});

describe('forma 4: la base son solo líneas de ingreso', () => {
  it('ventas y remesas recibidas no entran, y se declara', () => {
    const libro: Linea[] = [
      { fecha: '2026-12-01', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase' },
      { fecha: '2026-12-03', monto: 400, moneda: 'USD', tipo: 'venta', cuenta: 'Chase' },
      { fecha: '2026-12-05', monto: 300, moneda: 'USD', tipo: 'remesa_recibida', cuenta: 'Chase' },
    ];
    const r = calc(responder(libro, 'Si hubiera usado el 10 por ciento de mis ingresos, ¿cuánto hubiera gastado?', O));
    assert.equal(r.supuesto.ingresos, 1000);
    assert.deepEqual(r.hipotetica, { monto: 100, moneda: 'USD' });
    assert.ok(r.declaraciones.some((d) => d.includes('ventas y remesas quedan fuera')));
  });
});
