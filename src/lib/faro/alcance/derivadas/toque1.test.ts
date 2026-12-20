// Toque 1 · ley de la casa del 19 dic sobre el hueco 1 (días del mes):
// ventana de meses completos → ritmo mensual = total ÷ meses; cualquier otra ventana → fórmula de días
// (mes = 365/12, año = 365). Cada resultado declara qué división usó. Datos 100 % sintéticos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderDerivada as responder } from './derivadas.ts';
import { mesesCompletos } from './ritmo.ts';
import { HOY, LIBRO } from './libro-prueba.ts';
import type { Resultado, ResultadoRitmo } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');

function ritmo(r: Resultado): ResultadoRitmo {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  assert.equal((r as ResultadoRitmo).forma, 'ritmo', JSON.stringify(r));
  return r as ResultadoRitmo;
}

describe('toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses', () => {
  it('el café de la casa: 120 ÷ 3 = 40.00 al mes, la misma cifra que el cese de los contrafactuales (es y en, con y sin signos)', () => {
    for (const q of ['¿Cuánto gasto en café al mes?', 'How much do I spend on coffee per month?']) {
      for (const v of [q, sinSignos(q)]) {
        const r = ritmo(responder(LIBRO, v, O));
        assert.equal(r.division, 'meses');
        assert.equal(r.meses, 3);
        assert.deepEqual(r.ritmo, { monto: 40, moneda: 'USD' });
        assert.equal(r.total.ventana.origen, 'tres_meses_por_omision');
      }
    }
  });

  it('los pasos muestran la división entre meses', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en café al mes?', O));
    assert.equal(r.pasos[1], '120.00 USD ÷ 3 meses = 40.00 USD por mes');
  });

  it('un mes nombrado entero: «en noviembre» → 45 ÷ 1', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en café al mes en noviembre?', O));
    assert.equal(r.division, 'meses');
    assert.equal(r.meses, 1);
    assert.equal(r.ritmo.monto, 45);
  });

  it('«el mes pasado» es un mes completo: gasolina 80 ÷ 1', () => {
    const r = ritmo(responder(LIBRO, "What's my average monthly spend on gas last month?", O));
    assert.equal(r.division, 'meses');
    assert.equal(r.ritmo.monto, 80);
  });
});

describe('toque 1 · cualquier otra ventana: manda la fórmula de días', () => {
  it('«este mes» no es mes completo: gasolina 100 ÷ 19 × 30.4167 = 160.09', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en gasolina al mes este mes?', O));
    assert.equal(r.division, 'dias');
    assert.equal(r.meses, undefined);
    assert.equal(r.ritmo.monto, 160.09);
    assert.ok(r.declaraciones.some((d) => /División por días: total ÷ 19 días de la ventana × 365\/12 = 30\.4167/.test(d)));
  });

  it('«en diciembre» recortado en hoy deja de ser mes completo', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en gasolina al mes en diciembre?', O));
    assert.equal(r.division, 'dias');
    assert.equal(r.total.ventana.hasta, HOY);
  });

  it('«los últimos 2 meses» no empieza un día 1: fórmula de días', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en café al mes en los últimos 2 meses?', O));
    assert.equal(r.division, 'dias');
  });

  it('semana con ventana de meses completos sigue con la fórmula de días, y lo declara', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en café por semana?', O));
    assert.equal(r.division, 'dias');
    assert.equal(r.ritmo.monto, 9.23);
    assert.ok(r.declaraciones.some((d) => /^División por días: total ÷ 91 días de la ventana × 7 días por semana\.$/.test(d)));
  });

  // TOQUE 2 (ley de la casa, 19 dic): prueba reescrita y renombrada. Antes esperaba la fórmula de días para el
  // año con ventana de meses completos (división 'dias', 481.32, «year = 365 days»); con la ley, el anual es el mensual × 12.
  it('año con ventana de meses completos: el mensual por 12 (toque 2)', () => {
    const r = ritmo(responder(LIBRO, 'How much do I spend on coffee per year?', O));
    assert.equal(r.division, 'meses');
    assert.equal(r.ritmo.monto, 480);
    assert.ok(r.declaraciones.some((d) => /the monthly rate times 12 \(house law, Dec 19\)/.test(d)));
  });
});

describe('toque 1 · cada ritmo declara su división', () => {
  const frases = [
    '¿Cuánto gasto en café al mes?',
    '¿Cuánto gasto en café por semana?',
    '¿Cuánto gasto en café al día?',
    '¿Cuánto gasto en café al año?',
    '¿Cuánto gasto en gasolina al mes este mes?',
    'What is my average monthly spend on gas?',
  ];
  for (const q of frases) {
    it(`«${q}»`, () => {
      const r = ritmo(responder(LIBRO, q, O));
      assert.ok(['meses', 'dias'].includes(r.division));
      const n = r.declaraciones.filter((d) => /^(División por (meses|días)|Division by (months|days))/.test(d)).length;
      assert.equal(n, 1);
    });
  }
});

describe('toque 1 · mesesCompletos', () => {
  it('cuenta meses de calendario solo si la ventana empieza un día 1 y termina a fin de mes', () => {
    assert.equal(mesesCompletos('2026-09-01', '2026-11-30'), 3);
    assert.equal(mesesCompletos('2026-11-01', '2026-11-30'), 1);
    assert.equal(mesesCompletos('2025-01-01', '2025-12-31'), 12);
    assert.equal(mesesCompletos('2025-11-01', '2026-02-28'), 4);
    assert.equal(mesesCompletos('2026-12-01', '2026-12-19'), null);
    assert.equal(mesesCompletos('2026-10-20', '2026-12-19'), null);
    assert.equal(mesesCompletos('2026-09-02', '2026-11-30'), null);
  });
});
