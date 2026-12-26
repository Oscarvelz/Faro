import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerRango } from './index.ts';
import type { LecturaRango } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function cerrado(frase: string, idioma: 'es' | 'en', desde: number, hasta: number, moneda: string): void {
  const esperado: LecturaRango = { desde, hasta, moneda };
  const out = leerRango(frase, idioma);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal('desde' in out! && out.desde > 0 && out.hasta > out.desde, true);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
}

function techo(frase: string, idioma: 'es' | 'en', hasta: number, moneda: string): void {
  const esperado: LecturaRango = { hasta, moneda };
  const out = leerRango(frase, idioma);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal('desde' in out!, false, `«${frase}» no debía traer desde`);
  assert.equal(out!.hasta > 0, true);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerRango(frase, idioma as 'es' | 'en'),
    null,
    `«${frase}» (${idioma}) debía ser null`,
  );
}

describe('intervalo cerrado · español', () => {
  test('formas principales con dígitos', () => {
    cerrado('entre 200 y 300 dólares', 'es', 200, 300, 'USD');
    cerrado('gasto entre 200 y 300 dólares', 'es', 200, 300, 'USD');
    cerrado('entre 200 dólares y 300 dólares', 'es', 200, 300, 'USD');
    cerrado('entre US$ 200 y US$ 300', 'es', 200, 300, 'USD');
    cerrado('de 200 a 300 dólares', 'es', 200, 300, 'USD');
    cerrado('desde 100 hasta 250 euros', 'es', 100, 250, 'EUR');
    cerrado('de 100 hasta 250 euros', 'es', 100, 250, 'EUR');
    cerrado('presupuesto de 100 a 200 euros', 'es', 100, 200, 'EUR');
    cerrado('200 a 300 dólares', 'es', 200, 300, 'USD');
    cerrado('200-300 USD', 'es', 200, 300, 'USD');
    cerrado('200 - 300 euros', 'es', 200, 300, 'EUR');
    cerrado('200–300 USD', 'es', 200, 300, 'USD');
  });

  test('decimales, hablados, moneda repetida y otras ISO', () => {
    cerrado('entre 50.25 y 80.5 dólares', 'es', 50.25, 80.5, 'USD');
    cerrado('entre 50,25 y 80,5 dólares', 'es', 50.25, 80.5, 'USD');
    cerrado('entre doscientos y trescientos dólares', 'es', 200, 300, 'USD');
    cerrado('de cien a doscientos cincuenta euros', 'es', 100, 250, 'EUR');
    cerrado('entre 200 U$S y 300 U$S', 'es', 200, 300, 'USD');
    cerrado('entre 40 y 80 córdobas', 'es', 40, 80, 'NIO');
    cerrado('de 100 a 250 C$', 'es', 100, 250, 'NIO');
    cerrado('entre 30 y 60 pesos dominicanos', 'es', 30, 60, 'DOP');
    cerrado('desde 80 hasta 120 DOP', 'es', 80, 120, 'DOP');
    cerrado('entre 90 y 150 pesos mexicanos', 'es', 90, 150, 'MXN');
    cerrado('de 20 a 40 libras', 'es', 20, 40, 'GBP');
    cerrado('entre 15 y 25 €', 'es', 15, 25, 'EUR');
    cerrado('entre 10 y 18 £', 'es', 10, 18, 'GBP');
    cerrado('entre 70 y 90 pesos colombianos', 'es', 70, 90, 'COP');
    cerrado('entre 70 y 90 pesos argentinos', 'es', 70, 90, 'ARS');
    cerrado('entre 70 y 90 pesos chilenos', 'es', 70, 90, 'CLP');
    cerrado('entre 70 y 90 pesos uruguayos', 'es', 70, 90, 'UYU');
    cerrado('de 25 a 40 soles', 'es', 25, 40, 'PEN');
    cerrado('de 18 a 30 quetzales', 'es', 18, 30, 'GTQ');
    cerrado('de 22 a 35 lempiras', 'es', 22, 35, 'HNL');
    cerrado('de 16 a 28 colones', 'es', 16, 28, 'CRC');
    cerrado('entre USD 200 y USD 300', 'es', 200, 300, 'USD');
  });
});

describe('intervalo cerrado · inglés', () => {
  test('main forms with digits', () => {
    cerrado('from 200 to 300 dollars', 'en', 200, 300, 'USD');
    cerrado('from 100 to 250 EUR', 'en', 100, 250, 'EUR');
    cerrado('between 200 and 300 dollars', 'en', 200, 300, 'USD');
    cerrado('spent between 50 USD and 80 USD', 'en', 50, 80, 'USD');
    cerrado('I spend between 200 and 300 dollars', 'en', 200, 300, 'USD');
    cerrado('budget from 100 to 200 USD', 'en', 100, 200, 'USD');
    cerrado('200 to 300 dollars', 'en', 200, 300, 'USD');
    cerrado('200-300 USD', 'en', 200, 300, 'USD');
    cerrado('200 - 300 euros', 'en', 200, 300, 'EUR');
    cerrado('200–300 USD', 'en', 200, 300, 'USD');
    cerrado('from US$ 200 to US$ 300', 'en', 200, 300, 'USD');
  });

  test('decimals, spoken numbers and other ISO currencies', () => {
    cerrado('between 50.25 and 80.5 dollars', 'en', 50.25, 80.5, 'USD');
    cerrado('between two hundred and three hundred dollars', 'en', 200, 300, 'USD');
    cerrado('from one hundred to two hundred fifty euros', 'en', 100, 250, 'EUR');
    cerrado('between 40 and 80 cordobas', 'en', 40, 80, 'NIO');
    cerrado('from 100 to 250 C$', 'en', 100, 250, 'NIO');
    cerrado('between 30 and 60 Dominican pesos', 'en', 30, 60, 'DOP');
    cerrado('from 80 to 120 DOP', 'en', 80, 120, 'DOP');
    cerrado('between 90 and 150 Mexican pesos', 'en', 90, 150, 'MXN');
    cerrado('from 20 to 40 pounds', 'en', 20, 40, 'GBP');
    cerrado('between 15 and 25 €', 'en', 15, 25, 'EUR');
    cerrado('between 70 and 90 Colombian pesos', 'en', 70, 90, 'COP');
    cerrado('between USD 200 and USD 300', 'en', 200, 300, 'USD');
  });
});

describe('solo techo · español', () => {
  test('hasta, máximo, como máximo, no más de y parientes', () => {
    techo('hasta 300 dólares', 'es', 300, 'USD');
    techo('puedo gastar hasta 300 euros', 'es', 300, 'EUR');
    techo('máximo 300 dólares', 'es', 300, 'USD');
    techo('maximo 300 dolares', 'es', 300, 'USD');
    techo('como máximo 250 euros', 'es', 250, 'EUR');
    techo('como maximo 250 euros', 'es', 250, 'EUR');
    techo('un máximo de 180 dólares', 'es', 180, 'USD');
    techo('no más de 300 dólares', 'es', 300, 'USD');
    techo('no mas de 300 dolares', 'es', 300, 'USD');
    techo('a lo sumo 90 córdobas', 'es', 90, 'NIO');
    techo('tope de 75 USD', 'es', 75, 'USD');
    techo('con tope de 75 USD', 'es', 75, 'USD');
    techo('hasta trescientos dólares', 'es', 300, 'USD');
    techo('hasta 80.5 euros', 'es', 80.5, 'EUR');
    techo('hasta 80,5 euros', 'es', 80.5, 'EUR');
    techo('hasta US$ 300', 'es', 300, 'USD');
    techo('hasta 40 pesos dominicanos', 'es', 40, 'DOP');
    techo('máximo 60 pesos mexicanos', 'es', 60, 'MXN');
  });
});

describe('solo techo · inglés', () => {
  test('up to, at most, max, no more than and relatives', () => {
    techo('up to 300 dollars', 'en', 300, 'USD');
    techo('I can spend up to 300 USD', 'en', 300, 'USD');
    techo('at most 300 dollars', 'en', 300, 'USD');
    techo('max 200 euros', 'en', 200, 'EUR');
    techo('maximum 200 euros', 'en', 200, 'EUR');
    techo('maximum of 200 euros', 'en', 200, 'EUR');
    techo('no more than 300 dollars', 'en', 300, 'USD');
    techo('not more than 150 USD', 'en', 150, 'USD');
    techo('capped at 90 cordobas', 'en', 90, 'NIO');
    techo('up to three hundred dollars', 'en', 300, 'USD');
    techo('up to 80.5 euros', 'en', 80.5, 'EUR');
    techo('up to US$ 300', 'en', 300, 'USD');
    techo('at most 40 Dominican pesos', 'en', 40, 'DOP');
    techo('max 60 Mexican pesos', 'en', 60, 'MXN');
  });
});

describe('solo piso · hueco de contrato', () => {
  test('desde, al menos, at least, minimum → null', () => {
    nulo('desde 200 dólares', 'es');
    nulo('al menos 200 dólares', 'es');
    nulo('por lo menos 200 euros', 'es');
    nulo('mínimo 200 USD', 'es');
    nulo('minimo 200 USD', 'es');
    nulo('at least 200 dollars', 'en');
    nulo('minimum 200 USD', 'en');
    nulo('from 200 dollars', 'en');
  });
});

describe('desigualdad estricta', () => {
  test('menos de, under, más de, over → null', () => {
    nulo('menos de 300 dólares', 'es');
    nulo('más de 200 dólares', 'es');
    nulo('mas de 200 dolares', 'es');
    nulo('under 300 dollars', 'en');
    nulo('below 300 dollars', 'en');
    nulo('over 200 dollars', 'en');
    nulo('more than 200 dollars', 'en');
  });
});

describe('cotas invertidas o degeneradas', () => {
  test('300..200 y 200..200 → null', () => {
    nulo('entre 300 y 200 dólares', 'es');
    nulo('entre 200 y 200 dólares', 'es');
    nulo('from 300 to 200 dollars', 'en');
    nulo('between 200 and 200 USD', 'en');
    nulo('de 250 a 100 euros', 'es');
    nulo('200-200 USD', 'es');
  });
});

describe('alternancia o / or', () => {
  test('200 o 300 y 200 or 300 → null', () => {
    nulo('200 o 300 dólares', 'es');
    nulo('200 or 300 dollars', 'en');
    nulo('entre 200 o 300 dólares', 'es');
    nulo('between 200 or 300 dollars', 'en');
  });
});

describe('moneda conflictiva, ambigua o ausente', () => {
  test('conflicto, $, pesos y falta de moneda → null', () => {
    nulo('entre 200 dólares y 300 euros', 'es');
    nulo('from 200 USD to 300 EUR', 'en');
    nulo('hasta $300', 'es');
    nulo('up to $300', 'en');
    nulo('entre $200 y $300', 'es');
    nulo('up to $300 USD', 'en');
    nulo('entre 200 y 300 pesos', 'es');
    nulo('between 200 and 300 pesos', 'en');
    nulo('entre 200 y 300', 'es');
    nulo('up to 300', 'en');
    nulo('hasta 300', 'es');
    nulo('from 200 to 300', 'en');
  });
});

describe('frontera con grok/cifras', () => {
  test('cifra exacta sin marca de rango → null', () => {
    nulo('300 dólares', 'es');
    nulo('300 dollars', 'en');
    nulo('gasté 300 euros', 'es');
    nulo('I spent 300 dollars', 'en');
  });
});

describe('frontera con grok/aproximaciones', () => {
  test('aproximación sola o mezclada con rango → null', () => {
    nulo('como 300 dólares', 'es');
    nulo('unos 300 euros', 'es');
    nulo('about 300 dollars', 'en');
    nulo('roughly 300 USD', 'en');
    nulo('como entre 200 y 300 dólares', 'es');
    nulo('about between 200 and 300 dollars', 'en');
    nulo('alrededor de 200 a 300 euros', 'es');
  });
});

describe('frontera con grok/intereses', () => {
  test('tasas e importes de interés → null', () => {
    nulo('entre 18% y 24% anual', 'es');
    nulo('hasta 24% anual', 'es');
    nulo('entre 20 y 30 dólares de interés', 'es');
    nulo('up to 24% APR', 'en');
    nulo('between 18 and 24 percent', 'en');
    nulo('up to 30 dollars in interest', 'en');
  });
});

describe('frontera con grok/cuotas', () => {
  test('cuotas y pagos periódicos → null', () => {
    nulo('entre 6 y 12 cuotas de 80 dólares', 'es');
    nulo('hasta 12 cuotas de 80 dólares', 'es');
    nulo('between 6 and 12 payments of 80 dollars', 'en');
    nulo('up to 6 installments of 50 euros', 'en');
  });
});

describe('frontera con grok/horas, grok/fechas y grok/duraciones', () => {
  test('hora, fecha y duración → null', () => {
    nulo('de 2 a 4 pm', 'es');
    nulo('entre las 3 y las 5', 'es');
    nulo('del 10 al 15 de mayo', 'es');
    nulo('entre 2 y 4 días', 'es');
    nulo('from 2 to 4 pm', 'en');
    nulo('May 10 to 15', 'en');
    nulo('between 2 and 4 days', 'en');
    nulo('from 3 to 5 hours', 'en');
  });
});

describe('cero, negativo, tres cifras, separador, lengua y entrada inválida', () => {
  test('cero y negativo → null', () => {
    nulo('hasta 0 dólares', 'es');
    nulo('entre 0 y 300 dólares', 'es');
    nulo('up to 0 dollars', 'en');
    nulo('between 0 and 50 dollars', 'en');
    nulo('hasta -50 dólares', 'es');
    nulo('up to -50 dollars', 'en');
    nulo('hasta menos 50 dólares', 'es');
  });

  test('tres o más cifras → null', () => {
    nulo('entre 100 y 200 y 300 dólares', 'es');
    nulo('between 100 and 200 and 300 dollars', 'en');
    nulo('gasto 50 entre 200 y 300 dólares', 'es');
  });

  test('separador ambiguo de tres dígitos → null', () => {
    nulo('entre 1.200 y 1.500 dólares', 'es');
    nulo('hasta 1.200 dólares', 'es');
    nulo('between 1,200 and 1,500 dollars', 'en');
    nulo('up to 1,200 dollars', 'en');
    nulo('entre 1,200 y 1,500 dólares', 'es');
    nulo('between 1.200 and 1.500 dollars', 'en');
    nulo('hasta 50,25 dollars', 'en');
    nulo('entre 1.200,50 y 2.000 dólares', 'es');
  });

  test('separación estricta de lengua', () => {
    nulo('entre 200 y 300 dollars', 'es');
    nulo('between 200 and 300 dólares', 'en');
    nulo('between 200 and 300 dollars', 'es');
    nulo('entre 200 y 300 dólares', 'en');
    nulo('up to 300 dollars', 'es');
    nulo('hasta 300 dólares', 'en');
    nulo('from 200 to 300 dollars', 'es');
    nulo('de 200 a 300 dólares', 'en');
    nulo('200 to 300 dollars', 'es');
    nulo('200 a 300 dólares', 'en');
  });

  test('idioma inválido o vacío → null', () => {
    nulo('entre 200 y 300 dólares', 'fr');
    nulo('between 200 and 300 dollars', 'pt');
    nulo('', 'es');
    nulo('   ', 'en');
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa reloj, azar ni escrituras', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    assert.ok(files.length > 0, 'no hay archivos de lectura');
    const prohibido = new RegExp(
      ['\\bDa' + 'te\\b', '\\bIn' + 'tl\\b', '\\bTem' + 'poral\\b', '\\bperfor' + 'mance\\b', 'Math\\.ran' + 'dom', 'writeFile', 'appendFile', 'createWriteStream'].join('|'),
    );
    for (const f of files) {
      const src = readFileSync(join(DIR, f), 'utf8');
      assert.equal(prohibido.test(src), false, `${f} usa reloj, azar o escritura`);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    const a = leerRango('entre 200 y 300 dólares', 'es');
    const b = leerRango('entre 200 y 300 dólares', 'es');
    assert.deepEqual(a, b);
    assert.deepEqual(a, { desde: 200, hasta: 300, moneda: 'USD' });
    const c = leerRango('up to 300 dollars', 'en');
    const d = leerRango('up to 300 dollars', 'en');
    assert.deepEqual(c, d);
    assert.deepEqual(c, { hasta: 300, moneda: 'USD' });
    const e = leerRango('entre 30 y 60 pesos dominicanos', 'es');
    const f = leerRango('entre 30 y 60 pesos dominicanos', 'es');
    assert.deepEqual(e, f);
    assert.deepEqual(e, { desde: 30, hasta: 60, moneda: 'DOP' });
  });
});
