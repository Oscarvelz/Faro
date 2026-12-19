// Las formas dictadas de la H1, en los dos idiomas, con y sin signos, sobre el libro de prueba (hoy = 2026-12-19).
// Las cinco primeras son las de la nota de la casa; las otras cinco son formas mías, declaradas en el LEEME.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderHorizonte } from './horizonte.ts';
import { HOY, LIBRO } from './libro-prueba.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');

type Esperado = { idioma: 'es' | 'en' } & ({ cuenta: string; fecha: string } | { falta: string });

const DICTADAS: ReadonlyArray<[string, Esperado]> = [
  ['¿Cuándo se me acaba el dinero de la Chase?', { idioma: 'es', cuenta: 'Chase', fecha: '2027-02-05' }],
  ['¿Para cuánto tiempo me alcanza lo de Banpro?', { idioma: 'es', cuenta: 'Banpro', fecha: '2027-02-08' }],
  ['¿Hasta cuándo me alcanza el sueldo?', { idioma: 'es', falta: 'cuenta' }],
  ['How long will the money in my Chase account last?', { idioma: 'en', cuenta: 'Chase', fecha: '2027-02-05' }],
  ['When will my Banpro money run out?', { idioma: 'en', cuenta: 'Banpro', fecha: '2027-02-08' }],
  ['¿Cuántos días me dura lo de Banpro?', { idioma: 'es', cuenta: 'Banpro', fecha: '2027-02-08' }],
  ['¿Cuándo me quedo sin plata en la Chase?', { idioma: 'es', cuenta: 'Chase', fecha: '2027-02-05' }],
  ['How many days will my Chase money last?', { idioma: 'en', cuenta: 'Chase', fecha: '2027-02-05' }],
  ['When do I run out of money in Chase?', { idioma: 'en', cuenta: 'Chase', fecha: '2027-02-05' }],
  ['¿Hasta cuándo me alcanza la plata de BDF?', { idioma: 'es', cuenta: 'BDF', fecha: '2027-09-15' }],
];

describe('formas dictadas · con y sin signos', () => {
  for (const [q, e] of DICTADAS) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = responderHorizonte(LIBRO, v, O);
        assert.equal(r.idioma, e.idioma, JSON.stringify(r));
        if ('falta' in e) {
          assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
          if (r.estado === 'falta_dato') assert.deepEqual(r.faltantes.map((f) => f.dato), [e.falta]);
        } else {
          assert.equal(r.estado, 'calculado', JSON.stringify(r));
          if (r.estado === 'calculado' && r.veredicto === 'se_acaba') {
            assert.equal(r.cuenta, e.cuenta);
            assert.equal(r.fecha, e.fecha);
          } else assert.fail(JSON.stringify(r));
        }
      });
    }
  }
});
