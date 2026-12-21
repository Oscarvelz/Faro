import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { aplicarFallo, CASOS_SEMBRADOS, CENSO_FALLOS, correrCenso } from './index.ts';
import type { CasoSembrado, FalloSembrado, LectorId } from './index.ts';

describe('aplicarFallo', () => {
  const fallo: FalloSembrado = {
    id: 'FX-0', lector: 'rangos', archivo: 'x.ts',
    buscar: 'const a = 1;', reemplazar: 'const a = 2;', rompe: 'fixture',
  };

  test('aplica cuando el ancla aparece una sola vez; si no, no aplica', () => {
    assert.equal(aplicarFallo('const a = 1;\nconst b = 3;', fallo), 'const a = 2;\nconst b = 3;');
    assert.equal(aplicarFallo('const b = 3;', fallo), null);
    assert.equal(aplicarFallo('const a = 1;\nconst a = 1;', fallo), null);
  });
});

describe('el censo y los casos declarados', () => {
  test('el censo es el de la v1: 24 fallos, 4 por lector', () => {
    assert.equal(CENSO_FALLOS.length, 24);
    const lectores: LectorId[] = ['cifras', 'fechas', 'rangos', 'relativas', 'correcciones', 'modalidad'];
    for (const lector of lectores) {
      assert.equal(CENSO_FALLOS.filter((f) => f.lector === lector).length, 4, lector);
    }
  });

  test('dos casos sembrados, uno por escape de la v1, cada uno contra su fallo', () => {
    assert.equal(CASOS_SEMBRADOS.length, 2);
    assert.deepEqual(CASOS_SEMBRADOS.map((c) => c.id), ['RA-3', 'MO-4']);
    for (const caso of CASOS_SEMBRADOS) {
      const fallo = CENSO_FALLOS.find((f) => f.id === caso.id);
      assert.ok(fallo, caso.id);
      assert.equal(fallo.lector, caso.lector, caso.id);
      assert.ok(caso.contenido.includes("from './index.ts'"), caso.id);
      assert.ok(caso.fija.length > 0, caso.id);
    }
  });
});

describe('el corredor con un caso sembrado, sobre un terreno de juguete', () => {
  test('sin el caso, el fallo de la cola se escapa; con el caso sembrado, la suite lo caza', async () => {
    const raiz = mkdtempSync(join(tmpdir(), 'sembrados-v2-fixture-'));
    const lectores = {} as Record<LectorId, string>;
    for (const lector of ['cifras', 'fechas', 'rangos', 'relativas', 'correcciones', 'modalidad'] as LectorId[]) {
      const dir = join(raiz, 'lectores', lector);
      mkdirSync(dir, { recursive: true });
      if (lector === 'rangos') {
        writeFileSync(join(dir, 'index.ts'), [
          'export function leerRango(frase: string): unknown {',
          "  return frase.includes(' de ') ? null : { desde: 100, hasta: 200, moneda: 'USD' };",
          '}',
          '',
        ].join('\n'));
        writeFileSync(join(dir, 'rangos.test.ts'), [
          "import assert from 'node:assert/strict';",
          "import { test } from 'node:test';",
          "import { leerRango } from './index.ts';",
          "test('la forma limpia lee', () => { assert.deepEqual(leerRango('entre 100 y 200 dólares'), { desde: 100, hasta: 200, moneda: 'USD' }); });",
          '',
        ].join('\n'));
      } else {
        writeFileSync(join(dir, 'index.ts'), 'export const x = 1;\n');
        writeFileSync(join(dir, `${lector}.test.ts`), "import assert from 'node:assert/strict';\nimport { test } from 'node:test';\ntest('fixture', () => { assert.equal(1, 1); });\n");
      }
      lectores[lector] = dir;
    }
    const componedor = join(raiz, 'componedor');
    mkdirSync(componedor, { recursive: true });
    writeFileSync(join(componedor, 'index.ts'), 'export function leerComposicion(): null { return null; }\n');
    const banco = join(raiz, 'banco.ts');
    writeFileSync(banco, [
      "export const HOY_DEL_BANCO = '2026-12-19';",
      'export const BANCO_COMPUESTAS = [',
      "  { id: 'X-01', clase: 'tentacion', idioma: 'es', frase: 'nada', estado: 'cierra-hoy', entero: null, segmentos: [], nota: 'fixture' },",
      '];',
      '',
    ].join('\n'));

    const censo: FalloSembrado[] = [{
      id: 'RA-3', lector: 'rangos', archivo: 'index.ts',
      buscar: "frase.includes(' de ')", reemplazar: 'false',
      rompe: 'el intervalo se lee con cola',
    }];
    const caso: CasoSembrado = {
      id: 'RA-3', lector: 'rangos', archivo: 'caso-cola.test.ts',
      fija: 'la cola tras el intervalo',
      contenido: [
        "import assert from 'node:assert/strict';",
        "import { test } from 'node:test';",
        "import { leerRango } from './index.ts';",
        "test('con cola no lee', () => { assert.equal(leerRango('entre 100 y 200 dólares de gasolina'), null); });",
        '',
      ].join('\n'),
    };

    const sinCaso = await correrCenso({
      lectores, componedor, banco, trabajo: join(raiz, 'sin-caso'), censo, casos: [],
    });
    assert.equal(sinCaso.baseIntegra, true);
    assert.deepEqual(sinCaso.escapes, ['RA-3']);

    const conCaso = await correrCenso({
      lectores, componedor, banco, trabajo: join(raiz, 'con-caso'), censo, casos: [caso],
    });
    assert.equal(conCaso.baseIntegra, true);
    assert.equal(conCaso.resultados[0].cazadoPorSuite, true);
    assert.deepEqual(conCaso.escapes, []);
  });
});
