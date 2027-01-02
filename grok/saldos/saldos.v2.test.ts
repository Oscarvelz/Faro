import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerSaldo } from './index.ts';
import type { ResultadoSaldo } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const HOY = '2026-12-19';

function ok(
  frase: string,
  idioma: 'es' | 'en',
  esperado: ResultadoSaldo,
  hoy: string | undefined = HOY,
): void {
  const out = hoy === undefined ? leerSaldo(frase, idioma) : leerSaldo(frase, idioma, hoy);
  assert.notEqual(out, null, `«${frase}» (${idioma}, hoy=${hoy ?? '∅'}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma}, hoy=${hoy ?? '∅'})`);
  assert.equal(Number.isFinite(out!.cantidad) && out!.cantidad >= 0, true);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
  if (out!.fecha !== null) assert.match(out!.fecha, /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/u);
}

function nulo(frase: string, idioma: 'es' | 'en' | string, hoy?: string): void {
  const out =
    hoy === undefined
      ? leerSaldo(frase, idioma as 'es' | 'en')
      : leerSaldo(frase, idioma as 'es' | 'en', hoy);
  assert.equal(out, null, `«${frase}» (${idioma}, hoy=${hoy ?? '∅'}) debía ser null`);
}

const saldo = (
  cuenta: string,
  cantidad: number,
  moneda: string,
  fecha: string | null,
): ResultadoSaldo => ({ cuenta, cantidad, moneda, fecha });

describe('v2 · fechas nombradas', () => {
  test('español · ancla al inicio y al final, con y sin año', () => {
    ok('El 5 de diciembre la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-05'));
    ok('La Chase tenía 900 dólares el 5 de diciembre', 'es', saldo('chase', 900, 'USD', '2026-12-05'));
    ok('El 5 de diciembre, la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-05'));
    ok('El 5 de diciembre de 2025 la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2025-12-05'));
    ok('La Chase tenía 900 dólares el 5 de diciembre de 2025', 'es', saldo('chase', 900, 'USD', '2025-12-05'));
    ok('El primero de diciembre la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-01'));
    ok('El cinco de diciembre la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-05'));
    ok('Para el 5 de diciembre la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-05'));
    ok('Al 5 de diciembre Banpro contaba con cien dólares', 'es', saldo('banpro', 100, 'USD', '2026-12-05'));
  });

  test('inglés · ancla al inicio y al final, ordinal y año', () => {
    ok('On December 5, Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-05'));
    ok('Chase had 900 dollars on December 5', 'en', saldo('chase', 900, 'USD', '2026-12-05'));
    ok('On December 5, 2025, Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2025-12-05'));
    ok('On December 5th, Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-05'));
    ok('December 5, Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-05'));
    ok('On 5 December, Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-05'));
    ok('Chase had 900 dollars on 5 December 2025', 'en', saldo('chase', 900, 'USD', '2025-12-05'));
  });

  test('año implícito · rollover si el día aún no llegó', () => {
    ok('El 25 de diciembre la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2025-12-25'));
    ok('On December 25, Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2025-12-25'));
    ok('El 19 de diciembre la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-19'));
  });

  test('29 de febrero · validez de bisiesto', () => {
    ok(
      'El 29 de febrero la Chase tenía 900 dólares',
      'es',
      saldo('chase', 900, 'USD', '2024-02-29'),
      '2024-03-10',
    );
    // 2025 no es bisiesto: 2025-02-29 no existe; se retrocede al 29 válido anterior.
    ok(
      'El 29 de febrero la Chase tenía 900 dólares',
      'es',
      saldo('chase', 900, 'USD', '2024-02-29'),
      '2025-03-10',
    );
    ok(
      'On February 29, Chase had 900 dollars',
      'en',
      saldo('chase', 900, 'USD', '2024-02-29'),
      '2025-03-10',
    );
    // 2024-02-29 aún no llegó y 2023-02-29 no existe → null.
    nulo('El 29 de febrero la Chase tenía 900 dólares', 'es', '2024-02-28');
    nulo('El 29 de febrero de 2025 la Chase tenía 900 dólares', 'es', '2026-12-19');
  });

  test('fecha inválida o futura con año explícito → null', () => {
    nulo('El 31 de febrero la Chase tenía 900 dólares', 'es', HOY);
    nulo('On February 30, Chase had 900 dollars', 'en', HOY);
    nulo('El 25 de diciembre de 2026 la Chase tenía 900 dólares', 'es', HOY);
    nulo('On December 25, 2026, Chase had 900 dollars', 'en', HOY);
  });
});

describe('v2 · anclas relativas', () => {
  test('hoy / today / ayer / yesterday / anteayer', () => {
    ok('Hoy en Banpro quedan 850 córdobas', 'es', saldo('banpro', 850, 'NIO', '2026-12-19'));
    ok('Ayer la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-18'));
    ok('La Chase tenía 900 dólares ayer', 'es', saldo('chase', 900, 'USD', '2026-12-18'));
    ok('Anteayer la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-17'));
    ok('Antier en Banpro quedaban 850 córdobas', 'es', saldo('banpro', 850, 'NIO', '2026-12-17'));
    ok('Today Banpro has 850 córdobas', 'en', saldo('banpro', 850, 'NIO', '2026-12-19'));
    ok('Yesterday Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-18'));
    ok('Chase had 900 dollars yesterday', 'en', saldo('chase', 900, 'USD', '2026-12-18'));
    ok('The day before yesterday Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-17'));
    ok('Yesterday, Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-18'));
  });

  test('la semana pasada / last week · domingo de la semana lunes–domingo anterior', () => {
    // 2026-12-19 es sábado; la semana en curso es lun 14–dom 20; el domingo anterior es 13.
    ok('La semana pasada la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-13'));
    ok('Last week Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-13'));
    ok('La Chase tenía 900 dólares la semana pasada', 'es', saldo('chase', 900, 'USD', '2026-12-13'));
    // lunes 2026-12-14 → domingo anterior 2026-12-13
    ok('Last week Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-13'), '2026-12-14');
    // domingo 2026-12-13 → domingo anterior 2026-12-06
    ok('La semana pasada la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-06'), '2026-12-13');
    // domingo 2026-12-20 → domingo anterior 2026-12-13
    ok('Last week Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-13'), '2026-12-20');
  });

  test('el mes pasado / last month · último día del mes anterior, incluido febrero bisiesto', () => {
    ok('El mes pasado la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-11-30'));
    ok('Last month Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-11-30'));
    ok(
      'El mes pasado en Banpro quedaban 850 córdobas',
      'es',
      saldo('banpro', 850, 'NIO', '2024-02-29'),
      '2024-03-10',
    );
    ok(
      'Last month there were 850 córdobas left in Banpro',
      'en',
      saldo('banpro', 850, 'NIO', '2025-02-28'),
      '2025-03-10',
    );
    ok(
      'A fin de mes pasado la Chase tenía 900 dólares',
      'es',
      saldo('chase', 900, 'USD', '2026-11-30'),
    );
    ok(
      'Al cierre del mes pasado la Chase tenía 900 dólares',
      'es',
      saldo('chase', 900, 'USD', '2026-11-30'),
    );
  });

  test('el año pasado / last year · 31 de diciembre del año anterior', () => {
    ok('El año pasado la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2025-12-31'));
    ok('Last year Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2025-12-31'));
    ok('Chase had 900 dollars last year', 'en', saldo('chase', 900, 'USD', '2025-12-31'));
  });
});

describe('v2 · verbos de tenencia en pasado', () => {
  test('español · tenía / quedaban / quedaba / había / contaba con / tenía en', () => {
    ok('Ayer la Chase tenía 900 dólares', 'es', saldo('chase', 900, 'USD', '2026-12-18'));
    ok('Ayer Banpro contaba con cien dólares', 'es', saldo('banpro', 100, 'USD', '2026-12-18'));
    ok('Ayer en Banpro quedaban 850 córdobas', 'es', saldo('banpro', 850, 'NIO', '2026-12-18'));
    ok('Ayer en la Chase quedaba 1 dólar', 'es', saldo('chase', 1, 'USD', '2026-12-18'));
    ok('Ayer en la cuenta de ahorros había 300 euros', 'es', saldo('cuenta de ahorros', 300, 'EUR', '2026-12-18'));
    ok('Ayer en Banpro tenía 50 dólares', 'es', saldo('banpro', 50, 'USD', '2026-12-18'));
    ok('Ayer quedaban 45 dólares en la Chase', 'es', saldo('chase', 45, 'USD', '2026-12-18'));
    ok('Ayer había 300 euros en la cuenta de ahorros', 'es', saldo('cuenta de ahorros', 300, 'EUR', '2026-12-18'));
    ok('Ayer tenía 100 dólares en la Chase', 'es', saldo('chase', 100, 'USD', '2026-12-18'));
  });

  test('inglés · had / was left / were left / there was/were', () => {
    ok('Yesterday Chase had 900 dollars', 'en', saldo('chase', 900, 'USD', '2026-12-18'));
    ok('Yesterday there were 850 córdobas left in Banpro', 'en', saldo('banpro', 850, 'NIO', '2026-12-18'));
    ok('Yesterday there was 1 dollar left in Chase', 'en', saldo('chase', 1, 'USD', '2026-12-18'));
    ok('Yesterday 45 dollars were left in Chase', 'en', saldo('chase', 45, 'USD', '2026-12-18'));
    ok('Yesterday 1 dollar was left in Chase', 'en', saldo('chase', 1, 'USD', '2026-12-18'));
    ok('Yesterday in Banpro there were 850 córdobas', 'en', saldo('banpro', 850, 'NIO', '2026-12-18'));
    ok('Yesterday I had 100 dollars in Chase', 'en', saldo('chase', 100, 'USD', '2026-12-18'));
    ok('Yesterday there were 300 euros in the savings account', 'en', saldo('savings account', 300, 'EUR', '2026-12-18'));
  });
});

describe('v2 · frases v1 con hoy siguen sin ancla', () => {
  test('presente sin ancla · fecha null aunque venga hoy', () => {
    ok('La Chase tiene 1.200 dólares', 'es', saldo('chase', 1200, 'USD', null), HOY);
    ok('En Banpro quedan 850 córdobas', 'es', saldo('banpro', 850, 'NIO', null), HOY);
    ok('Chase has 1,200 dollars', 'en', saldo('chase', 1200, 'USD', null), HOY);
    ok('I have 100 dollars in Chase', 'en', saldo('chase', 100, 'USD', null), HOY);
    ok('La Chase tiene 1.200 dólares', 'es', saldo('chase', 1200, 'USD', null), undefined);
  });
});

describe('v2 · censo de ambigüedad', () => {
  test('futuro · ancla o tiempo verbal → null', () => {
    nulo('Mañana la Chase tendrá 900 dólares', 'es', HOY);
    nulo('El mes que viene tendré 300 dólares en Banpro', 'es', HOY);
    nulo('La semana que viene la Chase tendrá 900 dólares', 'es', HOY);
    nulo('Tomorrow Chase will have 900 dollars', 'en', HOY);
    nulo('Next month Banpro will have 300 dollars', 'en', HOY);
    nulo('El 25 de diciembre de 2026 la Chase tenía 900 dólares', 'es', HOY);
  });

  test('ancla vaga o irresoluble → null', () => {
    nulo('Hace tiempo la Chase tenía 900 dólares', 'es', HOY);
    nulo('Antes Banpro tenía 20.000 córdobas', 'es', HOY);
    nulo('Long ago Chase had 900 dollars', 'en', HOY);
    nulo('Previously Chase had 900 dollars', 'en', HOY);
    nulo('El otro día la Chase tenía 900 dólares', 'es', HOY);
  });

  test('dos anclas o dos saldos → null', () => {
    nulo('Ayer el 5 de diciembre la Chase tenía 900 dólares', 'es', HOY);
    nulo('El 5 de diciembre la Chase tenía 900 dólares ayer', 'es', HOY);
    nulo('Yesterday Chase had 900 dollars on December 5', 'en', HOY);
    nulo('Ayer la Chase tenía 900 dólares y Banpro tenía 500 córdobas', 'es', HOY);
  });

  test('ancla sin hoy o con hoy inválido → null', () => {
    nulo('Ayer la Chase tenía 900 dólares', 'es');
    nulo('Ayer la Chase tenía 900 dólares', 'es', '2026-02-30');
    nulo('Ayer la Chase tenía 900 dólares', 'es', 'not-a-date');
    nulo('Yesterday Chase had 900 dollars', 'en');
    nulo('La Chase tiene 1.200 dólares', 'es', '2026-02-30');
    nulo('La Chase tiene 1.200 dólares', 'es', '2026-13-01');
  });

  test('toque v2 · ancla sin hoy no lee reloj y sale null', () => {
    nulo('Ayer la Chase tenía 900 dólares', 'es');
    nulo('La semana pasada Banpro tenía 20.000 córdobas', 'es');
    nulo('El 5 de diciembre la Chase tenía 900 dólares', 'es');
    nulo('Yesterday Chase had 900 dollars', 'en');
    nulo('Last week Banpro had 20,000 córdobas', 'en');
    nulo('On December 5, Chase had 900 dollars', 'en');
    nulo('La Chase tenía 900 dólares ayer', 'es');
    nulo('Chase had 900 dollars yesterday', 'en');
    nulo('La Chase tenía 900 dólares el 5 de diciembre', 'es');
    nulo('Chase had 900 dollars on December 5', 'en');
  });

  test('pasado sin ancla → null', () => {
    nulo('La Chase tenía 900 dólares', 'es', HOY);
    nulo('Chase had 900 dollars', 'en', HOY);
    nulo('La Chase tenía 900 dólares', 'es');
    nulo('Chase had 900 dollars', 'en');
    nulo('En Banpro quedaban 850 córdobas', 'es', HOY);
    nulo('There were 850 córdobas left in Banpro', 'en', HOY);
  });

  test('día de semana desnudo → null', () => {
    nulo('El lunes la Chase tenía 900 dólares', 'es', HOY);
    nulo('Monday Chase had 900 dollars', 'en', HOY);
    nulo('La Chase tenía 900 dólares el lunes', 'es', HOY);
  });

  test('vallas v1 con ancla presente → null', () => {
    nulo('El lunes puse 100 dólares en la Chase', 'es', HOY);
    nulo('Ayer saqué 50 dólares de Banpro', 'es', HOY);
    nulo('Yesterday I deposited 100 dollars in Chase', 'en', HOY);
    nulo('Ayer le debo 100 dólares a la Visa', 'es', HOY);
    nulo('El 5 de diciembre debía 100 dólares a la Visa', 'es', HOY);
    nulo('Ayer la Chase tenía -100 dólares', 'es', HOY);
    nulo('Yesterday I owed 100 dollars on Visa', 'en', HOY);
    nulo('Ayer la Chase tenía como 900 dólares', 'es', HOY);
    nulo('La semana pasada en Banpro quedaban unos 20.000 córdobas', 'es', HOY);
    nulo('Yesterday Chase had about 900 dollars', 'en', HOY);
    nulo('Ayer la Chase tenía 900', 'es', HOY);
    nulo('Yesterday Chase had 900', 'en', HOY);
    nulo('Ayer tenía 900 dólares', 'es', HOY);
    nulo('Yesterday I had 900 dollars', 'en', HOY);
    nulo('Ayer la Chase tenía 100 pesos', 'es', HOY);
    nulo('Yesterday Chase had $900', 'en', HOY);
    nulo('Ayer la Chase tenía 1,200 dólares', 'es', HOY);
    nulo('Yesterday Chase had 1.200 dollars', 'en', HOY);
    nulo('Ayer la Chase tenía 900 dólares para el alquiler', 'es', HOY);
    nulo('Yesterday Chase had 900 dollars for rent', 'en', HOY);
    nulo('Ayer la Chase tenía 900 dólares a las 3 pm', 'es', HOY);
    nulo('Ayer en Banpro quedaban 850 córdobas cada mes', 'es', HOY);
    nulo('Ayer la Chase tenía 900 dólares por dos semanas', 'es', HOY);
    nulo('Ayer cambié 100 dólares por 3.650 córdobas en Banpro', 'es', HOY);
    nulo('La Chase tenía 900 dólares', 'en', HOY);
    nulo('Chase had 900 dollars', 'es', HOY);
  });
});

describe('v2 · pureza y determinismo', () => {
  test('el módulo no usa Date ni Math.random ni escrituras', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    for (const f of files) {
      const src = readFileSync(join(DIR, f), 'utf8');
      assert.equal(/\bDate\b/.test(src), false, `${f} usa Date`);
      assert.equal(/Math\.random/.test(src), false, `${f} usa Math.random`);
      assert.equal(/writeFile|appendFile|createWriteStream/.test(src), false, `${f} escribe`);
    }
  });

  test('toque v2 · ningún archivo de lectura usa reloj del sistema', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    const reloj = /\bDate\b|\bIntl\b|\bTemporal\b|\bperformance\b|Date\.now|performance\.now|process\.hrtime|toISOString|getTimezoneOffset/;
    for (const f of files) {
      const src = readFileSync(join(DIR, f), 'utf8');
      assert.equal(reloj.test(src), false, `${f} lee un reloj o formatea con API de sistema`);
    }
  });

  test('la misma entrada con hoy produce la misma salida', () => {
    const a = leerSaldo('Ayer la Chase tenía 900 dólares', 'es', HOY);
    const b = leerSaldo('Ayer la Chase tenía 900 dólares', 'es', HOY);
    assert.deepEqual(a, b);
    assert.deepEqual(a, saldo('chase', 900, 'USD', '2026-12-18'));
  });
});
