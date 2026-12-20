import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerComposicion } from './index.ts';
import type { SegmentoComposicion } from './index.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const HOY = '2026-12-19';

function compone(frase: string, idioma: 'es' | 'en'): SegmentoComposicion[] | null {
  return leerComposicion(frase, idioma, { hoy: HOY });
}

function lecturas(frase: string, idioma: 'es' | 'en'): unknown[] | null {
  const r = compone(frase, idioma);
  return r === null ? null : r.map((s) => ({ lector: s.lector, lectura: s.lectura }));
}

describe('el paso entero: una sola pieza no se parte', () => {
  test('los falsos compuestos leen enteros', () => {
    assert.deepEqual(lecturas('entre 100 y 200 dólares', 'es'), [
      { lector: 'rangos', lectura: { desde: 100, hasta: 200, moneda: 'USD' } },
    ]);
    assert.deepEqual(lecturas('ciento cincuenta', 'es'), [
      { lector: 'cifras', lectura: { valor: 150 } },
    ]);
    assert.deepEqual(lecturas('two hundred and fifty', 'en'), [
      { lector: 'cifras', lectura: { valor: 250 } },
    ]);
    assert.deepEqual(lecturas('olvida eso', 'es'), [
      { lector: 'correcciones', lectura: { tipo: 'retractacion', objetivo: null } },
    ]);
  });
});

describe('dos movimientos y tramos', () => {
  test('el corte por la cifra, sin fundir', () => {
    assert.deepEqual(lecturas('gasté 200 en gasolina y 50 en el súper', 'es'), [
      { lector: 'cifras', lectura: { valor: 200 } },
      { lector: 'cifras', lectura: { valor: 50 } },
    ]);
    assert.deepEqual(lecturas('mil y dos mil', 'es'), [
      { lector: 'cifras', lectura: { valor: 1000 } },
      { lector: 'cifras', lectura: { valor: 2000 } },
    ]);
    assert.deepEqual(lecturas('mañana pago 200', 'es'), [
      { lector: 'fechas', lectura: { fecha: '2026-12-20' } },
      { lector: 'cifras', lectura: { valor: 200 } },
    ]);
    assert.deepEqual(lecturas('la mitad de 200', 'es'), [
      { lector: 'relativas', lectura: { numerador: 1, denominador: 2 } },
      { lector: 'cifras', lectura: { valor: 200 } },
    ]);
  });
});

describe('correcciones compuestas', () => {
  test('asiento y corrección, corrección y asiento', () => {
    assert.deepEqual(lecturas('anota 200 en gasolina, mejor dicho 150', 'es'), [
      { lector: 'cifras', lectura: { valor: 200 } },
      { lector: 'correcciones', lectura: { tipo: 'sustitucion', nuevo: '150' } },
    ]);
    assert.deepEqual(lecturas('olvida eso, anota 200 en gasolina', 'es'), [
      { lector: 'correcciones', lectura: { tipo: 'retractacion', objetivo: null } },
      { lector: 'cifras', lectura: { valor: 200 } },
    ]);
    assert.deepEqual(lecturas('gasté 200 en el súper, perdón, eran 180', 'es'), [
      { lector: 'cifras', lectura: { valor: 200 } },
      { lector: 'correcciones', lectura: { tipo: 'sustitucion', nuevo: '180' } },
    ]);
  });

  test('las brechas del banco que el componedor cierra', () => {
    // La carga se corta en la segunda marca; manda la última.
    assert.deepEqual(lecturas('no fueron 200, fueron 300', 'es'), [
      { lector: 'correcciones', lectura: { tipo: 'sustitucion', nuevo: '300' } },
    ]);
    assert.deepEqual(lecturas('mejor dicho 150, y era en efectivo', 'es'), [
      { lector: 'correcciones', lectura: { tipo: 'sustitucion', nuevo: '150' } },
      { lector: 'correcciones', lectura: { tipo: 'sustitucion', nuevo: 'en efectivo' } },
    ]);
    // La corrección con negación inglesa y la de la pausa.
    assert.deepEqual(lecturas('it was not 200, it was 300', 'en'), [
      { lector: 'correcciones', lectura: { tipo: 'sustitucion', nuevo: '300' } },
    ]);
    assert.deepEqual(lecturas('i spent 200, no wait, 300', 'en'), [
      { lector: 'correcciones', lectura: { tipo: 'sustitucion', nuevo: '300' } },
    ]);
    // El segundo asiento manda; la confirmación anula.
    assert.deepEqual(lecturas('anota 200, no, anota 300', 'es'), [
      { lector: 'cifras', lectura: { valor: 300 } },
    ]);
    assert.equal(compone('eran 200, no, 200 está bien', 'es'), null);
    // La parte nombrada se corta en la coma.
    assert.deepEqual(lecturas('forget the 200, keep the 50', 'en'), [
      { lector: 'correcciones', lectura: { tipo: 'retractacion', objetivo: '200' } },
      { lector: 'cifras', lectura: { valor: 50 } },
    ]);
  });
});

describe('relativas anidadas y período de semana', () => {
  test('las dos brechas de lectura compuesta', () => {
    assert.deepEqual(lecturas('la mitad de la mitad', 'es'), [
      { lector: 'relativas', lectura: { numerador: 1, denominador: 4 } },
    ]);
    assert.deepEqual(lecturas('de lunes a viernes', 'es'), [
      { lector: 'fechas', lectura: { desde: '2026-12-14', hasta: '2026-12-18' } },
    ]);
    assert.deepEqual(lecturas('monday to friday', 'en'), [
      { lector: 'fechas', lectura: { desde: '2026-12-14', hasta: '2026-12-18' } },
    ]);
  });
});

describe('abstenciones', () => {
  test('lo que no compone, calla', () => {
    assert.equal(compone('pan y vino para la cena', 'es'), null);
    assert.equal(compone('entre 100 y 200 y 300', 'es'), null);
    assert.equal(compone('entre semana', 'es'), null);
    assert.equal(compone('la gasolina está cara', 'es'), null);
    assert.equal(compone('gasté 200', 'fr' as 'es'), null);
  });

  test('la pregunta sin dato se cae; el dato con pregunta queda', () => {
    assert.deepEqual(lecturas('gasté 200 en gasolina, ¿cuánto llevo en el mes?', 'es'), [
      { lector: 'cifras', lectura: { valor: 200 } },
    ]);
  });
});

describe('pureza y determinismo', () => {
  test('las fuentes propias no usan reloj, azar ni escrituras', () => {
    for (const nombre of ['componer.ts', 'normalizar.ts', 'tipos.ts', 'index.ts']) {
      const src = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\b|Math\.random|writeFile|createWriteStream/.test(src), false, nombre);
    }
    assert.ok(readdirSync(join(DIR, 'lectores')).length >= 6);
  });

  test('la misma entrada produce la misma salida', () => {
    assert.deepEqual(compone('gasté 200 y 50', 'es'), compone('gasté 200 y 50', 'es'));
  });
});
