import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { evaluarUniverso } from './universo.ts';
import { CASOS } from './banco.ts';
import type { Falta } from './tipos.ts';

function faltasSinTexto(faltas: readonly Falta[]): { dato: string; indice: number | null }[] {
  return faltas.map((f) => ({ dato: f.dato, indice: f.indice ?? null }));
}

describe('la bateria del banco: los 19 casos, exactos', () => {
  test('son 19 casos y cada uno da la salida fijada a mano', () => {
    assert.equal(CASOS.length, 19);
    for (const caso of CASOS) {
      const obtenido = evaluarUniverso(caso.entrada);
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
  test('los conteos cuadran con los consejos en todos los casos', () => {
    for (const caso of CASOS) {
      const r = evaluarUniverso(caso.entrada);
      assert.equal(r.conteos.disparados, r.consejos.length, caso.id);
      const suma = r.conteos.categoriaCercaDelTope + r.conteos.gastoSinPresupuesto + r.conteos.programaVencido
        + r.conteos.entradaProgramada + r.conteos.integridadDelLibro + r.conteos.metaCumplida
        + r.conteos.tarjetaConSaldoAFavor;
      assert.equal(suma, r.consejos.length, caso.id);
      for (const consejo of r.consejos) {
        for (const valor of Object.values(consejo)) {
          if (typeof valor === 'number') assert.ok(Number.isFinite(valor), `${caso.id}: cifra no finita`);
        }
      }
    }
  });

  test('el orden de salida es el canonico de esta pieza', () => {
    const rango: Record<string, number> = {
      categoria_cerca_del_tope: 0, gasto_sin_presupuesto: 1, programa_vencido: 2,
      entrada_programada: 3, integridad_del_libro: 4, meta_cumplida: 5, tarjeta_con_saldo_a_favor: 6,
    };
    for (const caso of CASOS) {
      const r = evaluarUniverso(caso.entrada);
      for (let i = 1; i < r.consejos.length; i++) {
        assert.ok(rango[r.consejos[i].tipo] >= rango[r.consejos[i - 1].tipo], `${caso.id}: orden roto`);
      }
    }
  });

  test('la pieza es pura: no muta la entrada y la misma entrada da la misma salida', () => {
    for (const caso of CASOS) {
      const antes = JSON.stringify(caso.entrada);
      const a = evaluarUniverso(caso.entrada);
      const b = evaluarUniverso(caso.entrada);
      assert.equal(JSON.stringify(caso.entrada), antes, caso.id);
      assert.deepEqual(a, b, caso.id);
    }
  });
});
