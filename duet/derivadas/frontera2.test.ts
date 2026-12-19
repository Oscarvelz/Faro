// Tajada 2 · la frontera con los contrafactuales, en los dos sentidos.
// 1. Una frase con supuesto («si hubiera…») sale de derivadas por la puerta de no reconocido, nombrando a los contrafactuales,
//    aunque hable de ritmo o de meta.
// 2. Una frase de ritmo sin supuesto («a este ritmo», «si sigo así») no entra en los contrafactuales.
// La segunda mitad necesita duet/contrafactual/ (no está en main): se importa de forma dinámica solo si está,
// y si no, sus pruebas se saltan con el motivo escrito, como en frontera.test.ts.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { responderDerivada } from './derivadas.ts';
import { HOY, LIBRO_P } from './libro-proyeccion.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');

const CON_SUPUESTO = [
  'Si hubiera ahorrado así desde enero, ¿llegaría a mil dólares para marzo?',
  'If I had kept saving like this, would I reach 1,000 by March?',
  'Si hubiera gastado a este ritmo, ¿cuánto habría gastado en comida en un año?',
  'If I had spent at this rate, how much would I have spent on food in a year?',
];

const PROYECCION = [
  'A este ritmo, ¿cuánto gastaré en comida en un año?',
  'Si sigo así, ¿cuánto gasto en transporte al mes?',
  'At this rate, how much will I spend on food in a year?',
  '¿Llego a mil dólares ahorrados para marzo?',
  'Si sigo ahorrando así, ¿junto los 2.000 para diciembre?',
  'Will I reach 1,000 saved by March?',
];

describe('frontera 2 · el supuesto sale de derivadas nombrando a los contrafactuales', () => {
  for (const q of CON_SUPUESTO) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = responderDerivada(LIBRO_P, v, O);
        assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
        if (r.estado === 'no_reconocida') {
          assert.equal(r.razon, 'supuesto');
          assert.match(r.motivo, /(contrafactuales|counterfactuals)/);
        }
      });
    }
  }
});

describe('frontera 2 · el ritmo sin supuesto sí entra en derivadas (D4 y D5)', () => {
  for (const q of PROYECCION) {
    it(`«${q}»`, () => {
      const r = responderDerivada(LIBRO_P, q, O);
      assert.equal(r.estado, 'calculado', JSON.stringify(r));
      if (r.estado === 'calculado') assert.ok(r.forma === 'proyeccion' || r.forma === 'meta');
    });
  }
});

const AQUI = dirname(fileURLToPath(import.meta.url));
const RUTA_CONTRAFACTUAL = join(AQUI, '..', 'contrafactual', 'contrafactual.ts');
const HAY_CONTRAFACTUAL = existsSync(RUTA_CONTRAFACTUAL);
const MOTIVO = 'duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»';

describe('frontera 2 · el ritmo sin supuesto no entra en los contrafactuales', () => {
  for (const q of PROYECCION) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, { skip: HAY_CONTRAFACTUAL ? false : MOTIVO }, async () => {
        const mod = await import(pathToFileURL(RUTA_CONTRAFACTUAL).href);
        const r = mod.responderContrafactual(LIBRO_P, v, O);
        assert.equal(r.estado, 'no_es_contrafactual', JSON.stringify(r));
      });
    }
  }
});
