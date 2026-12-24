// Las fronteras con los módulos hermanos, en los dos sentidos.
// 1. Un mismo frente en dos periodos es la forma D3 de las derivadas: sale por la puerta de no reconocido, nombrándolas.
// 2. Un supuesto («si hubiera…», «si dejo de…», «if I had…») es de los contrafactuales: sale por la misma puerta.
// 3. Las frases de comparación sí entran aquí.
// La segunda mitad (lo que hacen las derivadas y los contrafactuales con estas frases) necesita duet/derivadas/ y
// duet/contrafactual/, que no están en main (viven en las ramas duet/derivadas-v1 y duet/contrafactual-v1…v3).
// Este archivo es el único que los toca, y solo por import dinámico en las pruebas: si la carpeta no está, esas pruebas
// se saltan con su motivo. El módulo no importa nada de allí (ver cercas.test.ts y el LEEME).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { responderComparacion } from './comparaciones.ts';
import { HOY, LIBRO } from './libro-prueba.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');
const AQUI = dirname(fileURLToPath(import.meta.url));

/** Un frente, dos periodos. */
const DOS_PERIODOS = [
  '¿Gasté más en comida este mes o el mes pasado?',
  'Did I spend more on food this month or last month?',
  '¿Gasté más en comida en noviembre que en octubre?',
  'Did I spend more on food in November than in October?',
  '¿Gasté más este mes o el pasado?',
  '¿Cuánto más gasté en gasolina este mes que el mes pasado?',
  'How much more did I spend on gas this month than last month?',
];
/** Las dos últimas traen «cuánto más / how much more»: la marca con que las derivadas reconocen la D3. */
const D3_CON_MARCA = DOS_PERIODOS.slice(5);
const D3_SIN_MARCA = DOS_PERIODOS.slice(0, 5);

const SUPUESTOS = [
  'Si hubiera gastado menos en comida, ¿tendría más que en transporte?',
  'If I had spent less on food, would I have more than on gas?',
  'Si no hubiera prestado a Carlos, ¿tendría más en Chase?',
  "If I hadn't lent Carlos 300 dollars, would I have more in Chase?",
  'Si dejo de gastar en comida, ¿ahorraría más que en transporte?',
  'If I stop spending on food, would I save more than on gas?',
];

const COMPARACIONES = [
  '¿Gasté más en comida o en transporte?',
  '¿Entró más por el sueldo o por las ventas?',
  'Did I spend more on food or on gas?',
  'Did more come in from my salary or from sales?',
  '¿Quién me debe más, Carlos o Luis?',
  '¿A quién le presté más, a Ana o a Pedro?',
  'Who owes me more, Carlos or Luis?',
  'Who did I lend more to, Ana or Pedro?',
  '¿Tengo más en Chase o en Banpro?',
  '¿Cuál tarjeta debo más, la Visa o la Mastercard?',
  'Do I have more in Chase or in Banpro?',
  'Which card do I owe more on, the Visa or the Mastercard?',
];

describe('frontera · un frente en dos periodos sale por la puerta de no reconocido, nombrando a las derivadas', () => {
  for (const q of DOS_PERIODOS) {
    for (const v of [...new Set([q, sinSignos(q)])]) {
      it(`«${v}»`, () => {
        const r = responderComparacion(LIBRO, v, O);
        assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
        if (r.estado === 'no_reconocida') {
          assert.equal(r.razon, 'derivadas');
          assert.equal(r.modulo, 'derivadas');
          assert.match(r.motivo, /derivadas|derivatives/);
        }
      });
    }
  }
});

describe('frontera · un supuesto sale por la puerta de no reconocido, nombrando a los contrafactuales', () => {
  for (const q of SUPUESTOS) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = responderComparacion(LIBRO, v, O);
        assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
        if (r.estado === 'no_reconocida') {
          assert.equal(r.razon, 'supuesto');
          assert.equal(r.modulo, 'contrafactual');
        }
      });
    }
  }
});

describe('frontera · las frases de comparación sí entran aquí', () => {
  for (const q of COMPARACIONES) {
    it(`«${q}»`, () => {
      assert.equal(responderComparacion(LIBRO, q, O).estado, 'comparado');
    });
  }
  it('«cuánto más X que Y» con dos frentes y sin periodos entra aquí como C1 (ver LEEME, «La frontera»)', () => {
    for (const q of ['¿Cuánto más gasté en comida que en transporte?', 'How much more did I spend on food than on gas?']) {
      const r = responderComparacion(LIBRO, q, O);
      assert.equal(r.estado, 'comparado');
      if (r.estado === 'comparado') assert.equal(r.forma, 'frentes');
    }
  });
});

// ---------------------------------------------------------------- los módulos hermanos (import dinámico, solo si están)

const RUTA_DERIVADAS = join(AQUI, '..', 'derivadas', 'derivadas.ts');
const RUTA_CONTRAFACTUAL = join(AQUI, '..', 'contrafactual', 'contrafactual.ts');
const SIN_DERIVADAS = existsSync(RUTA_DERIVADAS) ? false : 'duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»';
const SIN_CONTRAFACTUAL = existsSync(RUTA_CONTRAFACTUAL) ? false : 'duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»';

type Responder = (libro: unknown, frase: string, opciones: { hoy: string }) => { estado: string; forma?: string; razon?: string };
async function cargar(ruta: string, nombre: string): Promise<Responder> {
  const m = (await import(pathToFileURL(ruta).href)) as Record<string, Responder>;
  return m[nombre];
}

describe('frontera · las comparaciones no entran en las derivadas', () => {
  for (const q of COMPARACIONES) {
    it(`«${q}»`, { skip: SIN_DERIVADAS }, async () => {
      const derivada = await cargar(RUTA_DERIVADAS, 'responderDerivada');
      const r = derivada(LIBRO, q, O);
      assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
    });
  }
});

describe('frontera · las derivadas toman la D3 que este módulo les manda', () => {
  for (const q of D3_CON_MARCA) {
    it(`«${q}»`, { skip: SIN_DERIVADAS }, async () => {
      const derivada = await cargar(RUTA_DERIVADAS, 'responderDerivada');
      const r = derivada(LIBRO, q, O);
      assert.equal(r.forma, 'diferencia', JSON.stringify(r));
    });
  }
  // Hueco entre los dos módulos, no defecto de este: sin «cuánto más», las derivadas (rama duet/derivadas-v1) no reconocen la D3.
  // Quedan como pruebas «todo»: corren, se ven, y no cuentan como falla. Ver LEEME, «La frontera».
  for (const q of D3_SIN_MARCA) {
    it(`«${q}»`, { skip: SIN_DERIVADAS, todo: 'hueco entre módulos: las derivadas no reconocen la D3 sin «cuánto más»' }, async () => {
      const derivada = await cargar(RUTA_DERIVADAS, 'responderDerivada');
      const r = derivada(LIBRO, q, O);
      assert.equal(r.forma, 'diferencia', JSON.stringify(r));
    });
  }
});

describe('frontera · las comparaciones no entran en los contrafactuales', () => {
  for (const q of COMPARACIONES) {
    it(`«${q}»`, { skip: SIN_CONTRAFACTUAL }, async () => {
      const contrafactual = await cargar(RUTA_CONTRAFACTUAL, 'responderContrafactual');
      const r = contrafactual(LIBRO, q, O);
      assert.equal(r.estado, 'no_es_contrafactual', JSON.stringify(r));
    });
  }
});

describe('frontera · los contrafactuales sí reconocen los supuestos que este módulo les manda', () => {
  for (const q of SUPUESTOS) {
    it(`«${q}»`, { skip: SIN_CONTRAFACTUAL }, async () => {
      const contrafactual = await cargar(RUTA_CONTRAFACTUAL, 'responderContrafactual');
      const r = contrafactual(LIBRO, q, O);
      assert.notEqual(r.estado, 'no_es_contrafactual', JSON.stringify(r));
    });
  }
});
