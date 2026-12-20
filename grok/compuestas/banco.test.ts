import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { BANCO_COMPUESTAS, HOY_DEL_BANCO } from './index.ts';
import type { ClaseCompuesta, LectorId } from './index.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

const LECTORES: LectorId[] = ['cifras', 'fechas', 'rangos', 'relativas', 'correcciones'];
const CENSO: Record<ClaseCompuesta, number> = {
  'dos-movimientos': 9,
  'movimiento-y-correccion': 7,
  'correccion-y-movimiento': 3,
  'cantidad-compuesta': 9,
  'dato-y-pregunta': 5,
  'falso-compuesto': 8,
  'tentacion': 8,
};

describe('integridad del banco', () => {
  test('49 filas, ids únicos y con el prefijo de su clase', () => {
    assert.equal(BANCO_COMPUESTAS.length, 49);
    const ids = new Set(BANCO_COMPUESTAS.map((f) => f.id));
    assert.equal(ids.size, 49);
    const prefijos: Record<ClaseCompuesta, string> = {
      'dos-movimientos': 'DM', 'movimiento-y-correccion': 'MC', 'correccion-y-movimiento': 'CM',
      'cantidad-compuesta': 'CC', 'dato-y-pregunta': 'DP', 'falso-compuesto': 'FC', 'tentacion': 'T',
    };
    for (const f of BANCO_COMPUESTAS) {
      assert.ok(f.id.startsWith(prefijos[f.clase] + '-'), f.id);
    }
  });

  test('el censo por clase es el declarado', () => {
    for (const clase of Object.keys(CENSO) as ClaseCompuesta[]) {
      assert.equal(BANCO_COMPUESTAS.filter((f) => f.clase === clase).length, CENSO[clase], clase);
    }
  });

  test('los dos idiomas están en cada clase', () => {
    for (const clase of Object.keys(CENSO) as ClaseCompuesta[]) {
      const filas = BANCO_COMPUESTAS.filter((f) => f.clase === clase);
      assert.ok(filas.some((f) => f.idioma === 'es'), clase + ' es');
      assert.ok(filas.some((f) => f.idioma === 'en'), clase + ' en');
    }
  });

  test('cada fila trae su forma completa', () => {
    for (const f of BANCO_COMPUESTAS) {
      assert.ok(f.frase.length > 0, f.id);
      assert.ok(f.nota.length > 0, f.id);
      assert.ok(f.estado === 'cierra-hoy' || f.estado === 'brecha', f.id);
      if (f.entero !== null) assert.ok(LECTORES.includes(f.entero.lector), f.id);
      for (const s of f.segmentos) {
        assert.ok(LECTORES.includes(s.lector), f.id);
        assert.ok(s.fragmento.length > 0, f.id);
        assert.notEqual(s.esperado, undefined, f.id);
      }
    }
  });

  test('el estado declarado: 39 cierran hoy y 10 nombran brecha', () => {
    assert.equal(BANCO_COMPUESTAS.filter((f) => f.estado === 'cierra-hoy').length, 39);
    assert.equal(BANCO_COMPUESTAS.filter((f) => f.estado === 'brecha').length, 10);
  });

  test('toda fila de tentación nombra su lectura justa o su abstención', () => {
    for (const f of BANCO_COMPUESTAS.filter((x) => x.clase === 'tentacion')) {
      assert.ok(f.entero !== null, f.id);
    }
  });

  test('el hoy del banco es el declarado', () => {
    assert.equal(HOY_DEL_BANCO, '2026-12-19');
  });
});

describe('pureza', () => {
  test('el módulo no usa reloj, azar ni escrituras', () => {
    for (const nombre of readdirSync(DIR)) {
      if (!nombre.endsWith('.ts') || nombre.endsWith('.test.ts')) continue;
      const src = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\b|Math\.random|writeFile|createWriteStream/.test(src), false, nombre);
    }
  });
});
