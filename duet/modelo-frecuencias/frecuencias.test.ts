import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { leerFrecuencias } from './frecuencias.ts';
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
      const obtenido = leerFrecuencias(caso.libro, { hoy: caso.hoy, desde: caso.desde, hasta: caso.hasta });
      assert.deepEqual(obtenido.frecuencias, caso.esperado.frecuencias, `frecuencias del caso ${caso.id}`);
      assert.deepEqual(obtenido.conteos, caso.esperado.conteos, `conteos del caso ${caso.id}`);
      assert.deepEqual(
        faltasSinTexto(obtenido.faltas),
        caso.esperado.faltas.map((f) => ({ dato: f.dato as string, linea: f.linea ?? null })),
        `faltas del caso ${caso.id}`,
      );
    }
  });

  test('el lector es puro y toda ocurrencia cae en el patron que la declara', () => {
    for (const caso of CASOS) {
      const antes = JSON.stringify(caso.libro);
      const a = leerFrecuencias(caso.libro, { hoy: caso.hoy, desde: caso.desde, hasta: caso.hasta });
      const b = leerFrecuencias(caso.libro, { hoy: caso.hoy, desde: caso.desde, hasta: caso.hasta });
      assert.equal(JSON.stringify(caso.libro), antes, caso.id);
      assert.deepEqual(a, b, caso.id);
      for (const cosa of a.frecuencias) {
        assert.equal(cosa.veces, cosa.ocurrencias.length, caso.id);
        for (const fecha of cosa.ocurrencias) {
          assert.ok(fecha >= caso.desde && fecha <= caso.hasta, caso.id);
        }
        assert.ok(cosa.proxima >= caso.hoy, caso.id);
      }
    }
  });
});

describe('el banco de frases: cada frase con su dato y su caso', () => {
  test('cada frase nombra un dato del lector y un caso que lo sostiene', () => {
    const porId = new Map(CASOS.map((c) => [c.id, c]));
    for (const frase of FRASES) {
      const caso = porId.get(frase.casoId);
      assert.ok(caso !== undefined, `la frase ${frase.id} nombra un caso que no existe`);
      const cosa = caso.esperado.frecuencias[0];
      assert.ok(cosa !== undefined && frase.dato in cosa, `el caso ${frase.casoId} no sostiene la frase ${frase.id}`);
    }
  });

  test('las frases cubren los tres datos del lector', () => {
    const datos = new Set(FRASES.map((f) => f.dato));
    assert.deepEqual([...datos].sort(), ['cada', 'proxima', 'veces']);
  });
});
