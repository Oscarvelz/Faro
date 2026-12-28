// La frontera con los contrafactuales, en los dos sentidos.
// 1. Una frase de «si hubiera…» (o «si no hubiera…», «si dejo de…») no es de este módulo: sale por su puerta de no reconocido.
// 2. Una frase de ritmo, parte o diferencia sin «si» no entra en el módulo de contrafactuales.
// La segunda mitad necesita duet/contrafactual/, que no está en main (vive en las ramas duet/contrafactual-v1…v3).
// Este archivo es el único que lo toca, y solo por import dinámico en las pruebas: si la carpeta no está,
// esas pruebas se saltan con su motivo. El módulo de derivadas no importa nada de allí (ver cercas.test.ts y el LEEME).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { responderDerivada } from './derivadas.ts';
import { HOY, LIBRO } from './libro-prueba.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');

const CONTRAFACTUALES = [
  'Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?',
  'If I had saved $50 a month since January, how much would I have?',
  'Si no hubiera gastado en café en noviembre, ¿cuánto tendría?',
  "If I hadn't spent on coffee in November, how much would I have?",
  'Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?',
  'If I stop spending on coffee, how much would I save in three months?',
  // Frases de contrafactual con forma de ritmo o de diferencia: el supuesto manda.
  'Si hubiera gastado 10 dólares menos por semana en café, ¿cuánto tendría?',
  'If I had spent $10 less per week on coffee, how much more would I have than last month?',
];

const DERIVADAS = [
  '¿Cuánto gasto en café por semana?',
  '¿Cuál es mi gasto promedio al mes en gasolina?',
  'How much do I spend on groceries per week?',
  "What's my average monthly spend on gas?",
  '¿Qué porcentaje de mi ingreso se va en la renta?',
  '¿Qué parte de lo que gasté fue en comida?',
  'What share of my income goes to rent?',
  'What percentage of my spending is food?',
  '¿Cuánto más gasté en gasolina este mes que el mes pasado?',
  '¿Cuánto menos entró en noviembre que en octubre?',
  'How much more did I spend on gas this month than last month?',
];

describe('frontera · «si hubiera» sale de derivadas por la puerta de no reconocido', () => {
  for (const q of CONTRAFACTUALES) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = responderDerivada(LIBRO, v, O);
        assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
        if (r.estado === 'no_reconocida') assert.equal(r.razon, 'supuesto');
      });
    }
  }
});

describe('frontera · las frases de derivadas sí entran en derivadas', () => {
  for (const q of DERIVADAS) {
    it(`«${q}»`, () => {
      const r = responderDerivada(LIBRO, q, O);
      assert.notEqual(r.estado, 'no_reconocida', JSON.stringify(r));
    });
  }
});

const AQUI = dirname(fileURLToPath(import.meta.url));
const RUTA_CONTRAFACTUAL = join(AQUI, '..', 'contrafactual', 'contrafactual.ts');
const HAY_CONTRAFACTUAL = existsSync(RUTA_CONTRAFACTUAL);
const MOTIVO = 'duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»';

describe('frontera · una frase de ritmo sin «si» no entra en los contrafactuales', () => {
  for (const q of DERIVADAS) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, { skip: HAY_CONTRAFACTUAL ? false : MOTIVO }, async () => {
        const mod = await import(pathToFileURL(RUTA_CONTRAFACTUAL).href);
        const r = mod.responderContrafactual(LIBRO, v, O);
        assert.equal(r.estado, 'no_es_contrafactual', JSON.stringify(r));
      });
    }
  }
});
