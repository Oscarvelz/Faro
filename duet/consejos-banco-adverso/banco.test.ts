import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { CASOS } from './casos.ts';
import { verificarBanco } from './verificar.ts';
import type { FamiliaAdversa } from './tipos.ts';

const FAMILIAS: readonly FamiliaAdversa[] = [
  'borde_del_cruce',
  'porcentaje_ausente',
  'ritmo_exacto',
  'vencida_que_no_es',
  'dato_que_no_es',
  'orden_por_sujeto',
  'borde_de_cinco',
  'faltas_en_su_orden',
];

describe('el banco adverso del banco de consejos: su consistencia interna', () => {
  test('los casos estan bien formados: id, familia declarada, descripcion y esperado', () => {
    assert.ok(CASOS.length > 0);
    const ids = new Set<string>();
    for (const caso of CASOS) {
      assert.ok(caso.id.length > 0, 'un caso sin id');
      assert.ok(!ids.has(caso.id), `id repetido: ${caso.id}`);
      ids.add(caso.id);
      assert.ok(FAMILIAS.includes(caso.familia), `familia no declarada en ${caso.id}: ${caso.familia}`);
      assert.ok(caso.descripcion.length > 0, `un caso sin descripcion: ${caso.id}`);
      assert.ok(Array.isArray(caso.esperado.consejos), `esperado sin consejos en ${caso.id}`);
      assert.ok(Array.isArray(caso.esperado.faltas), `esperado sin faltas en ${caso.id}`);
    }
  });

  test('cada esperado es consistente con las identidades de la especificacion cerrada', () => {
    const rotos = verificarBanco(CASOS);
    assert.deepEqual(
      rotos,
      [],
      rotos.map((r) => `${r.caso}: ${r.fallos.join(' | ')}`).join('\n'),
    );
  });

  test('las ocho familias tienen su caso', () => {
    for (const familia of FAMILIAS) {
      assert.ok(
        CASOS.some((c) => c.familia === familia),
        `familia sin caso: ${familia}`,
      );
    }
  });

  test('la cuenta de consistencia es pura: no muta los casos', () => {
    const antes = JSON.stringify(CASOS);
    verificarBanco(CASOS);
    assert.equal(JSON.stringify(CASOS), antes);
  });
});
