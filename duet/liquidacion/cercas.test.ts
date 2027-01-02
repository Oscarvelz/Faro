// Las cercas del módulo: la tasa de interés nombrada sale con su motivo; el contrafactual sale a los contrafactuales;
// la frase sin la marca de la liquidación sale sin marca. Con y sin signos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderLiquidacion } from './liquidacion.ts';
import { HOY, LIBRO } from './libro-prueba.ts';
import type { Resultado, ResultadoNoReconocido } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');

function fuera(r: Resultado, razon: string): ResultadoNoReconocido {
  assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
  assert.equal((r as ResultadoNoReconocido).razon, razon, JSON.stringify(r));
  return r as ResultadoNoReconocido;
}

const INTERES = [
  'Si abono 200 al mes a la Visa con un interés del 3% mensual, ¿cuándo termino de pagarla?',
  'If I pay 200 a month on the Visa at 24% APR, when will it be paid off?',
  'Abonando 200 al mes a la Visa, con su tasa de interés, ¿cuándo termino de pagarla?',
  'Paying 150 a month with interest, how long until I clear what I owe Carlos?',
];

describe('la cerca del interés: la tasa nombrada sale con su motivo', () => {
  for (const f of INTERES) {
    for (const frase of [f, sinSignos(f)]) {
      it(frase, () => {
        const r = fuera(responderLiquidacion(LIBRO, frase, O), 'interes');
        assert.match(r.motivo, /(no está en el contrato de esta pieza|is not in this piece's contract)/);
        assert.match(r.motivo, /(fabricar|fabricating)/);
      });
    }
  }
});

describe('el contrafactual sale a los contrafactuales', () => {
  for (const frase of [
    'Si hubiera abonado 200 al mes a la Visa, ¿ya habría terminado de pagarla?',
    'If I had paid 200 a month, would the Visa be paid off by now?',
  ]) {
    it(frase, () => {
      const r = fuera(responderLiquidacion(LIBRO, frase, O), 'supuesto');
      assert.match(r.motivo, /(contrafactuales|counterfactuals)/);
    });
  }
});

describe('sin la marca de la liquidación, la frase sale', () => {
  for (const frase of ['¿Cuánto le debo a Carlos?', 'How much do I owe on the Visa?']) {
    it(frase, () => {
      fuera(responderLiquidacion(LIBRO, frase, O), 'sin_marca');
    });
  }
});
