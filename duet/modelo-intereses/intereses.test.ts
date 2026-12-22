import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { leerIntereses } from './intereses.ts';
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
      const obtenido = leerIntereses(caso.libro, { hoy: caso.hoy, desde: caso.desde, hasta: caso.hasta });
      assert.deepEqual(obtenido.porDeuda, caso.esperado.porDeuda, `porDeuda del caso ${caso.id}`);
      assert.deepEqual(obtenido.totales, caso.esperado.totales, `totales del caso ${caso.id}`);
      assert.deepEqual(obtenido.conteos, caso.esperado.conteos, `conteos del caso ${caso.id}`);
      assert.deepEqual(
        faltasSinTexto(obtenido.faltas),
        caso.esperado.faltas.map((f) => ({ dato: f.dato as string, linea: f.linea ?? null })),
        `faltas del caso ${caso.id}`,
      );
    }
  });

  test('el lector es puro y sus totales salen de las mismas lecturas que nombra', () => {
    for (const caso of CASOS) {
      const antes = JSON.stringify(caso.libro);
      const a = leerIntereses(caso.libro, { hoy: caso.hoy, desde: caso.desde, hasta: caso.hasta });
      const b = leerIntereses(caso.libro, { hoy: caso.hoy, desde: caso.desde, hasta: caso.hasta });
      assert.equal(JSON.stringify(caso.libro), antes, caso.id);
      assert.deepEqual(a, b, caso.id);
      for (const total of a.totales) {
        const suma = a.porDeuda.filter((d) => d.moneda === total.moneda).reduce((s, d) => s + d.totalPeriodo, 0);
        assert.equal(total.monto, Math.round((suma + Number.EPSILON) * 100) / 100, caso.id);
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
      if (frase.dato === 'totales') {
        assert.ok(caso.esperado.totales.length > 0, `el caso ${frase.casoId} no sostiene la frase ${frase.id}`);
      } else {
        const deuda = caso.esperado.porDeuda[0];
        assert.ok(deuda !== undefined && frase.dato in deuda, `el caso ${frase.casoId} no sostiene la frase ${frase.id}`);
      }
    }
  });

  test('las frases cubren los tres datos del lector', () => {
    const datos = new Set(FRASES.map((f) => f.dato));
    assert.deepEqual([...datos].sort(), ['totalPeriodo', 'totales', 'ultimoCargo']);
  });
});
