import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { evaluarMetasSinMovimiento } from './movimiento.ts';
import { fraseMetaSinMovimiento } from './voz.ts';
import { CASOS } from './banco.ts';
import { CASOS_VOZ } from './casos-voz.ts';
import type { ConsejoMetaSinMovimiento, Falta } from './tipos.ts';

function faltasSinTexto(faltas: readonly Falta[]): { dato: string; indice: number | null }[] {
  return faltas.map((f) => ({ dato: f.dato, indice: f.indice ?? null }));
}

describe('la bateria del banco: los 8 casos, exactos', () => {
  test('cada caso da la salida fijada a mano', () => {
    assert.equal(CASOS.length, 8);
    for (const caso of CASOS) {
      const obtenido = evaluarMetasSinMovimiento(caso.metas, caso.opciones);
      assert.deepEqual(obtenido.consejos, caso.esperado.consejos, `consejos del caso ${caso.id}`);
      assert.deepEqual(obtenido.conteos, caso.esperado.conteos, `conteos del caso ${caso.id}`);
      assert.deepEqual(
        faltasSinTexto(obtenido.faltas),
        caso.esperado.faltas.map((f) => ({ dato: f.dato as string, indice: f.indice ?? null })),
        `faltas del caso ${caso.id}`,
      );
    }
  });

  test('la pieza es pura y el tramo es la variable declarada', () => {
    for (const caso of CASOS) {
      const antes = JSON.stringify(caso.metas);
      const a = evaluarMetasSinMovimiento(caso.metas, caso.opciones);
      const b = evaluarMetasSinMovimiento(caso.metas, caso.opciones);
      assert.equal(JSON.stringify(caso.metas), antes, caso.id);
      assert.deepEqual(a, b, caso.id);
    }
  });
});

describe('la bateria de la voz: cada frase fijada, exacta en los dos idiomas', () => {
  test('cada caso da su frase exacta en espanol y en ingles', () => {
    for (const caso of CASOS_VOZ) {
      assert.equal(fraseMetaSinMovimiento(caso.consejo, 'es'), caso.es, `espanol del caso ${caso.id}`);
      assert.equal(fraseMetaSinMovimiento(caso.consejo, 'en'), caso.en, `ingles del caso ${caso.id}`);
    }
  });

  test('la cobertura es entera: cada consejo del banco tiene su voz y no sobra ninguna', () => {
    const producidos = new Map<string, ConsejoMetaSinMovimiento>();
    for (const caso of CASOS) {
      for (const consejo of caso.esperado.consejos) producidos.set(JSON.stringify(consejo), consejo);
    }
    const conVoz = new Map<string, ConsejoMetaSinMovimiento>();
    for (const caso of CASOS_VOZ) conVoz.set(JSON.stringify(caso.consejo), caso.consejo);
    assert.equal(conVoz.size, producidos.size);
    for (const clave of producidos.keys()) assert.ok(conVoz.has(clave), `consejo sin voz: ${clave}`);
  });

  test('las leyes de la casa en la voz: mayuscula, punto, sin moneda ni valores rotos', () => {
    for (const caso of CASOS_VOZ) {
      for (const frase of [caso.es, caso.en]) {
        const primera = frase.charAt(0);
        assert.equal(primera, primera.toUpperCase(), caso.id);
        assert.ok(frase.endsWith('.'), caso.id);
        assert.ok(!frase.includes('$'), caso.id);
        assert.ok(!frase.includes('undefined') && !frase.includes('NaN') && !frase.includes('null'), caso.id);
        assert.ok(!frase.includes('.00'), caso.id);
      }
    }
  });
});
