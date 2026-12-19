import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerSaldo } from './index.ts';
import type { ResultadoSaldo } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(
  frase: string,
  idioma: 'es' | 'en',
  esperado: ResultadoSaldo,
): void {
  const out = leerSaldo(frase, idioma);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal(Number.isFinite(out!.cantidad) && out!.cantidad >= 0, true, `cantidad inválida en «${frase}»`);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerSaldo(frase, idioma as 'es' | 'en'),
    null,
    `«${frase}» (${idioma}) debía ser null`,
  );
}

const saldo = (cuenta: string, cantidad: number, moneda: string): ResultadoSaldo => ({
  cuenta,
  cantidad,
  moneda,
  fecha: null, // v2: ResultadoSaldo añade fecha: null sin ancla
});

describe('formas puras · español', () => {
  test('ejemplos del encargo · tiene / quedan / hay / invertido', () => {
    ok('La Chase tiene 1.200 dólares', 'es', saldo('chase', 1200, 'USD'));
    ok('Mi cuenta de Banpro tiene cien dólares', 'es', saldo('banpro', 100, 'USD'));
    ok('En Banpro quedan 850 córdobas', 'es', saldo('banpro', 850, 'NIO'));
    ok('En la Chase queda 1 dólar', 'es', saldo('chase', 1, 'USD'));
    ok('En la cuenta de ahorros hay 300 euros', 'es', saldo('cuenta de ahorros', 300, 'EUR'));
    ok('Quedan 45 dólares en la Chase', 'es', saldo('chase', 45, 'USD'));
    ok('Queda 1 euro en Banpro', 'es', saldo('banpro', 1, 'EUR'));
    ok('Hay 300 euros en la cuenta de ahorros', 'es', saldo('cuenta de ahorros', 300, 'EUR'));
  });

  test('cuenta con / tengo con cuenta nombrada', () => {
    ok('Banpro cuenta con cien dólares', 'es', saldo('banpro', 100, 'USD'));
    ok('En Banpro tengo 50 dólares', 'es', saldo('banpro', 50, 'USD'));
    ok('Tengo 100 dólares en la Chase', 'es', saldo('chase', 100, 'USD'));
  });
});

describe('formas puras · inglés', () => {
  test('ejemplos del encargo · has / there / left / in', () => {
    ok('Chase has 1,200 dollars', 'en', saldo('chase', 1200, 'USD'));
    ok('My Banpro account has one hundred dollars', 'en', saldo('banpro', 100, 'USD'));
    ok('There are 850 córdobas left in Banpro', 'en', saldo('banpro', 850, 'NIO'));
    ok('There is 1 dollar left in Chase', 'en', saldo('chase', 1, 'USD'));
    ok('45 dollars are left in Chase', 'en', saldo('chase', 45, 'USD'));
    ok('1 dollar is left in Chase', 'en', saldo('chase', 1, 'USD'));
  });

  test('there sin left, in-account, I have con cuenta', () => {
    ok('There are 300 euros in the savings account', 'en', saldo('savings account', 300, 'EUR'));
    ok('In Banpro there are 850 córdobas', 'en', saldo('banpro', 850, 'NIO'));
    ok('In Chase there is 1 dollar left', 'en', saldo('chase', 1, 'USD'));
    ok('I have 100 dollars in Chase', 'en', saldo('chase', 100, 'USD'));
  });
});

describe('saldo cero', () => {
  test('cero / zero / 0 es un saldo válido', () => {
    ok('La Chase tiene 0 dólares', 'es', saldo('chase', 0, 'USD'));
    ok('En Banpro quedan 0 córdobas', 'es', saldo('banpro', 0, 'NIO'));
    ok('Chase has 0 dollars', 'en', saldo('chase', 0, 'USD'));
    ok('La Chase tiene cero dólares', 'es', saldo('chase', 0, 'USD'));
    ok('Chase has zero dollars', 'en', saldo('chase', 0, 'USD'));
  });
});

describe('normalización de cuenta', () => {
  test('artículos, posesivos, cuenta de, account', () => {
    ok('La Chase tiene 10 dólares', 'es', saldo('chase', 10, 'USD'));
    ok('Banpro tiene 10 dólares', 'es', saldo('banpro', 10, 'USD'));
    ok('Mi cuenta de Banpro tiene 10 dólares', 'es', saldo('banpro', 10, 'USD'));
    ok('My Banpro account has 10 dollars', 'en', saldo('banpro', 10, 'USD'));
    ok('La cuenta de ahorros tiene 10 dólares', 'es', saldo('cuenta de ahorros', 10, 'USD'));
    ok('The savings account has 10 dollars', 'en', saldo('savings account', 10, 'USD'));
    ok('The Chase account has 10 dollars', 'en', saldo('chase', 10, 'USD'));
  });
});

describe('números hablados y separadores', () => {
  test('español · palabras y decimales hablados', () => {
    ok('La Chase tiene cien dólares', 'es', saldo('chase', 100, 'USD'));
    ok('La Chase tiene doscientos dólares', 'es', saldo('chase', 200, 'USD'));
    ok('La Chase tiene mil doscientos dólares', 'es', saldo('chase', 1200, 'USD'));
    ok('La Chase tiene treinta y seis coma cinco dólares', 'es', saldo('chase', 36.5, 'USD'));
    ok('La Chase tiene treinta y seis punto cinco dólares', 'es', saldo('chase', 36.5, 'USD'));
    ok('La Chase tiene 1.200,50 dólares', 'es', saldo('chase', 1200.5, 'USD'));
    ok('La Chase tiene 36,5 dólares', 'es', saldo('chase', 36.5, 'USD'));
  });

  test('inglés · palabras y point', () => {
    ok('Chase has one hundred dollars', 'en', saldo('chase', 100, 'USD'));
    ok('Chase has one thousand two hundred dollars', 'en', saldo('chase', 1200, 'USD'));
    ok('Chase has thirty-six point five dollars', 'en', saldo('chase', 36.5, 'USD'));
    ok('Chase has thirty six point five dollars', 'en', saldo('chase', 36.5, 'USD'));
    ok('Chase has 1,200.50 dollars', 'en', saldo('chase', 1200.5, 'USD'));
    ok('Chase has 36.5 dollars', 'en', saldo('chase', 36.5, 'USD'));
  });

  test('millones hablados y códigos ISO', () => {
    ok('La Chase tiene un millón de dólares', 'es', saldo('chase', 1_000_000, 'USD'));
    ok('Chase has one million dollars', 'en', saldo('chase', 1_000_000, 'USD'));
    ok('La Chase tiene 100 USD', 'es', saldo('chase', 100, 'USD'));
    ok('Chase has 850 NIO', 'en', saldo('chase', 850, 'NIO'));
    ok('La Chase tiene 100 pesos mexicanos', 'es', saldo('chase', 100, 'MXN'));
    ok('Chase has 100 Canadian dollars', 'en', saldo('chase', 100, 'CAD'));
  });
});

describe('censo de ambigüedad · cada clase → null', () => {
  test('1 · verbo de movimiento', () => {
    nulo('Puse 100 dólares en la Chase', 'es');
    nulo('Saqué 50 dólares de Banpro', 'es');
    nulo('Deposité 200 dólares en Banpro', 'es');
    nulo('Retiré 50 córdobas de la Chase', 'es');
    nulo('I deposited 100 dollars in Chase', 'en');
    nulo('I withdrew 50 dollars from Banpro', 'en');
    nulo('I put 100 dollars in Chase', 'en');
  });

  test('2 · falta la moneda', () => {
    nulo('La Chase tiene 1.200', 'es');
    nulo('Chase has 1,200', 'en');
    nulo('En Banpro quedan 850', 'es');
  });

  test('3 · sin verbo de tenencia', () => {
    nulo('La Chase 1.200 dólares', 'es');
    nulo('Banpro: 850 córdobas', 'es');
    nulo('Chase 1,200 dollars', 'en');
  });

  test('4 · monto sin cuenta', () => {
    nulo('Tengo 100 dólares', 'es');
    nulo('Me quedan 50 córdobas', 'es');
    nulo('I have 100 dollars', 'en');
    nulo('I have 50 córdobas left', 'en');
  });

  test('5 · dos cuentas o dos montos', () => {
    nulo('La Chase tiene 1.200 dólares y Banpro tiene 850 córdobas', 'es');
    nulo('La Chase y Banpro tienen 1.200 dólares', 'es');
    nulo('La Chase tiene 1.200 dólares y 500 córdobas', 'es');
    nulo('Chase has 1,200 dollars and 300 euros', 'en');
  });

  test('6 · aproximaciones y rangos', () => {
    nulo('La Chase tiene como 1.200 dólares', 'es');
    nulo('En Banpro quedan unos 850 córdobas', 'es');
    nulo('Chase has about 300 dollars', 'en');
    nulo('La Chase tiene entre 100 y 200 dólares', 'es');
    nulo('La Chase tiene 100 o 200 dólares', 'es');
    nulo('Chase has around 1,200 dollars', 'en');
  });

  test('7 · fechas, horas, duraciones, frecuencias o cambios', () => {
    nulo('Ayer la Chase tenía 1.200 dólares', 'es');
    nulo('Hoy en Banpro quedan 850 córdobas', 'es');
    nulo('La Chase tiene 1.200 dólares a las 3 pm', 'es');
    nulo('En Banpro quedan 850 córdobas cada mes', 'es');
    nulo('La Chase tiene 1.200 dólares por dos semanas', 'es');
    nulo('Cambié 100 dólares por 3.650 córdobas en Banpro', 'es');
    nulo('Yesterday Chase had 1,200 dollars', 'en');
  });

  test('8 · saldo negativo o deuda', () => {
    nulo('Le debo 100 dólares a la Visa', 'es');
    nulo('Debo 500 córdobas en Banpro', 'es');
    nulo('I owe 100 dollars on Visa', 'en');
    nulo('La Chase tiene -100 dólares', 'es');
    nulo('Chase has -50 dollars', 'en');
  });

  test('9 · moneda o símbolo ambiguo', () => {
    nulo('La Chase tiene 100 pesos', 'es');
    nulo('Chase has $1,200', 'en');
    nulo('En Banpro quedan €300', 'es');
  });

  test('10 · residuo no consumido', () => {
    nulo('La Chase tiene 1.200 dólares para el alquiler', 'es');
    nulo('Chase has 1,200 dollars for rent', 'en');
    nulo('En Banpro quedan 850 córdobas disponibles en sucursal', 'es');
  });

  test('11 · cruce de lengua y separador cruzado', () => {
    nulo('La Chase tiene 1,200 dólares', 'es');
    nulo('Chase has 1.200 dollars', 'en');
    nulo('La Chase tiene 1.200 dólares', 'en');
    nulo('Chase has 1,200 dollars', 'es');
    nulo('La Chase tiene 36.5 dólares', 'es');
    nulo('Chase has 36,5 dollars', 'en');
    nulo('La Chase tiene 3,650 dólares', 'es');
    nulo('Chase has 3.650 dollars', 'en');
  });

  test('12 · vacío, basura, idioma inválido, cuenta inválida', () => {
    nulo('', 'es');
    nulo('   ', 'en');
    nulo('hola', 'es');
    nulo('La Chase tiene 1.200 dólares', 'fr');
    nulo('Eso tiene 100 dólares', 'es');
    nulo('123 tiene 100 dólares', 'es');
    nulo('La Chase tiene dólares', 'es');
  });
});

describe('bordes de números y monedas', () => {
  test('yuxtaposición inglesa 1–9 + decena redonda → null', () => {
    nulo('Chase has three sixty dollars', 'en');
    nulo('Chase has four eighty dollars', 'en');
  });

  test('dólares bajo en y dollars bajo es → null', () => {
    nulo('Chase has 100 dólares', 'en');
    nulo('La Chase tiene 100 dollars', 'es');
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
    const a = leerSaldo('La Chase tiene 1.200 dólares', 'es');
    const b = leerSaldo('La Chase tiene 1.200 dólares', 'es');
    assert.deepEqual(a, b);
  });
});
