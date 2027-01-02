import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerFrecuencia } from './index.ts';
import type { ResultadoFrecuencia, UnidadFrecuencia } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function intervalo(
  fragmento: string,
  idioma: 'es' | 'en',
  cantidad: number,
  unidad: UnidadFrecuencia,
): void {
  assert.deepEqual(
    leerFrecuencia(fragmento, idioma),
    { tipo: 'intervalo', cantidad, unidad },
    `«${fragmento}» (${idioma}) debía ser intervalo ${cantidad} ${unidad}`,
  );
}

function veces(
  fragmento: string,
  idioma: 'es' | 'en',
  n: number,
  unidad: UnidadFrecuencia,
): void {
  assert.deepEqual(
    leerFrecuencia(fragmento, idioma),
    { tipo: 'veces', veces: n, unidad },
    `«${fragmento}» (${idioma}) debía ser ${n} veces / ${unidad}`,
  );
}

function semanal(fragmento: string, idioma: 'es' | 'en', dias: number[]): void {
  assert.deepEqual(
    leerFrecuencia(fragmento, idioma),
    { tipo: 'semanal', dias },
    `«${fragmento}» (${idioma}) debía ser semanal ${JSON.stringify(dias)}`,
  );
}

function mensual(fragmento: string, idioma: 'es' | 'en', dia: number): void {
  assert.deepEqual(
    leerFrecuencia(fragmento, idioma),
    { tipo: 'mensual', dia },
    `«${fragmento}» (${idioma}) debía ser mensual día ${dia}`,
  );
}

function nulo(fragmento: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerFrecuencia(fragmento, idioma as 'es' | 'en'),
    null,
    `«${fragmento}» (${idioma}) debía ser null`,
  );
}

function misma(a: ResultadoFrecuencia | null, b: ResultadoFrecuencia | null): void {
  assert.deepEqual(a, b);
}

describe('intervalo · español', () => {
  test('cada / todos los · unidad implícita 1', () => {
    intervalo('cada día', 'es', 1, 'dias');
    intervalo('cada dia', 'es', 1, 'dias');
    intervalo('todos los días', 'es', 1, 'dias');
    intervalo('todos los dias', 'es', 1, 'dias');
    intervalo('cada semana', 'es', 1, 'semanas');
    intervalo('todas las semanas', 'es', 1, 'semanas');
    intervalo('cada mes', 'es', 1, 'meses');
    intervalo('todos los meses', 'es', 1, 'meses');
    intervalo('cada año', 'es', 1, 'anos');
    intervalo('cada ano', 'es', 1, 'anos');
    intervalo('todos los años', 'es', 1, 'anos');
    intervalo('todos los anos', 'es', 1, 'anos');
  });

  test('cada N · dígitos y palabras', () => {
    intervalo('cada dos días', 'es', 2, 'dias');
    intervalo('cada 2 días', 'es', 2, 'dias');
    intervalo('cada tres días', 'es', 3, 'dias');
    intervalo('cada dos semanas', 'es', 2, 'semanas');
    intervalo('cada 2 semanas', 'es', 2, 'semanas');
    intervalo('cada dos meses', 'es', 2, 'meses');
    intervalo('cada dos años', 'es', 2, 'anos');
    intervalo('cada dos anos', 'es', 2, 'anos');
  });

  test('palabras asentadas', () => {
    intervalo('diario', 'es', 1, 'dias');
    intervalo('diaria', 'es', 1, 'dias');
    intervalo('diariamente', 'es', 1, 'dias');
    intervalo('a diario', 'es', 1, 'dias');
    intervalo('semanal', 'es', 1, 'semanas');
    intervalo('semanalmente', 'es', 1, 'semanas');
    intervalo('quincenal', 'es', 2, 'semanas');
    intervalo('quincenalmente', 'es', 2, 'semanas');
    intervalo('mensual', 'es', 1, 'meses');
    intervalo('mensualmente', 'es', 1, 'meses');
    intervalo('anual', 'es', 1, 'anos');
    intervalo('anualmente', 'es', 1, 'anos');
  });
});

describe('intervalo · inglés', () => {
  test('every · unidad implícita 1', () => {
    intervalo('every day', 'en', 1, 'dias');
    intervalo('every week', 'en', 1, 'semanas');
    intervalo('every month', 'en', 1, 'meses');
    intervalo('every year', 'en', 1, 'anos');
  });

  test('every N / every other', () => {
    intervalo('every two days', 'en', 2, 'dias');
    intervalo('every 2 days', 'en', 2, 'dias');
    intervalo('every other day', 'en', 2, 'dias');
    intervalo('every three days', 'en', 3, 'dias');
    intervalo('every two weeks', 'en', 2, 'semanas');
    intervalo('every 2 weeks', 'en', 2, 'semanas');
    intervalo('every other week', 'en', 2, 'semanas');
    intervalo('every two months', 'en', 2, 'meses');
    intervalo('every other month', 'en', 2, 'meses');
    intervalo('every two years', 'en', 2, 'anos');
    intervalo('every other year', 'en', 2, 'anos');
  });

  test('palabras asentadas, incluido biweekly = 2 semanas', () => {
    intervalo('daily', 'en', 1, 'dias');
    intervalo('weekly', 'en', 1, 'semanas');
    intervalo('biweekly', 'en', 2, 'semanas');
    intervalo('monthly', 'en', 1, 'meses');
    intervalo('yearly', 'en', 1, 'anos');
    intervalo('annually', 'en', 1, 'anos');
  });
});

describe('veces por periodo · español', () => {
  test('dígitos y palabras, al / a la / por', () => {
    veces('una vez al día', 'es', 1, 'dias');
    veces('una vez por día', 'es', 1, 'dias');
    veces('dos veces al día', 'es', 2, 'dias');
    veces('una vez a la semana', 'es', 1, 'semanas');
    veces('una vez por semana', 'es', 1, 'semanas');
    veces('tres veces por semana', 'es', 3, 'semanas');
    veces('tres veces a la semana', 'es', 3, 'semanas');
    veces('una vez al mes', 'es', 1, 'meses');
    veces('una vez por mes', 'es', 1, 'meses');
    veces('dos veces al mes', 'es', 2, 'meses');
    veces('dos veces por mes', 'es', 2, 'meses');
    veces('una vez al año', 'es', 1, 'anos');
    veces('una vez por año', 'es', 1, 'anos');
    veces('1 vez al día', 'es', 1, 'dias');
    veces('2 veces por semana', 'es', 2, 'semanas');
  });
});

describe('veces por periodo · inglés', () => {
  test('once / twice / N times, a y per', () => {
    veces('once a day', 'en', 1, 'dias');
    veces('twice a day', 'en', 2, 'dias');
    veces('three times a day', 'en', 3, 'dias');
    veces('3 times a day', 'en', 3, 'dias');
    veces('once a week', 'en', 1, 'semanas');
    veces('twice a week', 'en', 2, 'semanas');
    veces('three times a week', 'en', 3, 'semanas');
    veces('once a month', 'en', 1, 'meses');
    veces('twice a month', 'en', 2, 'meses');
    veces('three times a month', 'en', 3, 'meses');
    veces('once a year', 'en', 1, 'anos');
    veces('twice a year', 'en', 2, 'anos');
    veces('once per day', 'en', 1, 'dias');
    veces('twice per week', 'en', 2, 'semanas');
    veces('three times per month', 'en', 3, 'meses');
    veces('3 times per year', 'en', 3, 'anos');
  });
});

describe('semanal con días', () => {
  test('numeración 1=lunes … 7=domingo', () => {
    semanal('cada lunes', 'es', [1]);
    semanal('cada martes', 'es', [2]);
    semanal('cada miércoles', 'es', [3]);
    semanal('cada miercoles', 'es', [3]);
    semanal('cada jueves', 'es', [4]);
    semanal('todos los viernes', 'es', [5]);
    semanal('cada sábado', 'es', [6]);
    semanal('cada sabado', 'es', [6]);
    semanal('cada domingo', 'es', [7]);
    semanal('every Monday', 'en', [1]);
    semanal('every Tuesday', 'en', [2]);
    semanal('every Wednesday', 'en', [3]);
    semanal('every Thursday', 'en', [4]);
    semanal('every Friday', 'en', [5]);
    semanal('every Saturday', 'en', [6]);
    semanal('every Sunday', 'en', [7]);
  });

  test('español · listas, orden y tildes', () => {
    semanal('los lunes', 'es', [1]);
    semanal('los lunes y jueves', 'es', [1, 4]);
    semanal('los jueves y lunes', 'es', [1, 4]);
    semanal('los lunes, miércoles y viernes', 'es', [1, 3, 5]);
    semanal('los lunes, miercoles y viernes', 'es', [1, 3, 5]);
    semanal('cada lunes y jueves', 'es', [1, 4]);
    semanal('todos los lunes y miércoles', 'es', [1, 3]);
  });

  test('inglés · every / on / plural desnudo', () => {
    semanal('on Mondays', 'en', [1]);
    semanal('Mondays', 'en', [1]);
    semanal('every Monday and Thursday', 'en', [1, 4]);
    semanal('every Thursday and Monday', 'en', [1, 4]);
    semanal('on Mondays and Thursdays', 'en', [1, 4]);
    semanal('Mondays and Thursdays', 'en', [1, 4]);
    semanal('every Monday, Wednesday, and Friday', 'en', [1, 3, 5]);
  });
});

describe('mensual con día 1–28', () => {
  test('español · formas listadas', () => {
    mensual('el día 15 de cada mes', 'es', 15);
    mensual('el 15 de cada mes', 'es', 15);
    mensual('día 15 de cada mes', 'es', 15);
    mensual('el primero de cada mes', 'es', 1);
    mensual('el 1 de cada mes', 'es', 1);
    mensual('el día primero de cada mes', 'es', 1);
    mensual('el día quince de cada mes', 'es', 15);
    mensual('el quince de cada mes', 'es', 15);
    mensual('todos los meses el día 15', 'es', 15);
    mensual('cada mes el 15', 'es', 15);
    mensual('el día 28 de cada mes', 'es', 28);
    mensual('el veintiocho de cada mes', 'es', 28);
  });

  test('inglés · sufijos, ordinales y each/every', () => {
    mensual('on the 15th of every month', 'en', 15);
    mensual('the 15th of every month', 'en', 15);
    mensual('15th of every month', 'en', 15);
    mensual('on the 15th of each month', 'en', 15);
    mensual('on the first of every month', 'en', 1);
    mensual('the first of every month', 'en', 1);
    mensual('on the 1st of every month', 'en', 1);
    mensual('every month on the 15th', 'en', 15);
    mensual('on the 15 of every month', 'en', 15);
    mensual('on the twenty-eighth of every month', 'en', 28);
    mensual('on the 2nd of every month', 'en', 2);
    mensual('on the 3rd of every month', 'en', 3);
    mensual('on the 21st of every month', 'en', 21);
  });
});

describe('cerca de ambigüedad · cada clase → null', () => {
  test('1 · frecuencias vagas', () => {
    nulo('a veces', 'es');
    nulo('de vez en cuando', 'es');
    nulo('seguido', 'es');
    nulo('frecuentemente', 'es');
    nulo('rara vez', 'es');
    nulo('casi siempre', 'es');
    nulo('sometimes', 'en');
    nulo('often', 'en');
    nulo('occasionally', 'en');
    nulo('rarely', 'en');
    nulo('frequently', 'en');
  });

  test('2 · aproximaciones y rangos', () => {
    nulo('como cada dos semanas', 'es');
    nulo('más o menos cada mes', 'es');
    nulo('cada dos o tres días', 'es');
    nulo('about every two weeks', 'en');
    nulo('around once a month', 'en');
    nulo('every two or three days', 'en');
  });

  test('3 · fechas, horas de reloj y duraciones', () => {
    nulo('la semana que viene', 'es');
    nulo('el mes pasado', 'es');
    nulo('mañana', 'es');
    nulo('a las tres', 'es');
    nulo('por dos semanas', 'es');
    nulo('durante tres días', 'es');
    nulo('next week', 'en');
    nulo('for two weeks', 'en');
    nulo('at three', 'en');
  });

  test('4 · dos frecuencias en un fragmento', () => {
    nulo('cada lunes y cada mes', 'es');
    nulo('diario y semanal', 'es');
    nulo('every Monday and every month', 'en');
    nulo('weekly and monthly', 'en');
  });

  test('5 · días mensuales no universales', () => {
    nulo('el día 31 de cada mes', 'es');
    nulo('el día 30 de cada mes', 'es');
    nulo('el día 29 de cada mes', 'es');
    nulo('el día 32 de cada mes', 'es');
    nulo('on the 31st of every month', 'en');
    nulo('on the 30th of every month', 'en');
    nulo('on the 29th of every month', 'en');
  });

  test('6 · cada tercer día', () => {
    nulo('cada tercer día', 'es');
    nulo('cada tercer dia', 'es');
  });

  test('7 · bi-términos ambiguos', () => {
    nulo('bimonthly', 'en');
    nulo('bimensual', 'es');
  });

  test('8 · unidades fuera de contrato', () => {
    nulo('cada hora', 'es');
    nulo('cada 15 minutos', 'es');
    nulo('hourly', 'en');
    nulo('every hour', 'en');
    nulo('every 30 minutes', 'en');
  });

  test('9 · día de semana singular desnudo y duplicados', () => {
    nulo('el lunes', 'es');
    nulo('lunes', 'es');
    nulo('Monday', 'en');
    nulo('on Monday', 'en');
    nulo('los lunes y lunes', 'es');
    nulo('every Monday and Monday', 'en');
  });

  test('10 · cantidades cero, negativas o fraccionarias', () => {
    nulo('cada 0 días', 'es');
    nulo('cada 1,5 semanas', 'es');
    nulo('cero veces al mes', 'es');
    nulo('every 0 days', 'en');
    nulo('every 1.5 weeks', 'en');
  });

  test('11 · oraciones con texto extra', () => {
    nulo('pago la renta cada mes', 'es');
    nulo('voy al gimnasio los lunes y jueves', 'es');
    nulo('I get paid every two weeks', 'en');
  });

  test('12 · cruce de lengua', () => {
    nulo('cada día', 'en');
    nulo('every day', 'es');
    nulo('una vez al mes', 'en');
    nulo('once a month', 'es');
    nulo('los lunes y jueves', 'en');
    nulo('every Monday', 'es');
    nulo('el día 15 de cada mes', 'en');
    nulo('on the 15th of every month', 'es');
    nulo('biweekly', 'es');
    nulo('diario', 'en');
  });
});

describe('dictado, bordes e idioma inválido', () => {
  test('mayúsculas, tildes omitidas y puntuación de borde', () => {
    intervalo('Cada día.', 'es', 1, 'dias');
    intervalo('BIWEEKLY', 'en', 2, 'semanas');
    semanal('Los lunes y jueves!', 'es', [1, 4]);
    mensual('On the 15th of every month.', 'en', 15);
    veces('Twice a week', 'en', 2, 'semanas');
  });

  test('vacío e idioma inválido → null', () => {
    nulo('', 'es');
    nulo('   ', 'en');
    nulo('cada día', 'fr');
    nulo('every day', 'ES');
  });

  test('sufijo ordinal inglés que no coincide → null', () => {
    nulo('on the 15st of every month', 'en');
    nulo('on the 1th of every month', 'en');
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
    misma(leerFrecuencia('cada dos días', 'es'), leerFrecuencia('cada dos días', 'es'));
    misma(leerFrecuencia('biweekly', 'en'), leerFrecuencia('biweekly', 'en'));
    misma(leerFrecuencia('every Monday and Thursday', 'en'), {
      tipo: 'semanal',
      dias: [1, 4],
    });
  });
});
