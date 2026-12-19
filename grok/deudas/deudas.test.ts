import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerDeuda } from './index.ts';
import type { ResultadoDeuda } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(
  frase: string,
  idioma: 'es' | 'en',
  esperado: ResultadoDeuda,
): void {
  const out = leerDeuda(frase, idioma);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal(Number.isFinite(out!.cantidad) && out!.cantidad > 0, true, `cantidad inválida en «${frase}»`);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerDeuda(frase, idioma as 'es' | 'en'),
    null,
    `«${frase}» (${idioma}) debía ser null`,
  );
}

const deuda = (
  direccion: 'debo' | 'me_deben',
  sujeto: string | null,
  cantidad: number,
  moneda: string,
): ResultadoDeuda => ({ direccion, sujeto, cantidad, moneda });

describe('formas puras · español · debo', () => {
  test('sin sujeto, tarjeta y persona, todos los órdenes', () => {
    ok('Debo 300 dólares', 'es', deuda('debo', null, 300, 'USD'));
    ok('Debo 1.200 dólares en la Visa', 'es', deuda('debo', 'visa', 1200, 'USD'));
    ok('Debo 500 córdobas en mi tarjeta Banpro', 'es', deuda('debo', 'banpro', 500, 'NIO'));
    ok('En la Visa debo 1.200 dólares', 'es', deuda('debo', 'visa', 1200, 'USD'));
    ok('Le debo 300 dólares a Carlos', 'es', deuda('debo', 'carlos', 300, 'USD'));
    ok('Debo 200 euros a mi hermano', 'es', deuda('debo', 'hermano', 200, 'EUR'));
    ok('Le debo 100 dólares a la Visa', 'es', deuda('debo', 'visa', 100, 'USD'));
    ok('A Carlos le debo 300 dólares', 'es', deuda('debo', 'carlos', 300, 'USD'));
    ok('Yo debo 300 dólares', 'es', deuda('debo', null, 300, 'USD'));
    ok('Yo le debo 300 dólares a Carlos', 'es', deuda('debo', 'carlos', 300, 'USD'));
    ok('Debo 500 córdobas en mi cuenta de Banpro', 'es', deuda('debo', 'banpro', 500, 'NIO'));
  });
});

describe('formas puras · español · me_deben', () => {
  test('sujeto nombrado, invertido e impersonal', () => {
    ok('Carlos me debe 300 dólares', 'es', deuda('me_deben', 'carlos', 300, 'USD'));
    ok('Mi hermano me debe cien dólares', 'es', deuda('me_deben', 'hermano', 100, 'USD'));
    ok('Ana María me debe 1.500 córdobas', 'es', deuda('me_deben', 'ana maria', 1500, 'NIO'));
    ok('Me debe 300 dólares Carlos', 'es', deuda('me_deben', 'carlos', 300, 'USD'));
    ok('Me deben 300 dólares', 'es', deuda('me_deben', null, 300, 'USD'));
  });
});

describe('formas puras · inglés · debo', () => {
  test('sin sujeto, on/to, sujeto antepuesto e invertido', () => {
    ok('I owe 300 dollars', 'en', deuda('debo', null, 300, 'USD'));
    ok('I owe 200 dollars on the Visa', 'en', deuda('debo', 'visa', 200, 'USD'));
    ok('I owe 300 dollars to Carlos', 'en', deuda('debo', 'carlos', 300, 'USD'));
    ok('I owe 150 euros on my Chase card', 'en', deuda('debo', 'chase', 150, 'EUR'));
    ok('I owe Carlos 300 dollars', 'en', deuda('debo', 'carlos', 300, 'USD'));
    ok('I owe my brother one hundred dollars', 'en', deuda('debo', 'brother', 100, 'USD'));
    ok('On the Visa I owe 200 dollars', 'en', deuda('debo', 'visa', 200, 'USD'));
    ok('I owe 850 córdobas on Banpro', 'en', deuda('debo', 'banpro', 850, 'NIO'));
  });
});

describe('formas puras · inglés · me_deben', () => {
  test('sujeto owes me', () => {
    ok('Carlos owes me 300 dollars', 'en', deuda('me_deben', 'carlos', 300, 'USD'));
    ok('My brother owes me one hundred dollars', 'en', deuda('me_deben', 'brother', 100, 'USD'));
  });
});

describe('sujeto ausente y pronombres', () => {
  test('deuda limpia sin contraparte → sujeto null', () => {
    ok('Debo 300 dólares', 'es', deuda('debo', null, 300, 'USD'));
    ok('I owe 300 dollars', 'en', deuda('debo', null, 300, 'USD'));
    ok('Me deben 300 dólares', 'es', deuda('me_deben', null, 300, 'USD'));
  });

  test('le colgante, alguien y someone → null', () => {
    nulo('Le debo 300 dólares', 'es');
    nulo('Alguien me debe 300 dólares', 'es');
    nulo('Someone owes me 300 dollars', 'en');
  });
});

describe('pasado y deuda ya pagada', () => {
  test('pasado o pago → null', () => {
    nulo('Debía 300 dólares', 'es');
    nulo('Le debía 300 dólares a Carlos', 'es');
    nulo('Carlos me debía 300 dólares', 'es');
    nulo('I owed 200 dollars', 'en');
    nulo('Carlos owed me 300 dollars', 'en');
    nulo('Ya le pagué 300 dólares a Carlos', 'es');
  });
});

describe('normalización de sujeto', () => {
  test('artículos, posesivos, tarjeta, card y cuenta', () => {
    ok('Debo 100 dólares en la Visa', 'es', deuda('debo', 'visa', 100, 'USD'));
    ok('I owe 100 dollars on the Visa', 'en', deuda('debo', 'visa', 100, 'USD'));
    ok('Debo 100 dólares en mi tarjeta Visa', 'es', deuda('debo', 'visa', 100, 'USD'));
    ok('I owe 100 dollars on my Visa card', 'en', deuda('debo', 'visa', 100, 'USD'));
    ok('Le debo 50 dólares a mi hermano', 'es', deuda('debo', 'hermano', 50, 'USD'));
    ok('I owe 50 dollars to my brother', 'en', deuda('debo', 'brother', 50, 'USD'));
    ok('Debo 80 dólares en la tarjeta de credito', 'es', deuda('debo', 'tarjeta de credito', 80, 'USD'));
    ok('I owe 80 dollars on the credit card', 'en', deuda('debo', 'credit card', 80, 'USD'));
  });
});

describe('números hablados y separadores', () => {
  test('español · palabras, miles y decimales', () => {
    ok('Debo mil doscientos dólares en la Visa', 'es', deuda('debo', 'visa', 1200, 'USD'));
    ok('Debo 1.200,50 dólares en la Visa', 'es', deuda('debo', 'visa', 1200.5, 'USD'));
    ok('Debo 36,5 euros a Carlos', 'es', deuda('debo', 'carlos', 36.5, 'EUR'));
    ok('Carlos me debe treinta y seis coma cinco dólares', 'es', deuda('me_deben', 'carlos', 36.5, 'USD'));
    ok('Debo un millón de dólares', 'es', deuda('debo', null, 1_000_000, 'USD'));
  });

  test('inglés · palabras, miles y point', () => {
    ok('I owe one thousand two hundred dollars on the Visa', 'en', deuda('debo', 'visa', 1200, 'USD'));
    ok('I owe 1,200.50 dollars on the Visa', 'en', deuda('debo', 'visa', 1200.5, 'USD'));
    ok('I owe 36.5 euros to Carlos', 'en', deuda('debo', 'carlos', 36.5, 'EUR'));
    ok('Carlos owes me thirty six point five dollars', 'en', deuda('me_deben', 'carlos', 36.5, 'USD'));
    ok('I owe one million dollars', 'en', deuda('debo', null, 1_000_000, 'USD'));
  });

  test('códigos ISO y millones hablados', () => {
    ok('Debo 300 USD en la Visa', 'es', deuda('debo', 'visa', 300, 'USD'));
    ok('I owe 200 EUR to Carlos', 'en', deuda('debo', 'carlos', 200, 'EUR'));
    ok('Debo dos millones de córdobas', 'es', deuda('debo', null, 2_000_000, 'NIO'));
  });
});

describe('censo de ambigüedad · cada clase → null', () => {
  test('1 · verbo de tenencia (frontera con grok/saldos/)', () => {
    nulo('La Chase tiene 1.200 dólares', 'es');
    nulo('En Banpro quedan 850 córdobas', 'es');
    nulo('Chase has 1,200 dollars', 'en');
  });

  test('2 · verbo de movimiento o pago', () => {
    nulo('Puse 100 dólares en la Visa', 'es');
    nulo('Le pagué 50 dólares a Carlos', 'es');
    nulo('Aboné 200 córdobas a la Visa', 'es');
    nulo('Saqué 50 dólares de Banpro', 'es');
    nulo('I paid Carlos 50 dollars', 'en');
    nulo('I deposited 100 dollars on Visa', 'en');
  });

  test('3 · pasado o deuda ya saldada', () => {
    nulo('Debía 300 dólares', 'es');
    nulo('Le debía 300 dólares a Carlos', 'es');
    nulo('Carlos me debía 300 dólares', 'es');
    nulo('I owed 200 dollars', 'en');
    nulo('Carlos owed me 300 dollars', 'en');
  });

  test('4 · deuda sin cantidad', () => {
    nulo('Le debo a Carlos', 'es');
    nulo('Debo en la Visa', 'es');
    nulo('Carlos me debe', 'es');
    nulo('I owe Carlos', 'en');
    nulo('Carlos owes me', 'en');
  });

  test('5 · falta la moneda', () => {
    nulo('Debo 300', 'es');
    nulo('Le debo 300 a Carlos', 'es');
    nulo('Mi hermano me debe cien', 'es');
    nulo('Carlos owes me 300', 'en');
    nulo('I owe 200 on the Visa', 'en');
  });

  test('6 · dos deudas, dos sujetos o dos montos', () => {
    nulo('Le debo 300 dólares a Carlos y 200 dólares a Ana', 'es');
    nulo('Carlos y Ana me deben 300 dólares', 'es');
    nulo('Debo 300 dólares y 500 córdobas en la Visa', 'es');
    nulo('I owe Carlos 300 dollars and Ana 200 dollars', 'en');
  });

  test('7 · aproximaciones y rangos', () => {
    nulo('Debo como 300 dólares en la Visa', 'es');
    nulo('Carlos me debe unos 300 dólares', 'es');
    nulo('I owe about 200 dollars on the Visa', 'en');
    nulo('Debo entre 100 y 200 dólares en la Visa', 'es');
    nulo('Debo 100 o 200 dólares en la Visa', 'es');
  });

  test('8 · cantidad cero o negativa', () => {
    nulo('Debo 0 dólares en la Visa', 'es');
    nulo('Debo -100 dólares en la Visa', 'es');
    nulo('Carlos me debe 0 dólares', 'es');
    nulo('I owe 0 dollars on the Visa', 'en');
    nulo('I owe -50 dollars to Carlos', 'en');
    nulo('Debo cero dólares', 'es');
    nulo('I owe zero dollars', 'en');
  });

  test('9 · moneda o símbolo ambiguo', () => {
    nulo('Debo 300 pesos en la Visa', 'es');
    nulo('I owe $200 on the Visa', 'en');
    nulo('Carlos me debe €100', 'es');
  });

  test('10 · fechas, horas, duraciones, frecuencias o cambios', () => {
    nulo('Ayer debía 300 dólares', 'es');
    nulo('Hoy debo 300 dólares en la Visa', 'es');
    nulo('Debo 300 dólares en la Visa cada mes', 'es');
    nulo('Debo 300 dólares en la Visa a las 3 pm', 'es');
    nulo('Cambié 100 dólares por 3.650 córdobas', 'es');
    nulo('Yesterday I owed 200 dollars', 'en');
  });

  test('11 · residuo no consumido', () => {
    nulo('Debo 300 dólares en la Visa desde enero', 'es');
    nulo('Le debo 300 dólares a Carlos por la cena', 'es');
    nulo('I owe 200 dollars on the Visa for groceries', 'en');
  });

  test('12 · cruce de lengua, separador, vacío, idioma inválido, deuda de terceros', () => {
    nulo('Debo 1,200 dólares en la Visa', 'es');
    nulo('I owe 1.200 dollars on the Visa', 'en');
    nulo('Debo 300 dólares', 'en');
    nulo('I owe 300 dollars', 'es');
    nulo('', 'es');
    nulo('   ', 'es');
    nulo('Debo 300 dólares', 'fr');
    nulo('Carlos le debe 300 dólares a Ana', 'es');
  });
});

describe('bordes de números y monedas', () => {
  test('yuxtaposición inglesa 1–9 + decena redonda → null', () => {
    nulo('I owe three sixty dollars', 'en');
    nulo('I owe four eighty dollars on the Visa', 'en');
  });

  test('dólares bajo en y dollars bajo es → null', () => {
    nulo('I owe 300 dólares', 'en');
    nulo('Debo 300 dollars', 'es');
  });

  test('separador cruzado adicional', () => {
    nulo('Debo 36.5 dólares', 'es');
    nulo('I owe 36,5 dollars', 'en');
    nulo('Debo 3,650 córdobas', 'es');
    nulo('I owe 3.650 córdobas', 'en');
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa Date, Intl, Temporal, performance, Math.random ni escrituras', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    assert.ok(files.length > 0, 'no hay archivos de lectura');
    const prohibido = /\bDate\b|\bIntl\b|\bTemporal\b|\bperformance\b|Math\.random|writeFile|appendFile|createWriteStream/;
    for (const f of files) {
      const src = readFileSync(join(DIR, f), 'utf8');
      assert.equal(prohibido.test(src), false, `${f} usa reloj, azar o escritura`);
      assert.equal(/\bDate\b/.test(src), false, `${f} usa Date`);
      assert.equal(/\bIntl\b/.test(src), false, `${f} usa Intl`);
      assert.equal(/\bTemporal\b/.test(src), false, `${f} usa Temporal`);
      assert.equal(/\bperformance\b/.test(src), false, `${f} usa performance`);
      assert.equal(/Math\.random/.test(src), false, `${f} usa Math.random`);
      assert.equal(/writeFile|appendFile|createWriteStream/.test(src), false, `${f} escribe`);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    const a = leerDeuda('Le debo 300 dólares a Carlos', 'es');
    const b = leerDeuda('Le debo 300 dólares a Carlos', 'es');
    assert.deepEqual(a, b);
    assert.deepEqual(a, deuda('debo', 'carlos', 300, 'USD'));
  });
});
