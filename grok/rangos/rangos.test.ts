import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerRango } from './index.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function intervalo(frase: string, idioma: 'es' | 'en', desde: number, hasta: number, moneda: string | null): void {
  assert.deepEqual(leerRango(frase, idioma), { desde, hasta, moneda }, `«${frase}» (${idioma})`);
}

function techo(frase: string, idioma: 'es' | 'en', hasta: number, moneda: string | null): void {
  assert.deepEqual(leerRango(frase, idioma), { hasta, moneda }, `«${frase}» (${idioma})`);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(leerRango(frase, idioma as 'es' | 'en'), null, `«${frase}» (${idioma}) debía ser null`);
}

describe('intervalo sin moneda: la moneda sale null', () => {
  test('formas base en dígitos y en palabras', () => {
    intervalo('entre 100 y 200', 'es', 100, 200, null);
    intervalo('de 100 a 200', 'es', 100, 200, null);
    intervalo('between 100 and 200', 'en', 100, 200, null);
    intervalo('from 100 to 200', 'en', 100, 200, null);
    intervalo('entre cien y doscientos', 'es', 100, 200, null);
    intervalo('de cincuenta a ciento cincuenta', 'es', 50, 150, null);
    intervalo('between fifty and one hundred fifty', 'en', 50, 150, null);
    intervalo('from two hundred to five hundred', 'en', 200, 500, null);
    intervalo('entre quinientos y mil', 'es', 500, 1000, null);
    intervalo('entre mil y dos mil', 'es', 1000, 2000, null);
    intervalo('between one thousand and two thousand', 'en', 1000, 2000, null);
    intervalo('entre 100 y doscientos', 'es', 100, 200, null);
    intervalo('between fifty and 200', 'en', 50, 200, null);
    intervalo('desde 100 hasta 250', 'es', 100, 250, null);
    intervalo('200-300', 'es', 200, 300, null);
  });

  test('mayúsculas, espacios y punto final del dictado', () => {
    intervalo('ENTRE 100 Y 200', 'es', 100, 200, null);
    intervalo('entre  100   y   200', 'es', 100, 200, null);
    intervalo('entre 100 y 200.', 'es', 100, 200, null);
  });
});

describe('la tabla viva de la casa en los dígitos', () => {
  test('español: coma de miles, punto decimal, coma decimal corta', () => {
    intervalo('entre 1,250 y 2,400', 'es', 1250, 2400, null);
    intervalo('entre 142.35 y 200.5', 'es', 142.35, 200.5, null);
    intervalo('entre 10,50 y 20,75', 'es', 10.5, 20.75, null);
    intervalo('entre 1,250.50 y 2,000.75', 'es', 1250.5, 2000.75, null);
    intervalo('entre 1.5 y 2.5', 'es', 1.5, 2.5, null);
  });

  test('español: lo que la tabla no lee sale null', () => {
    nulo('entre 1.000 y 2.000', 'es'); // punto solo con tres dígitos
    nulo('entre 2.400,50 y 3.000,75', 'es'); // forma europea
    nulo('entre 3.1416 y 4.5', 'es'); // punto con cuatro dígitos
  });

  test('inglés: coma de miles y punto decimal', () => {
    intervalo('between 1,000 and 2,000', 'en', 1000, 2000, null);
    intervalo('between 10.50 and 20.75', 'en', 10.5, 20.75, null);
    intervalo('between 1.000 and 2.000', 'en', 1, 2, null);
    intervalo('between 1.5 and 2.5', 'en', 1.5, 2.5, null);
  });

  test('centavos dichos con «con»', () => {
    intervalo('entre diez con cincuenta y veinte', 'es', 10.5, 20, null);
    intervalo('entre diez con cero cinco y veinte', 'es', 10.05, 20, null);
    nulo('entre diez con cinco y veinte', 'es');
  });
});

describe('la moneda en el nombre de la casa', () => {
  test('USD solo para dólar y dollar', () => {
    intervalo('entre 100 y 200 dólares', 'es', 100, 200, 'USD');
    intervalo('entre 100 y 200 dolares', 'es', 100, 200, 'USD');
    intervalo('between 100 and 200 dollars', 'en', 100, 200, 'USD');
    intervalo('entre 100 y 200 USD', 'es', 100, 200, 'USD');
    techo('hasta 75 USD', 'es', 75, 'USD');
  });

  test('las demás, por su nombre en minúsculas, también las no reconocidas', () => {
    intervalo('between 100 and 200 pesos', 'en', 100, 200, 'pesos');
    intervalo('entre 100 y 200 pesos', 'es', 100, 200, 'pesos');
    intervalo('entre 100 y 200 rupias', 'es', 100, 200, 'rupias');
    intervalo('entre 100 y 200 euros', 'es', 100, 200, 'euros');
    intervalo('entre 100 y 200 córdobas', 'es', 100, 200, 'cordobas');
    intervalo('entre 100 y 200 pesos dominicanos', 'es', 100, 200, 'pesos dominicanos');
    techo('hasta 300 euros', 'es', 300, 'euros');
  });

  test('la moneda de un extremo se hereda; en conflicto, null', () => {
    intervalo('entre 100 dólares y 200', 'es', 100, 200, 'USD');
    intervalo('between 100 dollars and 200 dollars', 'en', 100, 200, 'USD');
    nulo('entre 100 dólares y 200 euros', 'es');
    nulo('between 100 dollars and 200 pesos', 'en');
  });

  test('el símbolo desnudo y la lengua cruzada salen null', () => {
    nulo('hasta $300', 'es');
    nulo('entre 100 y 200 dollars', 'es');
    nulo('between 100 and 200 dólares', 'en');
  });
});

describe('techos sin moneda y con moneda', () => {
  test('formas de techo', () => {
    techo('hasta 200', 'es', 200, null);
    techo('hasta doscientos', 'es', 200, null);
    techo('como máximo 500', 'es', 500, null);
    techo('máximo de 500', 'es', 500, null);
    techo('no más de 300', 'es', 300, null);
    techo('up to 200', 'en', 200, null);
    techo('at most 500', 'en', 500, null);
    techo('no more than 300', 'en', 300, null);
    techo('hasta 300 euros', 'es', 300, 'euros');
  });
});

describe('negativos, cero y el intervalo de un punto', () => {
  test('se admiten', () => {
    intervalo('entre menos diez y diez', 'es', -10, 10, null);
    intervalo('between minus twenty and minus five', 'en', -20, -5, null);
    intervalo('entre 0 y 100', 'es', 0, 100, null);
    intervalo('entre 100 y 100', 'es', 100, 100, null);
  });

  test('el invertido y el signo suelto salen null', () => {
    nulo('entre 200 y 100', 'es');
    nulo('de quinientos a cien', 'es');
    nulo('between 500 and 100', 'en');
    nulo('entre 200 y 199,99', 'es');
    nulo('entre menos 200 y menos 300', 'es');
    nulo('entre 100 menos y 200', 'es');
  });
});

describe('censo de no-rangos → null', () => {
  test('piso solo y desigualdades', () => {
    nulo('desde 100', 'es');
    nulo('a partir de 100', 'es');
    nulo('from 100', 'en');
    nulo('100 o más', 'es');
    nulo('más de 100', 'es');
    nulo('menos de 100', 'es');
    nulo('over 100', 'en');
    nulo('under 100', 'en');
  });

  test('fechas, horas y frases con residuo o preámbulo', () => {
    nulo('entre el 3 y el 5 de mayo', 'es');
    nulo('del 10 al 12', 'es');
    nulo('between 3 and 5 pm', 'en');
    nulo('de las 2 a las 4', 'es');
    nulo('entre enero y marzo', 'es');
    nulo('from Monday to Friday', 'en');
    nulo('entre 100 y 200 pesos al mes', 'es');
    nulo('págame entre 100 y 200', 'es');
    nulo('gasto entre 100 y 200', 'es');
    nulo('entre 100 y 200 o entre 300 y 400', 'es');
  });

  test('aproximaciones, cifra exacta y vacío', () => {
    nulo('entre unos 100 y 200', 'es');
    nulo('alrededor de 100 a 200', 'es');
    nulo('más o menos entre 100 y 200', 'es');
    nulo('about 100 to 200', 'en');
    nulo('150', 'es');
    nulo('ciento cincuenta', 'es');
    nulo('entre cien y muchos', 'es');
    nulo('', 'es');
    nulo('hola', 'es');
    nulo('entre 100 y 200', 'fr');
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa reloj, azar ni escrituras', () => {
    for (const nombre of readdirSync(DIR)) {
      if (!nombre.endsWith('.ts') || nombre.endsWith('.test.ts')) continue;
      const src = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\b|Math\.random|writeFile|createWriteStream/.test(src), false, nombre);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    assert.deepEqual(leerRango('entre 100 y 200', 'es'), leerRango('entre 100 y 200', 'es'));
    assert.deepEqual(leerRango('hasta 300 euros', 'es'), leerRango('hasta 300 euros', 'es'));
  });
});
