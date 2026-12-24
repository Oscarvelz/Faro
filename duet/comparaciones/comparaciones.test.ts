// Las tres formas del encargo, en los dos idiomas, con signos, sin signos y dictadas (minúsculas, sin signos ni tildes).
// Libro sintético: libro-prueba.ts. hoy = 2026-12-19.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderComparacion } from './comparaciones.ts';
import { HOY, LIBRO } from './libro-prueba.ts';
import type { Resultado, ResultadoComparado } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');
const dictada = (s: string) => sinSignos(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/,/g, '').toLowerCase();
const variantes = (q: string) => [...new Set([q, sinSignos(q), dictada(q)])];

function comparado(r: Resultado): ResultadoComparado {
  assert.equal(r.estado, 'comparado', JSON.stringify(r));
  return r as ResultadoComparado;
}

interface Esperado {
  forma: ResultadoComparado['forma'];
  medida: ResultadoComparado['medida'];
  a: [string, number];
  b: [string, number];
  respuesta: 'a' | 'b' | 'empate';
  diferencia: number;
  ventana: [string, string, ResultadoComparado['ventana']['origen']];
}

function revisar(q: string, e: Esperado) {
  for (const v of variantes(q)) {
    it(`«${v}»`, () => {
      const r = comparado(responderComparacion(LIBRO, v, O));
      assert.equal(r.forma, e.forma);
      assert.equal(r.medida, e.medida);
      assert.equal(r.a.nombre, e.a[0]);
      assert.equal(r.a.cifra.monto, e.a[1]);
      assert.equal(r.b.nombre, e.b[0]);
      assert.equal(r.b.cifra.monto, e.b[1]);
      assert.equal(r.a.cifra.moneda, 'USD');
      assert.equal(r.b.cifra.moneda, 'USD');
      assert.equal(r.respuesta, e.respuesta);
      assert.equal(r.diferencia.monto, e.diferencia);
      assert.deepEqual([r.ventana.desde, r.ventana.hasta, r.ventana.origen], e.ventana);
    });
  }
}

const TRES_MESES: Esperado['ventana'] = ['2026-09-01', '2026-11-30', 'tres_meses_por_omision'];
const TODO: Esperado['ventana'] = ['2026-08-01', '2026-12-19', 'todo_el_libro'];

describe('C1 · dos frentes en un periodo: especímenes del encargo', () => {
  revisar('¿Gasté más en comida o en transporte?', { forma: 'frentes', medida: 'gasto', a: ['comida', 300], b: ['transporte', 220], respuesta: 'a', diferencia: 80, ventana: TRES_MESES });
  revisar('¿Entró más por el sueldo o por las ventas?', { forma: 'frentes', medida: 'ingreso', a: ['sueldo', 4500], b: ['ventas', 1200], respuesta: 'a', diferencia: 3300, ventana: TRES_MESES });
  revisar('Did I spend more on food or on gas?', { forma: 'frentes', medida: 'gasto', a: ['food', 300], b: ['gas', 140], respuesta: 'a', diferencia: 160, ventana: TRES_MESES });
  revisar('Did more come in from my salary or from sales?', { forma: 'frentes', medida: 'ingreso', a: ['salary', 4500], b: ['sales', 1200], respuesta: 'a', diferencia: 3300, ventana: TRES_MESES });
});

describe('C2 · dos ciudadanos: especímenes del encargo', () => {
  revisar('¿Quién me debe más, Carlos o Luis?', { forma: 'ciudadanos', medida: 'por_cobrar', a: ['carlos', 500], b: ['luis', 150], respuesta: 'a', diferencia: 350, ventana: TODO });
  revisar('¿A quién le presté más, a Ana o a Pedro?', { forma: 'ciudadanos', medida: 'prestado', a: ['ana', 250], b: ['pedro', 400], respuesta: 'b', diferencia: 150, ventana: TODO });
  revisar('Who owes me more, Carlos or Luis?', { forma: 'ciudadanos', medida: 'por_cobrar', a: ['carlos', 500], b: ['luis', 150], respuesta: 'a', diferencia: 350, ventana: TODO });
  revisar('Who did I lend more to, Ana or Pedro?', { forma: 'ciudadanos', medida: 'prestado', a: ['ana', 250], b: ['pedro', 400], respuesta: 'b', diferencia: 150, ventana: TODO });
});

describe('C3 · dos cuentas: especímenes del encargo', () => {
  revisar('¿Tengo más en Chase o en Banpro?', { forma: 'cuentas', medida: 'saldo', a: ['chase', 1900], b: ['banpro', 750], respuesta: 'a', diferencia: 1150, ventana: TODO });
  revisar('¿Cuál tarjeta debo más, la Visa o la Mastercard?', { forma: 'cuentas', medida: 'deuda_tarjeta', a: ['visa', 700], b: ['mastercard', 400], respuesta: 'a', diferencia: 300, ventana: TODO });
  revisar('Do I have more in Chase or in Banpro?', { forma: 'cuentas', medida: 'saldo', a: ['chase', 1900], b: ['banpro', 750], respuesta: 'a', diferencia: 1150, ventana: TODO });
  revisar('Which card do I owe more on, the Visa or the Mastercard?', { forma: 'cuentas', medida: 'deuda_tarjeta', a: ['visa', 700], b: ['mastercard', 400], respuesta: 'a', diferencia: 300, ventana: TODO });
});

describe('el empate es una respuesta, con las dos cifras, en cada forma', () => {
  const casos: [string, string, number][] = [
    ['¿Gasté más en cine o en libros?', 'frentes', 100],
    ['Did I spend more on movies or on books?', 'frentes', 100],
    ['¿A quién le debo más, a Marta o a Jorge?', 'ciudadanos', 400],
    ['Who do I owe more, Marta or Jorge?', 'ciudadanos', 400],
    ['¿Tengo más en Banpro o en Lafise?', 'cuentas', 750],
    ['Do I have more in Banpro or in Lafise?', 'cuentas', 750],
  ];
  for (const [q, forma, cifra] of casos) {
    it(`«${q}»`, () => {
      const r = comparado(responderComparacion(LIBRO, q, O));
      assert.equal(r.forma, forma);
      assert.equal(r.mayor, 'empate');
      assert.equal(r.respuesta, 'empate');
      assert.equal(r.diferencia.monto, 0);
      assert.equal(r.a.cifra.monto, cifra);
      assert.equal(r.b.cifra.monto, cifra);
      assert.match(r.resumen, /Empate|tie/);
      assert.ok(r.resumen.includes(`${cifra}.00 USD`), r.resumen);
      assert.ok(r.declaraciones.some((d) => /empate es una respuesta|tie is an answer/.test(d)));
    });
  }
});

describe('más variantes de cada forma', () => {
  it('«menos» responde el lado menor: «¿Gasté menos en comida o en transporte?»', () => {
    const r = comparado(responderComparacion(LIBRO, '¿Gasté menos en comida o en transporte?', O));
    assert.equal(r.sentido, 'menos');
    assert.equal(r.mayor, 'a');
    assert.equal(r.respuesta, 'b');
  });
  it('«less» en inglés: «Did I spend less on food or on gas?»', () => {
    const r = comparado(responderComparacion(LIBRO, 'Did I spend less on food or on gas?', O));
    assert.equal(r.respuesta, 'b');
  });
  it('periodo de la frase en C1: «en noviembre» / «in November» manda sobre la ventana por omisión', () => {
    for (const q of ['¿Gasté más en comida o en transporte en noviembre?', 'Did I spend more on food or on transport in November?']) {
      const r = comparado(responderComparacion(LIBRO, q, O));
      assert.deepEqual([r.ventana.desde, r.ventana.hasta, r.ventana.origen], ['2026-11-01', '2026-11-30', 'frase']);
      assert.equal(r.a.cifra.monto, 80);
      assert.equal(r.b.cifra.monto, 60);
    }
  });
  it('«este mes» corta la ventana en hoy', () => {
    const r = comparado(responderComparacion(LIBRO, '¿Gasté más en comida o en transporte este mes?', O));
    assert.deepEqual([r.ventana.desde, r.ventana.hasta], ['2026-12-01', '2026-12-19']);
    assert.equal(r.respuesta, 'empate');
  });
  it('ahorro: «¿Ahorré más para el viaje o para la boda?»', () => {
    const r = comparado(responderComparacion(LIBRO, '¿Ahorré más para el viaje o para la boda?', O));
    assert.equal(r.medida, 'ahorro');
    assert.deepEqual([r.a.cifra.monto, r.b.cifra.monto], [200, 150]);
  });
  it('los lados antes de la pregunta: «Carlos o Luis, ¿quién me debe más?»', () => {
    const r = comparado(responderComparacion(LIBRO, 'Carlos o Luis, ¿quién me debe más?', O));
    assert.deepEqual([r.a.nombre, r.b.nombre, r.respuesta], ['carlos', 'luis', 'a']);
  });
  it('«entre X y Y»: «¿Entre comida y transporte, en qué gasté más?»', () => {
    const r = comparado(responderComparacion(LIBRO, '¿Entre comida y transporte, en qué gasté más?', O));
    assert.deepEqual([r.a.nombre, r.b.nombre], ['comida', 'transporte']);
  });
  it('«que / than» en vez de «o»: «¿Gasté más en comida que en transporte?»', () => {
    const r = comparado(responderComparacion(LIBRO, '¿Gasté más en comida que en transporte?', O));
    assert.deepEqual([r.a.nombre, r.b.nombre, r.respuesta], ['comida', 'transporte', 'a']);
  });
  it('C2 «me prestó» / «lent me»: suma bruta de las líneas deuda', () => {
    for (const q of ['¿Quién me prestó más, Marta o Jorge?', 'Who lent me more, Marta or Jorge?']) {
      const r = comparado(responderComparacion(LIBRO, q, O));
      assert.equal(r.medida, 'recibido');
      assert.deepEqual([r.a.cifra.monto, r.b.cifra.monto], [600, 400]);
    }
  });
  it('C2 con periodo en un saldo: «¿Quién me debía más en octubre…?» corta al 31 de octubre', () => {
    const r = comparado(responderComparacion(LIBRO, '¿Quién me debía más en octubre, Carlos o Luis?', O));
    assert.deepEqual([r.ventana.desde, r.ventana.hasta, r.ventana.origen], ['2026-08-01', '2026-10-31', 'frase']);
    assert.deepEqual([r.a.cifra.monto, r.b.cifra.monto], [300, 150]);
  });
  it('C2 con periodo en un flujo: «¿A quién le presté más en noviembre…?» mide solo noviembre', () => {
    const r = comparado(responderComparacion(LIBRO, '¿A quién le presté más en noviembre, a Carlos o a Luis?', O));
    assert.deepEqual([r.ventana.desde, r.ventana.hasta], ['2026-11-01', '2026-11-30']);
    assert.deepEqual([r.a.cifra.monto, r.b.cifra.monto, r.b.registro], [200, 0, 'cero_en_ventana']);
  });
  it('C3 «¿Debo más en la Visa o en la Mastercard?» sin la palabra tarjeta', () => {
    const r = comparado(responderComparacion(LIBRO, '¿Debo más en la Visa o en la Mastercard?', O));
    assert.equal(r.medida, 'deuda_tarjeta');
    assert.deepEqual([r.a.cifra.monto, r.b.cifra.monto], [700, 400]);
  });
});

describe('la ventana y las dos cifras se declaran en cada resultado', () => {
  const frases = [
    '¿Gasté más en comida o en transporte?', 'Did I spend more on food or on gas?',
    '¿Quién me debe más, Carlos o Luis?', 'Who owes me more, Carlos or Luis?',
    '¿Tengo más en Chase o en Banpro?', 'Do I have more in Chase or in Banpro?',
  ];
  for (const q of frases) {
    it(`«${q}»`, () => {
      const r = comparado(responderComparacion(LIBRO, q, O));
      assert.ok(r.ventana.desde && r.ventana.hasta && r.ventana.dias > 0);
      assert.ok(r.declaraciones.some((d) => d.includes(r.ventana.desde) && d.includes(r.ventana.hasta)), JSON.stringify(r.declaraciones));
      for (const l of [r.a, r.b]) assert.ok(r.resumen.includes(l.nombre) && r.resumen.includes(`${l.cifra.monto.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD`), r.resumen);
      assert.equal(r.pasos.length, 2);
    });
  }
});
