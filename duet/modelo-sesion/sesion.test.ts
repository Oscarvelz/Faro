import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { leerSesion } from './sesion.ts';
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
      const obtenido = leerSesion(caso.registro, { hoy: caso.hoy });
      assert.deepEqual(obtenido.sesion, caso.esperado.sesion, `sesion del caso ${caso.id}`);
      assert.deepEqual(obtenido.conteos, caso.esperado.conteos, `conteos del caso ${caso.id}`);
      assert.deepEqual(
        faltasSinTexto(obtenido.faltas),
        caso.esperado.faltas.map((f) => ({ dato: f.dato as string, linea: f.linea ?? null })),
        `faltas del caso ${caso.id}`,
      );
    }
  });

  test('el lector es puro y nunca nombra de hoy una sesion de otro dia', () => {
    for (const caso of CASOS) {
      const antes = JSON.stringify(caso.registro);
      const a = leerSesion(caso.registro, { hoy: caso.hoy });
      const b = leerSesion(caso.registro, { hoy: caso.hoy });
      assert.equal(JSON.stringify(caso.registro), antes, caso.id);
      assert.deepEqual(a, b, caso.id);
      if (a.sesion.dia !== null) {
        assert.equal(a.sesion.esDeHoy, a.sesion.dia === caso.hoy, caso.id);
        assert.ok(a.sesion.dia <= caso.hoy, caso.id);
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
      const sesion = caso.esperado.sesion;
      assert.ok(frase.dato in sesion, `el caso ${frase.casoId} no sostiene la frase ${frase.id}`);
      const valor = sesion[frase.dato];
      assert.ok(valor !== null && !(Array.isArray(valor) && valor.length === 0), `el dato ${frase.dato} del caso ${frase.casoId} viene vacio para la frase ${frase.id}`);
    }
  });

  test('las frases cubren los tres datos del lector', () => {
    const datos = new Set(FRASES.map((f) => f.dato));
    assert.deepEqual([...datos].sort(), ['cosas', 'foco', 'temas']);
  });
});
