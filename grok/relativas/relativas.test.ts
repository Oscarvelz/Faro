import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerCantidadRelativa } from './index.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(frase: string, idioma: 'es' | 'en', numerador: number, denominador: number): void {
  const out = leerCantidadRelativa(frase, idioma);
  assert.deepEqual(out, { numerador, denominador }, `«${frase}» (${idioma})`);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(leerCantidadRelativa(frase, idioma as 'es' | 'en'), null, `«${frase}» (${idioma}) debía ser null`);
}

describe('español · mitades y multiplicadores', () => {
  test('la mitad y sus formas', () => {
    ok('la mitad', 'es', 1, 2);
    ok('mitad', 'es', 1, 2);
    ok('una mitad', 'es', 1, 2);
    ok('un medio', 'es', 1, 2);
    ok('LA MITAD', 'es', 1, 2);
    ok('la mitad.', 'es', 1, 2);
  });

  test('multiplicadores enteros', () => {
    ok('el doble', 'es', 2, 1);
    ok('doble', 'es', 2, 1);
    ok('el triple', 'es', 3, 1);
    ok('el cuádruple', 'es', 4, 1);
    ok('quintuple', 'es', 5, 1);
  });
});

describe('español · fracciones con nombre', () => {
  test('un + denominador', () => {
    ok('un tercio', 'es', 1, 3);
    ok('un cuarto', 'es', 1, 4);
    ok('un quinto', 'es', 1, 5);
    ok('un sexto', 'es', 1, 6);
    ok('un séptimo', 'es', 1, 7);
    ok('un octavo', 'es', 1, 8);
    ok('un noveno', 'es', 1, 9);
    ok('un décimo', 'es', 1, 10);
    ok('una cuarta parte', 'es', 1, 4);
  });

  test('ordinal + parte', () => {
    ok('la tercera parte', 'es', 1, 3);
    ok('la cuarta parte', 'es', 1, 4);
    ok('una quinta parte', 'es', 1, 5);
    ok('la décima parte', 'es', 1, 10);
  });

  test('numerador + denominador plural, con reducción', () => {
    ok('dos tercios', 'es', 2, 3);
    ok('tres cuartos', 'es', 3, 4);
    ok('dos quintos', 'es', 2, 5);
    ok('tres quintos', 'es', 3, 5);
    ok('cuatro quintos', 'es', 4, 5);
    ok('dos cuartos', 'es', 1, 2);
    ok('cuatro sextos', 'es', 2, 3);
    ok('dos terceras partes', 'es', 2, 3);
    ok('tres cuartas partes', 'es', 3, 4);
  });
});

describe('inglés · fracciones y multiplicadores', () => {
  test('half y multiplicadores', () => {
    ok('half', 'en', 1, 2);
    ok('a half', 'en', 1, 2);
    ok('one half', 'en', 1, 2);
    ok('double', 'en', 2, 1);
    ok('triple', 'en', 3, 1);
    ok('quadruple', 'en', 4, 1);
  });

  test('fracciones con nombre', () => {
    ok('a third', 'en', 1, 3);
    ok('one quarter', 'en', 1, 4);
    ok('a fifth', 'en', 1, 5);
    ok('a tenth', 'en', 1, 10);
    ok('two thirds', 'en', 2, 3);
    ok('three quarters', 'en', 3, 4);
    ok('two quarters', 'en', 1, 2);
    ok('four fifths', 'en', 4, 5);
  });
});

describe('censo de ambigüedad y no-cantidades → null', () => {
  test('frase con base o residuo', () => {
    nulo('la mitad de mi quincena', 'es');
    nulo('la mitad de', 'es');
    nulo('el doble de ayer', 'es');
    nulo('half of my paycheck', 'en');
    nulo('la mitad de la mitad', 'es');
    nulo('gasté la mitad', 'es');
  });

  test('medio suelto y otras palabras vecinas', () => {
    nulo('medio', 'es');
    nulo('dos mitades', 'es');
    nulo('una docena', 'es');
    nulo('un par', 'es');
    nulo('a dozen', 'en');
  });

  test('numerador que no cabe en el denominador', () => {
    nulo('cinco quintos', 'es');
    nulo('tres tercios', 'es');
    nulo('nueve quintos', 'es');
    nulo('five fifths', 'en');
  });

  test('fronteras: porcentajes, dígitos y fracciones con barra', () => {
    nulo('cincuenta por ciento', 'es');
    nulo('el cincuenta por ciento', 'es');
    nulo('fifty percent', 'en');
    nulo('1/2', 'es');
    nulo('1/2', 'en');
    nulo('0.5', 'es');
    nulo('150', 'es');
  });

  test('lengua cruzada, vacío e idioma inválido', () => {
    nulo('la mitad', 'en');
    nulo('a third', 'es');
    nulo('el doble', 'en');
    nulo('', 'es');
    nulo('   ', 'en');
    nulo('la mitad', 'fr');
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
    assert.deepEqual(leerCantidadRelativa('tres cuartos', 'es'), leerCantidadRelativa('tres cuartos', 'es'));
    assert.deepEqual(leerCantidadRelativa('two thirds', 'en'), leerCantidadRelativa('two thirds', 'en'));
  });
});
