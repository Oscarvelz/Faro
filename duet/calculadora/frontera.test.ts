// Las fronteras con los módulos hermanos, en los dos sentidos.
// 1. Las frases de los hermanos (derivadas, contrafactuales, comparaciones) no se calculan aquí.
// 2. Las frases de la calculadora no se calculan en los hermanos.
// La segunda mitad necesita duet/derivadas/, duet/contrafactual/ y duet/comparaciones/, que no están en main
// (viven en sus ramas sin fusionar). Este archivo es el único que los toca, y solo por import dinámico en las
// pruebas: si la carpeta no está, esas pruebas se saltan con su motivo. La calculadora no importa nada de allí.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { calcular } from './calculadora.ts';
import type { Idioma } from './tipos.ts';

const HERMANAS: [string, Idioma][] = [
  // derivadas
  ['¿Cuánto gasto en café por semana?', 'es'],
  ['A este ritmo, ¿cuánto gastaré en comida en un año?', 'es'],
  ['¿Llego a mil dólares para marzo?', 'es'],
  ['¿Qué parte de lo que gasté fue en comida?', 'es'],
  ['¿Cuánto más gasté en gasolina este mes que el mes pasado?', 'es'],
  ['How much do I spend on groceries per week?', 'en'],
  ['What share of my income goes to rent?', 'en'],
  // contrafactuales
  ['Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?', 'es'],
  ['Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?', 'es'],
  ["If I hadn't spent on coffee in November, how much would I have?", 'en'],
  // comparaciones
  ['¿Gasté más en comida o en transporte este mes?', 'es'],
  ['¿Quién me debe más, Carlos o Luis?', 'es'],
  ['Did I spend more on food or on transport this month?', 'en'],
];

describe('frontera · las frases de los hermanos no se calculan en la calculadora', () => {
  for (const [q, idioma] of HERMANAS) {
    it(`«${q}»`, () => {
      const r = calcular(q, idioma);
      assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
    });
  }
});

const CALCULADORA: [string, Idioma][] = [
  ['¿Cuánto es el 15 por ciento de 2.300?', 'es'],
  ['¿Cuánto es la mitad de 450?', 'es'],
  ['¿Cuánto es 2300 entre 4?', 'es'],
  ['What is 20 percent of 450?', 'en'],
  ['What is two thirds of 900?', 'en'],
  ['What is 120 plus 35?', 'en'],
];

const AQUI = dirname(fileURLToPath(import.meta.url));
const LIBRO = [
  { fecha: '2026-11-03', monto: 1200, moneda: 'USD', tipo: 'ingreso', nota: 'sueldo' },
  { fecha: '2026-11-05', monto: 45, moneda: 'USD', tipo: 'gasto', nota: 'café' },
  { fecha: '2026-11-20', monto: 80, moneda: 'USD', tipo: 'gasto', nota: 'comida' },
];
const O = { hoy: '2026-12-19' };

const HERMANOS: [string, string, string, string[]][] = [
  ['derivadas', join(AQUI, '..', 'derivadas', 'derivadas.ts'), 'responderDerivada', ['calculado']],
  ['contrafactual', join(AQUI, '..', 'contrafactual', 'contrafactual.ts'), 'responderContrafactual', ['calculado']],
  ['comparaciones', join(AQUI, '..', 'comparaciones', 'comparaciones.ts'), 'responderComparacion', ['comparado']],
];

for (const [nombre, ruta, fn, estadosConCifra] of HERMANOS) {
  const hay = existsSync(ruta);
  describe(`frontera · las frases de la calculadora no dan cifra en ${nombre}`, () => {
    for (const [q] of CALCULADORA) {
      it(`«${q}»`, { skip: hay ? false : `duet/${nombre}/ no está en este árbol (no está en main); ver LEEME, «Fronteras»` }, async () => {
        const mod = await import(pathToFileURL(ruta).href);
        const r = mod[fn](LIBRO, q, O);
        assert.ok(!estadosConCifra.includes(r.estado), JSON.stringify(r));
      });
    }
  });
}
