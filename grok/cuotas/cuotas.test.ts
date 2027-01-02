import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerCuota } from './index.ts';
import type { LecturaCuota } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(frase: string, idioma: 'es' | 'en', esperado: LecturaCuota): void {
  const out = leerCuota(frase, idioma);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal(Number.isFinite(out!.cantidad) && out!.cantidad > 0, true, `cantidad inválida en «${frase}»`);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
  if (out!.cuotas !== null) {
    assert.equal(Number.isInteger(out!.cuotas) && out!.cuotas >= 1, true, `cuotas inválidas en «${frase}»`);
  }
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerCuota(frase, idioma as 'es' | 'en'),
    null,
    `«${frase}» (${idioma}) debía ser null`,
  );
}

const cuota = (cantidad: number, moneda: string, cuotas: number | null): LecturaCuota => ({
  cantidad,
  moneda,
  cuotas,
});

describe('cuota con conteo · español', () => {
  test('dígitos, palabras y monedas inequívocas', () => {
    ok('son 12 cuotas de 80 dólares', 'es', cuota(80, 'USD', 12));
    ok('12 cuotas de 80 dólares', 'es', cuota(80, 'USD', 12));
    ok('a 12 cuotas de 80 dólares', 'es', cuota(80, 'USD', 12));
    ok('en 6 pagos de 50 euros', 'es', cuota(50, 'EUR', 6));
    ok('son 12 pagos de 80 dólares', 'es', cuota(80, 'USD', 12));
    ok('6 pagos mensuales de 80 dólares', 'es', cuota(80, 'USD', 6));
    ok('12 mensualidades de 80 dólares', 'es', cuota(80, 'USD', 12));
    ok('seis cuotas de ochenta dólares', 'es', cuota(80, 'USD', 6));
    ok('12 cuotas de 80.5 dólares', 'es', cuota(80.5, 'USD', 12));
    ok('12 cuotas de 80,5 dólares', 'es', cuota(80.5, 'USD', 12));
    ok('12 cuotas de 80 USD', 'es', cuota(80, 'USD', 12));
    ok('12 cuotas de 80 US$', 'es', cuota(80, 'USD', 12));
    ok('12 cuotas de 80 U$S', 'es', cuota(80, 'USD', 12));
    ok('8 cuotas de 500 córdobas', 'es', cuota(500, 'NIO', 8));
    ok('8 cuotas de 500 C$', 'es', cuota(500, 'NIO', 8));
    ok('8 cuotas de 500 NIO', 'es', cuota(500, 'NIO', 8));
    ok('6 cuotas de 50 euros', 'es', cuota(50, 'EUR', 6));
    ok('6 cuotas de 50 €', 'es', cuota(50, 'EUR', 6));
    ok('4 cuotas de 20 libras', 'es', cuota(20, 'GBP', 4));
    ok('4 cuotas de 20 £', 'es', cuota(20, 'GBP', 4));
    ok('10 cuotas de 200 pesos mexicanos', 'es', cuota(200, 'MXN', 10));
    ok('10 cuotas de 150 pesos colombianos', 'es', cuota(150, 'COP', 10));
    ok('10 cuotas de 80 pesos argentinos', 'es', cuota(80, 'ARS', 10));
    ok('10 cuotas de 40 pesos chilenos', 'es', cuota(40, 'CLP', 10));
    ok('3 cuotas de 25 soles', 'es', cuota(25, 'PEN', 3));
    ok('3 cuotas de 18 quetzales', 'es', cuota(18, 'GTQ', 3));
    ok('3 cuotas de 22 lempiras', 'es', cuota(22, 'HNL', 3));
    ok('3 cuotas de 16 colones', 'es', cuota(16, 'CRC', 3));
  });
});

describe('cuota con conteo · inglés', () => {
  test('digits, spoken numbers and unambiguous currencies', () => {
    ok('12 payments of 80 dollars', 'en', cuota(80, 'USD', 12));
    ok('12 installments of 80 dollars', 'en', cuota(80, 'USD', 12));
    ok('12 instalments of 80 dollars', 'en', cuota(80, 'USD', 12));
    ok('in 6 payments of 50 euros', 'en', cuota(50, 'EUR', 6));
    ok('6 monthly installments of 95 USD', 'en', cuota(95, 'USD', 6));
    ok('6 monthly payments of 80 dollars', 'en', cuota(80, 'USD', 6));
    ok('twelve payments of eighty dollars', 'en', cuota(80, 'USD', 12));
    ok('6 payments of ninety-five dollars', 'en', cuota(95, 'USD', 6));
    ok('12 payments of 80.5 dollars', 'en', cuota(80.5, 'USD', 12));
    ok('12 payments of 80 USD', 'en', cuota(80, 'USD', 12));
    ok('12 payments of 80 US$', 'en', cuota(80, 'USD', 12));
    ok('8 installments of 500 córdobas', 'en', cuota(500, 'NIO', 8));
    ok('8 installments of 500 C$', 'en', cuota(500, 'NIO', 8));
    ok('6 payments of 50 euros', 'en', cuota(50, 'EUR', 6));
    ok('6 payments of 50 €', 'en', cuota(50, 'EUR', 6));
    ok('4 payments of 20 pounds', 'en', cuota(20, 'GBP', 4));
    ok('4 payments of 20 £', 'en', cuota(20, 'GBP', 4));
    ok('10 payments of 200 Mexican pesos', 'en', cuota(200, 'MXN', 10));
  });
});

describe('cuota sin conteo · cuotas null', () => {
  test('español · cuota, mensualidad y pago periódico', () => {
    ok('la cuota es de 120 dólares', 'es', cuota(120, 'USD', null));
    ok('la mensualidad es de 95 dólares', 'es', cuota(95, 'USD', null));
    ok('cuota mensual de 120 USD', 'es', cuota(120, 'USD', null));
    ok('pago mensual de 80 dólares', 'es', cuota(80, 'USD', null));
    ok('el pago es de 80 dólares al mes', 'es', cuota(80, 'USD', null));
    ok('la mensualidad es de 120 dólares', 'es', cuota(120, 'USD', null));
    ok('abono mensual de 80 dólares', 'es', cuota(80, 'USD', null));
    ok('la cuota es de ochenta dólares', 'es', cuota(80, 'USD', null));
    ok('la cuota es de 80,5 euros', 'es', cuota(80.5, 'EUR', null));
    ok('80 dólares de cuota', 'es', cuota(80, 'USD', null));
    ok('cuota de 80 dólares', 'es', cuota(80, 'USD', null));
    ok('la cuota es de US$ 120', 'es', cuota(120, 'USD', null));
    ok('la cuota es de €120', 'es', cuota(120, 'EUR', null));
    ok('pagos mensuales de 80 dólares', 'es', cuota(80, 'USD', null));
    ok('12 cuotas de ochenta punto cinco dólares', 'es', cuota(80.5, 'USD', 12));
    ok('la cuota es de un millón de dólares', 'es', cuota(1_000_000, 'USD', null));
  });

  test('inglés · installment y payment periódico', () => {
    ok('the installment is 120 USD', 'en', cuota(120, 'USD', null));
    ok('the payment is 95 dollars a month', 'en', cuota(95, 'USD', null));
    ok('monthly installment of 120 USD', 'en', cuota(120, 'USD', null));
    ok('monthly payment of 95 USD', 'en', cuota(95, 'USD', null));
    ok('the instalment is 80 dollars', 'en', cuota(80, 'USD', null));
    ok('monthly payment of ninety-five dollars', 'en', cuota(95, 'USD', null));
    ok('the payment is 80.5 euros a month', 'en', cuota(80.5, 'EUR', null));
    ok('the installment is US$ 120', 'en', cuota(120, 'USD', null));
    ok('monthly payments of 80 dollars', 'en', cuota(80, 'USD', null));
    ok('installments of 80 dollars', 'en', cuota(80, 'USD', null));
    ok('6 payments of eighty point five dollars', 'en', cuota(80.5, 'USD', 6));
  });
});

describe('pago puntual sin construcción de cuota', () => {
  test('pagué / I paid / made a payment → null', () => {
    nulo('pagué 80 dólares', 'es');
    nulo('hice un pago de 80 dólares', 'es');
    nulo('I paid 80 dollars', 'en');
    nulo('made a payment of 80 dollars', 'en');
    nulo('pago 80 dólares', 'es');
    nulo('a payment of 80 dollars', 'en');
    nulo('the payment is 95 dollars', 'en');
    nulo('el pago es de 80 dólares', 'es');
    nulo('80 dollars a month', 'en');
    nulo('80 dólares al mes', 'es');
  });
});

describe('frontera con grok/deudas · total sin marca y total partido', () => {
  test('deuda sin marca de cuota → null', () => {
    nulo('debo 1.200 dólares', 'es');
    nulo('debo 1200 dólares', 'es');
    nulo('I owe 1200 dollars', 'en');
    nulo('préstamo de 5000 dólares', 'es');
    nulo('loan of 5000 USD', 'en');
    nulo('me prestaron 500 dólares', 'es');
  });

  test('total partido sin importe por cuota → null, nunca se divide', () => {
    nulo('debo 1200 dólares en 12 cuotas', 'es');
    nulo('1200 dólares en 12 cuotas', 'es');
    nulo('1200 dollars in 12 installments', 'en');
    nulo('1200 dollars in 12 payments', 'en');
  });
});

describe('frontera con grok/intereses · tasas, importes y frases mixtas', () => {
  test('tasas → null', () => {
    nulo('24% anual', 'es');
    nulo('3 percent a month', 'en');
    nulo('24% APR', 'en');
    nulo('3 por ciento mensual', 'es');
  });

  test('importe de interés → null', () => {
    nulo('me cobraron 24 dólares de interés', 'es');
    nulo('50 dollars in interest this month', 'en');
    nulo('interés', 'es');
    nulo('intereses', 'es');
    nulo('interest', 'en');
  });

  test('cuota mezclada con interés → null', () => {
    nulo('12 cuotas de 80 dólares al 24% anual', 'es');
    nulo('12 cuotas de 80 dólares con 10 dólares de interés', 'es');
    nulo('12 payments of 80 USD at 18% APR', 'en');
    nulo('12 payments of 80 USD plus 10 USD interest', 'en');
  });
});

describe('cuota sin cifra', () => {
  test('marca sin importe → null', () => {
    nulo('pago en cuotas', 'es');
    nulo('pagar en cuotas', 'es');
    nulo('a mensualidades', 'es');
    nulo('pay in installments', 'en');
    nulo('monthly payments', 'en');
  });
});

describe('moneda ambigua o ausente', () => {
  test('$ desnudo, pesos sin país y sin moneda → null', () => {
    nulo('la cuota es de $120', 'es');
    nulo('12 cuotas de 500 pesos', 'es');
    nulo('12 payments of $80', 'en');
    nulo('12 cuotas de 80', 'es');
    nulo('$80 a month', 'en');
    nulo('12 payments of 80', 'en');
  });
});

describe('rangos, cifras rivales, cero, negativo y conteo fraccionario', () => {
  test('rangos y dos importes → null', () => {
    nulo('entre 80 y 100 dólares de cuota', 'es');
    nulo('10 a 12 cuotas de 80 dólares', 'es');
    nulo('de 80 a 100 USD mensuales', 'es');
    nulo('80 or 100 dollars a month', 'en');
    nulo('12 cuotas de 80 dólares y 6 de 50 dólares', 'es');
  });

  test('cero, negativo y conteo fraccionario → null', () => {
    nulo('0 cuotas de 80 dólares', 'es');
    nulo('12 cuotas de 0 dólares', 'es');
    nulo('2.5 cuotas de 80 dólares', 'es');
    nulo('-80 dólares de cuota', 'es');
    nulo('0 payments of 80 dollars', 'en');
    nulo('12 payments of 0 dollars', 'en');
    nulo('2.5 installments of 80 dollars', 'en');
  });
});

describe('separación estricta de lengua', () => {
  test('marca o moneda del otro idioma → null', () => {
    nulo('12 cuotas de 80 dollars', 'es');
    nulo('12 payments of 80 dólares', 'en');
    nulo('12 cuotas de 80 USD', 'en');
    nulo('12 payments of 80 USD', 'es');
    nulo('la cuota es de 120 dólares', 'en');
    nulo('the installment is 120 USD', 'es');
  });

  test('idioma inválido, vacío o separador ambiguo', () => {
    nulo('la cuota es de 120 dólares', 'fr');
    nulo('', 'es');
    nulo('   ', 'en');
    nulo('12 cuotas de 1.200 dólares', 'es');
    nulo('12 payments of 1,200 dollars', 'en');
    nulo('12 payments of 80,5 dollars', 'en');
  });
});

describe('toque · preámbulo natural ante conteo primero', () => {
  test('español · sujeto o verbo antes de N pagos/cuotas/mensualidades de X', () => {
    ok('la compra es en 6 pagos de 200 dólares', 'es', cuota(200, 'USD', 6));
    ok('pagaré en 6 cuotas de 200 euros', 'es', cuota(200, 'EUR', 6));
    ok('voy a pagar en 6 pagos de 80 dólares', 'es', cuota(80, 'USD', 6));
    ok('quedó en 12 cuotas de 50 dólares', 'es', cuota(50, 'USD', 12));
    ok('el teléfono quedó en 12 pagos de 80 USD', 'es', cuota(80, 'USD', 12));
    ok('lo saqué en 6 cuotas de 100 dólares', 'es', cuota(100, 'USD', 6));
    ok('me lo dejaron en 12 mensualidades de 50 euros', 'es', cuota(50, 'EUR', 12));
  });

  test('inglés · sujeto o verbo antes de N payments/installments of X', () => {
    ok('the purchase is in 6 payments of 200 dollars', 'en', cuota(200, 'USD', 6));
    ok('I will pay in 6 installments of 200 euros', 'en', cuota(200, 'EUR', 6));
    ok("I'm paying in 6 payments of 80 USD", 'en', cuota(80, 'USD', 6));
    ok('the phone is 12 payments of 80 dollars', 'en', cuota(80, 'USD', 12));
    ok('it comes to 6 monthly payments of 50 euros', 'en', cuota(50, 'EUR', 6));
  });

  test('preámbulo con total, deuda, interés o pago puntual → null', () => {
    nulo('la compra de 1200 dólares es en 6 pagos', 'es');
    nulo('debo 1200 dólares en 12 cuotas', 'es');
    nulo('the purchase of 1200 dollars is in 6 payments', 'en');
    nulo('I owe 1200 dollars in 12 installments', 'en');
    nulo('la compra es en 6 pagos de 200 dólares al 24% anual', 'es');
    nulo('the purchase is in 6 payments of 200 dollars at 18% APR', 'en');
    nulo('pagué 80 dólares', 'es');
    nulo('I paid 80 dollars', 'en');
    nulo('la compra es en 6 pagos de 200 dólares y 3 de 50 dólares', 'es');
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
    const a = leerCuota('son 12 cuotas de 80 dólares', 'es');
    const b = leerCuota('son 12 cuotas de 80 dólares', 'es');
    assert.deepEqual(a, b);
    assert.deepEqual(a, cuota(80, 'USD', 12));
    const c = leerCuota('the payment is 95 dollars a month', 'en');
    const d = leerCuota('the payment is 95 dollars a month', 'en');
    assert.deepEqual(c, d);
    assert.deepEqual(c, cuota(95, 'USD', null));
  });
});
