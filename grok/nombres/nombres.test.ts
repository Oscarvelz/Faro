import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  ARTICULOS_Y_POSESIVOS,
  GENERICOS_COMPUESTOS,
  GENERICOS_SUELTOS,
  resolverNombre,
  resolverNombreDetallado,
} from './index.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function resuelto(
  texto: string,
  candidatos: readonly string[],
  esperado: string,
  indice: number,
): void {
  assert.equal(
    resolverNombre(texto, candidatos),
    esperado,
    `«${texto}» debía devolver la forma original «${esperado}»`,
  );
  assert.deepEqual(resolverNombreDetallado(texto, candidatos), {
    estado: 'resuelto',
    valor: esperado,
    indice,
  });
}

function ausente(texto: string, candidatos: readonly string[]): void {
  assert.equal(resolverNombre(texto, candidatos), null, `«${texto}» debía ser null`);
  assert.deepEqual(resolverNombreDetallado(texto, candidatos), {
    estado: 'ausente',
    valor: null,
  });
}

function ambiguo(
  texto: string,
  candidatos: readonly string[],
  coincidencias: readonly string[],
): void {
  assert.equal(resolverNombre(texto, candidatos), null, `«${texto}» ambiguo debía ser null`);
  assert.deepEqual(resolverNombreDetallado(texto, candidatos), {
    estado: 'ambiguo',
    valor: null,
    coincidencias,
  });
}

describe('casamiento exacto y plegado', () => {
  test('igualdad exacta devuelve la forma original del candidato', () => {
    resuelto('Chase', ['Chase', 'Visa'], 'Chase', 0);
    resuelto('Visa', ['Chase', 'Visa'], 'Visa', 1);
  });

  test('mayúsculas, acentos, eñe y diéresis', () => {
    resuelto('chase', ['Chase'], 'Chase', 0);
    resuelto('SOFÍA', ['Sofía'], 'Sofía', 0);
    resuelto('sofia', ['Sofía'], 'Sofía', 0);
    resuelto('PEÑA', ['Peña'], 'Peña', 0);
    resuelto('pena', ['Peña'], 'Peña', 0);
    resuelto('angel', ['Ángel'], 'Ángel', 0);
    resuelto('uber', ['Über'], 'Über', 0);
  });

  test('espacios múltiples, tabs, saltos y NBSP', () => {
    resuelto('  Chase   Bank  ', ['Chase Bank'], 'Chase Bank', 0);
    resuelto('Chase\tBank', ['Chase Bank'], 'Chase Bank', 0);
    resuelto('Chase\nBank', ['Chase Bank'], 'Chase Bank', 0);
    resuelto('Chase\u00A0Bank', ['Chase Bank'], 'Chase Bank', 0);
    resuelto('Chase Bank', ['  Chase   Bank '], '  Chase   Bank ', 0);
  });

  test('artículos y posesivos de borde en español e inglés', () => {
    const chase = ['Chase'];
    for (const prefijo of ARTICULOS_Y_POSESIVOS) {
      resuelto(`${prefijo} Chase`, chase, 'Chase', 0);
    }
    resuelto('la Chase', ['La Chase'], 'La Chase', 0);
    resuelto('my Chase', ['My Chase'], 'My Chase', 0);
    resuelto('the Chase', ['Chase'], 'Chase', 0);
    resuelto('nuestra Sofía', ['Sofía'], 'Sofía', 0);
    resuelto('your Visa', ['Visa'], 'Visa', 0);
  });

  test('resolverNombre delega y devuelve resultado.valor', () => {
    const candidatos = ['Chase Bank'];
    const detalle = resolverNombreDetallado('Chase', candidatos);
    assert.equal(resolverNombre('Chase', candidatos), detalle.valor);
    assert.equal(detalle.estado, 'resuelto');
  });
});

describe('ausente', () => {
  test('ningún candidato casa → null y estado ausente', () => {
    ausente('Chase', ['Visa', 'Banpro']);
    ausente('Desconocido', ['Chase']);
  });

  test('lista de candidatos vacía', () => {
    ausente('Chase', []);
    ausente('', []);
  });
});

describe('ambiguo', () => {
  test('dos candidatos que colapsan por mayúsculas o acentos', () => {
    ambiguo('Banco Azul', ['Banco Azul', 'banco azul'], ['Banco Azul', 'banco azul']);
    ambiguo('Sofía', ['Sofía', 'Sofia'], ['Sofía', 'Sofia']);
    ambiguo('sofia', ['Sofía', 'Sofia'], ['Sofía', 'Sofia']);
  });

  test('dos candidatos que difieren solo en el genérico, texto Chase', () => {
    ambiguo('Chase', ['cuenta Chase', 'tarjeta Chase'], ['cuenta Chase', 'tarjeta Chase']);
    ambiguo('Chase', ['Chase Bank', 'Chase Card'], ['Chase Bank', 'Chase Card']);
  });

  test('duplicados exactos son ambiguos: no se adivina si son la misma entidad', () => {
    ambiguo('Chase', ['Chase', 'Chase'], ['Chase', 'Chase']);
  });
});

describe('nivel 1 no inventa ambigüedad', () => {
  test('cuenta Chase contra cuenta Chase y tarjeta Chase sí casa con cuenta Chase', () => {
    resuelto(
      'cuenta Chase',
      ['cuenta Chase', 'tarjeta Chase'],
      'cuenta Chase',
      0,
    );
    resuelto(
      'tarjeta Chase',
      ['cuenta Chase', 'tarjeta Chase'],
      'tarjeta Chase',
      1,
    );
  });
});

describe('forma corta cercada', () => {
  test('Chase contra Chase Bank y contra cuenta Chase', () => {
    resuelto('Chase', ['Chase Bank'], 'Chase Bank', 0);
    resuelto('Chase', ['cuenta Chase'], 'cuenta Chase', 0);
    resuelto('Visa', ['tarjeta Visa'], 'tarjeta Visa', 0);
    resuelto('Azul', ['banco Azul'], 'banco Azul', 0);
    resuelto('Chase', ['Chase Account'], 'Chase Account', 0);
    resuelto('Visa', ['Visa Card'], 'Visa Card', 0);
    resuelto('Chase', ['Chase Bank Account'], 'Chase Bank Account', 0);
    resuelto('Banpro', ['cuenta de Banpro'], 'cuenta de Banpro', 0);
    resuelto('Chase Bank', ['Chase'], 'Chase', 0);
  });

  test('palabra extra que no es genérico no se recorta', () => {
    ausente('Chase', ['Chase Sapphire']);
    ausente('Visa', ['Visa Gold']);
    ausente('Carlos', ['Carlos Perez']);
    ausente('Visa', ['Visa 1234']);
  });

  test('números y sufijos distintivos no se confunden', () => {
    resuelto('Visa 1234', ['Visa 1234', 'Visa 5678'], 'Visa 1234', 0);
    resuelto('Visa 5678', ['Visa 1234', 'Visa 5678'], 'Visa 5678', 1);
    ausente('Visa', ['Visa 1234']);
    ausente('Visa', ['Visa 1234', 'Visa 5678']);
  });

  test('sin distancia de edición ni subcadena libre', () => {
    ausente('Chas', ['Chase']);
    ausente('Chaze', ['Chase']);
    ausente('Chase', ['Chas']);
    ausente('Chas', ['Chase Sapphire']);
    ausente('Chaze', ['Chase Sapphire']);
    ausente('Chase', ['Chase Sapphire']);
  });
});

describe('cerca de vacío, artículos y genéricos sueltos', () => {
  test('texto vacío, solo espacios y solo artículos o posesivos', () => {
    ausente('', ['Chase']);
    ausente('   ', ['Chase']);
    ausente('\t\n', ['Chase']);
    ausente('\u00A0', ['Chase']);
    ausente('la', ['Chase']);
    ausente('mi', ['Chase']);
    ausente('the', ['Chase']);
    ausente('el', ['Chase']);
    ausente('my', ['Chase']);
    ausente('your', ['Chase']);
  });

  test('artículo más genérico suelto', () => {
    ausente('mi cuenta', ['Chase', 'cuenta Chase']);
    ausente('la tarjeta', ['Visa', 'tarjeta Visa']);
    ausente('my account', ['Chase', 'Chase Account']);
    ausente('the card', ['Visa Card']);
  });

  test('genérico suelto nunca casa, ni contra nombres propios ni contra el mismo genérico', () => {
    ausente('cuenta', ['Chase', 'cuenta Chase']);
    ausente('banco', ['Azul', 'Banco Azul']);
    ausente('account', ['Chase', 'Chase Account']);
    ausente('tarjeta', ['Visa', 'tarjeta Visa']);
    ausente('cuenta', ['Cuenta']);
    ausente('banco', ['Banco']);
    ausente('Cuenta', ['Cuenta']);
    ausente('Banco', ['Banco']);
    ausente('account', ['Account']);
    ausente('tarjeta', ['Tarjeta']);
    ausente('cuenta de ahorros', ['Cuenta de ahorros']);
    ausente('credit card', ['Credit Card']);
  });

  test('Efectivo y Cash sí casan: no son genéricos estructurales', () => {
    resuelto('Efectivo', ['Efectivo'], 'Efectivo', 0);
    resuelto('efectivo', ['Efectivo'], 'Efectivo', 0);
    resuelto('Cash', ['Cash'], 'Cash', 0);
    resuelto('cash', ['Cash'], 'Cash', 0);
    resuelto('la Efectivo', ['Efectivo'], 'Efectivo', 0);
    assert.equal(GENERICOS_SUELTOS.includes('efectivo'), false);
    assert.equal(GENERICOS_SUELTOS.includes('cash'), false);
  });
});

describe('listas cerradas declaradas', () => {
  test('artículos, posesivos y genéricos coinciden con el contrato', () => {
    assert.deepEqual([...ARTICULOS_Y_POSESIVOS], [
      'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
      'mi', 'mis', 'tu', 'tus', 'su', 'sus',
      'nuestro', 'nuestra', 'nuestros', 'nuestras',
      'the', 'a', 'an', 'my', 'your', 'our',
    ]);
    for (const palabra of [
      'cuenta', 'tarjeta', 'banco', 'billetera', 'cartera', 'chequera',
      'account', 'card', 'bank', 'wallet',
    ]) {
      assert.equal(GENERICOS_SUELTOS.includes(palabra), true, palabra);
    }
    const compuestos = GENERICOS_COMPUESTOS.map((f) => f.join(' '));
    for (const frase of [
      'cuenta de',
      'tarjeta de',
      'cuenta bancaria',
      'cuenta corriente',
      'cuenta de ahorros',
      'tarjeta de credito',
      'tarjeta de debito',
      'bank account',
      'credit card',
      'debit card',
      'savings account',
      'checking account',
    ]) {
      assert.equal(compuestos.includes(frase), true, frase);
    }
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa reloj, estado mutable de proceso ni escrituras', () => {
    const archivos = readdirSync(DIR).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'));
    assert.ok(archivos.length > 0);
    for (const nombre of archivos) {
      const fuente = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\b/.test(fuente), false, `${nombre} usa Date`);
      assert.equal(/\bIntl\b/.test(fuente), false, `${nombre} usa Intl`);
      assert.equal(/\bTemporal\b/.test(fuente), false, `${nombre} usa Temporal`);
      assert.equal(/\bperformance\b/.test(fuente), false, `${nombre} usa performance`);
      assert.equal(/\bMath\.random\b/.test(fuente), false, `${nombre} usa Math.random`);
      assert.equal(/\bwriteFile/.test(fuente), false, `${nombre} escribe archivos`);
    }
  });

  test('la misma entrada produce la misma salida y no muta candidatos', () => {
    const candidatos = ['Chase Bank', 'Visa'];
    const copia = [...candidatos];
    const a = resolverNombreDetallado('Chase', candidatos);
    const b = resolverNombreDetallado('Chase', candidatos);
    assert.deepEqual(a, b);
    assert.deepEqual(candidatos, copia);
  });
});
