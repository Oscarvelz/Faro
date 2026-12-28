// Tajada 2 · la forma C4, un frente contra su costumbre. Libro sintético: libro-prueba.ts y libro-prueba-c4.ts.
// hoy = 2026-12-19 (sábado). Las pruebas de la tajada 1 no se tocan.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { responderComparacion } from './comparaciones.ts';
import { HOY, LIBRO, LIBRO_CORTO } from './libro-prueba.ts';
import { LIBRO_C4, LIBRO_C4_NIO_BASE, LIBRO_C4_NIO_MEDIDO } from './libro-prueba-c4.ts';
import type { Faltante, Linea, Resultado, ResultadoCostumbre, ResultadoFaltaDato } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');
const dictada = (s: string) => sinSignos(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/,/g, '').toLowerCase();
const variantes = (q: string) => [...new Set([q, sinSignos(q), dictada(q)])];

function c4(r: Resultado): ResultadoCostumbre {
  assert.equal(r.estado, 'comparado', JSON.stringify(r));
  assert.equal((r as ResultadoCostumbre).forma, 'costumbre', JSON.stringify(r));
  return r as ResultadoCostumbre;
}
function faltaDato(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
const datos = (r: ResultadoFaltaDato) => r.faltantes.map((f: Faltante) => `${f.dato}:${f.lado ?? '-'}`);

interface Esperado {
  frente: string;
  medido: [string, string, number];
  base: [string, string, number];
  tipico: number;
  division: 'meses' | 'dias';
  respuesta: ResultadoCostumbre['respuesta'];
  diferencia: number;
}

function revisar(libro: readonly Linea[], q: string, e: Esperado, hoy = HOY) {
  const r = c4(responderComparacion(libro, q, { hoy }));
  assert.equal(r.frente, e.frente);
  assert.deepEqual([r.medido.ventana.desde, r.medido.ventana.hasta, r.medido.cifra.monto], e.medido);
  assert.deepEqual([r.tipico.ventana.desde, r.tipico.ventana.hasta, r.tipico.total.monto], e.base);
  assert.equal(r.tipico.cifra.monto, e.tipico);
  assert.equal(r.tipico.division, e.division);
  assert.equal(r.respuesta, e.respuesta);
  assert.equal(r.diferencia.monto, e.diferencia);
  assert.equal(r.medido.cifra.moneda, 'USD');
  assert.equal(r.tipico.cifra.moneda, 'USD');
  return r;
}

const ESTE_MES_COMIDA: Esperado = {
  frente: 'comida', medido: ['2026-12-01', '2026-12-19', 90], base: ['2026-09-01', '2026-11-30', 300], tipico: 62.64, division: 'dias', respuesta: 'si', diferencia: 27.36,
};

describe('C4 · especímenes del encargo, con signos, sin signos y dictados', () => {
  for (const v of variantes('¿Gasté más en comida este mes que de costumbre?')) {
    it(`«${v}»`, () => { revisar(LIBRO, v, ESTE_MES_COMIDA); });
  }
  for (const v of variantes('¿Gasté menos en transporte el mes pasado que lo normal?')) {
    it(`«${v}»`, () => {
      revisar(LIBRO, v, {
        frente: 'transporte', medido: ['2026-11-01', '2026-11-30', 60], base: ['2026-08-01', '2026-10-31', 160], tipico: 53.33, division: 'meses', respuesta: 'no', diferencia: 6.67,
      });
    });
  }
  for (const v of variantes('Did I spend more on food this month than usual?')) {
    it(`«${v}»`, () => { revisar(LIBRO, v, { ...ESTE_MES_COMIDA, frente: 'food' }); });
  }
  for (const v of variantes('Was my spending on gas lower than usual last month?')) {
    it(`«${v}»`, () => {
      revisar(LIBRO, v, {
        frente: 'gas', medido: ['2026-11-01', '2026-11-30', 80], base: ['2026-08-01', '2026-10-31', 60], tipico: 20, division: 'meses', respuesta: 'no', diferencia: 60,
      });
    });
  }
});

describe('C4 · periodos, división y variantes', () => {
  it('el mes en curso hasta hoy se lleva por días: 300 ÷ 91 × 19, declarado', () => {
    const r = revisar(LIBRO, '¿Gasté más en comida este mes que de costumbre?', ESTE_MES_COMIDA);
    assert.deepEqual([r.tipico.diasBase, r.tipico.diasMedidos, r.tipico.meses], [91, 19, undefined]);
    assert.ok(r.declaraciones.some((d) => d.includes('División por días') && d.includes('91') && d.includes('19')), JSON.stringify(r.declaraciones));
  });
  it('un mes completo divide por meses: noviembre contra agosto–octubre, 220 ÷ 3', () => {
    const r = revisar(LIBRO, '¿Gasté más en comida en noviembre que de costumbre?', {
      frente: 'comida', medido: ['2026-11-01', '2026-11-30', 80], base: ['2026-08-01', '2026-10-31', 220], tipico: 73.33, division: 'meses', respuesta: 'si', diferencia: 6.67,
    });
    assert.equal(r.tipico.meses, 1);
    assert.ok(r.declaraciones.some((d) => d.includes('División por meses')));
  });
  it('«en diciembre» pasa de hoy: se mide hasta hoy y se lleva por días, declarado', () => {
    const r = revisar(LIBRO, '¿Gasté más en comida en diciembre que de costumbre?', ESTE_MES_COMIDA);
    assert.ok(r.declaraciones.some((d) => /pasa de hoy/.test(d)));
  });
  it('una semana se lleva por días: la semana pasada, del 7 al 13 de diciembre', () => {
    const r = revisar(LIBRO, '¿Gasté más en comida la semana pasada que de costumbre?', {
      frente: 'comida', medido: ['2026-12-07', '2026-12-13', 90], base: ['2026-09-01', '2026-11-30', 300], tipico: 23.08, division: 'dias', respuesta: 'si', diferencia: 66.92,
    });
    assert.equal(r.tipico.diasMedidos, 7);
  });
  it('ingreso: «¿Entró más por el sueldo este mes que de costumbre?»', () => {
    const r = revisar(LIBRO, '¿Entró más por el sueldo este mes que de costumbre?', {
      frente: 'sueldo', medido: ['2026-12-01', '2026-12-19', 1500], base: ['2026-09-01', '2026-11-30', 4500], tipico: 939.56, division: 'dias', respuesta: 'si', diferencia: 560.44,
    });
    assert.equal(r.clase, 'ingreso');
  });
  it('sin frente: entra todo el gasto, y se declara', () => {
    const r = revisar(LIBRO, '¿Gasté más este mes que de costumbre?', {
      frente: '', medido: ['2026-12-01', '2026-12-19', 180], base: ['2026-09-01', '2026-11-30', 1410], tipico: 294.4, division: 'dias', respuesta: 'no', diferencia: 114.4,
    });
    assert.ok(r.declaraciones.some((d) => d.includes('todo el gasto')));
  });
  it('«cuánto más … que de costumbre»: la marca de la costumbre manda, entra como C4', () => {
    revisar(LIBRO, '¿Cuánto más gasté en comida este mes que de costumbre?', ESTE_MES_COMIDA);
  });
  it('«hoy» es parámetro: otro hoy, otro periodo y otra base', () => {
    revisar(LIBRO, '¿Gasté más en comida este mes que de costumbre?', {
      frente: 'comida', medido: ['2026-11-01', '2026-11-20', 80], base: ['2026-08-01', '2026-10-31', 220], tipico: 47.83, division: 'dias', respuesta: 'si', diferencia: 32.17,
    }, '2026-11-20');
  });
});

describe('C4 · el cero medido contra la costumbre es una respuesta, no una falta', () => {
  for (const q of ['¿Gasté más en cine este mes que de costumbre?', 'Did I spend more on movies this month than usual?']) {
    it(`«${q}»`, () => {
      const r = c4(responderComparacion(LIBRO, q, O));
      assert.equal(r.medido.cifra.monto, 0);
      assert.equal(r.medido.registro, 'cero_medido');
      assert.equal(r.tipico.cifra.monto, 20.88);
      assert.equal(r.respuesta, 'no');
      assert.ok(r.declaraciones.some((d) => /cero|zero/.test(d) && /no es una falta|not a gap/.test(d)));
    });
  }
  it('esta semana sin líneas de comida: 0 contra 300 ÷ 91 × 6', () => {
    const r = c4(responderComparacion(LIBRO, '¿Gasté más en comida esta semana que de costumbre?', O));
    assert.deepEqual([r.medido.ventana.desde, r.medido.ventana.hasta, r.medido.cifra.monto, r.tipico.cifra.monto], ['2026-12-14', '2026-12-19', 0, 19.78]);
  });
});

describe('C4 · el empate también es respuesta, con las dos cifras', () => {
  for (const q of ['¿Gasté más en luz el mes pasado que de costumbre?', 'Did I spend more on power last month than usual?']) {
    it(`«${q}»`, () => {
      const r = c4(responderComparacion(LIBRO_C4, q, O));
      assert.equal(r.respuesta, 'empate');
      assert.equal(r.mayor, 'empate');
      assert.deepEqual([r.medido.cifra.monto, r.tipico.cifra.monto, r.diferencia.monto], [40, 40, 0]);
      assert.equal((r.resumen.match(/40\.00 USD/g) ?? []).length >= 2, true, r.resumen);
    });
  }
});

describe('C4 · falta el historial', () => {
  for (const q of ['¿Gasté más en comida este mes que de costumbre?', 'Did I spend more on food this month than usual?']) {
    it(`ventana base no cubierta por el libro: «${q}»`, () => {
      const r = faltaDato(responderComparacion(LIBRO_CORTO, q, O));
      assert.deepEqual(datos(r), ['historial:b']);
    });
  }
  it('frente sin líneas en la ventana base: el historial se nombra con el frente', () => {
    const r = faltaDato(responderComparacion(LIBRO, '¿Gasté más en jardín este mes que de costumbre?', O));
    assert.deepEqual(datos(r), ['historial:b']);
    assert.ok(r.faltantes[0].detalle.includes('jardin'));
  });
  it('frente sin ninguna línea en el libro: falta su gasto, antes que el historial', () => {
    const r = faltaDato(responderComparacion(LIBRO, '¿Gasté más en sushi este mes que de costumbre?', O));
    assert.deepEqual(datos(r), ['gasto:-', 'historial:b']);
  });
});

describe('C4 · falta el periodo', () => {
  for (const q of ['¿Gasté más en comida que de costumbre?', 'Did I spend more on food than usual?']) {
    it(`sin periodo: «${q}»`, () => {
      const r = faltaDato(responderComparacion(LIBRO, q, O));
      assert.deepEqual(datos(r), ['periodo:a']);
    });
  }
  for (const q of ['¿Gasté más en comida en las vacaciones que de costumbre?', 'Did I spend more on food over the holidays than usual?']) {
    it(`periodo que no se fija: «${q}»`, () => {
      const r = faltaDato(responderComparacion(LIBRO, q, O));
      assert.deepEqual(datos(r), ['periodo:-']);
    });
  }
  it('dos periodos con la marca de la costumbre: sigue en la C4 y falta el periodo', () => {
    const r = faltaDato(responderComparacion(LIBRO, '¿Gasté más en comida en noviembre y en octubre que de costumbre?', O));
    assert.equal(r.forma, 'costumbre');
    assert.deepEqual(datos(r), ['periodo:-']);
  });
});

describe('C4 · moneda sin tasa: falta la tasa con su dirección, nunca invertida', () => {
  it('córdobas en el periodo medido → falta NIO→USD en el lado medido', () => {
    const r = faltaDato(responderComparacion(LIBRO_C4_NIO_MEDIDO, '¿Gasté más en comida este mes que de costumbre?', O));
    assert.deepEqual(datos(r), ['tasa:a']);
    assert.ok(r.faltantes[0].detalle.includes('NIO→USD'));
  });
  it('córdobas en la ventana base → falta NIO→USD en el lado típico', () => {
    const r = faltaDato(responderComparacion(LIBRO_C4_NIO_BASE, '¿Gasté más en comida este mes que de costumbre?', O));
    assert.deepEqual(datos(r), ['tasa:b']);
    assert.ok(r.faltantes[0].detalle.includes('NIO→USD'));
  });
  it('la tasa al revés (USD→NIO) no sirve: sigue faltando NIO→USD', () => {
    const r = faltaDato(responderComparacion(LIBRO_C4_NIO_MEDIDO, '¿Gasté más en comida este mes que de costumbre?', { hoy: HOY, tasas: [{ de: 'USD', a: 'NIO', tasa: 36.6 }] }));
    assert.deepEqual(datos(r), ['tasa:a']);
  });
  it('con la tasa dada se compara: 90 + 370 × 0.027 = 99.99 contra 62.64', () => {
    const r = c4(responderComparacion(LIBRO_C4_NIO_MEDIDO, '¿Gasté más en comida este mes que de costumbre?', { hoy: HOY, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.027 }] }));
    assert.deepEqual([r.medido.cifra.monto, r.tipico.cifra.monto, r.diferencia.monto], [99.99, 62.64, 37.35]);
    assert.ok(r.declaraciones.some((d) => d.includes('1 NIO = 0.027 USD')));
  });
});

describe('C4 · las dos cifras, los dos periodos, la división y la diferencia se declaran en cada resultado', () => {
  it('los cuatro especímenes', () => {
    const frases = [
      '¿Gasté más en comida este mes que de costumbre?', '¿Gasté menos en transporte el mes pasado que lo normal?',
      'Did I spend more on food this month than usual?', 'Was my spending on gas lower than usual last month?',
    ];
    for (const q of frases) {
      const r = c4(responderComparacion(LIBRO, q, O));
      for (const v of [r.medido.ventana, r.tipico.ventana]) assert.ok(r.declaraciones.some((d) => d.includes(v.desde) && d.includes(v.hasta)), q);
      assert.ok(r.declaraciones.some((d) => /División por (meses|días)|Division by (months|days)/.test(d)), q);
      assert.ok((r.resumen.match(/\d+\.\d\d USD/g) ?? []).length >= 3, r.resumen);
      assert.equal(r.pasos.length, 3);
    }
  });
  it('la C4 no toca la entrada', () => {
    const libro = structuredClone(LIBRO_C4_NIO_MEDIDO) as Linea[];
    const copia = structuredClone(libro);
    for (const l of libro) Object.freeze(l);
    Object.freeze(libro);
    responderComparacion(libro, '¿Gasté más en comida este mes que de costumbre?', { hoy: HOY, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.027 }] });
    assert.deepEqual(libro, copia);
  });
});

// ---------------------------------------------------------------- la frontera con la D3, en los dos sentidos

const C4_FRASES = [
  '¿Gasté más en comida en noviembre que de costumbre?',
  'Did I spend more on food in November than usual?',
  '¿Gasté más en comida este mes que lo normal?',
  'Did I spend more on food this month than normal?',
];
const D3_FRASES = [
  '¿Gasté más en comida en noviembre o en octubre?',
  'Did I spend more on food in November or in October?',
  '¿Gasté más en comida este mes que el mes pasado?',
  'Did I spend more on food this month than last month?',
];

describe('frontera C4 · con la marca de la costumbre, un periodo es de la C4', () => {
  for (const q of C4_FRASES) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        c4(responderComparacion(LIBRO, v, O));
      });
    }
  }
});

describe('frontera C4 · sin la marca, dos periodos del mismo frente son de la D3 y salen nombrándola', () => {
  for (const q of D3_FRASES) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = responderComparacion(LIBRO, v, O);
        assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
        if (r.estado === 'no_reconocida') {
          assert.equal(r.razon, 'derivadas');
          assert.equal(r.modulo, 'derivadas');
        }
      });
    }
  }
});

describe('frontera C4 · sin la marca, un solo periodo no es C4', () => {
  for (const q of ['¿Gasté más en comida este mes?', 'Did I spend more on food this month?']) {
    it(`«${q}»`, () => {
      const r = responderComparacion(LIBRO, q, O);
      assert.notEqual(r.estado, 'comparado', JSON.stringify(r));
      if (r.estado === 'falta_dato') assert.notEqual(r.forma, 'costumbre');
    });
  }
});

const AQUI = dirname(fileURLToPath(import.meta.url));
const RUTA_D = join(AQUI, '..', 'derivadas', 'derivadas.ts');
const RUTA_C = join(AQUI, '..', 'contrafactual', 'contrafactual.ts');
const SIN_D = existsSync(RUTA_D) ? false : 'duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera de la C4»';
const SIN_C = existsSync(RUTA_C) ? false : 'duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera de la C4»';
type Responder = (libro: unknown, frase: string, opciones: { hoy: string }) => { estado: string };
async function cargar(ruta: string, nombre: string): Promise<Responder> {
  return ((await import(pathToFileURL(ruta).href)) as Record<string, Responder>)[nombre];
}

describe('frontera C4 · las frases de la C4 no entran en las derivadas', () => {
  for (const q of C4_FRASES) {
    it(`«${q}»`, { skip: SIN_D }, async () => {
      const r = (await cargar(RUTA_D, 'responderDerivada'))(LIBRO, q, O);
      assert.equal(r.estado, 'no_reconocida', JSON.stringify(r));
    });
  }
});

describe('frontera C4 · las frases de la C4 no entran en los contrafactuales', () => {
  for (const q of C4_FRASES) {
    it(`«${q}»`, { skip: SIN_C }, async () => {
      const r = (await cargar(RUTA_C, 'responderContrafactual'))(LIBRO, q, O);
      assert.equal(r.estado, 'no_es_contrafactual', JSON.stringify(r));
    });
  }
});
