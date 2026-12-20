import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CASOS } from './casos.ts';
import { verificarBanco, verificarCaso } from './verificar.ts';

describe('el banco adverso de los modulos nuevos', () => {
  test('los 15 casos son consistentes con las identidades de sus modulos', () => {
    assert.equal(CASOS.length, 15);
    assert.deepEqual(verificarBanco(CASOS), []);
  });

  test('cada caso, por su nombre', () => {
    for (const caso of CASOS) {
      assert.deepEqual(verificarCaso(caso), [], caso.id);
    }
  });

  test('los dos modulos estan atacados y los ids son unicos', () => {
    assert.equal(CASOS.filter((c) => c.modulo === 'presupuesto').length, 8);
    assert.equal(CASOS.filter((c) => c.modulo === 'liquidez').length, 7);
    assert.equal(new Set(CASOS.map((c) => c.id)).size, CASOS.length);
    for (const caso of CASOS) assert.ok(caso.descripcion.length > 20, caso.id);
  });

  test('cobertura de familias: presupuesto trae las seis y liquidez cinco', () => {
    const deP = new Set(CASOS.filter((c) => c.modulo === 'presupuesto').map((c) => c.familia));
    assert.deepEqual(
      [...deP].sort(),
      ['cifras_al_reves', 'cuenta_ausente', 'dictado_sucio', 'duplicado_sucio', 'fecha_imposible', 'tasa_trampa'],
    );
    const deL = new Set(CASOS.filter((c) => c.modulo === 'liquidez').map((c) => c.familia));
    assert.deepEqual(
      [...deL].sort(),
      ['cifras_al_reves', 'cuenta_ausente', 'dictado_sucio', 'fecha_imposible', 'tasa_trampa'],
    );
  });
});
