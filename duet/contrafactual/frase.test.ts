// Pruebas de las piezas de lectura (frase y fechas). Datos sintéticos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { contarCuotas } from './contrafactual.ts';
import { lunesDe, sumarMeses } from './fechas.ts';
import { leerHoras, leerMontos, leerNumero, leerPeriodo, leerPorcentaje, normalizar } from './frase.ts';

describe('números y montos', () => {
  it('formatos de número', () => {
    assert.equal(leerNumero('2300'), 2300);
    assert.equal(leerNumero('2,300'), 2300);
    assert.equal(leerNumero('2.300'), 2300);
    assert.equal(leerNumero('1,500.50'), 1500.5);
    assert.equal(leerNumero('1.500,50'), 1500.5);
    assert.equal(leerNumero('12,5'), 12.5);
  });

  it('monedas', () => {
    const m = (s: string) => leerMontos(normalizar(s)).map((x) => [x.monto, x.moneda, x.porHora]);
    assert.deepEqual(m('$15 dólares la hora'), [[15, 'USD', true]]);
    assert.deepEqual(m('C$ 1,200 al mes'), [[1200, 'NIO', false]]);
    assert.deepEqual(m('2300 pesos'), [[2300, 'PESOS', false]]);
    assert.deepEqual(m('$20/hr'), [[20, 'USD', true]]);
    assert.deepEqual(m('50 mensual'), [[50, null, false]]);
    assert.deepEqual(m('el 15 por ciento y 10 horas en 3 meses'), []);
  });

  it('porcentaje y horas', () => {
    assert.equal(leerPorcentaje(normalizar('el 15 por ciento')), 15);
    assert.equal(leerPorcentaje(normalizar('12.5%')), 12.5);
    assert.deepEqual(leerHoras(normalizar('ocho horas extra')), { horas: 8, porUnidad: null });
    assert.deepEqual(leerHoras(normalizar('$15 la hora')), { horas: null, porUnidad: null });
    assert.deepEqual(leerHoras(normalizar('2 hours a day')), { horas: 2, porUnidad: 'a day' });
  });
});

describe('fechas y periodos', () => {
  it('la semana va de lunes a domingo', () => {
    assert.equal(lunesDe('2026-12-19'), '2026-12-14');
    assert.equal(lunesDe('2026-12-14'), '2026-12-14');
    assert.equal(lunesDe('2026-12-20'), '2026-12-14');
  });

  it('sumar meses recorta al último día', () => {
    assert.equal(sumarMeses('2026-01-31', 1), '2026-02-28');
    assert.equal(sumarMeses('2026-12-15', -1), '2026-11-15');
  });

  it('periodos de la frase', () => {
    const p = (s: string) => leerPeriodo(normalizar(s), '2026-12-19');
    assert.deepEqual(p('la semana pasada').rango, { desde: '2026-12-07', hasta: '2026-12-13', texto: 'la semana pasada' });
    assert.deepEqual(p('a fin de mes').rango?.hasta, '2026-12-31');
    assert.deepEqual(p('last month').rango, { desde: '2026-11-01', hasta: '2026-11-30', texto: 'last month' });
    assert.deepEqual(p('desde marzo').rango?.desde, '2026-03-01');
    assert.deepEqual(leerPeriodo(normalizar('since march'), '2026-02-10').rango?.desde, '2025-03-01');
    assert.deepEqual(p('los últimos 3 meses').rango?.desde, '2026-09-20');
    assert.equal(p('hasta ahora').rango, null);
    assert.equal(p('hasta ahora').hastaHoy, true);
    assert.equal(p('la vez pasada').vezPasada, true);
  });

  it('cuotas', () => {
    assert.equal(contarCuotas('2026-12-01', '2026-12-31', 'mensual'), 1);
    assert.equal(contarCuotas('2026-01-01', '2026-12-19', 'mensual'), 12);
    assert.equal(contarCuotas('2026-11-01', '2026-11-30', 'semanal'), 5);
    assert.equal(contarCuotas('2026-11-01', '2026-11-30', 'quincenal'), 2);
    assert.equal(contarCuotas('2026-12-01', '2026-12-19', 'diaria'), 19);
    assert.equal(contarCuotas('2026-12-19', '2026-12-01', 'diaria'), 0);
  });
});
