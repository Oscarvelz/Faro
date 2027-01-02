// Las formas dictadas de la P1, en los dos idiomas, con y sin signos: las cuatro de la nota, y seis más de la misma
// pregunta (sin abono nombrado, con la moneda dicha, con el número en palabras). Cifras de PRONOSTICO.md.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderLiquidacion } from './liquidacion.ts';
import { HOY, LIBRO } from './libro-prueba.ts';
import type { ResultadoSeLiquida } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');

type Esperado = { entidad: string; idioma: 'es' | 'en'; origen: 'frase' | 'ritmo_del_libro'; abono: number; pagos: number; ultimo: number; fecha: string };

const FORMAS: ReadonlyArray<[string, Esperado]> = [
  ['Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?', { entidad: 'Visa', idioma: 'es', origen: 'frase', abono: 200, pagos: 24, ultimo: 137, fecha: '2028-12-19' }],
  ['Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?', { entidad: 'Carlos', idioma: 'es', origen: 'frase', abono: 150, pagos: 10, ultimo: 150, fecha: '2027-10-19' }],
  ['If I pay 200 a month on the Visa, when will it be paid off?', { entidad: 'Visa', idioma: 'en', origen: 'frase', abono: 200, pagos: 24, ultimo: 137, fecha: '2028-12-19' }],
  ['Paying 150 a month, how long until I clear what I owe Carlos?', { entidad: 'Carlos', idioma: 'en', origen: 'frase', abono: 150, pagos: 10, ultimo: 150, fecha: '2027-10-19' }],
  ['¿Cuándo termino de pagar la Visa?', { entidad: 'Visa', idioma: 'es', origen: 'ritmo_del_libro', abono: 150, pagos: 32, ultimo: 87, fecha: '2029-08-19' }],
  ['When will the Visa be paid off?', { entidad: 'Visa', idioma: 'en', origen: 'ritmo_del_libro', abono: 150, pagos: 32, ultimo: 87, fecha: '2029-08-19' }],
  ['¿Cuándo salgo de la deuda con Carlos?', { entidad: 'Carlos', idioma: 'es', origen: 'ritmo_del_libro', abono: 100, pagos: 15, ultimo: 100, fecha: '2028-03-19' }],
  ['How many months until I pay off Carlos?', { entidad: 'Carlos', idioma: 'en', origen: 'ritmo_del_libro', abono: 100, pagos: 15, ultimo: 100, fecha: '2028-03-19' }],
  ['Pagando 200 dólares mensuales a la Visa, ¿en cuántos pagos la liquido?', { entidad: 'Visa', idioma: 'es', origen: 'frase', abono: 200, pagos: 24, ultimo: 137, fecha: '2028-12-19' }],
  ['If I pay two hundred a month on the Visa, when will it be paid off?', { entidad: 'Visa', idioma: 'en', origen: 'frase', abono: 200, pagos: 24, ultimo: 137, fecha: '2028-12-19' }],
];

describe('formas dictadas de la P1, con y sin signos', () => {
  for (const [q, e] of FORMAS) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}» → ${e.pagos} pagos, el último el ${e.fecha}`, () => {
        const r = responderLiquidacion(LIBRO, v, O) as ResultadoSeLiquida;
        assert.equal(r.estado, 'calculado', JSON.stringify(r));
        assert.equal(r.veredicto, 'se_liquida', JSON.stringify(r));
        assert.equal(r.idioma, e.idioma);
        assert.equal(r.entidad, e.entidad);
        assert.equal(r.abono.origen, e.origen);
        assert.equal(r.abono.mensual.monto, e.abono);
        assert.equal(r.pagos, e.pagos);
        assert.equal(r.ultimoPago.monto, e.ultimo);
        assert.equal(r.fechaUltimoPago, e.fecha);
        assert.match(r.resumen, e.idioma === 'es' ? /Sin interés: tu libro no registra interés para esta deuda\./ : /Without interest: your book records no interest for this debt\./);
      });
    }
  }
});
