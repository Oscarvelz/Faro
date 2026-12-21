import type { CasoSembrado } from './tipos.ts';

/**
 * Los dos casos que faltaban en la medida de la v1, sembrados
 * por decisión del comandante el 2026-12-21.
 *
 * En la v1, 22 de 24 fallos cayeron en algún banco y dos se
 * escaparon sin que ningún lector estuviera roto: RA-3 y MO-4
 * rompían conductas verdaderas de sus contratos que ninguna
 * suite fijaba. Estos dos casos fijan esas dos conductas. Cada
 * caso se verificó a mano contra el lector cerrado antes de
 * sembrarse: pasa sobre el lector sin mutar y cae sobre el
 * mutante de su fallo.
 */
export const CASOS_SEMBRADOS: readonly CasoSembrado[] = [
  {
    id: 'RA-3',
    lector: 'rangos',
    archivo: 'caso-cola.test.ts',
    fija: 'El intervalo no se lee con cola: el fragmento entero casa con la forma, y lo que sobra tras el intervalo lo deja en nulo.',
    contenido: `import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { leerRango } from './index.ts';

// Caso sembrado por la v2 de errores sembrados: fija la cola
// tras el intervalo, la conducta que el fallo RA-3 rompe.
describe('caso sembrado RA-3 · la cola tras el intervalo', () => {
  test('el intervalo con cola no se lee, en los dos idiomas', () => {
    assert.equal(leerRango('entre 100 y 200 dólares de gasolina', 'es'), null);
    assert.equal(leerRango('between 100 and 200 dollars for gas', 'en'), null);
  });

  test('el control limpio sigue leyendo el intervalo', () => {
    assert.deepEqual(leerRango('entre 100 y 200 dólares', 'es'), { desde: 100, hasta: 200, moneda: 'USD' });
    assert.deepEqual(leerRango('between 100 and 200 dollars', 'en'), { desde: 100, hasta: 200, moneda: 'USD' });
  });
});
`,
  },
  {
    id: 'MO-4',
    lector: 'modalidad',
    archivo: 'caso-ancla.test.ts',
    fija: 'El ancla pasada vale en cualquier posición: «ayer» al final sostiene el pasado aunque ningún verbo del censo abra el fragmento.',
    contenido: `import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { leerModalidad } from './index.ts';

// Caso sembrado por la v2 de errores sembrados: fija el ancla
// pasada al final del fragmento, la conducta que el fallo
// MO-4 rompe. «Llegó» no es verbo del censo de pasados: el
// ancla carga el pasado sola.
describe('caso sembrado MO-4 · el ancla pasada al final', () => {
  test('el ancla al final sostiene el pasado sin verbo del censo', () => {
    assert.equal(leerModalidad('el regalo llegó ayer', 'es'), 'pasado');
    assert.equal(leerModalidad('la carta llegó ayer', 'es'), 'pasado');
  });

  test('el control con el ancla en apertura sigue en pasado', () => {
    assert.equal(leerModalidad('ayer llegó el regalo', 'es'), 'pasado');
  });
});
`,
  },
];
