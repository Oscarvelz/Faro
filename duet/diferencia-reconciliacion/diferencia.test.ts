import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { evaluarDiferencia } from './diferencia.ts';
import { fraseDiferencia } from './voz.ts';
import { CASOS } from './banco.ts';
import { CASOS_VOZ } from './casos-voz.ts';
import type { ConsejoDiferencia, Falta } from './tipos.ts';

function faltasSinTexto(faltas: readonly Falta[]): { dato: string; cuenta: string | null; moneda: string }[] {
  return faltas.map((f) => ({ dato: f.dato, cuenta: f.cuenta, moneda: f.moneda }));
}

describe('la bateria del banco: los 9 casos, exactos', () => {
  test('cada caso da la salida fijada a mano', () => {
    assert.equal(CASOS.length, 9);
    for (const caso of CASOS) {
      const obtenido = evaluarDiferencia(caso.vista);
      assert.deepEqual(obtenido.consejos, caso.esperado.consejos, `consejos del caso ${caso.id}`);
      assert.deepEqual(obtenido.conteos, caso.esperado.conteos, `conteos del caso ${caso.id}`);
      assert.deepEqual(
        faltasSinTexto(obtenido.faltas),
        caso.esperado.faltas.map((f) => ({ dato: f.dato as string, cuenta: f.cuenta, moneda: f.moneda })),
        `faltas del caso ${caso.id}`,
      );
    }
  });

  test('la pieza es pura y no convierte ni cambia signos', () => {
    for (const caso of CASOS) {
      const antes = JSON.stringify(caso.vista ?? null);
      const a = evaluarDiferencia(caso.vista);
      const b = evaluarDiferencia(caso.vista);
      assert.equal(JSON.stringify(caso.vista ?? null), antes, caso.id);
      assert.deepEqual(a, b, caso.id);
      for (const consejo of a.consejos) {
        const posicion = caso.vista?.posiciones.find((p) => p.cuenta === consejo.cuenta && p.moneda === consejo.moneda);
        assert.equal(consejo.efecto, posicion?.efecto, caso.id);
        assert.equal(consejo.saldoFinal, posicion?.saldoFinal, caso.id);
      }
    }
  });
});

describe('la bateria de la voz: cada frase fijada, exacta en los dos idiomas', () => {
  test('cada caso da su frase exacta en espanol y en ingles', () => {
    for (const caso of CASOS_VOZ) {
      assert.equal(fraseDiferencia(caso.consejo, 'es'), caso.es, `espanol del caso ${caso.id}`);
      assert.equal(fraseDiferencia(caso.consejo, 'en'), caso.en, `ingles del caso ${caso.id}`);
    }
  });

  test('la cobertura es entera: cada consejo del banco tiene su voz y no sobra ninguna', () => {
    const producidos = new Map<string, ConsejoDiferencia>();
    for (const caso of CASOS) {
      for (const consejo of caso.esperado.consejos) producidos.set(JSON.stringify(consejo), consejo);
    }
    const conVoz = new Map<string, ConsejoDiferencia>();
    for (const caso of CASOS_VOZ) conVoz.set(JSON.stringify(caso.consejo), caso.consejo);
    assert.equal(conVoz.size, producidos.size);
    for (const clave of producidos.keys()) assert.ok(conVoz.has(clave), `consejo sin voz: ${clave}`);
  });

  test('las leyes de la voz de esta capa: mayuscula, punto, cada cifra con su moneda, sin valores rotos', () => {
    for (const caso of CASOS_VOZ) {
      for (const frase of [caso.es, caso.en]) {
        const primera = frase.charAt(0);
        assert.equal(primera, primera.toUpperCase(), caso.id);
        assert.ok(frase.endsWith('.'), caso.id);
        assert.ok(frase.includes(caso.consejo.monedaReporte), `${caso.id}: el efecto va sin su moneda de reporte`);
        assert.ok(frase.includes(caso.consejo.moneda), `${caso.id}: la posicion va sin su moneda`);
        assert.ok(!frase.includes('undefined') && !frase.includes('NaN') && !frase.includes('null'), caso.id);
        assert.ok(!frase.includes('.00'), caso.id);
      }
    }
  });
});
