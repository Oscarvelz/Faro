// Pruebas de la tajada 2: D4 (la proyección de un frente) y D5 (el alcance de una meta).
// Cada espécimen del encargo en los dos idiomas, con signos, sin signos y dictado; la declaración de
// proyección con su base en cada resultado; llega y no llega con sus márgenes; la fecha pasada; el horizonte
// sin resolver; la moneda sin tasa. Datos 100 % sintéticos (libro-proyeccion.ts). HOY = 2026-12-19.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderDerivada as responder } from './derivadas.ts';
import { declararProyeccion } from './proyeccion.ts';
import { leerCifraMeta, leerFechaLimite } from './horizonte.ts';
import { HOY, LIBRO_P, LIBRO_P_CORTO, LIBRO_P_NIO } from './libro-proyeccion.ts';
import type { BaseProyeccion, Resultado, ResultadoFaltaDato, ResultadoMeta, ResultadoProyeccion } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');
const dictado = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[¿?¡!.,;:]/g, '');
const variantes = (q: string) => [q, sinSignos(q), dictado(q)];

function proy(r: Resultado): ResultadoProyeccion {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  assert.equal((r as ResultadoProyeccion).forma, 'proyeccion', JSON.stringify(r));
  return r as ResultadoProyeccion;
}
function meta(r: Resultado): ResultadoMeta {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  assert.equal((r as ResultadoMeta).forma, 'meta', JSON.stringify(r));
  return r as ResultadoMeta;
}
function falta(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
const datos = (r: ResultadoFaltaDato) => r.faltantes.map((f) => f.dato);

/** La cerca primera: la cifra sale declarada como proyección, con su base entera. */
function declaradaComoProyeccion(r: ResultadoProyeccion | ResultadoMeta) {
  assert.equal(r.esProyeccion, true);
  assert.match(r.declaraciones[0], r.idioma === 'es' ? /^Proyección, no cifra del libro\. Base: ventana medida del / : /^Projection, not a book figure\. Basis: measured window /);
  assert.match(r.resumen, r.idioma === 'es' ? /^Proyección, no cifra del libro/ : /^Projection, not a book figure/);
  const b = r.base;
  assert.ok(b.ventana.desde && b.ventana.hasta && b.ventana.dias > 0);
  assert.ok(Number.isFinite(b.total.monto));
  assert.ok(Number.isFinite(b.ritmo.monto));
  assert.ok(b.ritmoPor === 'mes' || b.ritmoPor === 'dia');
  assert.ok(b.division === 'meses' || b.division === 'dias');
  assert.ok(b.horizonte.texto.length > 0 && b.horizonte.n >= 0);
}

const VENTANA = { desde: '2026-09-01', hasta: '2026-11-30', dias: 91, origen: 'tres_meses_por_omision', texto: '' };

describe('D4 · la proyección de un frente: especímenes del encargo', () => {
  const casos = [
    // [frase, idioma, marcas, ritmo por mes, horizonte en meses, proyectada]
    ['A este ritmo, ¿cuánto gastaré en comida en un año?', 'es', ['comida'], 100, 12, 1200],
    ['Si sigo así, ¿cuánto gasto en transporte al mes?', 'es', ['transporte'], 60, 1, 60],
    ['At this rate, how much will I spend on food in a year?', 'en', ['food'], 100, 12, 1200],
    ['If I keep going like this, how much will I spend on transport per month?', 'en', ['transport'], 60, 1, 60],
  ] as const;
  for (const [q, idioma, mk, porMes, n, p] of casos) {
    for (const v of variantes(q)) {
      it(`${idioma}: «${v}»`, () => {
        const r = proy(responder(LIBRO_P, v, O));
        assert.equal(r.idioma, idioma);
        assert.equal(r.clase, 'gasto');
        assert.deepEqual(r.marcas, mk);
        assert.deepEqual(r.base.ventana, VENTANA);
        assert.equal(r.base.division, 'meses');
        assert.equal(r.base.meses, 3);
        assert.equal(r.base.ritmoPor, 'mes');
        assert.deepEqual(r.base.ritmo, { monto: porMes, moneda: 'USD' });
        assert.equal(r.base.horizonte.tipo, 'meses');
        assert.equal(r.base.horizonte.n, n);
        assert.deepEqual(r.proyectada, { monto: p, moneda: 'USD' });
        declaradaComoProyeccion(r);
      });
    }
  }

  it('la declaración nombra la ventana, el ritmo, la división y el horizonte', () => {
    const r = proy(responder(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en comida en un año?', O));
    assert.equal(
      r.declaraciones[0],
      'Proyección, no cifra del libro. Base: ventana medida del 2026-09-01 al 2026-11-30 (91 días, 3 línea(s), 300.00 USD); ritmo 100.00 USD por mes, división por meses (300.00 USD ÷ 3 meses completos); horizonte 12 mes(es) («en un ano»).',
    );
  });

  it('horizonte en meses: «en 6 meses» → 40 × 6 = 240.00', () => {
    const r = proy(responder(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en café en 6 meses?', O));
    assert.equal(r.proyectada.monto, 240);
  });

  it('horizonte hasta una fecha: «hasta marzo» → 102 días × 120/91 = 134.51, ritmo diario', () => {
    const r = proy(responder(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en café hasta marzo?', O));
    assert.equal(r.base.ritmoPor, 'dia');
    assert.equal(r.base.division, 'dias');
    assert.equal(r.base.horizonte.hasta, '2027-03-31');
    assert.equal(r.base.horizonte.n, 102);
    assert.equal(r.proyectada.monto, 134.51);
    declaradaComoProyeccion(r);
  });

  it('horizonte en semanas: «in 4 weeks» → 28 días × 120/91 = 36.92', () => {
    const r = proy(responder(LIBRO_P, 'At this rate, how much will I spend on coffee in 4 weeks?', O));
    assert.equal(r.base.horizonte.n, 28);
    assert.equal(r.proyectada.monto, 36.92);
  });

  it('horizonte a fin de año: «para fin de año» → 12 días × 120/91 = 15.82', () => {
    const r = proy(responder(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en café para fin de año?', O));
    assert.equal(r.base.horizonte.hasta, '2026-12-31');
    assert.equal(r.base.horizonte.n, 12);
    assert.equal(r.proyectada.monto, 15.82);
  });

  it('ventana de la frase: «medido en noviembre» → 45 ÷ 1 mes × 12 = 540.00', () => {
    const r = proy(responder(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en café en un año, medido en noviembre?', O));
    assert.equal(r.base.ventana.origen, 'frase');
    assert.equal(r.base.meses, 1);
    assert.equal(r.proyectada.monto, 540);
  });

  it('ventana que no es de meses completos: «medido este mes» → fórmula de días, 100 ÷ 19 × 365/12 = 160.09', () => {
    const r = proy(responder(LIBRO_P, 'Si sigo así, ¿cuánto gasto en gasolina al mes, medido este mes?', O));
    assert.equal(r.base.division, 'dias');
    assert.equal(r.base.ritmoPor, 'mes');
    assert.equal(r.proyectada.monto, 160.09);
    declaradaComoProyeccion(r);
  });

  it('el ahorro también se proyecta: «si sigo ahorrando así… en un año» → 1,200.00', () => {
    const r = proy(responder(LIBRO_P, 'Si sigo ahorrando así, ¿cuánto ahorraré en un año?', O));
    assert.equal(r.clase, 'ahorro');
    assert.equal(r.proyectada.monto, 1200);
  });
});

describe('D4 · las faltas', () => {
  it('frente sin líneas: falta el gasto, nombrado primero (es y en)', () => {
    for (const q of ['A este ritmo, ¿cuánto gastaré en sushi en un año?', 'At this rate, how much will I spend on sushi in a year?']) {
      const r = falta(responder(LIBRO_P, q, O));
      assert.equal(r.forma, 'proyeccion');
      assert.deepEqual(datos(r), ['gasto']);
    }
  });

  it('ventana sin cubrir: falta el historial', () => {
    const r = falta(responder(LIBRO_P_CORTO, 'A este ritmo, ¿cuánto gastaré en café en un año?', O));
    assert.deepEqual(datos(r), ['historial']);
  });

  it('horizonte que no se resuelve: falta el horizonte, nombrado (es y en)', () => {
    for (const q of ['A este ritmo, ¿cuánto gastaré en café en las vacaciones?', 'At this rate, how much will I spend on coffee over the holidays?']) {
      const r = falta(responder(LIBRO_P, q, O));
      assert.deepEqual(datos(r), ['horizonte']);
      assert.match(r.faltantes[0].detalle, /(vacaciones|holidays)/);
    }
  });

  it('sin horizonte: falta el horizonte', () => {
    const r = falta(responder(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en café?', O));
    assert.deepEqual(datos(r), ['horizonte']);
  });

  it('horizonte en una fecha ya pasada: falta el horizonte, no se proyecta hacia atrás', () => {
    const r = falta(responder(LIBRO_P, 'A este ritmo, ¿cuánto gastaré en café hasta noviembre de 2026?', O));
    assert.deepEqual(datos(r), ['horizonte']);
    assert.match(r.faltantes[0].detalle, /ya pasó/);
  });

  it('el orden: gasto, historial, horizonte', () => {
    const r = falta(responder(LIBRO_P_CORTO, 'A este ritmo, ¿cuánto gastaré en sushi?', O));
    assert.deepEqual(datos(r), ['gasto', 'historial', 'horizonte']);
  });

  it('monedas mezcladas sin tasa: falta la tasa (es y en)', () => {
    for (const q of ['A este ritmo, ¿cuánto gastaré en café en un año?', 'At this rate, how much will I spend on coffee in a year?']) {
      const r = falta(responder(LIBRO_P_NIO, q, O));
      assert.deepEqual(datos(r), ['tasa']);
      assert.match(r.faltantes[0].detalle, /NIO→USD/);
    }
  });

  it('con la tasa dada se suma; la tasa invertida no sirve', () => {
    const r = proy(responder(LIBRO_P_NIO, 'A este ritmo, ¿cuánto gastaré en café en un año?', { hoy: HOY, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.027 }] }));
    assert.equal(r.base.total.monto, 129.99);
    assert.equal(r.proyectada.monto, 519.96); // 129.99 ÷ 3 × 12
    const f = falta(responder(LIBRO_P_NIO, 'A este ritmo, ¿cuánto gastaré en café en un año?', { hoy: HOY, tasas: [{ de: 'USD', a: 'NIO', tasa: 37 }] }));
    assert.deepEqual(datos(f), ['tasa']);
  });
});

describe('D5 · el alcance de una meta: especímenes del encargo', () => {
  // Ahorro asentado: 300 (3 × 100); ritmo diario 300 ÷ 91; hasta 2027-03-31 son 102 días → 300 + 336.26 = 636.26.
  const casos = [
    // [frase, idioma, meta, fecha, días, proyectada, veredicto, margen o falta]
    ['¿Llego a mil dólares ahorrados para marzo?', 'es', 1000, '2027-03-31', 102, 636.26, 'no_llega', 363.74],
    ['Si sigo ahorrando así, ¿junto los 2.000 para diciembre?', 'es', 2000, '2026-12-31', 12, 339.56, 'no_llega', 1660.44],
    ['Will I reach 1,000 saved by March?', 'en', 1000, '2027-03-31', 102, 636.26, 'no_llega', 363.74],
    ['If I keep saving like this, will I reach $600 by March?', 'en', 600, '2027-03-31', 102, 636.26, 'llega', 36.26],
  ] as const;
  for (const [q, idioma, m, fecha, dias, p, veredicto, d] of casos) {
    for (const v of variantes(q)) {
      it(`${idioma}: «${v}»`, () => {
        const r = meta(responder(LIBRO_P, v, O));
        assert.equal(r.idioma, idioma);
        assert.equal(r.clase, 'ahorro');
        assert.deepEqual(r.meta, { monto: m, moneda: 'USD' });
        assert.equal(r.fecha, fecha);
        assert.deepEqual(r.acumulado, { cifra: { monto: 300, moneda: 'USD' }, lineas: 3 });
        assert.equal(r.base.horizonte.n, dias);
        assert.equal(r.base.ritmoPor, 'dia');
        assert.deepEqual(r.proyectada, { monto: p, moneda: 'USD' });
        assert.equal(r.veredicto, veredicto);
        if (veredicto === 'llega') {
          assert.deepEqual(r.margen, { monto: d, moneda: 'USD' });
          assert.equal(r.falta, undefined);
        } else {
          assert.deepEqual(r.falta, { monto: d, moneda: 'USD' });
          assert.equal(r.margen, undefined);
        }
        declaradaComoProyeccion(r);
      });
    }
  }

  it('llega, con su margen: «¿Llego a 500 dólares ahorrados para marzo?» → 136.26 sobre la meta', () => {
    const r = meta(responder(LIBRO_P, '¿Llego a 500 dólares ahorrados para marzo?', O));
    assert.equal(r.veredicto, 'llega');
    assert.equal(r.margen?.monto, 136.26);
    assert.match(r.resumen, /llegas\. A este ritmo tendrías 636\.26 USD al 2027-03-31, 136\.26 USD sobre la meta de 500\.00 USD/);
  });

  it('no llega, con lo que falta: el resumen lo dice', () => {
    const r = meta(responder(LIBRO_P, '¿Llego a mil dólares ahorrados para marzo?', O));
    assert.match(r.resumen, /no llegas\. A este ritmo tendrías 636\.26 USD al 2027-03-31; faltarían 363\.74 USD para la meta de 1,000\.00 USD/);
  });

  it('la meta ya alcanzada hoy llega, y lo declara', () => {
    const r = meta(responder(LIBRO_P, '¿Llego a 200 dólares ahorrados para marzo?', O));
    assert.equal(r.veredicto, 'llega');
    assert.equal(r.margen?.monto, 436.26);
    assert.ok(r.declaraciones.some((d) => /ya alcanza la meta hoy/.test(d)));
  });

  it('un mes sin año es el próximo de ese nombre, y se declara', () => {
    const r = meta(responder(LIBRO_P, '¿Llego a mil dólares ahorrados para marzo?', O));
    assert.ok(r.declaraciones.some((d) => /sin año se lee como el próximo de ese nombre: 2027-03/.test(d)));
    assert.ok(r.declaraciones.some((d) => /Un mes sin día se lee hasta su último día: 2027-03-31/.test(d)));
  });

  it('un día del mes en curso ya pasado, sin año: el del año que viene (2027-12-10, 356 días)', () => {
    const r = meta(responder(LIBRO_P, '¿Llego a mil dólares ahorrados para el 10 de diciembre?', O));
    assert.equal(r.fecha, '2027-12-10');
    assert.equal(r.base.horizonte.n, 356);
    assert.equal(r.proyectada.monto, 1473.63); // 300 + 300 × 356 ÷ 91
    assert.equal(r.veredicto, 'llega');
  });

  it('un fondo nombrado: «en Ahorro Demo» casa con su cuenta', () => {
    const r = meta(responder(LIBRO_P, '¿Llego a 500 dólares en Ahorro Demo para marzo?', O));
    assert.deepEqual(r.marcas, ['demo']);
    assert.equal(r.acumulado.cifra.monto, 300);
  });

  it('la meta sin moneda se lee en la moneda del ahorro, y se declara', () => {
    const r = meta(responder(LIBRO_P, 'Will I reach 1,000 saved by March?', O));
    assert.ok(r.declaraciones.some((d) => /The goal has no currency; it is read in USD/.test(d)));
  });
});

describe('D5 · las faltas', () => {
  it('la fecha ya pasada sale como falta de fecha, nombrada (es y en)', () => {
    for (const q of ['¿Llego a 500 dólares ahorrados para marzo de 2026?', 'Will I reach 500 saved by March 2026?']) {
      const r = falta(responder(LIBRO_P, q, O));
      assert.equal(r.forma, 'meta');
      assert.deepEqual(datos(r), ['fecha']);
      assert.match(r.faltantes[0].detalle, /2026-03-31/);
    }
  });

  it('sin fecha: falta la fecha', () => {
    const r = falta(responder(LIBRO_P, '¿Llego a mil dólares ahorrados?', O));
    assert.deepEqual(datos(r), ['fecha']);
  });

  it('fecha que no se fija: «para navidad»', () => {
    const r = falta(responder(LIBRO_P, '¿Llego a mil dólares para navidad?', O));
    assert.deepEqual(datos(r), ['fecha']);
  });

  it('sin meta: falta la meta; sin meta ni fecha: las dos, en ese orden', () => {
    assert.deepEqual(datos(falta(responder(LIBRO_P, '¿Llego a la meta para marzo?', O))), ['meta']);
    assert.deepEqual(datos(falta(responder(LIBRO_P, '¿Llego a la meta?', O))), ['meta', 'fecha']);
  });

  it('el ritmo sin historial: falta el historial', () => {
    const r = falta(responder(LIBRO_P_CORTO, '¿Llego a mil dólares ahorrados para marzo?', O));
    assert.deepEqual(datos(r), ['historial']);
  });

  it('un fondo nombrado sin líneas: falta el ahorro, nombrado primero', () => {
    const r = falta(responder(LIBRO_P, '¿Llego a mil dólares en el fondo de viaje para marzo?', O));
    assert.deepEqual(datos(r), ['ahorro']);
  });

  it('la meta en otra moneda sin tasa: falta la tasa (USD→NIO), nunca invertida', () => {
    const r = falta(responder(LIBRO_P, '¿Llego a mil córdobas ahorrados para marzo?', { hoy: HOY, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.027 }] }));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /USD→NIO/);
  });
});

describe('tajada 2 · la cerca: sin base, la cifra no sale', () => {
  const ctx = { n: '', hoy: HOY, idioma: 'es' as const, t: (es: string) => es, libro: { lineas: [], descartadas: 0 }, tasas: undefined };
  const base: BaseProyeccion = {
    ventana: { desde: '2026-09-01', hasta: '2026-11-30', dias: 91, origen: 'tres_meses_por_omision', texto: '' },
    total: { monto: 120, moneda: 'USD' },
    lineas: 3,
    ritmo: { monto: 40, moneda: 'USD' },
    ritmoPor: 'mes',
    division: 'meses',
    meses: 3,
    horizonte: { tipo: 'meses', n: 12, texto: 'en un ano' },
  };
  it('con la base entera, declara', () => {
    assert.match(declararProyeccion(ctx, base), /^Proyección, no cifra del libro\./);
  });
  it('sin horizonte, sin ritmo, sin división o sin ventana, lanza', () => {
    for (const roto of [
      { ...base, horizonte: undefined },
      { ...base, ritmo: { monto: NaN, moneda: 'USD' } },
      { ...base, division: undefined },
      { ...base, ventana: { ...base.ventana, dias: 0 } },
    ]) {
      assert.throws(() => declararProyeccion(ctx, roto as unknown as BaseProyeccion), /la cifra no sale/);
    }
  });
});

describe('tajada 2 · lecturas', () => {
  it('cifras de meta', () => {
    assert.equal(leerCifraMeta('llego a mil dolares')?.monto, 1000);
    assert.equal(leerCifraMeta('junto los 2.000')?.monto, 2000);
    assert.equal(leerCifraMeta('reach 1,000 saved')?.monto, 1000);
    assert.equal(leerCifraMeta('reach two thousand')?.monto, 2000);
    assert.equal(leerCifraMeta('llego a dos mil cordobas')?.moneda, 'NIO');
    assert.equal(leerCifraMeta('reach $1,500.50')?.monto, 1500.5);
  });
  it('fechas límite contra hoy', () => {
    const f = (s: string) => leerFechaLimite(s, HOY);
    assert.deepEqual(f('para marzo'), { fecha: '2027-03-31', texto: 'para marzo', porOmision: ['anio', 'dia'] });
    assert.deepEqual(f('by march 15, 2027'), { fecha: '2027-03-15', texto: 'by march 15, 2027', porOmision: [] });
    assert.deepEqual(f('para el 15 de marzo'), { fecha: '2027-03-15', texto: 'para el 15 de marzo', porOmision: ['anio'] });
    assert.deepEqual(f('para diciembre'), { fecha: '2026-12-31', texto: 'para diciembre', porOmision: ['anio', 'dia'] });
    assert.deepEqual(f('by march 2026'), { pasada: '2026-03-31', texto: 'by march 2026' });
    assert.deepEqual(f('para fin de ano'), { fecha: '2026-12-31', texto: 'para fin de ano', porOmision: [] });
    assert.equal(f('cuanto gasto'), null);
  });
});
