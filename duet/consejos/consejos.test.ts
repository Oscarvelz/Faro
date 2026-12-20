import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { evaluarConsejos } from './consejos.ts';
import { CASOS } from './casos-banco.ts';
import { CASOS_ADVERSOS } from './casos-adverso.ts';
import type { Falta } from './tipos.ts';

function faltasSinTexto(faltas: readonly Falta[]): { dato: string; indice: number | null }[] {
  return faltas.map((f) => ({ dato: f.dato, indice: f.indice ?? null }));
}

describe('la bateria del banco cerrado: los 21 casos, exactos', () => {
  test('son 21 casos y cada uno da la salida fijada a mano', () => {
    assert.equal(CASOS.length, 21);
    for (const caso of CASOS) {
      const obtenido = evaluarConsejos(caso.entrada);
      assert.deepEqual(obtenido.consejos, caso.esperado.consejos, `consejos del caso ${caso.id}`);
      assert.deepEqual(obtenido.conteos, caso.esperado.conteos, `conteos del caso ${caso.id}`);
      assert.deepEqual(
        faltasSinTexto(obtenido.faltas),
        caso.esperado.faltas.map((f) => ({ dato: f.dato as string, indice: f.indice ?? null })),
        `faltas del caso ${caso.id}`,
      );
    }
  });
});

describe('la bateria del banco adverso sellado: los 10 casos, exactos', () => {
  test('son 10 casos y cada uno da la salida fijada a mano y sellada', () => {
    assert.equal(CASOS_ADVERSOS.length, 10);
    for (const caso of CASOS_ADVERSOS) {
      const obtenido = evaluarConsejos(caso.entrada);
      assert.deepEqual(obtenido.consejos, caso.esperado.consejos, `consejos del caso ${caso.id}`);
      assert.deepEqual(obtenido.conteos, caso.esperado.conteos, `conteos del caso ${caso.id}`);
      assert.deepEqual(
        faltasSinTexto(obtenido.faltas),
        caso.esperado.faltas.map((f) => ({ dato: f.dato as string, indice: f.indice ?? null })),
        `faltas del caso ${caso.id}`,
      );
    }
  });
});

describe('los invariantes de la pieza', () => {
  test('los conteos cuadran con los consejos en todos los casos de los dos bancos', () => {
    for (const caso of [...CASOS, ...CASOS_ADVERSOS]) {
      const r = evaluarConsejos(caso.entrada);
      assert.equal(r.conteos.disparados, r.consejos.length, caso.id);
      const suma = r.conteos.saldoNegativo + r.conteos.categoriaDisparada + r.conteos.metaAtrasada
        + r.conteos.cobroDuplicado + r.conteos.tarjetaCercaDelCorte;
      assert.equal(suma, r.consejos.length, caso.id);
      for (const consejo of r.consejos) {
        for (const valor of Object.values(consejo)) {
          if (typeof valor === 'number') assert.ok(Number.isFinite(valor), `${caso.id}: cifra no finita`);
        }
      }
    }
  });

  test('el orden de salida es el canonico de la ley y, dentro de cada tipo, por sujeto', () => {
    const rango: Record<string, number> = {
      saldo_negativo: 0, categoria_disparada: 1, meta_atrasada: 2, cobro_duplicado: 3, tarjeta_cerca_del_corte: 4,
    };
    for (const caso of [...CASOS, ...CASOS_ADVERSOS]) {
      const r = evaluarConsejos(caso.entrada);
      for (let i = 1; i < r.consejos.length; i++) {
        assert.ok(rango[r.consejos[i].tipo] >= rango[r.consejos[i - 1].tipo], `${caso.id}: orden canonico roto`);
      }
    }
  });

  test('la pieza es pura: no muta la entrada y la misma entrada da la misma salida', () => {
    for (const caso of CASOS) {
      const antes = JSON.stringify(caso.entrada);
      const a = evaluarConsejos(caso.entrada);
      const b = evaluarConsejos(caso.entrada);
      assert.equal(JSON.stringify(caso.entrada), antes, caso.id);
      assert.deepEqual(a, b, caso.id);
    }
  });
});
