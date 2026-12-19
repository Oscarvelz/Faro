// Las fronteras, en los dos sentidos.
// 1. Las frases de la calculadora y de los hermanos no se reparten aquí; las de la calculadora salen nombrándola.
// 2. Las frases del reparto no dan resultado en la calculadora.
// La segunda mitad necesita duet/calculadora/, que no está en main (vive en su rama sin fusionar, PR 15). Este
// archivo es el único que la toca, y solo por import dinámico en las pruebas: si la carpeta no está, esas pruebas
// se saltan con su motivo. El reparto no importa nada de allí.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { repartir } from './reparto.ts';
import type { Idioma } from './tipos.ts';

const DE_LA_CALCULADORA: [string, Idioma][] = [
  ['¿Cuánto es 2300 entre 4?', 'es'],
  ['¿Cuánto es 900 dividido entre 3?', 'es'],
  ['¿Cuánto es la mitad de 450?', 'es'],
  ['¿Cuánto es el 15 por ciento de 2.300?', 'es'],
  ['What is 900 divided by 3?', 'en'],
  ['What is two thirds of 900?', 'en'],
  ['What is 120 plus 35?', 'en'],
];

describe('frontera · las frases de la calculadora no se reparten: salen nombrándola', () => {
  for (const [q, idioma] of DE_LA_CALCULADORA) {
    it(`«${q}»`, () => {
      const r = repartir(q, idioma);
      assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
      if (r.estado === 'no_reconocida') {
        assert.equal(r.razon, 'sin_reparto');
        assert.equal(r.dueno, 'calculadora');
      }
    });
  }
});

const DE_LOS_HERMANOS: [string, Idioma][] = [
  ['¿Qué parte de lo que gasté fue en comida?', 'es'],
  ['What share of my income goes to rent?', 'en'],
  ['¿Quién me debe más, Carlos o Luis?', 'es'],
  ['Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?', 'es'],
  ['¿Cuándo se me acaba el dinero de la cuenta de ahorro?', 'es'],
];

describe('frontera · las frases de los hermanos no se reparten', () => {
  for (const [q, idioma] of DE_LOS_HERMANOS) {
    it(`«${q}»`, () => {
      const r = repartir(q, idioma);
      assert.notEqual(r.estado, 'repartido', JSON.stringify(r));
    });
  }
});

const DEL_REPARTO: [string, Idioma][] = [
  ['Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?', 'es'],
  ['Repartiendo 500 entre los 4, ¿cuánto toca?', 'es'],
  ['De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí', 'es'],
  ['Split 500 four ways', 'en'],
  ['Out of 900, half for Carlos, a third for Luis, and the rest for me', 'en'],
];

const CALC = join(dirname(fileURLToPath(import.meta.url)), '..', 'calculadora', 'calculadora.ts');
const hay = existsSync(CALC);

describe('frontera · las frases del reparto no dan resultado en la calculadora', () => {
  for (const [q, idioma] of DEL_REPARTO) {
    it(`«${q}»`, { skip: hay ? false : 'duet/calculadora/ no está en este árbol (no está en main); ver LEEME, «Fronteras»' }, async () => {
      const mod = await import(pathToFileURL(CALC).href);
      const r = mod.calcular(q, idioma);
      assert.notEqual(r.estado, 'calculado', JSON.stringify(r));
    });
  }
});
