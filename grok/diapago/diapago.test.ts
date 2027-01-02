import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerDiaPago } from './index.ts';
import type { DiaDeSemana, LecturaDiaPago } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function mes(frase: string, idioma: 'es' | 'en', diaDelMes: number): void {
  assert.deepEqual(
    leerDiaPago(frase, idioma),
    { diaDelMes },
    `«${frase}» (${idioma}) debía ser día del mes ${diaDelMes}`,
  );
}

function semana(frase: string, idioma: 'es' | 'en', diaDeSemana: DiaDeSemana): void {
  assert.deepEqual(
    leerDiaPago(frase, idioma),
    { diaDeSemana },
    `«${frase}» (${idioma}) debía ser ${diaDeSemana}`,
  );
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerDiaPago(frase, idioma as 'es' | 'en'),
    null,
    `«${frase}» (${idioma}) debía ser null`,
  );
}

function misma(a: LecturaDiaPago | null, b: LecturaDiaPago | null): void {
  assert.deepEqual(a, b);
}

describe('día del mes · español', () => {
  test('dígitos, ordinales cortos y día 1 / 15 / 31', () => {
    mes('me pagan el 15', 'es', 15);
    mes('me pagan el 1', 'es', 1);
    mes('me pagan el 31', 'es', 31);
    mes('cobro el 15', 'es', 15);
    mes('me depositan el 1', 'es', 1);
    mes('mi día de pago es el 20', 'es', 20);
    mes('mi dia de pago es el 20', 'es', 20);
    mes('día de pago el 8', 'es', 8);
    mes('dia de pago el 8', 'es', 8);
    mes('me pagan día 1', 'es', 1);
    mes('me pagan el 1ro', 'es', 1);
    mes('me pagan el 1º', 'es', 1);
    mes('me pagan el 15 de cada mes', 'es', 15);
    mes('cobro cada mes el 15', 'es', 15);
    mes('me pagan todos los 15', 'es', 15);
    mes('nos pagan el 10', 'es', 10);
    mes('nos depositan el 28', 'es', 28);
    mes('recibo mi pago el 5', 'es', 5);
    mes('recibo mi sueldo el 12', 'es', 12);
    mes('recibo el sueldo el 12', 'es', 12);
    mes('me llega el pago el 7', 'es', 7);
    mes('me llega el sueldo el 7', 'es', 7);
    mes('me cae el pago el 3', 'es', 3);
    mes('me cae el sueldo el 3', 'es', 3);
    mes('me cae la nómina el 25', 'es', 25);
    mes('me cae la nomina el 25', 'es', 25);
    mes('me pagan el sueldo el 18', 'es', 18);
    mes('me pagan la nómina el 18', 'es', 18);
    mes('me pagan la nomina el 18', 'es', 18);
    mes('me pagan la quincena el 15', 'es', 15);
  });

  test('palabras cardinales y ordinales', () => {
    mes('me pagan el quince', 'es', 15);
    mes('me pagan el primero', 'es', 1);
    mes('me depositan el primero', 'es', 1);
    mes('me pagan el uno', 'es', 1);
    mes('me pagan el dos', 'es', 2);
    mes('cobro el treinta', 'es', 30);
    mes('me pagan el treinta y uno', 'es', 31);
    mes('me pagan el veintiuno', 'es', 21);
    mes('me pagan el veinticinco', 'es', 25);
    mes('mi día de pago es el primero', 'es', 1);
  });
});

describe('día del mes · inglés', () => {
  test('dígitos ordinales, on the 15 y día 1 / 15 / 31', () => {
    mes('payday is on the 1st', 'en', 1);
    mes('payday is on the 15th', 'en', 15);
    mes('payday is on the 31st', 'en', 31);
    mes('my payday is the 31st', 'en', 31);
    mes('they pay me on the 15th', 'en', 15);
    mes('we get paid on the 1st of every month', 'en', 1);
    mes('I get paid on the 15th of every month', 'en', 15);
    mes('payday is the 2nd', 'en', 2);
    mes('payday is the 3rd', 'en', 3);
    mes('I get paid on the 15', 'en', 15);
    mes('pay day is the 10th', 'en', 10);
    mes('my pay day is the 10th', 'en', 10);
    mes('get paid on the 4th', 'en', 4);
    mes('they pay us on the 22nd', 'en', 22);
    mes('my paycheck comes on the 6th', 'en', 6);
    mes('my paycheck arrives on the 9th', 'en', 9);
    mes('my pay comes on the 11th', 'en', 11);
    mes('I receive my pay on the 13th', 'en', 13);
    mes('I receive my paycheck on the 14th', 'en', 14);
    mes('direct deposit hits on the 16th', 'en', 16);
  });

  test('palabras cardinales y ordinales', () => {
    mes('payday is the fifteenth', 'en', 15);
    mes('payday is the first', 'en', 1);
    mes('I get paid on the first', 'en', 1);
    mes('payday is the thirty-first', 'en', 31);
    mes('my payday is the thirty first', 'en', 31);
    mes('they pay me on the twenty-first', 'en', 21);
    mes('I get paid the twenty fifth', 'en', 25);
    mes('payday is one', 'en', 1);
    mes('payday is thirty-one', 'en', 31);
  });
});

describe('día de semana · enumerado canónico español', () => {
  test('los siete días en español, con formas habituales', () => {
    semana('cobro los lunes', 'es', 'lunes');
    semana('me pagan los martes', 'es', 'martes');
    semana('me pagan los miércoles', 'es', 'miércoles');
    semana('me pagan los miercoles', 'es', 'miércoles');
    semana('cobro los jueves', 'es', 'jueves');
    semana('cobro los viernes', 'es', 'viernes');
    semana('me pagan todos los viernes', 'es', 'viernes');
    semana('me pagan cada viernes', 'es', 'viernes');
    semana('me pagan el lunes', 'es', 'lunes');
    semana('cobro los sábados', 'es', 'sábado');
    semana('cobro los sabados', 'es', 'sábado');
    semana('me pagan el sábado', 'es', 'sábado');
    semana('nos pagan los domingos', 'es', 'domingo');
    semana('me depositan el domingo', 'es', 'domingo');
  });

  test('los siete días en inglés mapean al enumerado español', () => {
    semana('I get paid on Mondays', 'en', 'lunes');
    semana('payday is every Monday', 'en', 'lunes');
    semana('I get paid on Tuesdays', 'en', 'martes');
    semana('I get paid every Wednesday', 'en', 'miércoles');
    semana('we get paid on Thursdays', 'en', 'jueves');
    semana('I get paid on Fridays', 'en', 'viernes');
    semana('I get paid every Friday', 'en', 'viernes');
    semana('they pay me each Friday', 'en', 'viernes');
    semana('I get paid on Monday', 'en', 'lunes');
    semana('direct deposit hits on Saturdays', 'en', 'sábado');
    semana('my payday is Sunday', 'en', 'domingo');
    semana('they pay us on Sundays', 'en', 'domingo');
  });
});

describe('cercas y juicios · null', () => {
  test('fecha desnuda sin marca de pago', () => {
    nulo('el 15 de mayo vence la tarjeta', 'es');
    nulo('el 15', 'es');
    nulo('los viernes', 'es');
    nulo('on the 1st', 'en');
    nulo('every Friday', 'en');
    nulo('the 15th of May', 'en');
    nulo('the fifteenth', 'en');
    nulo('el quince', 'es');
  });

  test('fecha de calendario con mes o año', () => {
    nulo('me pagan el 15 de mayo', 'es');
    nulo('me pagan el 15 de enero de 2027', 'es');
    nulo('I get paid on May 15th', 'en');
    nulo('payday is May 1st', 'en');
    nulo('I get paid on the 15th of May', 'en');
    nulo('cobro el 1 de diciembre', 'es');
  });

  test('fechas relativas, incluido próximo / next / este / this', () => {
    nulo('me pagan mañana', 'es');
    nulo('cobro hoy', 'es');
    nulo('me pagan pasado mañana', 'es');
    nulo('me pagaron ayer', 'es');
    nulo('I get paid tomorrow', 'en');
    nulo('payday is today', 'en');
    nulo('me pagan el próximo viernes', 'es');
    nulo('I get paid next Friday', 'en');
    nulo('me pagan este viernes', 'es');
    nulo('I get paid this Friday', 'en');
    nulo('I get paid last Friday', 'en');
    nulo('cobro el viernes pasado', 'es');
  });

  test('ritmo sin día', () => {
    nulo('me pagan cada dos semanas', 'es');
    nulo('cobro semanal', 'es');
    nulo('me pagan quincenal', 'es');
    nulo('cobro cada mes', 'es');
    nulo('me pagan mensual', 'es');
    nulo('I get paid biweekly', 'en');
    nulo('I get paid every two weeks', 'en');
    nulo('payday is weekly', 'en');
    nulo('I get paid monthly', 'en');
    nulo('I get paid every month', 'en');
  });

  test('marca de pago sin día, y fin de mes', () => {
    nulo('me pagan', 'es');
    nulo('cobro pronto', 'es');
    nulo('payday soon', 'en');
    nulo('I get paid', 'en');
    nulo('me pagan la quincena', 'es');
    nulo('me pagan a fin de mes', 'es');
    nulo('cobro a finales de mes', 'es');
    nulo('me pagan el último día del mes', 'es');
    nulo('payday is at the end of the month', 'en');
    nulo('I get paid on the last day of the month', 'en');
  });

  test('disputa de dos días', () => {
    nulo('me pagan el 15 y el 30', 'es');
    nulo('cobro el 1 y el 15', 'es');
    nulo('payday is the 1st and 15th', 'en');
    nulo('I get paid on the 15th and 30th', 'en');
    nulo('cobro lunes y viernes', 'es');
    nulo('I get paid on Mondays and Fridays', 'en');
    nulo('me pagan el viernes 15', 'es');
    nulo('I get paid on Friday the 15th', 'en');
  });

  test('monto en la misma frase', () => {
    nulo('me pagan 800 dólares el 15', 'es');
    nulo('cobro 500 euros los viernes', 'es');
    nulo('I get paid 800 dollars on the 15th', 'en');
    nulo('they pay me $1200 every Friday', 'en');
    nulo('me pagan 15', 'es');
  });

  test('día fuera de rango o inválido', () => {
    nulo('me pagan el 0', 'es');
    nulo('me pagan el 32', 'es');
    nulo('payday is the 35th', 'en');
    nulo('me pagan el 15.5', 'es');
    nulo('payday is the 0th', 'en');
    nulo('me pagan el 99', 'es');
    nulo('I get paid on the 15st', 'en');
  });

  test('separación estricta de idioma', () => {
    nulo('payday is el 15', 'en');
    nulo('me pagan on Fridays', 'es');
    nulo('me pagan el 15', 'en');
    nulo('payday is on the 1st', 'es');
    nulo('I get paid on Fridays', 'es');
    nulo('cobro los viernes', 'en');
    nulo('me pagan el 15', 'fr');
    nulo('payday is on the 1st', '');
    nulo('me pagan el 15', 'ES');
  });
});

describe('dictado, bordes y día 31', () => {
  test('mayúsculas, tildes omitidas y puntuación de borde', () => {
    mes('Me pagan el 15.', 'es', 15);
    mes('ME PAGAN EL QUINCE', 'es', 15);
    semana('Cobro los viernes!', 'es', 'viernes');
    mes('Payday is on the 1st.', 'en', 1);
    semana('I GET PAID ON FRIDAYS', 'en', 'viernes');
    mes('My payday is the 31st', 'en', 31);
  });

  test('día 31 se devuelve tal cual; el mes corto es del consumidor', () => {
    mes('me pagan el 31', 'es', 31);
    mes('payday is on the 31st', 'en', 31);
  });

  test('vacío → null', () => {
    nulo('', 'es');
    nulo('   ', 'en');
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa reloj, Date, Intl, Temporal ni escrituras', () => {
    const archivos = readdirSync(DIR).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'));
    assert.ok(archivos.length > 0);
    for (const nombre of archivos) {
      const src = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\b/.test(src), false, `${nombre} menciona Date`);
      assert.equal(/Date\.now/.test(src), false, `${nombre} usa Date.now`);
      assert.equal(/\bIntl\b/.test(src), false, `${nombre} menciona Intl`);
      assert.equal(/\bTemporal\b/.test(src), false, `${nombre} menciona Temporal`);
      assert.equal(/\bperformance\b/.test(src), false, `${nombre} menciona performance`);
      assert.equal(/Math\.random/.test(src), false, `${nombre} menciona Math.random`);
      assert.equal(/\bwriteFile/.test(src), false, `${nombre} escribe archivos`);
      assert.equal(/\blocalStorage\b/.test(src), false, `${nombre} usa localStorage`);
      assert.equal(/from ['"]\.\.\/(?!diapago)/.test(src), false, `${nombre} importa fuera de diapago`);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    misma(leerDiaPago('me pagan el 15', 'es'), leerDiaPago('me pagan el 15', 'es'));
    misma(leerDiaPago('I get paid on Fridays', 'en'), { diaDeSemana: 'viernes' });
    misma(leerDiaPago('payday is every Monday', 'en'), { diaDeSemana: 'lunes' });
    misma(leerDiaPago('me pagan el 31', 'es'), { diaDelMes: 31 });
  });
});
