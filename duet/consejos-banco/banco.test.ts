import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CASOS } from './banco.ts';
import { verificarBanco, verificarCaso } from './verificar.ts';

describe('el banco de los cinco consejos', () => {
  test('los 19 casos recomputan exactos contra lo fijado a mano', () => {
    assert.equal(CASOS.length, 19);
    assert.deepEqual(verificarBanco(CASOS), []);
  });

  test('cada caso, por su nombre', () => {
    for (const caso of CASOS) {
      assert.deepEqual(verificarCaso(caso), [], caso.id);
    }
  });

  test('los cinco consejos de la ley tienen al menos un caso que dispara', () => {
    const disparan = new Set(CASOS.flatMap((c) => c.esperado.consejos.map((x) => x.tipo)));
    assert.deepEqual(
      [...disparan].sort(),
      ['categoria_disparada', 'cobro_duplicado', 'meta_atrasada', 'saldo_negativo', 'tarjeta_cerca_del_corte'],
    );
  });

  test('los ids son unicos y cada caso dice lo que fija', () => {
    assert.equal(new Set(CASOS.map((c) => c.id)).size, CASOS.length);
    for (const caso of CASOS) assert.ok(caso.descripcion.length > 20, caso.id);
  });

  test('el conteo de disparados es la suma de los cinco, en cada caso', () => {
    for (const caso of CASOS) {
      const k = caso.esperado.conteos;
      assert.equal(
        k.disparados,
        k.saldoNegativo + k.categoriaDisparada + k.metaAtrasada + k.cobroDuplicado + k.tarjetaCercaDelCorte,
        caso.id,
      );
      assert.equal(k.disparados, caso.esperado.consejos.length, caso.id);
    }
  });
});
