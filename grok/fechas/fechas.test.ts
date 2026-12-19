import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerFecha } from './index.ts';
import type { Idioma, ResultadoFecha } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const HOY = '2026-12-19'; // sábado
const VIERNES = '2026-12-18';
const LUNES = '2026-12-14';
const DOMINGO = '2026-12-20';

function leer(fragmento: string, idioma: Idioma, hoy = HOY): ResultadoFecha | null {
  return leerFecha(fragmento, { hoy, idioma });
}

function dia(fragmento: string, idioma: Idioma, fecha: string, hoy = HOY): void {
  assert.deepEqual(leer(fragmento, idioma, hoy), { fecha }, `«${fragmento}» (${idioma}, hoy=${hoy})`);
}

function periodo(
  fragmento: string,
  idioma: Idioma,
  desde: string,
  hasta: string,
  hoy = HOY,
): void {
  assert.deepEqual(
    leer(fragmento, idioma, hoy),
    { desde, hasta },
    `«${fragmento}» (${idioma}, hoy=${hoy})`,
  );
}

function nulo(fragmento: string, idioma: Idioma | string, hoy = HOY): void {
  assert.equal(
    leerFecha(fragmento, { hoy, idioma: idioma as Idioma }),
    null,
    `«${fragmento}» (${idioma}, hoy=${hoy}) debía ser null`,
  );
}

describe('hoy inválido', () => {
  test('ISO mal formado o imposible → null', () => {
    for (const hoy of ['2025-02-29', '2026-13-01', '2026-00-10', '2026-12-00', '2026-2-5', '19/12/2026', '', 'hoy']) {
      assert.equal(leerFecha('hoy', { hoy, idioma: 'es' }), null, `hoy=${hoy}`);
      assert.equal(leerFecha('today', { hoy, idioma: 'en' }), null, `hoy=${hoy}`);
    }
  });

  test('2024-02-29 sí es un hoy válido', () => {
    dia('hoy', 'es', '2024-02-29', '2024-02-29');
    dia('29 de febrero', 'es', '2024-02-29', '2024-02-29');
    dia('February 29', 'en', '2024-02-29', '2024-02-29');
  });
});

describe('ISO neutro', () => {
  test('YYYY-MM-DD se lee igual en es y en', () => {
    dia('2026-12-05', 'es', '2026-12-05');
    dia('2026-12-05', 'en', '2026-12-05');
    dia('2024-02-29', 'es', '2024-02-29');
    dia('2024-02-29', 'en', '2024-02-29');
  });

  test('ISO imposible → null', () => {
    nulo('2025-02-29', 'es');
    nulo('2025-02-29', 'en');
    nulo('2026-04-31', 'es');
    nulo('2026-02-30', 'en');
  });
});

describe('fechas con nombre · español', () => {
  test('día numérico, artículo, año de/del', () => {
    dia('5 de diciembre', 'es', '2026-12-05');
    dia('5 de diciembre de 2026', 'es', '2026-12-05');
    dia('5 de diciembre del 2026', 'es', '2026-12-05');
    dia('el 5 de diciembre', 'es', '2026-12-05');
    dia('el 5 de diciembre de 2026', 'es', '2026-12-05');
    dia('1 de enero', 'es', '2026-01-01');
    dia('primero de enero', 'es', '2026-01-01');
    dia('el primero de enero de 2025', 'es', '2025-01-01');
  });

  test('día dictado en palabras', () => {
    dia('cinco de diciembre', 'es', '2026-12-05');
    dia('veinticinco de diciembre', 'es', '2026-12-25');
    dia('treinta y uno de enero', 'es', '2026-01-31');
    dia('el cinco de diciembre de 2024', 'es', '2024-12-05');
  });

  test('sin año usa el año de hoy', () => {
    dia('5 de diciembre', 'es', '2025-12-05', '2025-06-01');
    dia('5 de diciembre', 'es', '2026-12-05', '2026-01-10');
  });

  test('tildes, mayúsculas y puntuación de dictado', () => {
    dia('El 5 de Diciembre.', 'es', '2026-12-05');
    dia('  5   de   diciembre  ', 'es', '2026-12-05');
  });
});

describe('fechas con nombre · inglés', () => {
  test('Month D, ordinal, año, D Month, the Nth of Month, abreviatura', () => {
    dia('December 5', 'en', '2026-12-05');
    dia('December 5th', 'en', '2026-12-05');
    dia('December 5, 2026', 'en', '2026-12-05');
    dia('December 5th, 2026', 'en', '2026-12-05');
    dia('5 December', 'en', '2026-12-05');
    dia('5 December 2026', 'en', '2026-12-05');
    dia('the 5th of December', 'en', '2026-12-05');
    dia('Dec 5', 'en', '2026-12-05');
    dia('Dec 5, 2026', 'en', '2026-12-05');
    dia('December 1st', 'en', '2026-12-01');
    dia('December 2nd', 'en', '2026-12-02');
    dia('December 3rd', 'en', '2026-12-03');
  });

  test('sin año usa el año de hoy', () => {
    dia('December 5', 'en', '2025-12-05', '2025-06-01');
  });
});

describe('fechas numéricas', () => {
  test('dos partes: es DD/MM, en MM/DD, año de hoy', () => {
    dia('05/12', 'es', '2026-12-05');
    dia('5/12', 'es', '2026-12-05');
    dia('5-12', 'es', '2026-12-05');
    dia('05-12', 'es', '2026-12-05');
    dia('05/12', 'en', '2026-05-12');
    dia('5/12', 'en', '2026-05-12');
    dia('5-12', 'en', '2026-05-12');
    dia('12/05', 'en', '2026-12-05');
    dia('12/05', 'es', '2026-05-12');
  });

  test('tres partes con año de 4 dígitos', () => {
    dia('05/12/2026', 'es', '2026-12-05');
    dia('5-12-2026', 'es', '2026-12-05');
    dia('05/12/2026', 'en', '2026-05-12');
    dia('12/05/2026', 'en', '2026-12-05');
    dia('12/05/2026', 'es', '2026-05-12');
  });

  test('02/29 solo si el año de hoy es bisiesto', () => {
    dia('02/29', 'en', '2024-02-29', '2024-03-01');
    dia('29/02', 'es', '2024-02-29', '2024-03-01');
    nulo('02/29', 'en', '2025-03-01');
    nulo('29/02', 'es', '2025-03-01');
  });

  test('años de 2 dígitos, separadores mixtos e imposibles → null', () => {
    nulo('05/12/26', 'es');
    nulo('05/12/26', 'en');
    nulo('12/05/26', 'en');
    nulo('05/12-2026', 'es');
    nulo('05-12/2026', 'en');
    nulo('31/05', 'en');
    nulo('05/31', 'es');
    nulo('31/04', 'es');
    nulo('04/31', 'en');
    nulo('31/04/2026', 'es');
  });
});

describe('relativas de día', () => {
  test('español', () => {
    dia('hoy', 'es', '2026-12-19');
    dia('ayer', 'es', '2026-12-18');
    dia('anteayer', 'es', '2026-12-17');
    dia('antier', 'es', '2026-12-17');
    dia('mañana', 'es', '2026-12-20');
    dia('pasado mañana', 'es', '2026-12-21');
    dia('hace un día', 'es', '2026-12-18');
    dia('hace tres días', 'es', '2026-12-16');
    dia('hace 3 días', 'es', '2026-12-16');
    dia('hace una semana', 'es', '2026-12-12');
    dia('hace dos semanas', 'es', '2026-12-05');
    dia('hace 2 semanas', 'es', '2026-12-05');
    dia('en un día', 'es', '2026-12-20');
    dia('en tres días', 'es', '2026-12-22');
    dia('en 3 días', 'es', '2026-12-22');
    dia('en una semana', 'es', '2026-12-26');
    dia('en dos semanas', 'es', '2027-01-02');
    dia('en 2 semanas', 'es', '2027-01-02');
  });

  test('inglés', () => {
    dia('today', 'en', '2026-12-19');
    dia('yesterday', 'en', '2026-12-18');
    dia('the day before yesterday', 'en', '2026-12-17');
    dia('tomorrow', 'en', '2026-12-20');
    dia('the day after tomorrow', 'en', '2026-12-21');
    dia('a day ago', 'en', '2026-12-18');
    dia('one day ago', 'en', '2026-12-18');
    dia('three days ago', 'en', '2026-12-16');
    dia('3 days ago', 'en', '2026-12-16');
    dia('a week ago', 'en', '2026-12-12');
    dia('two weeks ago', 'en', '2026-12-05');
    dia('2 weeks ago', 'en', '2026-12-05');
    dia('in a day', 'en', '2026-12-20');
    dia('in one day', 'en', '2026-12-20');
    dia('in three days', 'en', '2026-12-22');
    dia('in 3 days', 'en', '2026-12-22');
    dia('in a week', 'en', '2026-12-26');
    dia('in two weeks', 'en', '2027-01-02');
    dia('in 2 weeks', 'en', '2027-01-02');
  });

  test('en dos semanas es un solo día, no un rango', () => {
    dia('en dos semanas', 'es', '2027-01-02');
    dia('in two weeks', 'en', '2027-01-02');
  });
});

describe('días de semana', () => {
  test('hoy NO es viernes: pasado / este / que viene', () => {
    dia('el viernes pasado', 'es', '2026-12-18');
    dia('viernes pasado', 'es', '2026-12-18');
    dia('este viernes', 'es', '2026-12-25');
    dia('el viernes que viene', 'es', '2026-12-25');
    dia('viernes que viene', 'es', '2026-12-25');
    dia('el próximo viernes', 'es', '2026-12-25');
    dia('próximo viernes', 'es', '2026-12-25');
    dia('last Friday', 'en', '2026-12-18');
    dia('this Friday', 'en', '2026-12-25');
    dia('next Friday', 'en', '2026-12-25');
  });

  test('hoy SÍ es viernes: pasado = −7, este = hoy, que viene = +7', () => {
    dia('el viernes pasado', 'es', '2026-12-11', VIERNES);
    dia('viernes pasado', 'es', '2026-12-11', VIERNES);
    dia('este viernes', 'es', '2026-12-18', VIERNES);
    dia('el viernes que viene', 'es', '2026-12-25', VIERNES);
    dia('el próximo viernes', 'es', '2026-12-25', VIERNES);
    dia('last Friday', 'en', '2026-12-11', VIERNES);
    dia('this Friday', 'en', '2026-12-18', VIERNES);
    dia('next Friday', 'en', '2026-12-25', VIERNES);
  });

  test('los siete días, con y sin tilde', () => {
    dia('el lunes pasado', 'es', '2026-12-14');
    dia('el martes pasado', 'es', '2026-12-15');
    dia('el miércoles pasado', 'es', '2026-12-16');
    dia('el miercoles pasado', 'es', '2026-12-16');
    dia('el jueves pasado', 'es', '2026-12-17');
    dia('el sábado pasado', 'es', '2026-12-12');
    dia('el sabado pasado', 'es', '2026-12-12');
    dia('el domingo pasado', 'es', '2026-12-13');
    dia('este lunes', 'es', '2026-12-21');
    dia('este sábado', 'es', '2026-12-19');
    dia('last Monday', 'en', '2026-12-14');
    dia('last Wednesday', 'en', '2026-12-16');
    dia('this Saturday', 'en', '2026-12-19');
    dia('next Monday', 'en', '2026-12-21');
    dia('next Sunday', 'en', '2026-12-20');
  });
});

describe('periodos', () => {
  test('meses con y sin año', () => {
    periodo('en noviembre', 'es', '2026-11-01', '2026-11-30');
    periodo('noviembre', 'es', '2026-11-01', '2026-11-30');
    periodo('en noviembre de 2025', 'es', '2025-11-01', '2025-11-30');
    periodo('noviembre de 2025', 'es', '2025-11-01', '2025-11-30');
    periodo('febrero', 'es', '2024-02-01', '2024-02-29', '2024-03-01');
    periodo('febrero', 'es', '2025-02-01', '2025-02-28', '2025-03-01');
    periodo('in November', 'en', '2026-11-01', '2026-11-30');
    periodo('November', 'en', '2026-11-01', '2026-11-30');
    periodo('in November 2025', 'en', '2025-11-01', '2025-11-30');
    periodo('November 2025', 'en', '2025-11-01', '2025-11-30');
    periodo('February', 'en', '2024-02-01', '2024-02-29', '2024-03-01');
  });

  test('mes pasado / este mes / mes que viene, con vuelco enero-diciembre', () => {
    periodo('el mes pasado', 'es', '2026-11-01', '2026-11-30');
    periodo('este mes', 'es', '2026-12-01', '2026-12-19');
    periodo('el mes que viene', 'es', '2027-01-01', '2027-01-31');
    periodo('el próximo mes', 'es', '2027-01-01', '2027-01-31');
    periodo('el mes pasado', 'es', '2025-12-01', '2025-12-31', '2026-01-15');
    periodo('el mes que viene', 'es', '2026-02-01', '2026-02-28', '2026-01-15');
    periodo('el mes pasado', 'es', '2024-02-01', '2024-02-29', '2024-03-01');
    periodo('este mes', 'es', '2026-01-01', '2026-01-15', '2026-01-15');
    periodo('last month', 'en', '2026-11-01', '2026-11-30');
    periodo('this month', 'en', '2026-12-01', '2026-12-19');
    periodo('next month', 'en', '2027-01-01', '2027-01-31');
    periodo('last month', 'en', '2025-12-01', '2025-12-31', '2026-01-15');
    periodo('next month', 'en', '2027-01-01', '2027-01-31', '2026-12-19');
    periodo('last month', 'en', '2024-02-01', '2024-02-29', '2024-03-01');
  });

  test('años', () => {
    periodo('el año pasado', 'es', '2025-01-01', '2025-12-31');
    periodo('este año', 'es', '2026-01-01', '2026-12-19');
    periodo('el año que viene', 'es', '2027-01-01', '2027-12-31');
    periodo('el próximo año', 'es', '2027-01-01', '2027-12-31');
    periodo('en 2025', 'es', '2025-01-01', '2025-12-31');
    periodo('año 2025', 'es', '2025-01-01', '2025-12-31');
    periodo('last year', 'en', '2025-01-01', '2025-12-31');
    periodo('this year', 'en', '2026-01-01', '2026-12-19');
    periodo('next year', 'en', '2027-01-01', '2027-12-31');
    periodo('in 2025', 'en', '2025-01-01', '2025-12-31');
  });

  test('semanas lunes-domingo; esta semana cierra en hoy', () => {
    periodo('la semana pasada', 'es', '2026-12-07', '2026-12-13');
    periodo('esta semana', 'es', '2026-12-14', '2026-12-19');
    periodo('la semana que viene', 'es', '2026-12-21', '2026-12-27');
    periodo('la próxima semana', 'es', '2026-12-21', '2026-12-27');
    periodo('esta semana', 'es', '2026-12-14', '2026-12-14', LUNES);
    periodo('esta semana', 'es', '2026-12-14', '2026-12-20', DOMINGO);
    periodo('la semana pasada', 'es', '2025-12-22', '2025-12-28', '2026-01-01');
    periodo('la semana que viene', 'es', '2026-01-05', '2026-01-11', '2026-01-01');
    periodo('last week', 'en', '2026-12-07', '2026-12-13');
    periodo('this week', 'en', '2026-12-14', '2026-12-19');
    periodo('next week', 'en', '2026-12-21', '2026-12-27');
    periodo('this week', 'en', '2026-12-14', '2026-12-14', LUNES);
  });
});

describe('cerca de ambigüedad · cada clase → null', () => {
  test('1 · día de semana desnudo', () => {
    nulo('el viernes', 'es');
    nulo('viernes', 'es');
    nulo('Friday', 'en');
    nulo('on Friday', 'en');
    nulo('el lunes', 'es');
    nulo('Monday', 'en');
  });

  test('2 · día desnudo sin mes', () => {
    nulo('el cinco', 'es');
    nulo('el 5', 'es');
    nulo('the fifth', 'en');
    nulo('the 5th', 'en');
    nulo('el primero', 'es');
  });

  test('3 · bordes de mes o periodo sin fijar', () => {
    nulo('a principios de mes', 'es');
    nulo('a fin de mes', 'es');
    nulo('a mediados de mes', 'es');
    nulo('early this month', 'en');
    nulo('end of the month', 'en');
    nulo('mid-November', 'en');
    nulo('mid November', 'en');
  });

  test('4 · quincenas / fortnights', () => {
    nulo('la quincena', 'es');
    nulo('esta quincena', 'es');
    nulo('la quincena pasada', 'es');
    nulo('fortnight', 'en');
    nulo('this fortnight', 'en');
  });

  test('5 · varias fechas o rangos en un fragmento', () => {
    nulo('5 de diciembre y 6 de diciembre', 'es');
    nulo('del 5 al 10 de diciembre', 'es');
    nulo('ayer o anteayer', 'es');
    nulo('Monday and Tuesday', 'en');
    nulo('yesterday or today', 'en');
    nulo('December 5 and December 6', 'en');
  });

  test('6 · años de dos dígitos', () => {
    nulo('05/12/26', 'es');
    nulo('12/05/26', 'en');
    nulo('5/12/26', 'es');
  });

  test('7 · números desnudos y años de 4 dígitos desnudos', () => {
    nulo('2026', 'es');
    nulo('2026', 'en');
    nulo('150', 'es');
    nulo('ciento cincuenta', 'es');
    nulo('fifty', 'en');
    nulo('2025', 'es');
  });

  test('8 · horas y fecha+hora', () => {
    nulo('a las tres', 'es');
    nulo('las tres y media', 'es');
    nulo('3:30 pm', 'es');
    nulo('3:30 pm', 'en');
    nulo('ayer a las cinco', 'es');
    nulo('tomorrow at 3', 'en');
    nulo('3 pm', 'en');
  });

  test('9 · no-fechas, órdenes y oraciones que contienen una fecha', () => {
    nulo('hola', 'es');
    nulo('gasté ayer', 'es');
    nulo('muéstrame este mes', 'es');
    nulo('what did I spend yesterday', 'en');
    nulo('borra todo', 'es');
    nulo('hello', 'en');
    nulo('', 'es');
    nulo('   ', 'en');
  });

  test('10 · cruce de lengua; solo ISO es neutro', () => {
    nulo('ayer', 'en');
    nulo('5 de diciembre', 'en');
    nulo('el viernes pasado', 'en');
    nulo('este mes', 'en');
    nulo('today', 'es');
    nulo('December 5', 'es');
    nulo('last Friday', 'es');
    nulo('this month', 'es');
    dia('2026-12-05', 'es', '2026-12-05');
    dia('2026-12-05', 'en', '2026-12-05');
  });

  test('11 · fechas de calendario imposibles', () => {
    nulo('30 de febrero', 'es');
    nulo('29 de febrero', 'es', '2025-03-01');
    nulo('31/04', 'es');
    nulo('February 30', 'en');
    nulo('February 29, 2025', 'en');
    nulo('2025-02-29', 'es');
    nulo('2025-02-29', 'en');
    nulo('31 de abril', 'es');
    nulo('April 31', 'en');
  });

  test('12 · desplazamientos relativos de mes o año', () => {
    nulo('hace un mes', 'es');
    nulo('en un mes', 'es');
    nulo('hace un año', 'es');
    nulo('en un año', 'es');
    nulo('one month ago', 'en');
    nulo('in a month', 'en');
    nulo('one year ago', 'en');
    nulo('in a year', 'en');
  });

  test('13 · relativas vagas', () => {
    nulo('hace unos días', 'es');
    nulo('el otro día', 'es');
    nulo('recientemente', 'es');
    nulo('a few days ago', 'en');
    nulo('the other day', 'en');
    nulo('recently', 'en');
  });

  test('14 · estaciones y fiestas móviles', () => {
    nulo('en verano', 'es');
    nulo('en primavera', 'es');
    nulo('Semana Santa', 'es');
    nulo('in summer', 'en');
    nulo('this winter', 'en');
    nulo('Easter', 'en');
  });

  test('15 · hoy inválido', () => {
    nulo('hoy', 'es', '2025-02-29');
    nulo('today', 'en', '2026-02-30');
    nulo('ayer', 'es', 'not-a-date');
    nulo('5 de diciembre', 'es', '2026-13-40');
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
    const a = leerFecha('el viernes pasado', { hoy: HOY, idioma: 'es' });
    const b = leerFecha('el viernes pasado', { hoy: HOY, idioma: 'es' });
    assert.deepEqual(a, b);
    const c = leerFecha('this week', { hoy: HOY, idioma: 'en' });
    const d = leerFecha('this week', { hoy: HOY, idioma: 'en' });
    assert.deepEqual(c, d);
  });

  test('idioma inválido → null', () => {
    nulo('hoy', 'fr');
    nulo('today', 'ES');
    nulo('2026-12-05', '');
  });
});
