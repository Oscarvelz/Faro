import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { leerSaldos } from './saldos.ts';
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
      const obtenido = leerSaldos(caso.libro, { hoy: caso.hoy });
      assert.deepEqual(obtenido.saldos, caso.esperado.saldos, `saldos del caso ${caso.id}`);
      assert.deepEqual(obtenido.conteos, caso.esperado.conteos, `conteos del caso ${caso.id}`);
      assert.deepEqual(
        faltasSinTexto(obtenido.faltas),
        caso.esperado.faltas.map((f) => ({ dato: f.dato as string, linea: f.linea ?? null })),
        `faltas del caso ${caso.id}`,
      );
    }
  });

  test('el lector es puro, y el ancla cambia el saldo contra la suma sin ancla', () => {
    for (const caso of CASOS) {
      const antes = JSON.stringify(caso.libro);
      const a = leerSaldos(caso.libro, { hoy: caso.hoy });
      const b = leerSaldos(caso.libro, { hoy: caso.hoy });
      assert.equal(JSON.stringify(caso.libro), antes, caso.id);
      assert.deepEqual(a, b, caso.id);
    }
    // En el caso ancla, la suma de movimientos sin ancla daria 900;
    // el saldo anclado es 850: la lectura reemplazo, no sumo.
    const ancla = CASOS.find((c) => c.id === 'ancla-basica')!;
    assert.equal(leerSaldos(ancla.libro, { hoy: ancla.hoy }).saldos[0].saldo, 850);
  });
});

describe('el banco de frases: cada frase con su dato y su caso', () => {
  test('cada frase nombra un dato del lector y un caso que lo sostiene', () => {
    const porId = new Map(CASOS.map((c) => [c.id, c]));
    for (const frase of FRASES) {
      const caso = porId.get(frase.casoId);
      assert.ok(caso !== undefined, `la frase ${frase.id} nombra un caso que no existe`);
      const posicion = caso.esperado.saldos[0];
      assert.ok(posicion !== undefined, `el caso ${frase.casoId} no sostiene la frase ${frase.id}`);
      assert.ok(frase.dato in posicion, `el dato ${frase.dato} no sale del lector`);
    }
  });

  test('las frases cubren los tres datos del lector', () => {
    const datos = new Set(FRASES.map((f) => f.dato));
    assert.deepEqual([...datos].sort(), ['declarado', 'diferenciaEnLectura', 'saldo']);
  });
});
