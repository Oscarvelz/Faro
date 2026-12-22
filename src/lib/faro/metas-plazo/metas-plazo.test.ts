import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { leerMetasConPlazo } from './metas-plazo.ts';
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
      const obtenido = leerMetasConPlazo(caso.libro, { hoy: caso.hoy });
      assert.deepEqual(obtenido.metas, caso.esperado.metas, `metas del caso ${caso.id}`);
      assert.deepEqual(obtenido.conteos, caso.esperado.conteos, `conteos del caso ${caso.id}`);
      assert.deepEqual(
        faltasSinTexto(obtenido.faltas),
        caso.esperado.faltas.map((f) => ({ dato: f.dato as string, linea: f.linea ?? null })),
        `faltas del caso ${caso.id}`,
      );
    }
  });

  test('el lector es puro y el ritmo sale de las cifras que la meta declara, nunca al reves', () => {
    for (const caso of CASOS) {
      const antes = JSON.stringify(caso.libro);
      const a = leerMetasConPlazo(caso.libro, { hoy: caso.hoy });
      const b = leerMetasConPlazo(caso.libro, { hoy: caso.hoy });
      assert.equal(JSON.stringify(caso.libro), antes, caso.id);
      assert.deepEqual(a, b, caso.id);
      for (const meta of a.metas) {
        assert.equal(meta.restante, Math.round((Math.max(0, meta.blanco - meta.apartado) + Number.EPSILON) * 100) / 100, caso.id);
        if (meta.estado === 'vencida') assert.equal(meta.ritmoDiarioNecesario, null, caso.id);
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
      const meta = caso.esperado.metas[0];
      assert.ok(meta !== undefined && frase.dato in meta, `el caso ${frase.casoId} no sostiene la frase ${frase.id}`);
    }
  });

  test('las frases cubren los tres datos del lector', () => {
    const datos = new Set(FRASES.map((f) => f.dato));
    assert.deepEqual([...datos].sort(), ['estado', 'restante', 'ritmoDiarioNecesario']);
  });
});
