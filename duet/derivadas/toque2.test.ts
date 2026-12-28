// Toque 2 · ley de la casa del 19 dic sobre el borde anual: con ventana de meses completos, el ritmo anual
// es el ritmo mensual por 12; la fórmula de días queda para las ventanas que no son de meses enteros,
// en el mes y en el año. Cada resultado declara qué división usó. Datos 100 % sintéticos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderDerivada as responder } from './derivadas.ts';
import { HOY, LIBRO } from './libro-prueba.ts';
import type { Resultado, ResultadoRitmo } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');
const dictado = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[¿?¡!.,;:]/g, '');

function ritmo(r: Resultado): ResultadoRitmo {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  assert.equal((r as ResultadoRitmo).forma, 'ritmo', JSON.stringify(r));
  return r as ResultadoRitmo;
}

describe('toque 2 · ventana de meses completos: el ritmo anual es el mensual por 12', () => {
  it('el café de la casa: 120 ÷ 3 × 12 = 480.00 al año (es y en, con signos, sin signos y dictado)', () => {
    for (const q of ['¿Cuánto gasto en café al año?', 'How much do I spend on coffee per year?']) {
      for (const v of [q, sinSignos(q), dictado(q)]) {
        const r = ritmo(responder(LIBRO, v, O));
        assert.equal(r.unidad, 'ano');
        assert.equal(r.division, 'meses');
        assert.equal(r.meses, 3);
        assert.deepEqual(r.ritmo, { monto: 480, moneda: 'USD' });
      }
    }
  });

  it('el anual es exactamente el mensual por 12 en la misma ventana', () => {
    const mes = ritmo(responder(LIBRO, '¿Cuánto gasto en café al mes?', O));
    const ano = ritmo(responder(LIBRO, '¿Cuánto gasto en café al año?', O));
    assert.equal(ano.ritmo.monto, mes.ritmo.monto * 12);
  });

  it('el por 12 va sobre el mensual sin redondear: gasolina 140 ÷ 3 × 12 = 560.00, no 46.67 × 12 = 560.04', () => {
    const r = ritmo(responder(LIBRO, '¿Cuál es mi gasto promedio anual en gasolina?', O));
    assert.equal(r.division, 'meses');
    assert.equal(r.ritmo.monto, 560);
  });

  it('los pasos y la declaración muestran la división entre meses por 12', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en café al año?', O));
    assert.equal(r.pasos[1], '120.00 USD ÷ 3 meses × 12 = 480.00 USD por año');
    assert.ok(r.declaraciones.some((d) => /el ritmo anual es el total ÷ 3 × 12, el ritmo mensual por 12 \(ley de la casa, 19 dic\)/.test(d)));
  });

  it('un mes nombrado entero: «en noviembre» → 45 ÷ 1 × 12 = 540.00', () => {
    const r = ritmo(responder(LIBRO, 'How much do I spend on coffee per year in November?', O));
    assert.equal(r.division, 'meses');
    assert.equal(r.meses, 1);
    assert.equal(r.ritmo.monto, 540);
  });
});

describe('toque 2 · ventana que no es de meses enteros: el año sigue la fórmula de días', () => {
  it('«este mes» (19 días): gasolina 100 ÷ 19 × 365 = 1,921.05', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en gasolina al año este mes?', O));
    assert.equal(r.division, 'dias');
    assert.equal(r.meses, undefined);
    assert.equal(r.ritmo.monto, 1921.05);
    assert.ok(r.declaraciones.some((d) => /la ventana no es de meses completos; año = 365 días/.test(d)));
  });

  it('«los últimos 2 meses» no empieza un día 1: fórmula de días también en el año', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en café al año en los últimos 2 meses?', O));
    assert.equal(r.division, 'dias');
  });

  it('el mes con la misma ventana partida sigue igual: fórmula de días (sin cambio del toque 1)', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en gasolina al mes este mes?', O));
    assert.equal(r.division, 'dias');
    assert.equal(r.ritmo.monto, 160.09);
  });
});
