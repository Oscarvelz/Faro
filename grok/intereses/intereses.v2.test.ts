import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerInteres, leerInteresMonto } from './index.ts';
import type { LecturaInteresMonto } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(
  frase: string,
  idioma: 'es' | 'en',
  esperado: LecturaInteresMonto,
): void {
  const out = leerInteresMonto(frase, idioma);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal(Number.isFinite(out!.cantidad) && out!.cantidad > 0, true, `cantidad inválida en «${frase}»`);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerInteresMonto(frase, idioma as 'es' | 'en'),
    null,
    `«${frase}» (${idioma}) debía ser null`,
  );
}

const monto = (
  sujeto: string | null,
  cantidad: number,
  moneda: string,
): LecturaInteresMonto => ({ sujeto, cantidad, moneda });

describe('v2 · importe de interés · español', () => {
  test('dígitos, decimales, palabras y monedas inequívocas', () => {
    ok('24 dólares de interés', 'es', monto(null, 24, 'USD'));
    ok('24 dolares de interes', 'es', monto(null, 24, 'USD'));
    ok('1 dólar de interés', 'es', monto(null, 1, 'USD'));
    ok('24.5 dólares de interés', 'es', monto(null, 24.5, 'USD'));
    ok('24,5 dólares de interés', 'es', monto(null, 24.5, 'USD'));
    ok('veinticuatro dólares de interés', 'es', monto(null, 24, 'USD'));
    ok('dos punto cinco dólares de interés', 'es', monto(null, 2.5, 'USD'));
    ok('dos coma cinco dólares de interés', 'es', monto(null, 2.5, 'USD'));
    ok('500 córdobas de interés', 'es', monto(null, 500, 'NIO'));
    ok('30 euros de intereses', 'es', monto(null, 30, 'EUR'));
    ok('200 pesos mexicanos de interés', 'es', monto(null, 200, 'MXN'));
    ok('150 pesos colombianos de interés', 'es', monto(null, 150, 'COP'));
    ok('80 pesos argentinos de interés', 'es', monto(null, 80, 'ARS'));
    ok('40 pesos chilenos de interés', 'es', monto(null, 40, 'CLP'));
    ok('25 soles de interés', 'es', monto(null, 25, 'PEN'));
    ok('12 libras de interés', 'es', monto(null, 12, 'GBP'));
    ok('12 libras esterlinas de interés', 'es', monto(null, 12, 'GBP'));
    ok('18 quetzales de interés', 'es', monto(null, 18, 'GTQ'));
    ok('22 lempiras de interés', 'es', monto(null, 22, 'HNL'));
    ok('16 colones de interés', 'es', monto(null, 16, 'CRC'));
    ok('50 USD de interés', 'es', monto(null, 50, 'USD'));
    ok('50 US$ de interés', 'es', monto(null, 50, 'USD'));
    ok('50 U$S de interés', 'es', monto(null, 50, 'USD'));
    ok('500 C$ de interés', 'es', monto(null, 500, 'NIO'));
    ok('30 € de interés', 'es', monto(null, 30, 'EUR'));
    ok('12 £ de interés', 'es', monto(null, 12, 'GBP'));
  });
});

describe('v2 · importe de interés · inglés', () => {
  test('digits, decimals, spoken numbers and unambiguous currencies', () => {
    ok('50 dollars in interest', 'en', monto(null, 50, 'USD'));
    ok('1 dollar in interest', 'en', monto(null, 1, 'USD'));
    ok('3.5 dollars in interest', 'en', monto(null, 3.5, 'USD'));
    ok('fifty dollars in interest', 'en', monto(null, 50, 'USD'));
    ok('two point five dollars in interest', 'en', monto(null, 2.5, 'USD'));
    ok('500 córdobas in interest', 'en', monto(null, 500, 'NIO'));
    ok('30 euros in interest', 'en', monto(null, 30, 'EUR'));
    ok('200 Mexican pesos in interest', 'en', monto(null, 200, 'MXN'));
    ok('12 pounds in interest', 'en', monto(null, 12, 'GBP'));
    ok('50 USD in interest', 'en', monto(null, 50, 'USD'));
    ok('50 US$ in interest', 'en', monto(null, 50, 'USD'));
    ok('500 C$ in interest', 'en', monto(null, 500, 'NIO'));
    ok('30 € in interest', 'en', monto(null, 30, 'EUR'));
    ok('12 £ in interest', 'en', monto(null, 12, 'GBP'));
    nulo('3,5 dollars in interest', 'en');
  });
});

describe('v2 · sujeto nombrado y omitido', () => {
  test('con sujeto · tarjeta, préstamo e instrumento genérico', () => {
    ok('la Visa me cobró 24 dólares de interés', 'es', monto('visa', 24, 'USD'));
    ok('el préstamo me cobró 500 córdobas de intereses', 'es', monto('prestamo', 500, 'NIO'));
    ok('mi tarjeta Visa me cobró 24 dólares de interés', 'es', monto('visa', 24, 'USD'));
    ok('la tarjeta de credito me cobró 24 dólares de interés', 'es', monto('tarjeta de credito', 24, 'USD'));
    ok('my Visa charged 50 USD in interest this month', 'en', monto('visa', 50, 'USD'));
    ok('my card charged 30 dollars in interest', 'en', monto('card', 30, 'USD'));
    ok('our Amex charged 18 euros in interest', 'en', monto('amex', 18, 'EUR'));
  });

  test('sin sujeto nombrado → sujeto null', () => {
    ok('me cobraron 24 dólares de interés', 'es', monto(null, 24, 'USD'));
    ok('50 dollars in interest this month', 'en', monto(null, 50, 'USD'));
    ok('paid 50 USD in interest', 'en', monto(null, 50, 'USD'));
    ok('pagué 24 dólares de interés', 'es', monto(null, 24, 'USD'));
  });
});

describe('v2 · periodo del cobro no viaja y no se filtra al sujeto', () => {
  test('al mes, este mes, this month y per month se consumen', () => {
    ok('me cobraron 24 dólares de interés al mes', 'es', monto(null, 24, 'USD'));
    ok('me cobraron 24 dólares de interés este mes', 'es', monto(null, 24, 'USD'));
    ok('me cobraron 24 dólares de intereses mensuales', 'es', monto(null, 24, 'USD'));
    ok('la Visa me cobró 24 dólares de interés el mes pasado', 'es', monto('visa', 24, 'USD'));
    ok('50 dollars in interest this month', 'en', monto(null, 50, 'USD'));
    ok('50 dollars in interest last month', 'en', monto(null, 50, 'USD'));
    ok('50 dollars in interest per month', 'en', monto(null, 50, 'USD'));
    ok('50 dollars in interest monthly', 'en', monto(null, 50, 'USD'));
    ok('my Visa charged 50 USD in interest this month', 'en', monto('visa', 50, 'USD'));
    ok('my Visa charged 50 USD in interest this year', 'en', monto('visa', 50, 'USD'));
    ok('la Visa me cobró 24 dólares de interés anual', 'es', monto('visa', 24, 'USD'));
  });
});

describe('v2 · frontera de dos vías con la tajada 1', () => {
  test('tasas → null en leerInteresMonto', () => {
    nulo('24% anual', 'es');
    nulo('3 percent a month', 'en');
    nulo('la Visa me cobra 24% de interés anual', 'es');
    nulo('24% APR', 'en');
    nulo('3% monthly', 'en');
    nulo('24% de interés', 'es');
    nulo('my Visa charges 24% interest', 'en');
  });

  test('importes monetarios → null en leerInteres', () => {
    assert.equal(leerInteres('24 dólares de interés al mes', 'es'), null);
    assert.equal(leerInteres('pago $24 de intereses mensuales', 'es'), null);
    assert.equal(leerInteres('500 córdobas de interés', 'es'), null);
    assert.equal(leerInteres('$50 in interest per month', 'en'), null);
    assert.equal(leerInteres('24 dollars of interest monthly', 'en'), null);
    assert.equal(leerInteres('la Visa me cobró 24 dólares de interés', 'es'), null);
    assert.equal(leerInteres('my Visa charged 50 USD in interest this month', 'en'), null);
    assert.equal(leerInteres('50 US$ de interés', 'es'), null);
    assert.equal(leerInteres('30 € in interest', 'en'), null);
  });

  test('frase mixta de tasa e importe → null', () => {
    nulo('la Visa cobra 24% anual y me cobró 50 dólares de interés', 'es');
    nulo('my Visa charges 24% APR and charged 50 USD in interest', 'en');
  });
});

describe('v2 · interés sin cifra de dinero', () => {
  test('interés sin monto → null', () => {
    nulo('me cobra mucho interés', 'es');
    nulo('tiene intereses altos', 'es');
    nulo('charges a lot of interest', 'en');
    nulo('24 de interés', 'es');
    nulo('50 in interest', 'en');
  });
});

describe('v2 · interés no financiero y sin intereses', () => {
  test('curiosidad, sin intereses e interest-free → null', () => {
    nulo('perdí el interés', 'es');
    nulo('no tengo interés en 20 dólares', 'es');
    nulo('sin intereses', 'es');
    nulo('préstamo sin intereses', 'es');
    nulo('interest-free', 'en');
    nulo('interest free', 'en');
    nulo('I have no interest in that', 'en');
    nulo('lost interest', 'en');
  });
});

describe('v2 · cargos que no son interés', () => {
  test('envío, comisión, shipping y fees → null', () => {
    nulo('me cobraron 24 dólares de envío', 'es');
    nulo('pagué 50 dólares de comisión', 'es');
    nulo('charged 24 USD for shipping', 'en');
    nulo('paid 50 dollars in fees', 'en');
    nulo('50 USD shipping fee', 'en');
    nulo('24 dollars for coffee', 'en');
  });
});

describe('v2 · moneda ambigua o ausente', () => {
  test('$ desnudo, pesos sin país y sin moneda → null', () => {
    nulo('$50 in interest', 'en');
    nulo('$24 de interés', 'es');
    nulo('pago $50 de intereses mensuales', 'es');
    nulo('200 pesos de interés', 'es');
    nulo('500 pesos in interest', 'en');
    nulo('24 de interés', 'es');
    nulo('$50 USD in interest', 'en');
    nulo('$24 USD de interés', 'es');
  });
});

describe('v2 · toque · voz pasiva inglesa', () => {
  test('auxiliares pasivos sin sujeto nombrado → sujeto null', () => {
    ok('I was charged 50 dollars in interest', 'en', monto(null, 50, 'USD'));
    ok('we were charged 30 USD in interest', 'en', monto(null, 30, 'USD'));
    ok('I got charged 25 dollars in interest this month', 'en', monto(null, 25, 'USD'));
    ok('I get charged 25 dollars in interest', 'en', monto(null, 25, 'USD'));
    ok('I am charged 40 dollars in interest', 'en', monto(null, 40, 'USD'));
    ok('I am being charged 40 dollars in interest', 'en', monto(null, 40, 'USD'));
    ok('I have been charged 18 USD in interest', 'en', monto(null, 18, 'USD'));
    ok('I had been charged 18 USD in interest', 'en', monto(null, 18, 'USD'));
  });

  test('sujeto nombrado tras by / on / from · preposiciones fuera de sujeto', () => {
    ok('I was charged 50 dollars in interest by my Visa', 'en', monto('visa', 50, 'USD'));
    ok('I was charged 50 dollars in interest on my Visa', 'en', monto('visa', 50, 'USD'));
    ok('I got charged 30 USD in interest by Chase', 'en', monto('chase', 30, 'USD'));
    ok('I was charged 50 dollars in interest from Chase', 'en', monto('chase', 50, 'USD'));
    ok('we were charged 30 USD in interest by my card', 'en', monto('card', 30, 'USD'));
  });
});

describe('v2 · cero, negativos, rangos y varios montos', () => {
  test('0, negativos, rangos y dos cantidades → null', () => {
    nulo('0 dólares de interés', 'es');
    nulo('cero dólares de interés', 'es');
    nulo('0 dollars in interest', 'en');
    nulo('-24 dólares de interés', 'es');
    nulo('-50 dollars in interest', 'en');
    nulo('menos 24 dólares de interés', 'es');
    nulo('entre 20 y 30 dólares de interés', 'es');
    nulo('between 20 and 30 dollars in interest', 'en');
    nulo('20 y 30 dólares de interés', 'es');
    nulo('20 dollars and 30 euros in interest', 'en');
  });
});

describe('v2 · separación estricta de lengua', () => {
  test('clave del otro idioma → null', () => {
    nulo('24 dollars in interest', 'es');
    nulo('24 dólares de interés', 'en');
    nulo('fifty dollars in interest', 'es');
    nulo('veinticuatro dólares de interés', 'en');
    nulo('50 USD in interest', 'es');
    nulo('50 USD de interés', 'en');
  });

  test('idioma inválido o vacío → null', () => {
    nulo('24 dólares de interés', 'fr');
    nulo('', 'es');
    nulo('   ', 'en');
  });
});

describe('v2 · pureza y determinismo', () => {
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
    const a = leerInteresMonto('la Visa me cobró 24 dólares de interés', 'es');
    const b = leerInteresMonto('la Visa me cobró 24 dólares de interés', 'es');
    assert.deepEqual(a, b);
    assert.deepEqual(a, monto('visa', 24, 'USD'));
    const c = leerInteresMonto('my Visa charged 50 USD in interest this month', 'en');
    const d = leerInteresMonto('my Visa charged 50 USD in interest this month', 'en');
    assert.deepEqual(c, d);
  });
});
