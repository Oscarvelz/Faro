/**
 * La suite del banco adverso del lector de corte: los casos estan bien
 * formados, cada esperado es consistente con las identidades de la
 * especificacion cerrada, las siete familias declaradas tienen su
 * caso, y la cuenta es pura. No corre el modulo: eso es la medicion,
 * y corre tras el sello del juez en el asiento que el comandante
 * declare.
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { CASOS } from './casos.ts';
import { verificarCaso } from './verificar.ts';
import type { FamiliaAdversa } from './tipos.ts';

const FAMILIAS: readonly FamiliaAdversa[] = [
  'duplicado_sucio',
  'dato_que_falta',
  'cifras_al_reves',
  'fecha_que_no_es',
  'tasa_trampa',
  'identidad_sucia',
  'dato_que_no_es',
];

describe('el banco adverso del lector de corte', () => {
  test('los 8 casos estan bien formados y sin ids repetidos', () => {
    assert.equal(CASOS.length, 8);
    const ids = new Set(CASOS.map((c) => c.id));
    assert.equal(ids.size, CASOS.length);
    for (const c of CASOS) {
      assert.ok(c.descripcion.length > 0, c.id);
      assert.ok(FAMILIAS.includes(c.familia), c.id);
      assert.ok(c.libro.length > 0, c.id);
      assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(c.hoy), c.id);
    }
  });

  test('cada esperado es consistente con las identidades de la especificacion', () => {
    for (const c of CASOS) {
      assert.deepEqual(verificarCaso(c), [], c.id);
    }
  });

  test('las siete familias declaradas tienen su caso', () => {
    for (const f of FAMILIAS) {
      assert.ok(CASOS.some((c) => c.familia === f), f);
    }
  });

  test('la cuenta es pura: no muta los casos', () => {
    const antes = JSON.stringify(CASOS);
    for (const c of CASOS) verificarCaso(c);
    assert.equal(JSON.stringify(CASOS), antes);
  });
});
