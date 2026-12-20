// Pruebas de la tercera tajada: forma 7 (hecho negado por categoría y periodo) y
// forma 8 (abono contrafactual a una deuda). Datos 100 % sintéticos (libro-prueba.ts).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderContrafactual as responder } from './contrafactual.ts';
import { HOY, LIBRO7 } from './libro-prueba.ts';
import type { Linea, Resultado, ResultadoCalculado, ResultadoFaltaDato } from './tipos.ts';

const O = { hoy: HOY };
function calc(r: Resultado): ResultadoCalculado {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  return r as ResultadoCalculado;
}
function falta(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');
const datos = (r: ResultadoFaltaDato) => r.faltantes.map((f) => f.dato);

const ESPECIMEN7 = {
  es: 'Si no hubiera gastado en restaurantes en noviembre, ¿cuánto tendría en mi cuenta de Chase?',
  en: "If I hadn't spent on eating out in November, how much would I have in my Chase account?",
} as const;
const ESPECIMEN8 = {
  es: 'Si hubiera abonado $200 más a la tarjeta Visa en noviembre, ¿cuánto debería hoy?',
  en: 'If I had paid an extra $200 toward my Visa card last month, how much would I owe now?',
} as const;

describe('forma 7 · el hecho negado por categoría y periodo', () => {
  for (const [idioma, q] of Object.entries(ESPECIMEN7)) {
    for (const v of [q, sinSignos(q)]) {
      it(`espécimen ${idioma}${v === q ? '' : ' sin signos'}: devuelve a Chase el gasto de noviembre`, () => {
        const r = calc(responder(LIBRO7, v, O));
        assert.equal(r.forma, 'categoria_negada');
        assert.equal(r.idioma, idioma);
        assert.deepEqual([r.periodo?.desde, r.periodo?.hasta], ['2026-11-01', '2026-11-30']);
        assert.equal(r.supuesto.lineas_negadas, 2); // 40 + 60; la de octubre queda fuera
        assert.deepEqual(r.real.cifra, { monto: 4015, moneda: 'USD' });
        assert.deepEqual(r.diferencia, { monto: 100, moneda: 'USD' });
        assert.deepEqual(r.hipotetica, { monto: 4115, moneda: 'USD' });
      });
    }
  }

  it('pregunta de ahorro: las suma como ahorro', () => {
    const r = calc(responder(LIBRO7, 'Si no hubiera gastado en restaurantes en noviembre, ¿cuánto hubiera ahorrado?', O));
    // Ahorro del 2026-11-01 a hoy: 100 + 80 + 40 = 220.
    assert.deepEqual(r.real.cifra, { monto: 220, moneda: 'USD' });
    assert.deepEqual(r.hipotetica, { monto: 320, moneda: 'USD' });
  });

  it('el mes pasado y este año también fijan el periodo', () => {
    const a = calc(responder(LIBRO7, 'if i hadnt spent on eating out last month how much would i have in my chase account', O));
    assert.equal(a.supuesto.lineas_negadas, 2);
    const b = calc(responder(LIBRO7, 'Si no hubiera gastado en restaurantes este año, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.equal(b.supuesto.lineas_negadas, 3);
    assert.deepEqual(b.hipotetica, { monto: 4150, moneda: 'USD' });
  });

  it('categoría sin líneas en el periodo → falta el hecho, con la categoría y el periodo', () => {
    const r = falta(responder(LIBRO7, 'Si no hubiera gastado en restaurantes en septiembre, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.equal(r.forma, 'categoria_negada');
    assert.deepEqual(datos(r), ['hecho']);
    assert.match(r.faltantes[0].detalle, /restaurantes/);
    assert.match(r.faltantes[0].detalle, /septiembre/);
  });

  it('periodo que no se fija en fechas → falta el periodo y se nombra', () => {
    for (const q of [
      'Si no hubiera gastado en restaurantes en las vacaciones, ¿cuánto tendría en mi cuenta de Chase?',
      "If I hadn't spent on eating out over the holidays, how much would I have in my Chase account?",
    ]) {
      const r = falta(responder(LIBRO7, q, O));
      assert.equal(r.forma, 'categoria_negada');
      assert.deepEqual(datos(r), ['periodo']);
      assert.match(r.faltantes[0].detalle, /vacaciones|holidays/);
    }
  });

  it('frontera con la forma 5: con monto manda la 5, sin monto con periodo manda la 7', () => {
    const cinco = calc(responder(LIBRO7, 'Si no hubiera gastado $40 en restaurantes en noviembre, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.equal(cinco.forma, 'hecho_negado');
    assert.deepEqual(cinco.hipotetica, { monto: 4055, moneda: 'USD' });
    const siete = calc(responder(LIBRO7, ESPECIMEN7.es, O));
    assert.equal(siete.forma, 'categoria_negada');
  });

  // Expectativa cambiada por fallo de la casa (19 dic): antes «sigue en la forma 5».
  it('sin monto y sin periodo, marcas que nombran una clase → forma 7, falta el periodo', () => {
    for (const q of [
      'Si no hubiera gastado en restaurantes, ¿cuánto tendría en mi cuenta de Chase?',
      "If I hadn't spent on eating out, how much would I have in my Chase account?",
    ]) {
      const r = falta(responder(LIBRO7, q, O));
      assert.equal(r.forma, 'categoria_negada');
      assert.deepEqual(datos(r), ['periodo']);
      assert.match(r.faltantes[0].detalle, /3/);
    }
  });

  it('sin monto y sin periodo, marcas que señalan exactamente un hecho → forma 5 lo niega', () => {
    const r = calc(responder(LIBRO7, 'Si no hubiera comprado en el súper, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.equal(r.forma, 'hecho_negado');
    assert.deepEqual(r.diferencia, { monto: 300, moneda: 'USD' });
  });

  it('el faltante de la forma 7 no dobla la palabra del periodo', () => {
    const r = falta(responder(LIBRO7, 'Si no hubiera gastado en restaurantes en diciembre, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.doesNotMatch(r.faltantes[0].detalle, /\ben en\b/);
    assert.match(r.faltantes[0].detalle, /«en diciembre»/);
  });

  it('una línea de la categoría asentada en otra cuenta → falta la cuenta', () => {
    const libro: Linea[] = [...LIBRO7, { fecha: '2026-11-15', monto: 25, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'restaurante' }];
    const r = falta(responder(libro, ESPECIMEN7.es, O));
    assert.deepEqual(datos(r), ['cuenta']);
    assert.match(r.faltantes[0].detalle, /Efectivo/);
  });

  it('no modifica la entrada', () => {
    const copia = structuredClone(LIBRO7);
    const antes = JSON.stringify(copia);
    for (const q of [...Object.values(ESPECIMEN7), ...Object.values(ESPECIMEN8)]) {
      responder(Object.freeze(copia.map((l) => Object.freeze({ ...l }))), q, O);
      responder(copia, q, O);
    }
    assert.equal(JSON.stringify(copia), antes);
  });
});

describe('forma 8 · el abono contrafactual a una deuda', () => {
  for (const [idioma, q] of Object.entries(ESPECIMEN8)) {
    for (const v of [q, sinSignos(q)]) {
      it(`espécimen ${idioma}${v === q ? '' : ' sin signos'}: 650 − 200 = 450, sin intereses`, () => {
        const r = calc(responder(LIBRO7, v, O));
        assert.equal(r.forma, 'abono_deuda');
        assert.equal(r.idioma, idioma);
        assert.equal(r.supuesto.deuda, 'Visa');
        assert.deepEqual(r.real.cifra, { monto: 650, moneda: 'USD' });
        assert.deepEqual(r.hipotetica, { monto: 450, moneda: 'USD' });
        assert.deepEqual(r.diferencia, { monto: -200, moneda: 'USD' });
        assert.ok(r.declaraciones.some((d) => /intereses|interest/.test(d)));
      });
    }
  }

  it('el abono pasa de la deuda → deuda en cero, con el sobrante declarado', () => {
    const r = calc(responder(LIBRO7, 'Si hubiera abonado $800 más a la tarjeta Visa, ¿cuánto debería hoy?', O));
    assert.deepEqual(r.hipotetica, { monto: 0, moneda: 'USD' });
    assert.equal(r.supuesto.sobrante, 150);
    assert.ok(r.declaraciones.some((d) => d.includes('no negativa')));
  });

  it('la deuda o la tarjeta no está en el libro → falta la deuda y se nombra', () => {
    const r = falta(responder(LIBRO7, 'Si hubiera abonado $200 más a la tarjeta Mastercard, ¿cuánto debería hoy?', O));
    assert.equal(r.forma, 'abono_deuda');
    assert.deepEqual(datos(r), ['deuda']);
    assert.match(r.faltantes[0].detalle, /mastercard/);
  });

  it('sin decir qué deuda → falta la deuda', () => {
    const r = falta(responder(LIBRO7, 'If I had paid an extra $200 on my card, how much would I owe now?', O));
    assert.deepEqual(datos(r), ['deuda']);
  });

  it('abono en córdobas y deuda en dólares sin tasa → falta la tasa', () => {
    const r = falta(responder(LIBRO7, 'Si hubiera abonado C$2000 más a la tarjeta Visa, ¿cuánto debería?', O));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /NIO→USD/);
  });

  it('pesos: nunca se convierten solos; con tasa dada, calcula', () => {
    const q = 'Si hubiera abonado 2000 pesos más a la tarjeta Visa, ¿cuánto debería hoy?';
    const r = falta(responder(LIBRO7, q, O));
    assert.match(r.faltantes[0].detalle, /PESOS→USD/);
    const c = calc(responder(LIBRO7, q, { hoy: HOY, tasas: [{ de: 'PESOS', a: 'USD', tasa: 0.05 }] }));
    assert.deepEqual(c.hipotetica, { monto: 550, moneda: 'USD' });
  });

  it('una línea de otro tipo en la cuenta de la deuda → falta la deuda (no sé cómo cuenta)', () => {
    const libro: Linea[] = [...LIBRO7, { fecha: '2026-12-01', monto: 75, moneda: 'USD', tipo: 'gasto', cuenta: 'Visa', nota: 'compra' }];
    const r = falta(responder(libro, ESPECIMEN8.es, O));
    assert.deepEqual(datos(r), ['deuda']);
  });

  it('dos deudas que casan con el nombre → falta la deuda, con las dos', () => {
    const libro: Linea[] = [...LIBRO7, { fecha: '2026-10-06', monto: 300, moneda: 'USD', tipo: 'deuda', cuenta: 'Visa Oro', nota: '' }];
    const r = falta(responder(libro, ESPECIMEN8.es, O));
    assert.deepEqual(datos(r), ['deuda']);
    assert.match(r.faltantes[0].detalle, /Visa Oro/);
  });
});
