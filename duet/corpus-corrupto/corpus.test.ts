import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generarCorpus } from './generar.ts';
import { detectarContradicciones, verificarActa } from './verificar.ts';
import { ORDEN_CLASES } from './tipos.ts';

const corpus = generarCorpus();

describe('forma del corpus', () => {
  test('38 libros: 32 de una clase, 2 limpios, 2 cruzados y 2 no finitos', () => {
    assert.equal(corpus.length, 38);
    assert.equal(corpus.filter((l) => l.id.startsWith('limpio--')).length, 2);
    assert.equal(corpus.filter((l) => l.id.startsWith('cruce--')).length, 2);
    assert.equal(new Set(corpus.map((l) => l.id)).size, 38);
  });

  test('cada clase aparece en su base y en sus tres mutaciones', () => {
    for (const clase of ORDEN_CLASES) {
      if (clase === 'monto_roto') continue;
      const deLaClase = corpus.filter((l) => l.id.startsWith(`${clase}--`));
      assert.equal(deLaClase.length, 4, clase);
      assert.deepEqual(
        deLaClase.map((l) => l.acta[0]?.mutacion).sort(),
        ['base', 'cifra_movida', 'fecha_corrida', 'moneda_cambiada'],
        clase,
      );
    }
  });

  test('monto_roto trae ademas los dos no finitos de la v2: NaN e Infinity', () => {
    const deLaClase = corpus.filter((l) => l.id.startsWith('monto_roto--'));
    assert.equal(deLaClase.length, 6);
    assert.deepEqual(
      deLaClase.map((l) => l.acta[0]?.mutacion).sort(),
      ['base', 'cifra_movida', 'fecha_corrida', 'infinito', 'moneda_cambiada', 'nan'],
    );
    const nan = corpus.find((l) => l.id === 'monto_roto--nan');
    const infinito = corpus.find((l) => l.id === 'monto_roto--infinito');
    assert.ok(nan && Number.isNaN(nan.lineas[4].monto));
    assert.ok(infinito && infinito.lineas[4].monto === Number.POSITIVE_INFINITY);
  });

  test('40 hallazgos esperados en total, ni uno mas', () => {
    assert.equal(corpus.reduce((n, l) => n + l.esperado.length, 0), 40);
  });

  test('determinista: dos generaciones son identicas', () => {
    assert.deepEqual(generarCorpus(), generarCorpus());
  });

  test('ningun libro usa datos reales: todo nombre es inventado', () => {
    const texto = JSON.stringify(corpus);
    assert.ok(texto.includes('Zulu'));
    assert.ok(texto.includes('Inventada') || texto.includes('Inventado'));
  });
});

describe('el acta cuadra con los libros', () => {
  test('verificarActa no encuentra ninguna diferencia', () => {
    assert.deepEqual(verificarActa(corpus), []);
  });

  test('cada libro de una clase detecta solo esa clase, en sus lineas', () => {
    for (const libro of corpus) {
      if (!libro.id.includes('--') || libro.id.startsWith('limpio') || libro.id.startsWith('cruce')) continue;
      const detectado = detectarContradicciones(libro.lineas, libro.hoy);
      assert.deepEqual(detectado, libro.esperado, libro.id);
    }
  });

  test('los libros limpios detectan cero contradicciones', () => {
    for (const libro of corpus.filter((l) => l.id.startsWith('limpio--'))) {
      assert.deepEqual(detectarContradicciones(libro.lineas, libro.hoy), [], libro.id);
    }
  });

  test('los libros cruzados detectan sus tres clases en orden canonico', () => {
    for (const libro of corpus.filter((l) => l.id.startsWith('cruce--'))) {
      const detectado = detectarContradicciones(libro.lineas, libro.hoy);
      assert.deepEqual(detectado, libro.esperado, libro.id);
      assert.equal(detectado.length, 3, libro.id);
    }
  });
});

describe('la verificacion caza una plantacion movida', () => {
  test('si una linea plantada se mueve, verificarActa lo nombra', () => {
    const copia = generarCorpus();
    const libro = copia[0];
    libro.lineas[4] = { ...libro.lineas[4], monto: 12345 };
    const diferencias = verificarActa(copia);
    assert.ok(diferencias.some((d) => d.startsWith(libro.id)), diferencias.join(' | '));
  });

  test('si el acta miente sobre las lineas, verificarActa lo nombra', () => {
    const copia = generarCorpus();
    const libro = copia[0];
    libro.esperado = [{ ...libro.esperado[0], lineas: [0, 1] }];
    const diferencias = verificarActa(copia);
    assert.ok(diferencias.length >= 1);
  });
});
