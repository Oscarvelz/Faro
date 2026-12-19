import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerCambio } from './index.ts';
import type { ResultadoCambio } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(
  frase: string,
  idioma: 'es' | 'en',
  esperado: ResultadoCambio,
): void {
  const out = leerCambio(frase, idioma);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  for (const n of [out!.cantidadOrigen, out!.cantidadDestino, out!.tasa]) {
    assert.equal(Number.isFinite(n) && n > 0, true, `magnitud no positiva en «${frase}»`);
  }
  assert.notEqual(out!.monedaOrigen, out!.monedaDestino);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerCambio(frase, idioma as 'es' | 'en'),
    null,
    `«${frase}» (${idioma}) debía ser null`,
  );
}

const forma1 = (
  cantidadOrigen: number,
  monedaOrigen: string,
  cantidadDestino: number,
  monedaDestino: string,
  tasa: number,
): ResultadoCambio => ({
  cantidadOrigen,
  monedaOrigen,
  cantidadDestino,
  monedaDestino,
  tasa,
  tasaEsCalculada: true,
  cantidadDestinoEsCalculada: false,
});

const forma2 = (
  cantidadOrigen: number,
  monedaOrigen: string,
  cantidadDestino: number,
  monedaDestino: string,
  tasa: number,
): ResultadoCambio => ({
  cantidadOrigen,
  monedaOrigen,
  cantidadDestino,
  monedaDestino,
  tasa,
  tasaEsCalculada: false,
  cantidadDestinoEsCalculada: true,
});

describe('forma 1 · español · orden directo', () => {
  test('cambié X M1 y me dieron / y recibí / por Y M2', () => {
    const r = forma1(100, 'USD', 3650, 'NIO', 36.5);
    ok('Cambié 100 dólares y me dieron 3.650 córdobas', 'es', r);
    ok('Cambié 100 dólares y recibí 3.650 córdobas', 'es', r);
    ok('Cambié 100 dólares por 3.650 córdobas', 'es', r);
  });

  test('cambiamos / cambiaron / cambiaste', () => {
    const r = forma1(100, 'USD', 3650, 'NIO', 36.5);
    ok('Cambiamos 100 dólares por 3.650 córdobas', 'es', r);
    ok('Cambiaron 100 dólares por 3.650 córdobas', 'es', r);
    ok('Cambiaste 100 dólares por 3.650 córdobas', 'es', r);
  });

  test('otras plazas y dígitos sin miles', () => {
    ok('Cambié 50 euros por 54 dólares', 'es', forma1(50, 'EUR', 54, 'USD', 1.08));
    ok('Cambié 200 quetzales por 26 dólares', 'es', forma1(200, 'GTQ', 26, 'USD', 0.13));
  });
});

describe('forma 1 · español · orden invertido', () => {
  test('me dieron Y M2 por X M1 → origen = X', () => {
    const r = forma1(100, 'USD', 3650, 'NIO', 36.5);
    ok('Me dieron 3.650 córdobas por 100 dólares', 'es', r);
    ok('Recibí 3.650 córdobas por 100 dólares', 'es', r);
  });
});

describe('forma 1 · inglés · orden directo e invertido', () => {
  test('exchanged / changed / converted / swapped X for Y', () => {
    const r = forma1(100, 'USD', 3650, 'NIO', 36.5);
    ok('I exchanged 100 dollars for 3,650 córdobas', 'en', r);
    ok('exchanged 100 dollars for 3,650 cordobas', 'en', r);
    ok('I changed 100 dollars for 3,650 córdobas', 'en', r);
    ok('I converted 100 dollars for 3,650 córdobas', 'en', r);
    ok('I swapped 100 dollars for 3,650 córdobas', 'en', r);
  });

  test('and got / and received', () => {
    const r = forma1(100, 'USD', 3650, 'NIO', 36.5);
    ok('I exchanged 100 dollars and got 3,650 córdobas', 'en', r);
    ok('I converted 100 dollars and received 3,650 córdobas', 'en', r);
  });

  test('they gave me / I got / I received Y for X', () => {
    const r = forma1(100, 'USD', 3650, 'NIO', 36.5);
    ok('They gave me 3,650 córdobas for 100 dollars', 'en', r);
    ok('I got 3,650 córdobas for 100 dollars', 'en', r);
    ok('I received 3,650 córdobas for 100 dollars', 'en', r);
    ok('got 3,650 córdobas for 100 dollars', 'en', r);
  });
});

describe('forma 1 · tasa calculada y redondeo', () => {
  test('3650 / 100 = 36.5 exacto a 4 decimales', () => {
    ok('Cambié 100 dólares por 3.650 córdobas', 'es', forma1(100, 'USD', 3650, 'NIO', 36.5));
  });

  test('mitad lejos de cero a 4 decimales', () => {
    // 1 / 32 = 0.03125 → 0.0313
    ok('Cambié 32 dólares por 1 córdoba', 'es', forma1(32, 'USD', 1, 'NIO', 0.0313));
    // 2 / 3 = 0.6666... → 0.6667
    ok('Cambié 3 dólares por 2 euros', 'es', forma1(3, 'USD', 2, 'EUR', 0.6667));
    // 1 / 3 = 0.3333... → 0.3333
    ok('Exchanged 3 dollars for 1 euro', 'en', forma1(3, 'USD', 1, 'EUR', 0.3333));
  });
});

describe('forma 2 · tasa nombrada · español', () => {
  test('a M2 a T / a T M2 / a T M2 por M1 / por M2 a T', () => {
    const r = forma2(100, 'USD', 3650, 'NIO', 36.5);
    ok('Cambié 100 dólares a córdobas a 36,5', 'es', r);
    ok('Cambié 100 dólares a 36,5 córdobas', 'es', r);
    ok('Cambié 100 dólares a 36,5 córdobas por dólar', 'es', r);
    ok('Cambié 100 dólares por córdobas a 36,5', 'es', r);
  });

  test('destino calculado a 2 decimales', () => {
    // 10 * 1,33 = 13,3 exacto a 2 decimales
    ok('Cambié 10 dólares a 1,33 euros', 'es', forma2(10, 'USD', 13.3, 'EUR', 1.33));
    // 3 * 1,1150 = 3,345 → 3,35 (mitad lejos de cero). 1,1150 evita el cruce 1,115 ~ miles EN.
    ok('Cambié 3 dólares a 1,1150 euros', 'es', forma2(3, 'USD', 3.35, 'EUR', 1.115));
  });
});

describe('forma 2 · tasa nombrada · inglés', () => {
  test('to/into/for M2 at T · at T M2 · at T M2 per M1', () => {
    const r = forma2(100, 'USD', 3650, 'NIO', 36.5);
    ok('I exchanged 100 dollars to córdobas at 36.5', 'en', r);
    ok('I converted 100 dollars into cordobas at 36.5', 'en', r);
    ok('I changed 100 dollars for córdobas at 36.5', 'en', r);
    ok('I exchanged 100 dollars at 36.5 córdobas', 'en', r);
    ok('I exchanged 100 dollars at 36.5 córdobas per dollar', 'en', r);
  });
});

describe('números hablados y separadores', () => {
  test('español · palabras y decimales hablados', () => {
    ok(
      'Cambié cien dólares por tres mil seiscientos cincuenta córdobas',
      'es',
      forma1(100, 'USD', 3650, 'NIO', 36.5),
    );
    ok(
      'Cambié cien dólares a treinta y seis coma cinco córdobas',
      'es',
      forma2(100, 'USD', 3650, 'NIO', 36.5),
    );
    ok(
      'Cambié cien dólares a treinta y seis punto cinco córdobas',
      'es',
      forma2(100, 'USD', 3650, 'NIO', 36.5),
    );
  });

  test('inglés · palabras y point', () => {
    ok(
      'Exchanged one hundred dollars for three thousand six hundred fifty córdobas',
      'en',
      forma1(100, 'USD', 3650, 'NIO', 36.5),
    );
    ok(
      'Exchanged two hundred dollars for seven thousand three hundred córdobas',
      'en',
      forma1(200, 'USD', 7300, 'NIO', 36.5),
    );
    ok(
      'Exchanged one hundred dollars at thirty-six point five córdobas',
      'en',
      forma2(100, 'USD', 3650, 'NIO', 36.5),
    );
    ok(
      'Exchanged one hundred dollars at thirty six point five córdobas',
      'en',
      forma2(100, 'USD', 3650, 'NIO', 36.5),
    );
  });

  test('separadores del idioma', () => {
    ok('Cambié 100 dólares por 3.650 córdobas', 'es', forma1(100, 'USD', 3650, 'NIO', 36.5));
    ok('Exchanged 100 dollars for 3,650 córdobas', 'en', forma1(100, 'USD', 3650, 'NIO', 36.5));
    ok('Cambié 100 dólares a 36,5 córdobas', 'es', forma2(100, 'USD', 3650, 'NIO', 36.5));
    ok('Exchanged 100 dollars at 36.5 córdobas', 'en', forma2(100, 'USD', 3650, 'NIO', 36.5));
    ok('Cambié 1.200,50 euros por 1.300 dólares', 'es', forma1(1200.5, 'EUR', 1300, 'USD', 1.0829));
    ok('Exchanged 1,200.50 euros for 1,300 dollars', 'en', forma1(1200.5, 'EUR', 1300, 'USD', 1.0829));
  });

  test('millones hablados y dictado con bordes', () => {
    ok('Cambié un millon dólares por 36500000 córdobas', 'es', forma1(1_000_000, 'USD', 36_500_000, 'NIO', 36.5));
    ok('Exchanged one million dollars for 36500000 córdobas', 'en', forma1(1_000_000, 'USD', 36_500_000, 'NIO', 36.5));
    ok('Cambié 100 dólares por 3.650 córdobas.', 'es', forma1(100, 'USD', 3650, 'NIO', 36.5));
  });
});

describe('censo de ambigüedad · cada clase → null', () => {
  test('1 · falta moneda destino con tasa nombrada', () => {
    nulo('Cambié 100 dólares a 36,5', 'es');
    nulo('Exchanged 100 dollars at 36.5', 'en');
    nulo('Lo cambié a treinta y seis punto cinco', 'es');
  });

  test('2 · un solo monto o una sola moneda', () => {
    nulo('Cambié 100 dólares', 'es');
    nulo('Me dieron córdobas', 'es');
    nulo('Exchanged 100 dollars', 'en');
  });

  test('3 · tasa sin marcador a/at', () => {
    nulo('Cambié 100 dólares, 36,5 córdobas', 'es');
    nulo('Exchanged 100 dollars, 36.5 córdobas', 'en');
  });

  test('4 · misma moneda en ambos lados', () => {
    nulo('Cambié 100 dólares por 90 dólares', 'es');
    nulo('Exchanged 100 dollars for 90 dollars', 'en');
    nulo('Cambié 100 euros a euros a 1,1', 'es');
  });

  test('5 · tres montos en la frase', () => {
    nulo('Cambié 100 dólares por 3.650 córdobas a 36,5', 'es');
    nulo('Exchanged 100 dollars for 3,650 córdobas at 36.5', 'en');
  });

  test('6 · rangos y aproximaciones', () => {
    nulo('Cambié como 100 dólares por 3.650 córdobas', 'es');
    nulo('Cambié 100 o 200 dólares por 3.650 córdobas', 'es');
    nulo('Exchanged about 100 dollars for 3,650 córdobas', 'en');
  });

  test('7 · dos cambios en una frase', () => {
    nulo('Cambié 100 dólares por 3.650 córdobas y 50 euros por 2.000 córdobas', 'es');
  });

  test('8 · fechas, horas, duraciones o frecuencias', () => {
    nulo('Ayer cambié 100 dólares por 3.650 córdobas', 'es');
    nulo('Cambié 100 dólares por 3.650 córdobas a las 3 pm', 'es');
    nulo('Cambio 100 dólares por 3.650 córdobas cada mes', 'es');
    nulo('Yesterday I exchanged 100 dollars for 3,650 córdobas', 'en');
  });

  test('9 · residuo no consumido', () => {
    nulo('Cambié 100 dólares por 3.650 córdobas en el banco', 'es');
    nulo('Exchanged 100 dollars for 3,650 córdobas downtown', 'en');
  });

  test('10 · moneda o símbolo ambiguo', () => {
    nulo('Cambié 100 pesos por 3.650 córdobas', 'es');
    nulo('Cambié 100 $ por 3.650 córdobas', 'es');
    nulo('Exchanged 100 pesos for 3,650 córdobas', 'en');
    nulo('Exchanged $100 for 3,650 córdobas', 'en');
  });

  test('11 · cero o negativo', () => {
    nulo('Cambié 0 dólares por 100 córdobas', 'es');
    nulo('Cambié -100 dólares por 3.650 córdobas', 'es');
    nulo('Exchanged 0 dollars for 100 córdobas', 'en');
  });

  test('12 · cruce de lengua y separador cruzado', () => {
    nulo('Cambié 100 dólares por 3,650 córdobas', 'es');
    nulo('Exchanged 100 dollars for 3.650 córdobas', 'en');
    nulo('Cambié 100 dólares por 3.650 córdobas', 'en');
    nulo('Exchanged 100 dollars for 3,650 córdobas', 'es');
    nulo('Cambié 100 dólares por 36.5 córdobas', 'es');
    nulo('Exchanged 100 dollars at 36,5 córdobas', 'en');
  });
});

describe('bordes e idioma inválido', () => {
  test('vacío, basura e idioma inválido → null', () => {
    nulo('', 'es');
    nulo('   ', 'en');
    nulo('hola', 'es');
    nulo('Cambié 100 dólares por 3.650 córdobas', 'fr');
  });

  test('códigos ISO y pesos con país', () => {
    ok('Cambié 100 USD por 3.650 NIO', 'es', forma1(100, 'USD', 3650, 'NIO', 36.5));
    ok('Exchanged 100 USD for 1,800 MXN', 'en', forma1(100, 'USD', 1800, 'MXN', 18));
    ok('Cambié 100 dólares por 1.800 pesos mexicanos', 'es', forma1(100, 'USD', 1800, 'MXN', 18));
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa Date ni Math.random ni escrituras', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    for (const f of files) {
      const src = readFileSync(join(DIR, f), 'utf8');
      assert.equal(/\bDate\b/.test(src), false, `${f} usa Date`);
      assert.equal(/Math\.random/.test(src), false, `${f} usa Math.random`);
      assert.equal(/writeFile|appendFile|createWriteStream/.test(src), false, `${f} escribe`);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    const a = leerCambio('Cambié 100 dólares por 3.650 córdobas', 'es');
    const b = leerCambio('Cambié 100 dólares por 3.650 córdobas', 'es');
    assert.deepEqual(a, b);
  });
});
