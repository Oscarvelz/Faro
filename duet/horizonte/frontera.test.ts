// La frontera con la D4 de las derivadas, en los dos sentidos.
// La marca que manda es la pregunta por el fin del saldo («cuándo se acaba», «para cuánto alcanza», «hasta cuándo»,
// «how long will it last», «when does it run out»). La D4 proyecta una cifra a una fecha; el horizonte da la fecha en que
// una cifra se acaba.
// 1. En este módulo: la frase de la D4 sale por la puerta de no reconocido nombrando a la D4; la frase de horizonte que
//    también trae «a este ritmo» se queda aquí.
// 2. En las derivadas: las frases de horizonte no salen calculadas, y las de la D4 sí entran en su forma. Esta mitad
//    necesita duet/derivadas/ (no está en main): se importa de forma dinámica solo si está, y si no, sus pruebas se
//    saltan con el motivo escrito, como en los módulos hermanos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { responderHorizonte } from './horizonte.ts';
import { HOY, LIBRO } from './libro-prueba.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');

const D4 = [
  '¿Cuánto tendré en la Chase en marzo?',
  'A este ritmo, ¿cuánto me queda en la Chase para fin de mes?',
  'How much will I have in my Chase account by March?',
  'At this rate, how much will I spend on food in a year?',
];

const SIN_MARCA = ['¿Cuánto gasto en café por semana?'];

const HORIZONTE_CON_RITMO: ReadonlyArray<[string, string, string]> = [
  ['A este ritmo, ¿cuándo se me acaba lo de la Chase?', 'Chase', '2027-02-05'],
  ['Si sigo así, ¿hasta cuándo me alcanza lo de Banpro?', 'Banpro', '2027-02-08'],
  ['At this rate, when will my Chase money run out?', 'Chase', '2027-02-05'],
];

describe('frontera · la D4 sale del horizonte nombrando a la D4', () => {
  for (const q of D4) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = responderHorizonte(LIBRO, v, O);
        assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
        if (r.estado === 'no_reconocida') {
          assert.equal(r.razon, 'proyeccion_d4');
          assert.match(r.motivo, /D4/);
        }
      });
    }
  }
  for (const q of SIN_MARCA) {
    for (const v of [q, sinSignos(q)]) {
      it(`sin la marca del fin: «${v}»`, () => {
        const r = responderHorizonte(LIBRO, v, O);
        assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
        if (r.estado === 'no_reconocida') assert.equal(r.razon, 'sin_marca');
      });
    }
  }
});

describe('frontera · el horizonte con «a este ritmo» se queda en el horizonte', () => {
  for (const [q, cuenta, fecha] of HORIZONTE_CON_RITMO) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = responderHorizonte(LIBRO, v, O);
        assert.equal(r.estado, 'calculado', JSON.stringify(r));
        if (r.estado === 'calculado' && r.veredicto === 'se_acaba') {
          assert.equal(r.cuenta, cuenta);
          assert.equal(r.fecha, fecha);
        } else assert.fail(JSON.stringify(r));
      });
    }
  }
});

// ---------------------------------------------------------------- la otra mitad: en las derivadas

const AQUI = dirname(fileURLToPath(import.meta.url));
const DERIVADAS = join(AQUI, '..', 'derivadas', 'derivadas.ts');
const HAY_DERIVADAS = existsSync(DERIVADAS);
const SALTO = HAY_DERIVADAS ? false : 'duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad';

type Derivada = (libro: unknown, pregunta: string, opciones: { hoy: string }) => { estado: string; forma?: string };
async function derivada(): Promise<Derivada> {
  const m = (await import(pathToFileURL(DERIVADAS).href)) as { responderDerivada: Derivada };
  return m.responderDerivada;
}

const H1_DICTADAS = [
  '¿Cuándo se me acaba el dinero de la Chase?',
  '¿Para cuánto tiempo me alcanza lo de Banpro?',
  '¿Hasta cuándo me alcanza el sueldo?',
  'How long will the money in my Chase account last?',
  'When will my Banpro money run out?',
];

const D4_EN_DERIVADAS = ['A este ritmo, ¿cuánto gastaré en comida en un año?', 'At this rate, how much will I spend on food in a year?'];

describe('frontera · en las derivadas, las frases de horizonte no salen calculadas', () => {
  for (const q of H1_DICTADAS) {
    it(`«${q}»`, { skip: SALTO }, async () => {
      const r = (await derivada())(LIBRO, q, O);
      assert.notEqual(r.estado, 'calculado', JSON.stringify(r));
    });
  }
  it('solape: «A este ritmo, ¿cuándo se me acaba lo de la Chase?» no sale calculado en las derivadas', { skip: SALTO }, async () => {
    const r = (await derivada())(LIBRO, 'A este ritmo, ¿cuándo se me acaba lo de la Chase?', O);
    assert.notEqual(r.estado, 'calculado', JSON.stringify(r));
  });
});

describe('frontera · en las derivadas, las frases de la D4 entran en su forma', () => {
  for (const q of D4_EN_DERIVADAS) {
    it(`«${q}»`, { skip: SALTO }, async () => {
      const r = (await derivada())(LIBRO, q, O);
      assert.notEqual(r.estado, 'no_reconocida', JSON.stringify(r));
      assert.ok(r.forma === 'proyeccion' || r.forma === 'meta', JSON.stringify(r));
    });
  }
});
