import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { aplicarFallo, CENSO_FALLOS, correrCenso } from './index.ts';
import type { FalloSembrado, LectorId } from './index.ts';

describe('aplicarFallo', () => {
  const fallo: FalloSembrado = {
    id: 'FX-0', lector: 'cifras', archivo: 'x.ts',
    buscar: 'const a = 1;', reemplazar: 'const a = 2;', rompe: 'fixture',
  };

  test('aplica cuando el ancla aparece una sola vez', () => {
    assert.equal(aplicarFallo('const a = 1;\nconst b = 3;', fallo), 'const a = 2;\nconst b = 3;');
  });

  test('no aplica cuando el ancla falta o se repite', () => {
    assert.equal(aplicarFallo('const b = 3;', fallo), null);
    assert.equal(aplicarFallo('const a = 1;\nconst a = 1;', fallo), null);
  });
});

describe('el censo declarado', () => {
  test('24 fallos, 4 por lector, ids únicos y anclas llenas', () => {
    assert.equal(CENSO_FALLOS.length, 24);
    assert.equal(new Set(CENSO_FALLOS.map((f) => f.id)).size, 24);
    const lectores: LectorId[] = ['cifras', 'fechas', 'rangos', 'relativas', 'correcciones', 'modalidad'];
    for (const lector of lectores) {
      assert.equal(CENSO_FALLOS.filter((f) => f.lector === lector).length, 4, lector);
    }
    for (const f of CENSO_FALLOS) {
      assert.ok(f.buscar.length > 0 && f.reemplazar.length >= 0 && f.rompe.length > 0, f.id);
      assert.notEqual(f.buscar, f.reemplazar, f.id);
    }
  });
});

describe('el corredor sobre un terreno de juguete', () => {
  test('cuenta una caza de suite y un escape, con la base íntegra', async () => {
    const raiz = mkdtempSync(join(tmpdir(), 'sembrados-fixture-'));
    const lectores = {} as Record<LectorId, string>;
    const nombres: Record<LectorId, string> = {
      cifras: 'cifras', fechas: 'fechas', rangos: 'rangos',
      relativas: 'relativas', correcciones: 'correcciones', modalidad: 'modalidad',
    };
    for (const lector of Object.keys(nombres) as LectorId[]) {
      const dir = join(raiz, 'lectores', lector);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'index.ts'), 'export const x = 1;\nexport const y = 1;\n');
      const suite = lector === 'cifras'
        ? "import assert from 'node:assert/strict';\nimport { test } from 'node:test';\nimport { x } from './index.ts';\ntest('x vale 1', () => { assert.equal(x, 1); });\n"
        : "import assert from 'node:assert/strict';\nimport { test } from 'node:test';\ntest('fixture', () => { assert.equal(1, 1); });\n";
      writeFileSync(join(dir, `${lector}.test.ts`), suite);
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

    const censo: FalloSembrado[] = [
      { id: 'FX-1', lector: 'cifras', archivo: 'index.ts', buscar: 'x = 1', reemplazar: 'x = 2', rompe: 'la suite lo caza' },
      { id: 'FX-2', lector: 'cifras', archivo: 'index.ts', buscar: 'y = 1', reemplazar: 'y = 2', rompe: 'nadie lo caza' },
    ];
    const r = await correrCenso({ lectores, componedor, banco, trabajo: join(raiz, 'trabajo'), censo });
    assert.equal(r.baseIntegra, true);
    assert.equal(r.aciertosBase, 1);
    const fx1 = r.resultados.find((x) => x.id === 'FX-1')!;
    const fx2 = r.resultados.find((x) => x.id === 'FX-2')!;
    assert.equal(fx1.aplicado, true);
    assert.equal(fx1.cazadoPorSuite, true);
    assert.equal(fx2.aplicado, true);
    assert.deepEqual(r.escapes, ['FX-2']);
  });
});
