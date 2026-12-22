import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { leerTasas } from './cambio.ts';
import { CASOS } from './banco.ts';
import { FRASES } from './banco-frases.ts';
import type { Falta } from './tipos.ts';

function faltasSinTexto(faltas: readonly Falta[]): { dato: string; linea: number | null }[] {
  return faltas.map((f) => ({ dato: f.dato, linea: f.linea ?? null }));
}

describe('la bateria del banco del lector: los 9 casos, exactos', () => {
  test('cada caso da la salida fijada a mano', () => {
    assert.equal(CASOS.length, 9);
    for (const caso of CASOS) {
      const obtenido = leerTasas(caso.libro, { hoy: caso.hoy, de: caso.de, a: caso.a });
      assert.deepEqual(obtenido.vigente, caso.esperado.vigente, `vigente del caso ${caso.id}`);
      assert.deepEqual(obtenido.serie, caso.esperado.serie, `serie del caso ${caso.id}`);
      assert.deepEqual(obtenido.variacion, caso.esperado.variacion, `variacion del caso ${caso.id}`);
      assert.deepEqual(obtenido.conteos, caso.esperado.conteos, `conteos del caso ${caso.id}`);
      assert.deepEqual(
        faltasSinTexto(obtenido.faltas),
        caso.esperado.faltas.map((f) => ({ dato: f.dato as string, linea: f.linea ?? null })),
        `faltas del caso ${caso.id}`,
      );
    }
  });

  test('el lector es puro y nunca invierte ni encadena el par', () => {
    for (const caso of CASOS) {
      const antes = JSON.stringify(caso.libro);
      const a = leerTasas(caso.libro, { hoy: caso.hoy, de: caso.de, a: caso.a });
      const b = leerTasas(caso.libro, { hoy: caso.hoy, de: caso.de, a: caso.a });
      assert.equal(JSON.stringify(caso.libro), antes, caso.id);
      assert.deepEqual(a, b, caso.id);
      // Pedir el par al reves no devuelve el reciproco: devuelve el par pedido, vacio si no hay lecturas suyas.
      const alReves = leerTasas(caso.libro, { hoy: caso.hoy, de: caso.a, a: caso.de });
      assert.equal(alReves.vigente, null, caso.id);
      assert.equal(alReves.serie.length, 0, caso.id);
    }
  });
});

describe('el banco de frases: cada frase con su dato y su caso', () => {
  test('cada frase nombra un dato del lector y un caso que lo sostiene', () => {
    const porId = new Map(CASOS.map((c) => [c.id, c]));
    for (const frase of FRASES) {
      const caso = porId.get(frase.casoId);
      assert.ok(caso !== undefined, `la frase ${frase.id} nombra un caso que no existe`);
      assert.notEqual(caso.esperado[frase.dato], null, `el caso ${frase.casoId} no sostiene la frase ${frase.id}`);
    }
  });

  test('las frases cubren los tres datos del lector', () => {
    const datos = new Set(FRASES.map((f) => f.dato));
    assert.deepEqual([...datos].sort(), ['serie', 'variacion', 'vigente']);
  });
});
