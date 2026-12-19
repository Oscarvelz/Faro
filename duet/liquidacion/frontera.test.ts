// Las fronteras con el horizonte y con la D4 de las derivadas, en los dos sentidos.
// La marca que manda es la deuda con su abono («termino de pagarla», «salgo de esta deuda», «paid off», «clear what I
// owe»). El horizonte acaba un saldo que se gasta; la D4 proyecta una cifra a una fecha; la liquidación da la fecha en
// que una deuda que se abona llega a cero.
// 1. En este módulo: la frase del horizonte sale nombrando al horizonte; la de la D4, nombrando a la D4; la frase de
//    liquidación que también trae «a este ritmo» se queda aquí.
// 2. En el horizonte y en las derivadas: las frases de liquidación no salen calculadas. Esta mitad necesita
//    duet/horizonte/ y duet/derivadas/ (no están en main): se importan de forma dinámica solo si están, y si no, sus
//    pruebas se saltan con el motivo escrito, como en los módulos hermanos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { responderLiquidacion } from './liquidacion.ts';
import { HOY, LIBRO } from './libro-prueba.ts';
import type { ResultadoNoReconocido, ResultadoSeLiquida } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');

const HORIZONTE = [
  '¿Cuándo se me acaba el dinero de la Chase?',
  '¿Hasta cuándo me alcanza el sueldo?',
  'How long will the money in my Chase account last?',
  'When will my Banpro money run out?',
];

const D4 = [
  '¿Cuánto deberé en la Visa en marzo?',
  'A este ritmo, ¿cuánto le deberé a Carlos en marzo?',
  'How much will I owe on the Visa in March?',
  'At this rate, how much will I still owe Carlos by March?',
];

// La liquidación con «a este ritmo» se queda aquí: la marca de la deuda con su abono manda.
const LIQUIDACION_CON_RITMO: ReadonlyArray<[string, number, string]> = [
  ['A este ritmo, ¿cuándo termino de pagar la Visa?', 32, '2029-08-19'],
  ['At this rate, when will the Visa be paid off?', 32, '2029-08-19'],
];

describe('frontera · el horizonte sale de la liquidación nombrando al horizonte', () => {
  for (const q of HORIZONTE) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = responderLiquidacion(LIBRO, v, O) as ResultadoNoReconocido;
        assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
        assert.equal(r.razon, 'horizonte');
        assert.match(r.motivo, /(horizonte|horizon)/);
      });
    }
  }
});

describe('frontera · la D4 sale de la liquidación nombrando a la D4', () => {
  for (const q of D4) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = responderLiquidacion(LIBRO, v, O) as ResultadoNoReconocido;
        assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
        assert.equal(r.razon, 'proyeccion_d4');
        assert.match(r.motivo, /D4/);
      });
    }
  }
});

describe('frontera · la liquidación con «a este ritmo» se queda en la liquidación', () => {
  for (const [q, pagos, fecha] of LIQUIDACION_CON_RITMO) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = responderLiquidacion(LIBRO, v, O) as ResultadoSeLiquida;
        assert.equal(r.estado, 'calculado', JSON.stringify(r));
        assert.equal(r.veredicto, 'se_liquida');
        assert.equal(r.abono.origen, 'ritmo_del_libro');
        assert.equal(r.pagos, pagos);
        assert.equal(r.fechaUltimoPago, fecha);
      });
    }
  }
});

// ---------------------------------------------------------------- la otra mitad: en el horizonte y en las derivadas

const AQUI = dirname(fileURLToPath(import.meta.url));
const HORIZONTE_TS = join(AQUI, '..', 'horizonte', 'horizonte.ts');
const DERIVADAS_TS = join(AQUI, '..', 'derivadas', 'derivadas.ts');
const SALTO_H = existsSync(HORIZONTE_TS) ? false : 'duet/horizonte/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad';
const SALTO_D = existsSync(DERIVADAS_TS) ? false : 'duet/derivadas/ no está en esta rama (main no lo trae); corre junto a ella para medir esta mitad';

type Vecino = (libro: unknown, pregunta: string, opciones: { hoy: string }) => { estado: string; forma?: string; razon?: string };
async function vecino(ruta: string, nombre: string): Promise<Vecino> {
  const m = (await import(pathToFileURL(ruta).href)) as Record<string, Vecino>;
  return m[nombre];
}

// Las frases de liquidación de la nota, y dos sin abono; con lo que el pronóstico dice que cada vecino hace con ellas.
const LIQUIDACION: ReadonlyArray<{ frase: string; horizonte: string; derivadas: [string, string] }> = [
  { frase: 'Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla?', horizonte: 'supuesto', derivadas: ['no_reconocida', 'supuesto'] },
  { frase: 'Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo?', horizonte: 'sin_marca', derivadas: ['falta_dato', 'ritmo'] },
  { frase: 'If I pay 200 a month on the Visa, when will it be paid off?', horizonte: 'supuesto', derivadas: ['no_reconocida', 'supuesto'] },
  { frase: 'Paying 150 a month, how long until I clear what I owe Carlos?', horizonte: 'sin_marca', derivadas: ['falta_dato', 'ritmo'] },
  { frase: '¿Cuándo termino de pagar la Visa?', horizonte: 'sin_marca', derivadas: ['no_reconocida', 'sin_forma'] },
  { frase: 'When will the Visa be paid off?', horizonte: 'sin_marca', derivadas: ['no_reconocida', 'sin_forma'] },
];

describe('frontera · en el horizonte, las frases de liquidación no salen calculadas', () => {
  for (const { frase, horizonte } of LIQUIDACION) {
    it(`«${frase}» → no reconocida (${horizonte})`, { skip: SALTO_H }, async () => {
      const r = (await vecino(HORIZONTE_TS, 'responderHorizonte'))(LIBRO, frase, O);
      assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
      assert.equal(r.razon, horizonte, JSON.stringify(r));
    });
  }
});

describe('frontera · en las derivadas, las frases de liquidación no salen calculadas ni como proyección', () => {
  for (const { frase, derivadas } of LIQUIDACION) {
    const [estado, detalle] = derivadas;
    it(`«${frase}» → ${estado} (${detalle})`, { skip: SALTO_D }, async () => {
      const r = (await vecino(DERIVADAS_TS, 'responderDerivada'))(LIBRO, frase, O);
      assert.notEqual(r.estado, 'calculado', JSON.stringify(r));
      assert.notEqual(r.forma, 'proyeccion', JSON.stringify(r));
      assert.equal(r.estado, estado, JSON.stringify(r));
      assert.equal(estado === 'no_reconocida' ? r.razon : r.forma, detalle, JSON.stringify(r));
    });
  }
});

// Lo que la D4 hace hoy con la deuda a una fecha (pronóstico): con «a este ritmo» entra en su forma proyección
// (y pide un dato); sin esa marca, «¿cuánto deberé…?» no casa con ninguna forma de las derivadas. Hueco reportado.
const D4_EN_DERIVADAS: ReadonlyArray<[string, string, string]> = [
  ['¿Cuánto deberé en la Visa en marzo?', 'no_reconocida', 'sin_forma'],
  ['A este ritmo, ¿cuánto le deberé a Carlos en marzo?', 'falta_dato', 'proyeccion'],
  ['How much will I owe on the Visa in March?', 'no_reconocida', 'sin_forma'],
  ['At this rate, how much will I still owe Carlos by March?', 'falta_dato', 'proyeccion'],
];

describe('frontera · en las derivadas, la deuda a una fecha (medida, con el hueco reportado)', () => {
  for (const [frase, estado, detalle] of D4_EN_DERIVADAS) {
    it(`«${frase}» → ${estado} (${detalle})`, { skip: SALTO_D }, async () => {
      const r = (await vecino(DERIVADAS_TS, 'responderDerivada'))(LIBRO, frase, O);
      assert.equal(r.estado, estado, JSON.stringify(r));
      assert.equal(estado === 'no_reconocida' ? r.razon : r.forma, detalle, JSON.stringify(r));
    });
  }
});
