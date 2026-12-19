// COPIA DECLARADA, sin cambios, de duet/calculadora/cifras.test.ts (rama duet/calculadora-v1, 8c5fed1): prueba que la
// lectura copiada (con `piezas` llamando a `piezaEn`) lee igual que en la calculadora.
// La lectura de cifras: dígitos con los separadores del idioma, palabras en los dos idiomas, cifras mixtas,
// monedas pegadas, y «por» frente a «por ciento». Pruebas de la lectura sola, sin operación.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { leerDigitos, palabras, piezas } from './cifras.ts';
import { aNumero } from './exacto.ts';
import { normalizar } from './texto.ts';
import type { Idioma } from './tipos.ts';

function unaCifra(s: string, idioma: Idioma): { valor: number; moneda: string | null; lectura: string } | null {
  const ps = piezas(normalizar(s), idioma).filter((p) => p.tipo === 'cifra');
  if (ps.length !== 1) return null;
  const p = ps[0];
  return p.tipo === 'cifra' ? { valor: aNumero(p.valor), moneda: p.moneda, lectura: p.lectura } : null;
}

describe('dígitos en español: punto de miles, coma decimal', () => {
  const casos: [string, number | 'coma_tres' | 'otro_idioma'][] = [
    ['2300', 2300], ['2.300', 2300], ['2.300,50', 2300.5], ['12,5', 12.5], ['1.000.000', 1_000_000], ['0,125', 0.125],
    ['12.5', 12.5], ['2.30', 2.3], ['0.150', 0.15], ['2,300', 'coma_tres'], ['2,300.50', 'otro_idioma'], ['1,234,567', 'otro_idioma'],
    ['12.3456', 'otro_idioma'],
  ];
  for (const [s, e] of casos) {
    it(`«${s}» → ${e}`, () => {
      const r = leerDigitos(s, 'es');
      assert.ok(r);
      if (typeof e === 'number') assert.equal('valor' in r! ? aNumero(r.valor) : null, e);
      else assert.equal('ambigua' in r! ? r.ambigua : null, e);
    });
  }
});

describe('dígitos en inglés: coma de miles, punto decimal', () => {
  const casos: [string, number | 'punto_tres' | 'otro_idioma'][] = [
    ['2300', 2300], ['2,300', 2300], ['2,300.50', 2300.5], ['12.5', 12.5], ['1,000,000', 1_000_000], ['0.125', 0.125],
    ['12,5', 12.5], ['0,150', 0.15], ['2.300', 'punto_tres'], ['2.300,50', 'otro_idioma'], ['1.234.567', 'otro_idioma'],
  ];
  for (const [s, e] of casos) {
    it(`«${s}» → ${e}`, () => {
      const r = leerDigitos(s, 'en');
      assert.ok(r);
      if (typeof e === 'number') assert.equal('valor' in r! ? aNumero(r.valor) : null, e);
      else assert.equal('ambigua' in r! ? r.ambigua : null, e);
    });
  }
});

describe('palabras en español', () => {
  const casos: [string, number][] = [
    ['cero', 0], ['uno', 1], ['quince', 15], ['veintiún', 21], ['treinta y cinco', 35], ['cien', 100], ['ciento veinte', 120],
    ['ciento veinticinco', 125], ['cuatrocientos cincuenta', 450], ['mil', 1000], ['mil quinientos', 1500], ['dos mil trescientos', 2300],
    ['veintiún mil', 21000], ['cien mil', 100_000], ['novecientos noventa y nueve mil novecientos noventa y nueve', 999_999],
    ['un millón', 1_000_000], ['dos millones trescientos mil', 2_300_000],
  ];
  for (const [s, e] of casos) it(`«${s}» = ${e}`, () => assert.equal(unaCifra(s, 'es')?.valor, e));
  it('«un» y «una» solos son artículo, no cifra', () => {
    assert.equal(unaCifra('un', 'es'), null);
    assert.equal(unaCifra('una', 'es'), null);
  });
  it('«treinta cinco» (sin «y») son dos cifras, no treinta y cinco', () => {
    assert.equal(piezas('treinta cinco', 'es').filter((p) => p.tipo === 'cifra').length, 2);
  });
});

describe('palabras en inglés', () => {
  const casos: [string, number][] = [
    ['zero', 0], ['one', 1], ['fifteen', 15], ['twenty-five', 25], ['a hundred', 100], ['one hundred twenty', 120],
    ['one hundred and twenty-five', 125], ['four hundred fifty', 450], ['a thousand', 1000], ['two thousand three hundred', 2300],
    ['nine hundred ninety-nine thousand', 999_000], ['one million', 1_000_000],
  ];
  for (const [s, e] of casos) it(`«${s}» = ${e}`, () => assert.equal(unaCifra(s, 'en')?.valor, e));
  it('«a» y «an» solos son artículo, no cifra', () => {
    assert.equal(unaCifra('a', 'en'), null);
    assert.equal(unaCifra('an', 'en'), null);
  });
});

describe('cifras mixtas y monedas', () => {
  const casos: [string, Idioma, number, string | null][] = [
    ['3 mil', 'es', 3000, null], ['2,5 millones', 'es', 2_500_000, null], ['3 mil quinientos', 'es', 3500, null],
    ['2 thousand', 'en', 2000, null], ['1.5 million', 'en', 1_500_000, null],
    ['$2,300', 'en', 2300, 'USD'], ['US$100', 'en', 100, 'USD'], ['C$ 2.300', 'es', 2300, 'NIO'], ['2.300 córdobas', 'es', 2300, 'NIO'],
    ['mil dólares', 'es', 1000, 'USD'], ['50 euros', 'en', 50, 'EUR'],
  ];
  for (const [s, idioma, v, m] of casos) {
    it(`«${s}» (${idioma}) = ${v} ${m ?? ''}`, () => {
      const c = unaCifra(s, idioma);
      assert.equal(c?.valor, v);
      assert.equal(c?.moneda, m);
    });
  }
});

describe('«por» frente a «por ciento»', () => {
  it('«15 por ciento de 2300» lleva la marca de porcentaje', () => assert.ok(palabras('15 por ciento de 2300', 'es').includes('%')));
  it('«15 por 3» no lleva la marca de porcentaje', () => assert.ok(!palabras('15 por 3', 'es').includes('%')));
  it('«15 por ciento veinte» no lleva la marca: es 15 por 120', () => assert.ok(!palabras('15 por ciento veinte', 'es').includes('%')));
  it('«15 porciento de 2300» lleva la marca', () => assert.ok(palabras('15 porciento de 2300', 'es').includes('%')));
  it('«20 per cent of 450» lleva la marca', () => assert.ok(palabras('20 per cent of 450', 'en').includes('%')));
});
