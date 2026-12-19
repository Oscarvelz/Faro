// Pruebas de las tres formas: cada espécimen del encargo en los dos idiomas, con signos,
// sin signos y dictado (minúsculas, sin tildes, sin puntuación). Datos 100 % sintéticos (libro-prueba.ts).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderDerivada as responder } from './derivadas.ts';
import { HOY, LIBRO } from './libro-prueba.ts';
import type { Resultado, ResultadoDiferencia, ResultadoParte, ResultadoRitmo } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');
const dictado = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[¿?¡!.,;:]/g, '');
const variantes = (q: string) => [q, sinSignos(q), dictado(q)];

function ritmo(r: Resultado): ResultadoRitmo {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  assert.equal((r as ResultadoRitmo).forma, 'ritmo', JSON.stringify(r));
  return r as ResultadoRitmo;
}
function parte(r: Resultado): ResultadoParte {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  assert.equal((r as ResultadoParte).forma, 'parte', JSON.stringify(r));
  return r as ResultadoParte;
}
function dif(r: Resultado): ResultadoDiferencia {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  assert.equal((r as ResultadoDiferencia).forma, 'diferencia', JSON.stringify(r));
  return r as ResultadoDiferencia;
}

// Ventana por omisión con HOY = 2026-12-19: 2026-09-01 … 2026-11-30, 91 días.
const VENTANA = { desde: '2026-09-01', hasta: '2026-11-30', dias: 91, origen: 'tres_meses_por_omision', texto: '' };

describe('D1 · el ritmo: especímenes del encargo', () => {
  const casos = [
    // [frase, idioma, marcas, unidad, total, ritmo esperado]
    ['¿Cuánto gasto en café por semana?', 'es', ['cafe'], 'semana', 120, 9.23], // 120 ÷ 91 × 7 = 9.2307…
    // TOQUE 1 (ley de la casa, 19 dic): expectativa movida de 46.79 (140 ÷ 91 × 30.4167) a 46.67 (140 ÷ 3 meses completos).
    ['¿Cuál es mi gasto promedio al mes en gasolina?', 'es', ['gasolina'], 'mes', 140, 46.67],
    ['How much do I spend on groceries per week?', 'en', ['groceries'], 'semana', 600, 46.15], // 600 ÷ 91 × 7 = 46.153…
    // TOQUE 1 (ley de la casa, 19 dic): expectativa movida de 46.79 a 46.67 (140 ÷ 3 meses completos).
    ["What's my average monthly spend on gas?", 'en', ['gas'], 'mes', 140, 46.67],
  ] as const;
  for (const [q, idioma, mk, unidad, total, esperado] of casos) {
    for (const v of variantes(q)) {
      it(`${idioma}: «${v}»`, () => {
        const r = ritmo(responder(LIBRO, v, O));
        assert.equal(r.idioma, idioma);
        assert.equal(r.clase, 'gasto');
        assert.deepEqual(r.marcas, mk);
        assert.equal(r.unidad, unidad);
        assert.deepEqual(r.total.ventana, VENTANA);
        assert.deepEqual(r.total.cifra, { monto: total, moneda: 'USD' });
        assert.deepEqual(r.ritmo, { monto: esperado, moneda: 'USD' });
      });
    }
  }

  it('el resultado declara la ventana, el total y la unidad', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en café por semana?', O));
    assert.equal(r.total.lineas, 3);
    assert.match(r.resumen, /9\.23 USD por semana/);
    assert.match(r.resumen, /120\.00 USD del 2026-09-01 al 2026-11-30, 91 días/);
    assert.ok(r.declaraciones.some((d) => /tres meses completos antes del mes de hoy/.test(d)));
    assert.deepEqual(r.pasos, [
      'Gasto de «cafe» del 2026-09-01 al 2026-11-30: 120.00 USD (3 línea(s))',
      '120.00 USD ÷ 91 días × 7 días por semana = 9.23 USD por semana',
    ]);
  });

  // TOQUE 1 (ley de la casa, 19 dic): prueba reescrita. Antes esperaba que el ritmo mensual de la ventana por
  // omisión declarara «365/12 = 30.4167 días»; con la ley, esa ventana es de meses completos y divide entre meses.
  it('mes declara la división por meses en ventana de meses completos; año declara sus 365 días', () => {
    const mes = ritmo(responder(LIBRO, '¿Cuál es mi gasto promedio al mes en gasolina?', O));
    assert.equal(mes.division, 'meses');
    assert.ok(mes.declaraciones.some((d) => /División por meses: la ventana es de 3 mes\(es\) completo\(s\)/.test(d)));
    const ano = ritmo(responder(LIBRO, '¿Cuánto gasto en café al año?', O));
    assert.equal(ano.diasUnidad, 365);
    // TOQUE 2 (ley de la casa, 19 dic): expectativa movida de 481.32 (120 ÷ 91 × 365) a 480.00 (120 ÷ 3 × 12).
    assert.equal(ano.ritmo.monto, 480);
    assert.equal(ano.division, 'meses');
  });

  it('día: «al día» / «per day»', () => {
    assert.equal(ritmo(responder(LIBRO, '¿Cuánto gasto en café al día?', O)).ritmo.monto, 1.32); // 120 ÷ 91
    assert.equal(ritmo(responder(LIBRO, 'How much do I spend on coffee per day?', O)).ritmo.monto, 1.32);
  });

  it('periodo de la frase: «en noviembre» / «in November» manda sobre la ventana por omisión', () => {
    for (const q of ['¿Cuánto gasto en café por semana en noviembre?', 'How much do I spend on coffee per week in November?']) {
      const r = ritmo(responder(LIBRO, q, O));
      assert.equal(r.total.ventana.origen, 'frase');
      assert.equal(r.total.ventana.desde, '2026-11-01');
      assert.equal(r.total.ventana.hasta, '2026-11-30');
      assert.equal(r.total.ventana.dias, 30);
      assert.equal(r.ritmo.monto, 10.5); // 45 ÷ 30 × 7
    }
  });

  it('«este mes» corta la ventana en hoy', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en gasolina por semana este mes?', O));
    assert.equal(r.total.ventana.desde, '2026-12-01');
    assert.equal(r.total.ventana.hasta, '2026-12-19');
    assert.equal(r.total.ventana.dias, 19);
    assert.equal(r.ritmo.monto, 36.84); // 100 ÷ 19 × 7 = 36.842…
  });

  it('«en diciembre» pasa de hoy: la ventana se corta en hoy y se declara', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en gasolina por semana en diciembre?', O));
    assert.equal(r.total.ventana.hasta, '2026-12-19');
    assert.ok(r.declaraciones.some((d) => /se corta en hoy/.test(d)));
  });

  it('ingreso y ahorro también tienen ritmo', () => {
    const i = ritmo(responder(LIBRO, '¿Cuánto gano al mes?', O));
    assert.equal(i.clase, 'ingreso');
    assert.equal(i.total.cifra.monto, 4700);
    // TOQUE 1 (ley de la casa, 19 dic): expectativa movida de 1570.97 (4700 ÷ 91 × 30.4167) a 1566.67 (4700 ÷ 3 meses).
    assert.equal(i.ritmo.monto, 1566.67);
    const a = ritmo(responder(LIBRO, 'How much do I save per month?', O));
    assert.equal(a.clase, 'ahorro');
    assert.equal(a.total.cifra.monto, 300);
  });

  it('sin categoría: entra toda la clase, y se declara', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto por semana?', O));
    assert.deepEqual(r.marcas, []);
    assert.equal(r.total.cifra.monto, 2660);
    assert.ok(r.declaraciones.some((d) => /todas las líneas de tipo gasto/.test(d)));
  });

  it('la categoría con líneas en el libro pero ninguna en la ventana cubierta cuenta como cero', () => {
    const r = ritmo(responder(LIBRO, '¿Cuánto gasto en gasolina por semana la semana pasada?', O));
    assert.equal(r.total.lineas, 0);
    assert.equal(r.ritmo.monto, 0);
    assert.ok(r.declaraciones.some((d) => /cuenta como cero/.test(d)));
  });
});

describe('D2 · la parte de un total: especímenes del encargo', () => {
  const casos = [
    // [frase, idioma, marcas, clase del total, parte, total, porcentaje]
    ['¿Qué porcentaje de mi ingreso se va en la renta?', 'es', ['renta'], 'ingreso', 1500, 4700, 31.9], // 31.914…
    ['¿Qué parte de lo que gasté fue en comida?', 'es', ['comida'], 'gasto', 300, 2660, 11.3], // 11.278…
    ['What share of my income goes to rent?', 'en', ['rent'], 'ingreso', 1500, 4700, 31.9],
    ['What percentage of my spending is food?', 'en', ['food'], 'gasto', 300, 2660, 11.3],
  ] as const;
  for (const [q, idioma, mk, claseTotal, p, tot, pct] of casos) {
    for (const v of variantes(q)) {
      it(`${idioma}: «${v}»`, () => {
        const r = parte(responder(LIBRO, v, O));
        assert.equal(r.idioma, idioma);
        assert.deepEqual(r.marcas, mk);
        assert.equal(r.clase, 'gasto');
        assert.equal(r.claseTotal, claseTotal);
        assert.deepEqual(r.parte.cifra, { monto: p, moneda: 'USD' });
        assert.deepEqual(r.total.cifra, { monto: tot, moneda: 'USD' });
        assert.deepEqual(r.parte.ventana, VENTANA);
        assert.deepEqual(r.total.ventana, VENTANA);
        assert.equal(r.porcentaje, pct);
      });
    }
  }

  it('el resultado declara las dos cifras, la ventana y el porcentaje con un decimal', () => {
    const r = parte(responder(LIBRO, '¿Qué porcentaje de mi ingreso se va en la renta?', O));
    assert.match(r.resumen, /31\.9 %/);
    assert.match(r.resumen, /1,500\.00 USD de 4,700\.00 USD, del 2026-09-01 al 2026-11-30/);
    assert.equal(r.pasos[2], '1,500.00 USD ÷ 4,700.00 USD × 100 = 31.9 %');
  });

  it('periodo de la frase: «en noviembre»', () => {
    const r = parte(responder(LIBRO, '¿Qué porcentaje de mi ingreso se fue en renta en noviembre?', O));
    assert.equal(r.parte.cifra.monto, 500);
    assert.equal(r.total.cifra.monto, 1500);
    assert.equal(r.porcentaje, 33.3);
  });

  it('ahorro como parte del ingreso', () => {
    const r = parte(responder(LIBRO, 'What percentage of my income do I save?', O));
    assert.equal(r.clase, 'ahorro');
    assert.equal(r.porcentaje, 6.4); // 300 ÷ 4700 = 6.38…
  });

  it('el total de ingreso cuenta solo líneas de tipo ingreso, y lo declara como hueco', () => {
    const r = parte(responder(LIBRO, 'What share of my income goes to rent?', O));
    assert.ok(r.declaraciones.some((d) => /only lines of type ingreso/.test(d) && /gap/.test(d)));
  });
});

describe('D3 · la diferencia entre dos periodos: especímenes del encargo', () => {
  const casos = [
    // [frase, idioma, clase, a, b, diferencia a − b, sentido]
    ['¿Cuánto más gasté en gasolina este mes que el mes pasado?', 'es', 'gasto', 100, 80, 20, 'mas'],
    ['¿Cuánto menos entró en noviembre que en octubre?', 'es', 'ingreso', 1500, 1700, -200, 'menos'],
    ['How much more did I spend on gas this month than last month?', 'en', 'gasto', 100, 80, 20, 'mas'],
    ['How much less came in in November than in October?', 'en', 'ingreso', 1500, 1700, -200, 'menos'],
  ] as const;
  for (const [q, idioma, clase, a, b, d, sentido] of casos) {
    for (const v of variantes(q)) {
      it(`${idioma}: «${v}»`, () => {
        const r = dif(responder(LIBRO, v, O));
        assert.equal(r.idioma, idioma);
        assert.equal(r.clase, clase);
        assert.equal(r.sentido, sentido);
        assert.equal(r.a.cifra.monto, a);
        assert.equal(r.b.cifra.monto, b);
        assert.deepEqual(r.diferencia, { monto: d, moneda: 'USD' });
      });
    }
  }

  it('las dos cifras se declaran con sus dos periodos', () => {
    const r = dif(responder(LIBRO, '¿Cuánto más gasté en gasolina este mes que el mes pasado?', O));
    assert.deepEqual([r.a.ventana.desde, r.a.ventana.hasta], ['2026-12-01', '2026-12-19']);
    assert.deepEqual([r.b.ventana.desde, r.b.ventana.hasta], ['2026-11-01', '2026-11-30']);
    assert.equal(r.a.lineas, 2);
    assert.equal(r.b.lineas, 2);
    assert.match(r.resumen, /Gastaste 20\.00 USD más «este mes» que «el mes pasado» \(100\.00 USD contra 80\.00 USD/);
    assert.ok(r.declaraciones.some((d) => /no tienen el mismo largo \(19 y 30 días\)/.test(d)));
  });

  it('«menos» con resultado: entraron 200 menos', () => {
    const r = dif(responder(LIBRO, '¿Cuánto menos entró en noviembre que en octubre?', O));
    assert.match(r.resumen, /Entraron 200\.00 USD menos «en noviembre» que «en octubre»/);
  });

  it('la pregunta dice «más» y el libro dice menos: se responde al revés y se dice', () => {
    const r = dif(responder(LIBRO, '¿Cuánto más gasté en gasolina el mes pasado que este mes?', O));
    assert.equal(r.diferencia.monto, -20);
    assert.match(r.resumen, /^Al revés de lo que dice la pregunta: Gastaste 20\.00 USD menos/);
  });

  it('un periodo cubierto sin líneas de la categoría cuenta como cero', () => {
    const r = dif(responder(LIBRO, '¿Cuánto más gasté en gasolina en octubre que en septiembre?', O));
    assert.equal(r.a.cifra.monto, 60);
    assert.equal(r.b.cifra.monto, 0);
    assert.equal(r.b.lineas, 0);
    assert.equal(r.diferencia.monto, 60);
    assert.ok(r.declaraciones.some((d) => /cuenta como cero/.test(d)));
  });

  it('meses nombrados sin «en» tras «que» / «than»', () => {
    assert.equal(dif(responder(LIBRO, 'cuanto menos entro en noviembre que octubre', O)).diferencia.monto, -200);
    assert.equal(dif(responder(LIBRO, 'how much less came in in november than october', O)).diferencia.monto, -200);
  });
});
