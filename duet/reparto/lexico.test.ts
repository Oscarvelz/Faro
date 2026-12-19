// El léxico del reparto: sus fichas dan las mismas palabras que la lectura copiada (`palabras`), y los nombres
// salen tal como se escribieron. Datos 100 % sintéticos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { palabras } from './cifras.ts';
import { leer, textoOriginal } from './lexico.ts';
import { normalizar } from './texto.ts';
import type { Idioma } from './tipos.ts';

const FRASES: [string, Idioma][] = [
  ['Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?', 'es'],
  ['Reparte 1.200 córdobas entre Ana, Marta, José y yo', 'es'],
  ['De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí', 'es'],
  ['De los 900, el 50 % para Carlos y el resto para mí', 'es'],
  ['Reparto 900 entre los 3 y a cada parte le quito el 10 por ciento', 'es'],
  ['¿Cuánto es el 15 por ciento de 2.300, por favor?', 'es'],
  ['Repartí (lo del sueldo) entre mis hijos.', 'es'],
  ['If I split 900 dollars between Carlos, Luis and me, how much does each get?', 'en'],
  ['Out of 900, half for Carlos, a third for Luis, and the rest for me', 'en'],
  ['Out of 900, 50% for Carlos and the rest for me', 'en'],
  ["Split 900 between Carlos and Luis, then what is 10 per cent of Carlos's share? Please", 'en'],
  ['Split $1,500 among Ana, Marta, Jose, and me', 'en'],
  ['Split 500 twenty-five ways', 'en'],
];

describe('léxico · las fichas dan las mismas palabras que la lectura copiada', () => {
  for (const [q, idioma] of FRASES) {
    it(`«${q}»`, () => {
      const lx = leer(q, idioma);
      assert.equal(lx.n, normalizar(q));
      assert.equal(lx.fiel, true);
      assert.deepEqual(lx.fichas.map((f) => f.w), palabras(normalizar(q), idioma));
    });
  }
});

describe('léxico · la coma y el nombre original', () => {
  it('las comas de la lista se marcan en la ficha que las lleva', () => {
    const lx = leer('Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?', 'es');
    assert.deepEqual(lx.fichas.filter((f) => f.coma).map((f) => f.w), ['carlos', 'yo']);
  });
  it('el nombre sale como se escribió: «José», «mí»', () => {
    const q = 'Reparte 1.200 córdobas entre Ana, Marta, José y yo';
    const lx = leer(q, 'es');
    const i = lx.fichas.findIndex((f) => f.w === 'jose');
    assert.equal(textoOriginal(q, lx, i, i), 'José');
    const q2 = 'De los 900, la mitad para Carlos y el resto para mí';
    const lx2 = leer(q2, 'es');
    assert.equal(textoOriginal(q2, lx2, lx2.fichas.length - 1, lx2.fichas.length - 1), 'mí');
  });
  it('un nombre de varias palabras sale entero: «mi hermana Ana»', () => {
    const q = 'Reparto 900 entre mi hermana Ana y yo';
    const lx = leer(q, 'es');
    const a = lx.fichas.findIndex((f) => f.w === 'mi');
    const b = lx.fichas.findIndex((f) => f.w === 'ana');
    assert.equal(textoOriginal(q, lx, a, b), 'mi hermana Ana');
  });
});
