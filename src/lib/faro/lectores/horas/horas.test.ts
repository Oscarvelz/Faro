import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerHora } from './index.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(fragmento: string, idioma: 'es' | 'en', hora: string): void {
  const out = leerHora(fragmento, idioma);
  assert.notEqual(out, null, `«${fragmento}» (${idioma}) debía leerse como ${hora}`);
  assert.equal(out!.hora, hora, `hora de «${fragmento}» (${idioma})`);
}

function nulo(fragmento: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerHora(fragmento, idioma as 'es' | 'en'),
    null,
    `«${fragmento}» (${idioma}) debía ser null`,
  );
}

describe('meridiano nombrado · español', () => {
  test('tarde, mañana, madrugada y noche', () => {
    ok('las tres de la tarde', 'es', '15:00');
    ok('a las tres de la tarde', 'es', '15:00');
    ok('la una de la tarde', 'es', '13:00');
    ok('las ocho de la mañana', 'es', '08:00');
    ok('las dos de la madrugada', 'es', '02:00');
    ok('las ocho de la noche', 'es', '20:00');
  });

  test('las dos doces y formas de mediodía / medianoche', () => {
    ok('las doce de la noche', 'es', '00:00');
    ok('medianoche', 'es', '00:00');
    ok('a medianoche', 'es', '00:00');
    ok('la medianoche', 'es', '00:00');
    ok('las doce de la madrugada', 'es', '00:00');
    ok('las doce del mediodía', 'es', '12:00');
    ok('mediodía', 'es', '12:00');
    ok('al mediodía', 'es', '12:00');
    ok('el mediodía', 'es', '12:00');
  });

  test('am/pm explícito', () => {
    ok('3 pm', 'es', '15:00');
    ok('3 a.m.', 'es', '03:00');
    ok('a las 3:15 pm', 'es', '15:15');
    ok('12 am', 'es', '00:00');
    ok('12 pm', 'es', '12:00');
    ok('las tres p. m.', 'es', '15:00');
    ok('3 p.m.', 'es', '15:00');
    ok('3 am', 'es', '03:00');
    ok('3pm', 'es', '15:00');
    ok('3:15pm', 'es', '15:15');
  });
});

describe('meridiano nombrado · inglés', () => {
  test('am/pm y las dos doces', () => {
    ok('3 pm', 'en', '15:00');
    ok('3 a.m.', 'en', '03:00');
    ok('at 3:15 pm', 'en', '15:15');
    ok('12 am', 'en', '00:00');
    ok('12 pm', 'en', '12:00');
    ok('twelve noon', 'en', '12:00');
    ok('noon', 'en', '12:00');
    ok('at noon', 'en', '12:00');
    ok('12 noon', 'en', '12:00');
    ok('twelve midnight', 'en', '00:00');
    ok('midnight', 'en', '00:00');
    ok('at midnight', 'en', '00:00');
    ok('12 midnight', 'en', '00:00');
    ok('3pm', 'en', '15:00');
    ok('3:15pm', 'en', '15:15');
  });

  test('meridianos naturales', () => {
    ok('three in the afternoon', 'en', '15:00');
    ok('eight in the morning', 'en', '08:00');
    ok('seven in the evening', 'en', '19:00');
    ok('ten at night', 'en', '22:00');
    ok('twelve at night', 'en', '00:00');
  });
});

describe('fracciones · español', () => {
  test('y media / y cuarto / en punto con meridiano o 24 h', () => {
    ok('las tres y media de la tarde', 'es', '15:30');
    ok('las doce y media de la noche', 'es', '00:30');
    ok('las doce y media del mediodía', 'es', '12:30');
    ok('quince y media', 'es', '15:30');
    ok('las tres y cuarto de la tarde', 'es', '15:15');
    ok('quince y cuarto', 'es', '15:15');
    ok('las tres en punto de la tarde', 'es', '15:00');
    ok('las quince en punto', 'es', '15:00');
  });

  test('cuarto para / menos cuarto, con vuelco', () => {
    ok('cuarto para las tres de la tarde', 'es', '14:45');
    ok('un cuarto para las tres de la tarde', 'es', '14:45');
    ok('las tres menos cuarto de la tarde', 'es', '14:45');
    ok('cuarto para la una de la tarde', 'es', '12:45');
    ok('cuarto para la una de la madrugada', 'es', '00:45');
    ok('cuarto para las doce de la noche', 'es', '23:45');
    ok('cuarto para las doce del mediodía', 'es', '11:45');
    ok('las quince menos cuarto', 'es', '14:45');
  });

  test('M para las H / H menos M', () => {
    ok('diez para las tres de la tarde', 'es', '14:50');
    ok('las tres menos diez de la tarde', 'es', '14:50');
  });

  test('fracciones 1–12 sin meridiano → null', () => {
    nulo('las tres y media', 'es');
    nulo('tres y media', 'es');
    nulo('las tres y cuarto', 'es');
    nulo('cuarto para las tres', 'es');
    nulo('las tres menos cuarto', 'es');
    nulo('las tres en punto', 'es');
    nulo('diez para las tres', 'es');
  });
});

describe('fracciones · inglés', () => {
  test('half / quarter / oclock con meridiano', () => {
    ok('half past three pm', 'en', '15:30');
    ok('half past three in the afternoon', 'en', '15:30');
    ok('quarter past three pm', 'en', '15:15');
    ok('a quarter past three pm', 'en', '15:15');
    ok('quarter after three pm', 'en', '15:15');
    ok('three o\'clock pm', 'en', '15:00');
    ok('three o\'clock in the afternoon', 'en', '15:00');
  });

  test('quarter to / M to, con vuelco', () => {
    ok('quarter to three pm', 'en', '14:45');
    ok('a quarter to three pm', 'en', '14:45');
    ok('quarter of three pm', 'en', '14:45');
    ok('quarter to twelve noon', 'en', '11:45');
    ok('quarter to twelve midnight', 'en', '23:45');
    ok('quarter to one pm', 'en', '12:45');
    ok('quarter to one am', 'en', '00:45');
    ok('ten past three pm', 'en', '15:10');
    ok('twenty to four pm', 'en', '15:40');
  });

  test('fracciones 1–12 sin meridiano → null', () => {
    nulo('half past three', 'en');
    nulo('quarter past three', 'en');
    nulo('quarter to three', 'en');
    nulo('three o\'clock', 'en');
    nulo('ten past three', 'en');
    nulo('twenty to four', 'en');
  });
});

describe('formas de 24 horas', () => {
  test('digital inequívoco, neutro de idioma', () => {
    for (const idioma of ['es', 'en'] as const) {
      ok('15:30', idioma, '15:30');
      ok('00:00', idioma, '00:00');
      ok('23:59', idioma, '23:59');
      ok('08:30', idioma, '08:30');
      ok('01:00', idioma, '01:00');
      ok('13:00', idioma, '13:00');
    }
  });

  test('español hablado de 24 h', () => {
    ok('las quince horas', 'es', '15:00');
    ok('15 horas', 'es', '15:00');
    ok('a las 15', 'es', '15:00');
    ok('a las 15:30', 'es', '15:30');
    ok('quince treinta', 'es', '15:30');
    ok('las quince y cuarenta y cinco', 'es', '15:45');
    ok('las cero horas', 'es', '00:00');
    ok('cero treinta', 'es', '00:30');
    ok('las quince', 'es', '15:00');
  });

  test('inglés hablado de 24 h', () => {
    ok('at 15', 'en', '15:00');
    ok('at 15:30', 'en', '15:30');
    ok('15 hours', 'en', '15:00');
    ok('fifteen thirty', 'en', '15:30');
    ok('fifteen hundred', 'en', '15:00');
    ok('fifteen hundred hours', 'en', '15:00');
    ok('eighteen forty-five', 'en', '18:45');
    ok('zero thirty', 'en', '00:30');
  });

  test('número desnudo y 10–12 digital sin meridiano → null', () => {
    nulo('15', 'es');
    nulo('15', 'en');
    nulo('quince', 'es');
    nulo('fifteen', 'en');
    nulo('3:30', 'es');
    nulo('3:30', 'en');
    nulo('8:30', 'es');
    nulo('8:30', 'en');
    nulo('10:30', 'es');
    nulo('10:30', 'en');
    nulo('12:00', 'es');
    nulo('12:00', 'en');
    nulo('1:00', 'es');
    nulo('9:59', 'en');
  });
});

describe('minutos hablados tras la hora', () => {
  test('español', () => {
    ok('las tres y cuarenta y cinco de la tarde', 'es', '15:45');
    ok('las ocho y cinco de la mañana', 'es', '08:05');
    ok('las tres con veinte de la tarde', 'es', '15:20');
    ok('las 3 y 45 de la tarde', 'es', '15:45');
  });

  test('inglés', () => {
    ok('three forty-five pm', 'en', '15:45');
    ok('three forty five pm', 'en', '15:45');
    ok('three oh five pm', 'en', '15:05');
    ok('three 45 pm', 'en', '15:45');
  });
});

describe('cerca de ambigüedad · cada clase → null', () => {
  test('1 · 12 h sin meridiano', () => {
    nulo('las tres', 'es');
    nulo('tres y media', 'es');
    nulo('las tres y cuarto', 'es');
    nulo('cuarto para las tres', 'es');
    nulo('las tres en punto', 'es');
    nulo('at three', 'en');
    nulo('half past three', 'en');
    nulo('quarter past three', 'en');
    nulo('three o\'clock', 'en');
    nulo('3:30', 'es');
    nulo('8:30', 'en');
    nulo('10:30', 'es');
  });

  test('2 · doce desnuda', () => {
    nulo('las doce', 'es');
    nulo('a las doce', 'es');
    nulo('twelve', 'en');
    nulo('at twelve', 'en');
    nulo('12:00', 'es');
    nulo('12:00', 'en');
    nulo('twelve o\'clock', 'en');
  });

  test('3 · dos horas o un rango', () => {
    nulo('de 3 pm a 5 pm', 'es');
    nulo('entre las ocho y las nueve de la mañana', 'es');
    nulo('3 pm or 4 pm', 'en');
    nulo('from 2 pm to 4 pm', 'en');
    nulo('15:00 y 16:00', 'es');
    nulo('15:00 y 16:00', 'en');
  });

  test('4 · hora junto a una fecha', () => {
    nulo('el viernes a las tres', 'es');
    nulo('ayer a las cinco de la tarde', 'es');
    nulo('mañana a las 15:00', 'es');
    nulo('tomorrow at 3 pm', 'en');
    nulo('December 5 at 10 am', 'en');
  });

  test('5 · hora y meridiano contradictorios', () => {
    nulo('15:00 pm', 'es');
    nulo('15:00 pm', 'en');
    nulo('15 am', 'es');
    nulo('15 pm', 'en');
    nulo('las quince de la tarde', 'es');
    nulo('las tres del mediodía', 'es');
    nulo('las nueve de la madrugada', 'es');
    nulo('las diez de la tarde', 'es');
    nulo('nine in the afternoon', 'en');
    nulo('two in the evening', 'en');
    nulo('0 am', 'es');
    nulo('0 am', 'en');
  });

  test('6 · fuera de rango o reloj inválido', () => {
    nulo('24:00', 'es');
    nulo('24:00', 'en');
    nulo('25:00', 'es');
    nulo('15:60', 'en');
    nulo('0:30 pm', 'es');
    nulo('0:30 pm', 'en');
    nulo('13 pm', 'es');
    nulo('13 pm', 'en');
    nulo('las veinticinco horas', 'es');
    nulo('las tres y sesenta de la tarde', 'es');
  });

  test('7 · números desnudos, no-horas y oraciones', () => {
    nulo('15', 'es');
    nulo('quince', 'es');
    nulo('fifteen', 'en');
    nulo('150', 'es');
    nulo('150', 'en');
    nulo('hola', 'es');
    nulo('despiértame a las 7 am', 'es');
    nulo('wake me up at 7 am', 'en');
  });

  test('8 · duraciones', () => {
    nulo('dos horas', 'es');
    nulo('media hora', 'es');
    nulo('en quince minutos', 'es');
    nulo('two hours', 'en');
    nulo('half an hour', 'en');
    nulo('in ten minutes', 'en');
  });

  test('9 · franjas vagas sin hora de reloj', () => {
    nulo('por la mañana', 'es');
    nulo('en la tarde', 'es');
    nulo('de noche', 'es');
    nulo('in the morning', 'en');
    nulo('this evening', 'en');
    nulo('at night', 'en');
  });

  test('10 · segundos o precisión bajo el minuto', () => {
    nulo('15:30:45', 'es');
    nulo('15:30:45', 'en');
    nulo('3:30:10 pm', 'es');
    nulo('3:30:10 pm', 'en');
  });

  test('11 · cruce de lengua; solo HH:MM digital 24 h es neutro', () => {
    nulo('las tres de la tarde', 'en');
    nulo('three in the afternoon', 'es');
    nulo('a las 3:15 pm', 'en');
    nulo('at 3:15 pm', 'es');
    nulo('quince treinta', 'en');
    nulo('fifteen thirty', 'es');
    nulo('mediodía', 'en');
    nulo('noon', 'es');
    ok('15:30', 'es', '15:30');
    ok('15:30', 'en', '15:30');
    ok('00:00', 'es', '00:00');
    ok('08:30', 'en', '08:30');
  });
});

describe('dictado, bordes e idioma inválido', () => {
  test('mayúsculas, tildes omitidas y puntuación de borde', () => {
    ok('Las tres de la tarde.', 'es', '15:00');
    ok('LAS OCHO DE LA MANANA', 'es', '08:00');
    ok('  15:30  ', 'es', '15:30');
    ok('Three in the afternoon!', 'en', '15:00');
  });

  test('vacío e idioma inválido → null', () => {
    nulo('', 'es');
    nulo('   ', 'en');
    nulo('15:30', 'fr');
    nulo('15:30', 'ES');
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
    const a = leerHora('las tres de la tarde', 'es');
    const b = leerHora('las tres de la tarde', 'es');
    assert.deepEqual(a, b);
    const c = leerHora('quarter to twelve midnight', 'en');
    const d = leerHora('quarter to twelve midnight', 'en');
    assert.deepEqual(c, d);
  });
});
