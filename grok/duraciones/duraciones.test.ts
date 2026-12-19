import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerDuracion } from './index.ts';
import type { ResultadoDuracion, UnidadDuracion } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(
  fragmento: string,
  idioma: 'es' | 'en',
  cantidad: number,
  unidad: UnidadDuracion,
): void {
  const out = leerDuracion(fragmento, idioma);
  assert.notEqual(out, null, `«${fragmento}» (${idioma}) debía leerse`);
  assert.equal(out!.cantidad, cantidad, `cantidad de «${fragmento}» (${idioma})`);
  assert.equal(out!.unidad, unidad, `unidad de «${fragmento}» (${idioma})`);
}

function nulo(fragmento: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerDuracion(fragmento, idioma as 'es' | 'en'),
    null,
    `«${fragmento}» (${idioma}) debía ser null`,
  );
}

function misma(a: ResultadoDuracion | null, b: ResultadoDuracion | null): void {
  assert.deepEqual(a, b);
}

describe('unidades · español · dígitos y palabras', () => {
  test('las seis unidades en dígitos', () => {
    ok('3 minutos', 'es', 3, 'minutos');
    ok('15 minutos', 'es', 15, 'minutos');
    ok('1 minuto', 'es', 1, 'minutos');
    ok('2 horas', 'es', 2, 'horas');
    ok('1 hora', 'es', 1, 'horas');
    ok('3 días', 'es', 3, 'dias');
    ok('3 dias', 'es', 3, 'dias');
    ok('1 día', 'es', 1, 'dias');
    ok('1 dia', 'es', 1, 'dias');
    ok('4 semanas', 'es', 4, 'semanas');
    ok('1 semana', 'es', 1, 'semanas');
    ok('2 meses', 'es', 2, 'meses');
    ok('6 meses', 'es', 6, 'meses');
    ok('2 años', 'es', 2, 'anos');
    ok('2 anos', 'es', 2, 'anos');
    ok('1 año', 'es', 1, 'anos');
    ok('1 ano', 'es', 1, 'anos');
  });

  test('las seis unidades en palabras', () => {
    ok('un minuto', 'es', 1, 'minutos');
    ok('quince minutos', 'es', 15, 'minutos');
    ok('tres minutos', 'es', 3, 'minutos');
    ok('una hora', 'es', 1, 'horas');
    ok('veinticuatro horas', 'es', 24, 'horas');
    ok('tres días', 'es', 3, 'dias');
    ok('tres dias', 'es', 3, 'dias');
    ok('una semana', 'es', 1, 'semanas');
    ok('dos semanas', 'es', 2, 'semanas');
    ok('dos meses', 'es', 2, 'meses');
    ok('seis meses', 'es', 6, 'meses');
    ok('dos años', 'es', 2, 'anos');
    ok('dos anos', 'es', 2, 'anos');
    ok('un año', 'es', 1, 'anos');
  });

  test('decimales con coma en español', () => {
    ok('1,5 horas', 'es', 1.5, 'horas');
    ok('0,5 días', 'es', 0.5, 'dias');
    ok('2,5 semanas', 'es', 2.5, 'semanas');
  });

  test('nunca convierte unidades', () => {
    ok('tres semanas', 'es', 3, 'semanas');
    ok('dos meses', 'es', 2, 'meses');
    const semanas = leerDuracion('tres semanas', 'es');
    assert.notEqual(semanas?.unidad, 'dias');
    const meses = leerDuracion('dos meses', 'es');
    assert.notEqual(meses?.unidad, 'dias');
  });
});

describe('unidades · inglés · dígitos y palabras', () => {
  test('las seis unidades en dígitos', () => {
    ok('3 minutes', 'en', 3, 'minutos');
    ok('15 minutes', 'en', 15, 'minutos');
    ok('1 minute', 'en', 1, 'minutos');
    ok('2 hours', 'en', 2, 'horas');
    ok('1 hour', 'en', 1, 'horas');
    ok('3 days', 'en', 3, 'dias');
    ok('1 day', 'en', 1, 'dias');
    ok('2 weeks', 'en', 2, 'semanas');
    ok('1 week', 'en', 1, 'semanas');
    ok('2 months', 'en', 2, 'meses');
    ok('6 months', 'en', 6, 'meses');
    ok('2 years', 'en', 2, 'anos');
    ok('1 year', 'en', 1, 'anos');
  });

  test('las seis unidades en palabras', () => {
    ok('a minute', 'en', 1, 'minutos');
    ok('an hour', 'en', 1, 'horas');
    ok('three days', 'en', 3, 'dias');
    ok('two weeks', 'en', 2, 'semanas');
    ok('six months', 'en', 6, 'meses');
    ok('one year', 'en', 1, 'anos');
    ok('twenty minutes', 'en', 20, 'minutos');
    ok('twenty-five minutes', 'en', 25, 'minutos');
    ok('a week', 'en', 1, 'semanas');
    ok('a day', 'en', 1, 'dias');
    ok('a year', 'en', 1, 'anos');
  });

  test('decimales con punto en inglés', () => {
    ok('1.5 hours', 'en', 1.5, 'horas');
    ok('0.5 days', 'en', 0.5, 'dias');
    ok('2.5 weeks', 'en', 2.5, 'semanas');
  });

  test('nunca convierte unidades', () => {
    ok('three weeks', 'en', 3, 'semanas');
    ok('two months', 'en', 2, 'meses');
  });
});

describe('fracciones asentadas · español', () => {
  test('media / medio en las seis unidades', () => {
    ok('media hora', 'es', 0.5, 'horas');
    ok('media semana', 'es', 0.5, 'semanas');
    ok('medio día', 'es', 0.5, 'dias');
    ok('medio dia', 'es', 0.5, 'dias');
    ok('medio mes', 'es', 0.5, 'meses');
    ok('medio año', 'es', 0.5, 'anos');
    ok('medio ano', 'es', 0.5, 'anos');
    ok('medio minuto', 'es', 0.5, 'minutos');
  });

  test('unidad y media / y medio', () => {
    ok('una hora y media', 'es', 1.5, 'horas');
    ok('hora y media', 'es', 1.5, 'horas');
    ok('dos horas y media', 'es', 2.5, 'horas');
    ok('un día y medio', 'es', 1.5, 'dias');
    ok('día y medio', 'es', 1.5, 'dias');
    ok('dia y medio', 'es', 1.5, 'dias');
    ok('una semana y media', 'es', 1.5, 'semanas');
    ok('un mes y medio', 'es', 1.5, 'meses');
    ok('un año y medio', 'es', 1.5, 'anos');
    ok('un minuto y medio', 'es', 1.5, 'minutos');
    ok('tres semanas y media', 'es', 3.5, 'semanas');
    ok('cinco días y medio', 'es', 5.5, 'dias');
  });

  test('cuartos de hora', () => {
    ok('un cuarto de hora', 'es', 0.25, 'horas');
    ok('cuarto de hora', 'es', 0.25, 'horas');
    ok('tres cuartos de hora', 'es', 0.75, 'horas');
  });
});

describe('fracciones asentadas · inglés', () => {
  test('half en las seis unidades', () => {
    ok('half an hour', 'en', 0.5, 'horas');
    ok('a half hour', 'en', 0.5, 'horas');
    ok('half hour', 'en', 0.5, 'horas');
    ok('half a day', 'en', 0.5, 'dias');
    ok('half a week', 'en', 0.5, 'semanas');
    ok('half a month', 'en', 0.5, 'meses');
    ok('half a year', 'en', 0.5, 'anos');
    ok('half a minute', 'en', 0.5, 'minutos');
  });

  test('and a half en las seis unidades', () => {
    ok('an hour and a half', 'en', 1.5, 'horas');
    ok('one hour and a half', 'en', 1.5, 'horas');
    ok('one and a half hours', 'en', 1.5, 'horas');
    ok('two and a half hours', 'en', 2.5, 'horas');
    ok('two hours and a half', 'en', 2.5, 'horas');
    ok('a day and a half', 'en', 1.5, 'dias');
    ok('one and a half days', 'en', 1.5, 'dias');
    ok('a week and a half', 'en', 1.5, 'semanas');
    ok('a month and a half', 'en', 1.5, 'meses');
    ok('a year and a half', 'en', 1.5, 'anos');
    ok('a minute and a half', 'en', 1.5, 'minutos');
    ok('three and a half weeks', 'en', 3.5, 'semanas');
  });

  test('cuartos de hora', () => {
    ok('a quarter of an hour', 'en', 0.25, 'horas');
    ok('quarter of an hour', 'en', 0.25, 'horas');
    ok('three quarters of an hour', 'en', 0.75, 'horas');
  });
});

describe('envoltorios que no cambian la duración', () => {
  test('español: por / durante / en', () => {
    ok('por dos semanas', 'es', 2, 'semanas');
    ok('durante tres días', 'es', 3, 'dias');
    ok('por un mes', 'es', 1, 'meses');
    ok('durante un mes', 'es', 1, 'meses');
    ok('en quince minutos', 'es', 15, 'minutos');
    ok('en media hora', 'es', 0.5, 'horas');
    ok('durante una hora y media', 'es', 1.5, 'horas');
    ok('por 1,5 horas', 'es', 1.5, 'horas');
  });

  test('inglés: for / during / in', () => {
    ok('for two weeks', 'en', 2, 'semanas');
    ok('for a month', 'en', 1, 'meses');
    ok('for one month', 'en', 1, 'meses');
    ok('during three days', 'en', 3, 'dias');
    ok('in fifteen minutes', 'en', 15, 'minutos');
    ok('in half an hour', 'en', 0.5, 'horas');
    ok('for two and a half hours', 'en', 2.5, 'horas');
    ok('in 1.5 hours', 'en', 1.5, 'horas');
  });
});

describe('un mes / a month · periodo frente a duración', () => {
  test('desnudo → null', () => {
    nulo('un mes', 'es');
    nulo('1 mes', 'es');
    nulo('una mes', 'es');
    nulo('a month', 'en');
    nulo('one month', 'en');
    nulo('1 month', 'en');
  });

  test('con envoltorio → 1 mes', () => {
    ok('por un mes', 'es', 1, 'meses');
    ok('durante un mes', 'es', 1, 'meses');
    ok('en un mes', 'es', 1, 'meses');
    ok('for a month', 'en', 1, 'meses');
    ok('for one month', 'en', 1, 'meses');
    ok('during a month', 'en', 1, 'meses');
    ok('in a month', 'en', 1, 'meses');
    ok('for 1 month', 'en', 1, 'meses');
    ok('por 1 mes', 'es', 1, 'meses');
  });

  test('otras cantidades de mes no son ambiguas', () => {
    ok('dos meses', 'es', 2, 'meses');
    ok('2 meses', 'es', 2, 'meses');
    ok('two months', 'en', 2, 'meses');
    ok('medio mes', 'es', 0.5, 'meses');
    ok('un mes y medio', 'es', 1.5, 'meses');
    ok('half a month', 'en', 0.5, 'meses');
    ok('a month and a half', 'en', 1.5, 'meses');
  });
});

describe('cerca de ambigüedad · cada clase → null', () => {
  test('1 · rangos y dudas con dos números', () => {
    nulo('dos o tres días', 'es');
    nulo('entre dos y tres horas', 'es');
    nulo('de 2 a 3 semanas', 'es');
    nulo('2-3 días', 'es');
    nulo('two or three days', 'en');
    nulo('between two and three hours', 'en');
    nulo('2 to 3 weeks', 'en');
  });

  test('2 · aproximaciones', () => {
    nulo('como dos horas', 'es');
    nulo('unas tres horas', 'es');
    nulo('unos cinco minutos', 'es');
    nulo('alrededor de dos días', 'es');
    nulo('aproximadamente una hora', 'es');
    nulo('casi dos horas', 'es');
    nulo('más o menos una semana', 'es');
    nulo('about two hours', 'en');
    nulo('around three days', 'en');
    nulo('roughly an hour', 'en');
    nulo('approximately 15 minutes', 'en');
    nulo('nearly two hours', 'en');
  });

  test('3 · fechas y horas de reloj', () => {
    nulo('la semana que viene', 'es');
    nulo('el mes pasado', 'es');
    nulo('este año', 'es');
    nulo('mañana', 'es');
    nulo('ayer', 'es');
    nulo('a las tres', 'es');
    nulo('3 pm', 'es');
    nulo('15:30', 'es');
    nulo('next week', 'en');
    nulo('last month', 'en');
    nulo('tomorrow', 'en');
    nulo('at three', 'en');
    nulo('3 pm', 'en');
    nulo('15:30', 'en');
  });

  test('4 · un mes / a month desnudo', () => {
    nulo('un mes', 'es');
    nulo('a month', 'en');
    nulo('one month', 'en');
    nulo('1 mes', 'es');
    nulo('1 month', 'en');
  });

  test('5 · varias duraciones en un fragmento', () => {
    nulo('dos días y tres horas', 'es');
    nulo('una hora y veinte minutos', 'es');
    nulo('1 hora 30 minutos', 'es');
    nulo('two days and three hours', 'en');
    nulo('one hour and twenty minutes', 'en');
  });

  test('6 · duraciones vagas o sin cantidad', () => {
    nulo('un rato', 'es');
    nulo('unos días', 'es');
    nulo('varios meses', 'es');
    nulo('un par de horas', 'es');
    nulo('mucho tiempo', 'es');
    nulo('todo el día', 'es');
    nulo('a while', 'en');
    nulo('a few days', 'en');
    nulo('several months', 'en');
    nulo('a couple of hours', 'en');
  });

  test('7 · cero o cantidades negativas', () => {
    nulo('cero horas', 'es');
    nulo('0 minutos', 'es');
    nulo('menos dos días', 'es');
    nulo('-3 hours', 'en');
    nulo('zero hours', 'en');
    nulo('0 minutes', 'en');
    nulo('minus two days', 'en');
  });

  test('8 · números sin unidad o unidades sin cantidad', () => {
    nulo('tres', 'es');
    nulo('15', 'es');
    nulo('horas', 'es');
    nulo('días', 'es');
    nulo('three', 'en');
    nulo('hours', 'en');
    nulo('weeks', 'en');
    nulo('15', 'en');
  });

  test('9 · unidades fuera de contrato', () => {
    nulo('30 segundos', 'es');
    nulo('30 seconds', 'en');
    nulo('dos quincenas', 'es');
    nulo('two fortnights', 'en');
    nulo('una década', 'es');
    nulo('a decade', 'en');
    nulo('dos trimestres', 'es');
  });

  test('10 · texto extra u oraciones con una duración', () => {
    nulo('esperé por dos horas', 'es');
    nulo('dormí tres días', 'es');
    nulo('walked for two hours', 'en');
    nulo('meeting for 30 minutes', 'en');
    nulo('walk for 10 minutes', 'en');
  });

  test('11 · cruce de lengua', () => {
    nulo('tres días', 'en');
    nulo('two weeks', 'es');
    nulo('media hora', 'en');
    nulo('half an hour', 'es');
    nulo('for two weeks', 'es');
    nulo('por dos semanas', 'en');
    nulo('3 hours', 'es');
    nulo('3 horas', 'en');
  });

  test('12 · separador decimal cruzado', () => {
    nulo('1.5 horas', 'es');
    nulo('1,5 hours', 'en');
    nulo('2.5 días', 'es');
    nulo('2,5 days', 'en');
  });
});

describe('dictado, bordes e idioma inválido', () => {
  test('mayúsculas, tildes omitidas y puntuación de borde', () => {
    ok('Tres días.', 'es', 3, 'dias');
    ok('MEDIA HORA', 'es', 0.5, 'horas');
    ok('  15 minutos  ', 'es', 15, 'minutos');
    ok('Two weeks!', 'en', 2, 'semanas');
    ok('Half an hour.', 'en', 0.5, 'horas');
  });

  test('vacío e idioma inválido → null', () => {
    nulo('', 'es');
    nulo('   ', 'en');
    nulo('3 días', 'fr');
    nulo('3 days', 'ES');
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa Date ni Math.random ni escrituras', () => {
    const archivos = readdirSync(DIR).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'));
    assert.ok(archivos.length > 0);
    for (const nombre of archivos) {
      const src = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\b/.test(src), false, `${nombre} menciona Date`);
      assert.equal(/Date\.now/.test(src), false, `${nombre} usa Date.now`);
      assert.equal(/Math\.random/.test(src), false, `${nombre} menciona Math.random`);
      assert.equal(/\bwriteFile/.test(src), false, `${nombre} escribe archivos`);
      assert.equal(/\blocalStorage\b/.test(src), false, `${nombre} usa localStorage`);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    misma(leerDuracion('dos horas y media', 'es'), leerDuracion('dos horas y media', 'es'));
    misma(leerDuracion('two and a half hours', 'en'), leerDuracion('two and a half hours', 'en'));
  });
});
