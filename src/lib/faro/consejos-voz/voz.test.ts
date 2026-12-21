import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { fraseConsejo } from './voz.ts';
import { CASOS_VOZ } from './casos-voz.ts';
import { CASOS } from './casos-banco.ts';
import { CASOS_ADVERSOS } from './casos-adverso.ts';
import type { Consejo } from './tipos.ts';

describe('la bateria de la voz: cada frase fijada, exacta en los dos idiomas', () => {
  test('cada caso da su frase exacta en espanol y en ingles', () => {
    assert.ok(CASOS_VOZ.length > 0);
    for (const caso of CASOS_VOZ) {
      assert.equal(fraseConsejo(caso.consejo, 'es'), caso.es, `espanol del caso ${caso.id}`);
      assert.equal(fraseConsejo(caso.consejo, 'en'), caso.en, `ingles del caso ${caso.id}`);
    }
  });

  test('la cobertura es entera: cada consejo de los dos bancos tiene su voz y no sobra ninguna', () => {
    const producidos = new Map<string, Consejo>();
    for (const caso of CASOS) {
      for (const consejo of caso.esperado.consejos) producidos.set(JSON.stringify(consejo), consejo);
    }
    for (const caso of CASOS_ADVERSOS) {
      for (const consejo of caso.esperado.consejos) producidos.set(JSON.stringify(consejo), consejo);
    }
    const conVoz = new Map<string, Consejo>();
    for (const caso of CASOS_VOZ) {
      const clave = JSON.stringify(caso.consejo);
      assert.ok(!conVoz.has(clave), `consejo con dos voces: ${caso.id}`);
      conVoz.set(clave, caso.consejo);
    }
    assert.equal(conVoz.size, producidos.size, 'el numero de voces no es el de consejos distintos de los bancos');
    for (const clave of producidos.keys()) {
      assert.ok(conVoz.has(clave), `consejo de los bancos sin voz: ${clave}`);
    }
  });
});

describe('las leyes de la casa en la voz', () => {
  test('cada frase abre con mayuscula y cierra con punto', () => {
    for (const caso of CASOS_VOZ) {
      for (const frase of [caso.es, caso.en]) {
        const primera = frase.charAt(0);
        assert.equal(primera, primera.toUpperCase(), `${caso.id}: no abre con mayuscula`);
        assert.ok(/[A-ZÁÉÍÓÚÑ]/.test(primera) || /\d/.test(primera), `${caso.id}: apertura rara`);
        assert.ok(frase.endsWith('.'), `${caso.id}: no cierra con punto`);
      }
    }
  });

  test('ninguna frase inventa: sin moneda, sin valores rotos, sin totales ajenos', () => {
    for (const caso of CASOS_VOZ) {
      for (const frase of [caso.es, caso.en]) {
        assert.ok(!frase.includes('$'), `${caso.id}: nombra una moneda que el consejo no trae`);
        assert.ok(!frase.includes('undefined'), `${caso.id}: undefined en la frase`);
        assert.ok(!frase.includes('NaN'), `${caso.id}: NaN en la frase`);
        assert.ok(!frase.includes('null'), `${caso.id}: null en la frase`);
        assert.ok(!/\d+\.\d{1}\b/.test(frase.replace(/\d{4}/g, '')), `${caso.id}: un decimal suelto`);
        assert.ok(!frase.includes('.00'), `${caso.id}: centavos colgando en una cifra entera`);
      }
    }
  });

  test('la sospecha nunca se dice como hecho', () => {
    for (const caso of CASOS_VOZ) {
      if (caso.consejo.tipo !== 'cobro_duplicado') continue;
      if (caso.consejo.certeza === 'sospecha') {
        assert.ok(caso.es.startsWith('Parece'), `${caso.id}: la sospecha en espanol no se dice como parecer`);
        assert.ok(caso.en.startsWith('There seems'), `${caso.id}: la sospecha en ingles no se dice como parecer`);
      } else {
        assert.ok(caso.es.startsWith('Hay'), `${caso.id}: el hecho en espanol no se afirma`);
        assert.ok(caso.en.startsWith('There is'), `${caso.id}: el hecho en ingles no se afirma`);
      }
    }
  });

  test('la voz es pura: la misma entrada da la misma frase y no muta el consejo', () => {
    for (const caso of CASOS_VOZ) {
      const antes = JSON.stringify(caso.consejo);
      assert.equal(fraseConsejo(caso.consejo, 'es'), fraseConsejo(caso.consejo, 'es'), caso.id);
      assert.equal(JSON.stringify(caso.consejo), antes, caso.id);
    }
  });
});
