import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerAproximacion } from './index.ts';
import type { LecturaAproximacion } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(frase: string, idioma: 'es' | 'en', esperado: LecturaAproximacion): void {
  const out = leerAproximacion(frase, idioma);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal(Number.isFinite(out!.cantidad) && out!.cantidad > 0, true, `cantidad inválida en «${frase}»`);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerAproximacion(frase, idioma as 'es' | 'en'),
    null,
    `«${frase}» (${idioma}) debía ser null`,
  );
}

const aprox = (cantidad: number, moneda: string): LecturaAproximacion => ({
  cantidad,
  moneda,
});

describe('marcas principales · español', () => {
  test('preposición, posposición, DOP y preámbulos', () => {
    ok('como 200 dólares', 'es', aprox(200, 'USD'));
    ok('unos 50 pesos dominicanos', 'es', aprox(50, 'DOP'));
    ok('unas 40 córdobas', 'es', aprox(40, 'NIO'));
    ok('como unos 80 dólares', 'es', aprox(80, 'USD'));
    ok('como unas 25 euros', 'es', aprox(25, 'EUR'));
    ok('cerca de 120 euros', 'es', aprox(120, 'EUR'));
    ok('alrededor de 300 córdobas', 'es', aprox(300, 'NIO'));
    ok('más o menos 30 dólares', 'es', aprox(30, 'USD'));
    ok('mas o menos 30 dolares', 'es', aprox(30, 'USD'));
    ok('aproximadamente 75 USD', 'es', aprox(75, 'USD'));
    ok('aprox 60 euros', 'es', aprox(60, 'EUR'));
    ok('aprox. 60 euros', 'es', aprox(60, 'EUR'));
    ok('casi 90 dólares', 'es', aprox(90, 'USD'));
    ok('por ahí de 45 pesos mexicanos', 'es', aprox(45, 'MXN'));
    ok('por ahi de 45 pesos mexicanos', 'es', aprox(45, 'MXN'));
    ok('200 dólares más o menos', 'es', aprox(200, 'USD'));
    ok('50 euros aproximadamente', 'es', aprox(50, 'EUR'));
    ok('80 USD aprox', 'es', aprox(80, 'USD'));
    ok('80 USD aprox.', 'es', aprox(80, 'USD'));
    ok('gasté como 200 dólares', 'es', aprox(200, 'USD'));
    ok('cuesta unos 50 pesos dominicanos', 'es', aprox(50, 'DOP'));
    ok('fueron cerca de 120 euros', 'es', aprox(120, 'EUR'));
    ok('pagué más o menos 30 dólares', 'es', aprox(30, 'USD'));
    ok('gasté 200 dólares más o menos', 'es', aprox(200, 'USD'));
  });

  test('decimales, hablados y otras monedas inequívocas', () => {
    ok('como 50.25 dólares', 'es', aprox(50.25, 'USD'));
    ok('como 50,25 dólares', 'es', aprox(50.25, 'USD'));
    ok('como doscientos dólares', 'es', aprox(200, 'USD'));
    ok('unos ochenta punto cinco euros', 'es', aprox(80.5, 'EUR'));
    ok('como 50 US$', 'es', aprox(50, 'USD'));
    ok('como 50 U$S', 'es', aprox(50, 'USD'));
    ok('alrededor de 500 C$', 'es', aprox(500, 'NIO'));
    ok('cerca de 20 libras', 'es', aprox(20, 'GBP'));
    ok('unos 15 £', 'es', aprox(15, 'GBP'));
    ok('como 40 €', 'es', aprox(40, 'EUR'));
    ok('unos 70 pesos colombianos', 'es', aprox(70, 'COP'));
    ok('unos 70 pesos argentinos', 'es', aprox(70, 'ARS'));
    ok('unos 70 pesos chilenos', 'es', aprox(70, 'CLP'));
    ok('unos 70 pesos uruguayos', 'es', aprox(70, 'UYU'));
    ok('como 25 soles', 'es', aprox(25, 'PEN'));
    ok('como 18 quetzales', 'es', aprox(18, 'GTQ'));
    ok('como 22 lempiras', 'es', aprox(22, 'HNL'));
    ok('como 16 colones', 'es', aprox(16, 'CRC'));
    ok('como un millón de dólares', 'es', aprox(1_000_000, 'USD'));
    ok('como USD 50', 'es', aprox(50, 'USD'));
    ok('como 50 DOP', 'es', aprox(50, 'DOP'));
  });
});

describe('marcas principales · inglés', () => {
  test('preposition, postposition and natural preambles', () => {
    ok('about 50 dollars', 'en', aprox(50, 'USD'));
    ok('around 200 USD', 'en', aprox(200, 'USD'));
    ok('roughly 75 euros', 'en', aprox(75, 'EUR'));
    ok('approximately 40 pounds', 'en', aprox(40, 'GBP'));
    ok('approx 30 USD', 'en', aprox(30, 'USD'));
    ok('approx. 30 USD', 'en', aprox(30, 'USD'));
    ok('nearly 90 dollars', 'en', aprox(90, 'USD'));
    ok('almost 15 euros', 'en', aprox(15, 'EUR'));
    ok('more or less 25 dollars', 'en', aprox(25, 'USD'));
    ok('close to 60 USD', 'en', aprox(60, 'USD'));
    ok('50 dollars or so', 'en', aprox(50, 'USD'));
    ok('200 USD more or less', 'en', aprox(200, 'USD'));
    ok('75 euros approximately', 'en', aprox(75, 'EUR'));
    ok('40 pounds approx', 'en', aprox(40, 'GBP'));
    ok('I spent about 50 dollars', 'en', aprox(50, 'USD'));
    ok('it costs around 200 euros', 'en', aprox(200, 'EUR'));
    ok('paid roughly 75 USD', 'en', aprox(75, 'USD'));
    ok('about 50 Dominican pesos', 'en', aprox(50, 'DOP'));
    ok('around 80 Mexican pesos', 'en', aprox(80, 'MXN'));
  });

  test('decimals, spoken numbers and unambiguous currencies', () => {
    ok('about 50.25 dollars', 'en', aprox(50.25, 'USD'));
    ok('about fifty dollars', 'en', aprox(50, 'USD'));
    ok('around eighty point five euros', 'en', aprox(80.5, 'EUR'));
    ok('about 50 US$', 'en', aprox(50, 'USD'));
    ok('about 500 C$', 'en', aprox(500, 'NIO'));
    ok('about 500 córdobas', 'en', aprox(500, 'NIO'));
    ok('roughly 20 £', 'en', aprox(20, 'GBP'));
    ok('about 40 €', 'en', aprox(40, 'EUR'));
    ok('about 70 Colombian pesos', 'en', aprox(70, 'COP'));
    ok('about 70 Argentine pesos', 'en', aprox(70, 'ARS'));
    ok('about 70 Chilean pesos', 'en', aprox(70, 'CLP'));
    ok('about 70 Uruguayan pesos', 'en', aprox(70, 'UYU'));
    ok('about 25 soles', 'en', aprox(25, 'PEN'));
    ok('about 18 quetzales', 'en', aprox(18, 'GTQ'));
    ok('about 22 lempiras', 'en', aprox(22, 'HNL'));
    ok('about 16 colones', 'en', aprox(16, 'CRC'));
    ok('about a million dollars', 'en', aprox(1_000_000, 'USD'));
    ok('about DOP 50', 'en', aprox(50, 'DOP'));
  });
});

describe('cifra exacta sin marca de aproximación', () => {
  test('pertenece a grok/cifras → null', () => {
    nulo('200 dólares', 'es');
    nulo('50 dollars', 'en');
    nulo('gasté 200 dólares', 'es');
    nulo('I spent 50 USD', 'en');
    nulo('50 pesos dominicanos', 'es');
    nulo('120 euros', 'es');
  });
});

describe('rangos disfrazados', () => {
  test('dos cifras no son un único importe hablado → null', () => {
    nulo('entre 40 y 50 dólares', 'es');
    nulo('como entre 40 y 50 dólares', 'es');
    nulo('unos 40 o 50 dólares', 'es');
    nulo('de 40 a 50 euros', 'es');
    nulo('between 40 and 50 dollars', 'en');
    nulo('about 40 to 50 USD', 'en');
    nulo('roughly 40 or 50 dollars', 'en');
  });
});

describe('marca sin cifra', () => {
  test('aproximación sin importe → null', () => {
    nulo('como unos dólares', 'es');
    nulo('cerca de euros', 'es');
    nulo('about some dollars', 'en');
    nulo('roughly dollars', 'en');
    nulo('alrededor de dólares', 'es');
  });
});

describe('aproximaciones que no son dinero', () => {
  test('hora → null', () => {
    nulo('como a las 5', 'es');
    nulo('alrededor de las 3 pm', 'es');
    nulo('around 5 pm', 'en');
    nulo('about 3 o\'clock', 'en');
  });

  test('duración → null', () => {
    nulo('unos días', 'es');
    nulo('como 3 horas', 'es');
    nulo('about 3 days', 'en');
    nulo('roughly two weeks', 'en');
  });

  test('conteos llanos → null', () => {
    nulo('unos 5 libros', 'es');
    nulo('about 10 people', 'en');
  });
});

describe('moneda ambigua o ausente', () => {
  test('$ desnudo, pesos sin país y sin moneda → null', () => {
    nulo('como $50', 'es');
    nulo('about $50', 'en');
    nulo('como $50 USD', 'es');
    nulo('unos 50 pesos', 'es');
    nulo('about 50 pesos', 'en');
    nulo('como 200', 'es');
    nulo('about 50', 'en');
  });
});

describe('frontera con grok/intereses', () => {
  test('tasas → null', () => {
    nulo('como 24% anual', 'es');
    nulo('alrededor del 3% mensual', 'es');
    nulo('about 24% APR', 'en');
    nulo('roughly 3 percent', 'en');
  });

  test('importe de interés → null', () => {
    nulo('como 24 dólares de interés', 'es');
    nulo('unos 50 dólares de intereses', 'es');
    nulo('about 50 dollars in interest', 'en');
    nulo('roughly 30 USD of interest', 'en');
  });
});

describe('frontera con grok/cuotas', () => {
  test('cuotas y pagos periódicos → null', () => {
    nulo('como 12 cuotas de 80 dólares', 'es');
    nulo('la cuota es como de 120 dólares', 'es');
    nulo('unos 6 pagos de 50 euros', 'es');
    nulo('about 12 payments of 80 dollars', 'en');
    nulo('roughly 95 USD monthly payment', 'en');
    nulo('about 6 installments of 50 euros', 'en');
  });
});

describe('cero, negativo, varios importes, lengua y pureza de entrada', () => {
  test('cero y negativo → null', () => {
    nulo('como 0 dólares', 'es');
    nulo('como cero dólares', 'es');
    nulo('about 0 dollars', 'en');
    nulo('about zero dollars', 'en');
    nulo('como -50 dólares', 'es');
    nulo('about -50 dollars', 'en');
    nulo('menos 50 dólares', 'es');
  });

  test('varios importes → null', () => {
    nulo('como 50 dólares y 20 euros', 'es');
    nulo('about 50 dollars and 20 euros', 'en');
  });

  test('separación estricta de lengua', () => {
    nulo('como 50 dollars', 'es');
    nulo('about 50 dólares', 'en');
    nulo('about 50 dollars', 'es');
    nulo('como 200 dólares', 'en');
    nulo('unos 50 pesos dominicanos', 'en');
    nulo('about 50 Dominican pesos', 'es');
    nulo('50 dollars or so', 'es');
    nulo('200 dólares más o menos', 'en');
  });

  test('idioma inválido, vacío o separador ambiguo', () => {
    nulo('como 200 dólares', 'fr');
    nulo('about 50 dollars', 'pt');
    nulo('', 'es');
    nulo('   ', 'en');
    nulo('como 1.200 dólares', 'es');
    nulo('about 1,200 dollars', 'en');
    nulo('about 50,25 dollars', 'en');
    nulo('como 1.200,50 dólares', 'es');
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
    const a = leerAproximacion('como 200 dólares', 'es');
    const b = leerAproximacion('como 200 dólares', 'es');
    assert.deepEqual(a, b);
    assert.deepEqual(a, aprox(200, 'USD'));
    const c = leerAproximacion('I spent about 50 dollars', 'en');
    const d = leerAproximacion('I spent about 50 dollars', 'en');
    assert.deepEqual(c, d);
    assert.deepEqual(c, aprox(50, 'USD'));
    const e = leerAproximacion('unos 50 pesos dominicanos', 'es');
    const f = leerAproximacion('unos 50 pesos dominicanos', 'es');
    assert.deepEqual(e, f);
    assert.deepEqual(e, aprox(50, 'DOP'));
  });
});
