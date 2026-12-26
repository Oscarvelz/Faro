import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerProgramaRecurrente } from './index.ts';
import type { ProgramaRecurrenteLeido } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const HOY = '2026-12-19';

function ok(
  frase: string,
  idioma: 'es' | 'en',
  esperado: ProgramaRecurrenteLeido,
  hoy?: string,
): void {
  const out = hoy === undefined
    ? leerProgramaRecurrente(frase, idioma)
    : leerProgramaRecurrente(frase, idioma, hoy);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal(Number.isFinite(out!.cantidad) && out!.cantidad > 0, true, `cantidad inválida en «${frase}»`);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
  assert.equal(typeof out!.sujeto === 'string' && out!.sujeto.length > 0, true);
}

function nulo(frase: string, idioma: 'es' | 'en' | string, hoy?: string): void {
  const out = hoy === undefined
    ? leerProgramaRecurrente(frase, idioma as 'es' | 'en')
    : leerProgramaRecurrente(frase, idioma as 'es' | 'en', hoy);
  assert.equal(out, null, `«${frase}» (${idioma}) debía ser null`);
}

const prog = (
  sujeto: string,
  cantidad: number,
  moneda: string,
  unidad: ProgramaRecurrenteLeido['ritmo']['unidad'],
  cada: number,
  ancla: ProgramaRecurrenteLeido['ancla'],
): ProgramaRecurrenteLeido => ({
  sujeto,
  cantidad,
  moneda,
  ritmo: { unidad, cada },
  ancla,
});

describe('mensual con día', () => {
  test('español e inglés', () => {
    ok(
      'pago la Visa el 15 de cada mes, 200 dólares',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'dia_mes', dia: 15 }),
    );
    ok(
      'I pay Visa 200 USD on the 15th of every month',
      'en',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'dia_mes', dia: 15 }),
    );
    ok(
      'pago la Visa los días 15 de cada mes, 200 dólares',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'dia_mes', dia: 15 }),
    );
  });
});

describe('semanal con día de semana', () => {
  test('español e inglés', () => {
    ok(
      'cada viernes pongo 50 dólares en Banpro',
      'es',
      prog('banpro', 50, 'USD', 'semana', 1, { tipo: 'dia_semana', dia: 'viernes' }),
    );
    ok(
      'every Friday I put 50 dollars into Banpro',
      'en',
      prog('banpro', 50, 'USD', 'semana', 1, { tipo: 'dia_semana', dia: 'viernes' }),
    );
    ok(
      'todos los lunes abono 80 dólares a Carlos',
      'es',
      prog('carlos', 80, 'USD', 'semana', 1, { tipo: 'dia_semana', dia: 'lunes' }),
    );
    ok(
      'cada dos viernes pongo 50 dólares en Banpro',
      'es',
      prog('banpro', 50, 'USD', 'semana', 2, { tipo: 'dia_semana', dia: 'viernes' }),
    );
    ok(
      'every two Fridays I put 50 dollars into Banpro',
      'en',
      prog('banpro', 50, 'USD', 'semana', 2, { tipo: 'dia_semana', dia: 'viernes' }),
    );
  });
});

describe('quincenal y cada dos semanas', () => {
  test('cada quince días, quincenal, cada dos semanas, biweekly', () => {
    ok(
      'pago 150 dólares a Carlos cada quince días',
      'es',
      prog('carlos', 150, 'USD', 'dia', 15, null),
    );
    ok(
      'pago 150 dólares a Carlos cada 15 días',
      'es',
      prog('carlos', 150, 'USD', 'dia', 15, null),
    );
    ok(
      'pago 150 dólares a Carlos quincenal',
      'es',
      prog('carlos', 150, 'USD', 'dia', 15, null),
    );
    ok(
      'pago 150 dólares a Carlos quincenalmente',
      'es',
      prog('carlos', 150, 'USD', 'dia', 15, null),
    );
    ok(
      'pago 150 dólares a Carlos cada dos semanas',
      'es',
      prog('carlos', 150, 'USD', 'semana', 2, null),
    );
    ok(
      'pago 150 dólares a Carlos cada 2 semanas',
      'es',
      prog('carlos', 150, 'USD', 'semana', 2, null),
    );
    ok(
      'I pay Carlos 150 USD every fifteen days',
      'en',
      prog('carlos', 150, 'USD', 'dia', 15, null),
    );
    ok(
      'I pay Carlos 150 USD every 15 days',
      'en',
      prog('carlos', 150, 'USD', 'dia', 15, null),
    );
    ok(
      'I pay Carlos 150 USD every two weeks',
      'en',
      prog('carlos', 150, 'USD', 'semana', 2, null),
    );
    ok(
      'I pay Carlos 150 USD every 2 weeks',
      'en',
      prog('carlos', 150, 'USD', 'semana', 2, null),
    );
    ok(
      'I pay Carlos 150 USD biweekly',
      'en',
      prog('carlos', 150, 'USD', 'semana', 2, null),
    );
  });
});

describe('mensual sin día · juicio ancla null', () => {
  test('el compromiso queda completo con ancla null', () => {
    ok(
      'cada mes pago 200 dólares a la Visa',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, null),
    );
    ok(
      'I pay Visa 200 USD every month',
      'en',
      prog('visa', 200, 'USD', 'mes', 1, null),
    );
    ok(
      'pago 200 dólares a la Visa al mes',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, null),
    );
    ok(
      'I pay Visa 200 USD a month',
      'en',
      prog('visa', 200, 'USD', 'mes', 1, null),
    );
  });
});

describe('ritmos declarados restantes', () => {
  test('diario, semanal, N meses, anual y verbos', () => {
    ok('pago 10 dólares a Carlos todos los días', 'es', prog('carlos', 10, 'USD', 'dia', 1, null));
    ok('pago 10 dólares a Carlos cada día', 'es', prog('carlos', 10, 'USD', 'dia', 1, null));
    ok('pago 10 dólares a Carlos diariamente', 'es', prog('carlos', 10, 'USD', 'dia', 1, null));
    ok('I pay Carlos 10 USD every day', 'en', prog('carlos', 10, 'USD', 'dia', 1, null));
    ok('I pay Carlos 10 USD daily', 'en', prog('carlos', 10, 'USD', 'dia', 1, null));
    ok('pago 10 dólares a Carlos cada semana', 'es', prog('carlos', 10, 'USD', 'semana', 1, null));
    ok('I pay Carlos 10 USD weekly', 'en', prog('carlos', 10, 'USD', 'semana', 1, null));
    ok('pago 10 dólares a Carlos cada 3 días', 'es', prog('carlos', 10, 'USD', 'dia', 3, null));
    ok('I pay Carlos 10 USD every 3 days', 'en', prog('carlos', 10, 'USD', 'dia', 3, null));
    ok('pago 10 dólares a Carlos cada 2 meses', 'es', prog('carlos', 10, 'USD', 'mes', 2, null));
    ok('pago 10 dólares a Carlos bimestral', 'es', prog('carlos', 10, 'USD', 'mes', 2, null));
    ok('pago 10 dólares a Carlos trimestral', 'es', prog('carlos', 10, 'USD', 'mes', 3, null));
    ok('pago 10 dólares a Carlos semestral', 'es', prog('carlos', 10, 'USD', 'mes', 6, null));
    ok('I pay Carlos 10 USD every 3 months', 'en', prog('carlos', 10, 'USD', 'mes', 3, null));
    ok('I pay Carlos 10 USD quarterly', 'en', prog('carlos', 10, 'USD', 'mes', 3, null));
    ok('pago 10 dólares a Carlos cada año', 'es', prog('carlos', 10, 'USD', 'anio', 1, null));
    ok('pago 10 dólares a Carlos anualmente', 'es', prog('carlos', 10, 'USD', 'anio', 1, null));
    ok('I pay Carlos 10 USD every year', 'en', prog('carlos', 10, 'USD', 'anio', 1, null));
    ok('I pay Carlos 10 USD annually', 'en', prog('carlos', 10, 'USD', 'anio', 1, null));
    ok('yo pago 200 dólares a la Visa cada mes', 'es', prog('visa', 200, 'USD', 'mes', 1, null));
    ok('transfiero 200 dólares a Banpro cada mes', 'es', prog('banpro', 200, 'USD', 'mes', 1, null));
    ok('deposito 200 dólares en Banpro cada mes', 'es', prog('banpro', 200, 'USD', 'mes', 1, null));
    ok('envio 200 dólares a Carlos cada mes', 'es', prog('carlos', 200, 'USD', 'mes', 1, null));
    ok('mando 200 dólares a Carlos cada mes', 'es', prog('carlos', 200, 'USD', 'mes', 1, null));
    ok('paso 200 dólares a Banpro cada mes', 'es', prog('banpro', 200, 'USD', 'mes', 1, null));
    ok('ahorro 200 dólares en Banpro cada mes', 'es', prog('banpro', 200, 'USD', 'mes', 1, null));
    ok('I transfer 200 USD to Banpro every month', 'en', prog('banpro', 200, 'USD', 'mes', 1, null));
    ok('I deposit 200 USD into Banpro every month', 'en', prog('banpro', 200, 'USD', 'mes', 1, null));
    ok('I send 200 USD to Carlos every month', 'en', prog('carlos', 200, 'USD', 'mes', 1, null));
    ok('I save 200 USD in Banpro every month', 'en', prog('banpro', 200, 'USD', 'mes', 1, null));
    ok('I move 200 USD to Banpro every month', 'en', prog('banpro', 200, 'USD', 'mes', 1, null));
  });
});

describe('sujeto · prefijo genérico y bordes', () => {
  test('conserva cuenta/tarjeta y recorta artículos', () => {
    ok(
      'pongo 50 dólares en la cuenta Chase cada mes',
      'es',
      prog('cuenta chase', 50, 'USD', 'mes', 1, null),
    );
    ok(
      'pago 200 dólares a la tarjeta Visa cada mes',
      'es',
      prog('tarjeta visa', 200, 'USD', 'mes', 1, null),
    );
    ok(
      'I put 50 dollars into the Chase account every month',
      'en',
      prog('chase account', 50, 'USD', 'mes', 1, null),
    );
    ok(
      'I pay 200 USD to the Visa card every month',
      'en',
      prog('visa card', 200, 'USD', 'mes', 1, null),
    );
  });
});

describe('fecha de inicio completa sin hoy', () => {
  test('ISO y fecha nombrada con año se resuelven solas', () => {
    ok(
      'cada mes pago 200 dólares a la Visa desde el 2027-01-15',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2027-01-15' }),
    );
    ok(
      'cada mes pago 200 dólares a la Visa desde el 15 de enero de 2027',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2027-01-15' }),
    );
    ok(
      'cada mes pago 200 dólares a la Visa a partir del 15 de enero de 2027',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2027-01-15' }),
    );
    ok(
      'I pay Visa 200 USD every month starting January 15, 2027',
      'en',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2027-01-15' }),
    );
    ok(
      'I pay Visa 200 USD every month starting 2027-01-15',
      'en',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2027-01-15' }),
    );
  });
});

describe('fecha de inicio relativa o parcial', () => {
  test('con hoy se resuelve; sin hoy sale null', () => {
    ok(
      'cada mes pago 200 dólares a la Visa desde hoy',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2026-12-19' }),
      HOY,
    );
    ok(
      'cada mes pago 200 dólares a la Visa desde mañana',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2026-12-20' }),
      HOY,
    );
    ok(
      'cada semana pongo 50 dólares en Banpro desde el próximo lunes',
      'es',
      prog('banpro', 50, 'USD', 'semana', 1, { tipo: 'fecha_inicio', fecha: '2026-12-21' }),
      HOY,
    );
    ok(
      'cada mes pago 200 dólares a la Visa a partir de la próxima semana',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2026-12-21' }),
      HOY,
    );
    ok(
      'cada mes pago 200 dólares a la Visa desde el 15 de marzo',
      'es',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2027-03-15' }),
      HOY,
    );
    ok(
      'I pay Visa 200 USD every month starting today',
      'en',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2026-12-19' }),
      HOY,
    );
    ok(
      'I pay Visa 200 USD every month starting tomorrow',
      'en',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2026-12-20' }),
      HOY,
    );
    ok(
      'I pay Visa 200 USD every month starting next Monday',
      'en',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2026-12-21' }),
      HOY,
    );
    ok(
      'I pay Visa 200 USD every month starting March 15',
      'en',
      prog('visa', 200, 'USD', 'mes', 1, { tipo: 'fecha_inicio', fecha: '2027-03-15' }),
      HOY,
    );

    nulo('cada mes pago 200 dólares a la Visa desde mañana', 'es');
    nulo('cada semana pongo 50 dólares en Banpro desde el próximo lunes', 'es');
    nulo('cada mes pago 200 dólares a la Visa desde el 15 de marzo', 'es');
    nulo('I pay Visa 200 USD every month starting tomorrow', 'en');
    nulo('cada mes pago 200 dólares a la Visa desde hoy', 'es', '2026-02-30');
  });
});

describe('cercas · programa de una sola vez', () => {
  test('sin marca de ritmo → null', () => {
    nulo('pago la Visa el viernes, 200 dólares', 'es');
    nulo('pago la Visa el 15, 200 dólares', 'es');
    nulo('I pay Visa 200 USD on Friday', 'en');
  });
});

describe('cercas · pasado', () => {
  test('hecho ya ocurrido → null', () => {
    nulo('pagué la Visa el 15, 200 dólares', 'es');
    nulo('pagué la Visa cada mes, 200 dólares', 'es');
    nulo('puse 50 dólares en Banpro el viernes', 'es');
    nulo('I paid Visa 200 USD on the 15th', 'en');
    nulo('I paid Visa 200 USD every month', 'en');
  });
});

describe('cercas · meta con ritmo', () => {
  test('frontera contra grok/metas/ → null', () => {
    nulo('quiero ahorrar 500 dólares al mes', 'es');
    nulo('mi meta es ahorrar 500 dólares cada mes', 'es');
    nulo('quiero poner 200 dólares al mes en Banpro', 'es');
    nulo('I want to save 500 USD a month', 'en');
    nulo('my goal is to save 500 USD every month', 'en');
  });
});

describe('cercas · moneda ambigua o ausente', () => {
  test('$ desnudo, pesos sin país y cifra sin moneda → null', () => {
    nulo('cada mes pago $200 a la Visa', 'es');
    nulo('cada mes pago 200 pesos a la Visa', 'es');
    nulo('cada mes pago 200 a la Visa', 'es');
    nulo('I pay Visa $200 every month', 'en');
    nulo('I pay Visa 200 pesos every month', 'en');
    nulo('I pay Visa 200 every month', 'en');
  });
});

describe('cercas · sujeto, cantidad, fechas y anclas', () => {
  test('sin sujeto, genérico, sin cantidad, dos cantidades, aproximaciones, fechas inválidas, doble ancla', () => {
    nulo('pago la Visa cada mes', 'es');
    nulo('cada viernes pongo 50 dólares', 'es');
    nulo('pago la Visa 200 dólares', 'es');
    nulo('cada mes pago 200 dólares a la cuenta', 'es');
    nulo('cada mes pago 200 dólares a la tarjeta', 'es');
    nulo('cada mes pago 200 dólares al banco', 'es');
    nulo('cada mes pago 200 dólares a mi cuenta', 'es');
    nulo('I pay 200 USD every month to the account', 'en');
    nulo('cada mes pago 200 dólares y 50 dólares a la Visa', 'es');
    nulo('cada mes pago como 200 dólares a la Visa', 'es');
    nulo('cada mes pago unos 200 dólares a la Visa', 'es');
    nulo('I pay Visa about 200 USD every month', 'en');
    nulo('cada mes pago 0 dólares a la Visa', 'es');
    nulo('cada mes pago -200 dólares a la Visa', 'es');
    nulo('cada mes pago 200 dólares a la Visa desde el 30 de febrero de 2027', 'es');
    nulo('I pay Visa 200 USD every month starting February 30, 2027', 'en');
    nulo('pago la Visa el 32 de cada mes, 200 dólares', 'es');
    nulo('pago la Visa el 0 de cada mes, 200 dólares', 'es');
    nulo('pago la Visa el 15 y el 30 de cada mes, 200 dólares', 'es');
    nulo('cada lunes y viernes pongo 50 dólares en Banpro', 'es');
    nulo('every Monday and Friday I put 50 dollars into Banpro', 'en');
  });
});

describe('cercas · fronteras de otros lectores', () => {
  test('saldos, deudas y transferencias en pasado → null', () => {
    nulo('la Visa tiene 200 dólares cada mes', 'es');
    nulo('debo 200 dólares a Carlos cada mes', 'es');
    nulo('pasé 200 dólares de Chase a Banpro cada mes', 'es');
    nulo('Chase has 200 USD every month', 'en');
    nulo('I owe Carlos 200 USD every month', 'en');
    nulo('I moved 200 USD from Chase to Banpro every month', 'en');
  });
});

describe('idioma estricto, vacío y bordes', () => {
  test('no mezcla verbos ni marcas; vacío e idioma inválido → null', () => {
    nulo('I pay Visa 200 USD every month', 'es');
    nulo('cada mes pago 200 dólares a la Visa', 'en');
    nulo('I pay Visa 200 dólares every month', 'en');
    nulo('cada mes pago 200 dollars a la Visa', 'es');
    nulo('', 'es');
    nulo('cada mes pago 200 dólares a la Visa', 'fr');
    nulo('cada mes pago 1,200 dólares a la Visa', 'es');
    nulo('I pay Visa 1.200 USD every month', 'en');
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa Date, Intl, Temporal, performance, Math.random ni escrituras', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    assert.ok(files.length > 0, 'no hay archivos de lectura');
    const prohibido = /\bDate\b|\bIntl\b|\bTemporal\b|\bperformance\b|Math\.random|writeFile|appendFile|createWriteStream/;
    for (const f of files) {
      const src = readFileSync(join(DIR, f), 'utf8');
      assert.equal(prohibido.test(src), false, `${f} usa reloj, azar o escritura`);
      assert.equal(/\bDate\b/.test(src), false, `${f} usa Date`);
      assert.equal(/\bIntl\b/.test(src), false, `${f} usa Intl`);
      assert.equal(/\bTemporal\b/.test(src), false, `${f} usa Temporal`);
      assert.equal(/\bperformance\b/.test(src), false, `${f} usa performance`);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    const a = leerProgramaRecurrente('cada mes pago 200 dólares a la Visa', 'es');
    const b = leerProgramaRecurrente('cada mes pago 200 dólares a la Visa', 'es');
    assert.deepEqual(a, b);
    assert.deepEqual(a, prog('visa', 200, 'USD', 'mes', 1, null));
  });
});
