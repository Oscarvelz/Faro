import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerMeta } from './index.ts';
import type { ResultadoMeta } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const HOY = '2026-12-19';

function ok(
  frase: string,
  idioma: 'es' | 'en',
  esperado: ResultadoMeta,
  hoy?: string,
): void {
  const out = hoy === undefined ? leerMeta(frase, idioma) : leerMeta(frase, idioma, hoy);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal(Number.isFinite(out!.cantidad) && out!.cantidad >= 0, true, `cantidad inválida en «${frase}»`);
  assert.match(out!.moneda, /^[A-Z]{3}$/u);
}

function nulo(frase: string, idioma: 'es' | 'en' | string, hoy?: string): void {
  const out = hoy === undefined
    ? leerMeta(frase, idioma as 'es' | 'en')
    : leerMeta(frase, idioma as 'es' | 'en', hoy);
  assert.equal(out, null, `«${frase}» (${idioma}) debía ser null`);
}

const meta = (
  cantidad: number,
  moneda: string,
  sujeto: string | null,
  fecha: string | null,
): ResultadoMeta => ({ cantidad, moneda, sujeto, fecha });

describe('formas puras · español · sin plazo', () => {
  test('todos los marcadores, con y sin sujeto', () => {
    ok('Quiero ahorrar 500 dólares', 'es', meta(500, 'USD', null, null));
    ok('Yo quiero ahorrar 500 dólares', 'es', meta(500, 'USD', null, null));
    ok('Mi meta es ahorrar 500 dólares', 'es', meta(500, 'USD', null, null));
    ok('Quiero juntar 500 dólares', 'es', meta(500, 'USD', null, null));
    ok('Mi meta es juntar 500 dólares', 'es', meta(500, 'USD', null, null));
    ok('Quiero llegar a 1.000 dólares', 'es', meta(1000, 'USD', null, null));
    ok('Mi meta es llegar a 1.000 dólares', 'es', meta(1000, 'USD', null, null));
    ok('Quiero tener 500 dólares', 'es', meta(500, 'USD', null, null));
    ok('Mi meta es tener 500 dólares', 'es', meta(500, 'USD', null, null));
    ok('Mi meta es 5.000 dólares', 'es', meta(5000, 'USD', null, null));
    ok('Quiero ahorrar 500 dólares en Banpro', 'es', meta(500, 'USD', 'banpro', null));
    ok('Quiero ahorrar 500 dólares en la cuenta de ahorros', 'es', meta(500, 'USD', 'cuenta de ahorros', null));
    ok('Quiero ahorrar 1.000 dólares para el viaje', 'es', meta(1000, 'USD', 'viaje', null));
    ok('Quiero ahorrar 1.000 dólares para la casa', 'es', meta(1000, 'USD', 'casa', null));
    ok('Quiero ahorrar 500 dólares en la cuenta de Banpro', 'es', meta(500, 'USD', 'banpro', null));
  });

  test('cada marcador con plazo', () => {
    ok('Quiero ahorrar 500 dólares para diciembre', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Mi meta es ahorrar 500 dólares para diciembre', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Quiero juntar 500 dólares para diciembre', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Mi meta es juntar 500 dólares para diciembre', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Quiero llegar a 1.000 dólares para diciembre', 'es', meta(1000, 'USD', null, '2026-12-31'), HOY);
    ok('Mi meta es llegar a 1.000 dólares para diciembre', 'es', meta(1000, 'USD', null, '2026-12-31'), HOY);
    ok('Quiero tener 500 dólares para diciembre', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Mi meta es tener 500 dólares para diciembre', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Mi meta es 5.000 dólares para diciembre', 'es', meta(5000, 'USD', null, '2026-12-31'), HOY);
    ok('Quiero ahorrar 500 dólares en Banpro para diciembre', 'es', meta(500, 'USD', 'banpro', '2026-12-31'), HOY);
  });
});

describe('formas puras · inglés · sin plazo', () => {
  test('todos los marcadores, con y sin sujeto', () => {
    ok('I want to save 500 dollars', 'en', meta(500, 'USD', null, null));
    ok('My goal is to save 500 dollars', 'en', meta(500, 'USD', null, null));
    ok('I want to reach 1,000 dollars', 'en', meta(1000, 'USD', null, null));
    ok('My goal is to reach 1,000 dollars', 'en', meta(1000, 'USD', null, null));
    ok('I want to have 500 dollars', 'en', meta(500, 'USD', null, null));
    ok('My goal is to have 500 dollars', 'en', meta(500, 'USD', null, null));
    ok('My goal is 5,000 dollars', 'en', meta(5000, 'USD', null, null));
    ok('I want to save 500 dollars in Banpro', 'en', meta(500, 'USD', 'banpro', null));
    ok('I want to save 1,000 dollars for the trip', 'en', meta(1000, 'USD', 'trip', null));
    ok('I want to save 500 dollars in the savings account', 'en', meta(500, 'USD', 'savings account', null));
    ok('I want to save 850 córdobas', 'en', meta(850, 'NIO', null, null));
  });

  test('cada marcador con plazo', () => {
    ok('I want to save 500 dollars by December', 'en', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('My goal is to save 500 dollars by December', 'en', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('I want to reach 1,000 dollars by December', 'en', meta(1000, 'USD', null, '2026-12-31'), HOY);
    ok('My goal is to reach 1,000 dollars by December', 'en', meta(1000, 'USD', null, '2026-12-31'), HOY);
    ok('I want to have 500 dollars by December', 'en', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('My goal is to have 500 dollars by December', 'en', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('My goal is 5,000 dollars by December', 'en', meta(5000, 'USD', null, '2026-12-31'), HOY);
    ok('I want to save 500 dollars in Banpro by December', 'en', meta(500, 'USD', 'banpro', '2026-12-31'), HOY);
  });
});

describe('formas puras · baja a un objetivo', () => {
  test('español e inglés, cero y positivo', () => {
    ok('Mi meta es bajar la Visa a cero dólares', 'es', meta(0, 'USD', 'visa', null));
    ok('Quiero bajar la Visa a 0 dólares', 'es', meta(0, 'USD', 'visa', null));
    ok('Quiero llevar la Visa a cero dólares', 'es', meta(0, 'USD', 'visa', null));
    ok('Mi meta es llevar la Visa a 200 dólares', 'es', meta(200, 'USD', 'visa', null));
    ok('Quiero bajar mi tarjeta Visa a 100 dólares', 'es', meta(100, 'USD', 'visa', null));
    ok('My goal is to bring the Visa down to zero dollars', 'en', meta(0, 'USD', 'visa', null));
    ok('I want to bring the Visa to 0 dollars', 'en', meta(0, 'USD', 'visa', null));
    ok('My goal is to get the Visa down to 150 dollars', 'en', meta(150, 'USD', 'visa', null));
    ok('I want to get the Visa card to 0 dollars', 'en', meta(0, 'USD', 'visa', null));
  });
});

describe('plazos · mes nombrado', () => {
  test('español e inglés, con y sin año, ambos órdenes', () => {
    ok('Quiero ahorrar 500 dólares para diciembre', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Mi meta es 5.000 dólares para diciembre', 'es', meta(5000, 'USD', null, '2026-12-31'), HOY);
    ok('Para diciembre quiero ahorrar 1.000 dólares en Banpro', 'es', meta(1000, 'USD', 'banpro', '2026-12-31'), HOY);
    ok('Quiero ahorrar 500 dólares para marzo', 'es', meta(500, 'USD', null, '2027-03-31'), HOY);
    ok('Quiero ahorrar 500 dólares para diciembre de 2027', 'es', meta(500, 'USD', null, '2027-12-31'), HOY);
    ok('I want to save 500 dollars by December', 'en', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('By December, I want to save 1,000 dollars', 'en', meta(1000, 'USD', null, '2026-12-31'), HOY);
    ok('I want to save 500 dollars by March', 'en', meta(500, 'USD', null, '2027-03-31'), HOY);
    ok('I want to save 500 dollars by December 2027', 'en', meta(500, 'USD', null, '2027-12-31'), HOY);
    ok('I want to save 1,000 dollars for the trip by December', 'en', meta(1000, 'USD', 'trip', '2026-12-31'), HOY);
  });

  test('febrero bisiesto cierra el 29', () => {
    ok('Quiero ahorrar 500 dólares para febrero', 'es', meta(500, 'USD', null, '2024-02-29'), '2024-01-10');
    ok('I want to save 500 dollars by February', 'en', meta(500, 'USD', null, '2024-02-29'), '2024-01-10');
    ok('Quiero ahorrar 500 dólares para febrero', 'es', meta(500, 'USD', null, '2025-02-28'), '2025-01-10');
  });
});

describe('plazos · fecha nombrada', () => {
  test('con y sin año, vuelco y bisiesto', () => {
    ok('Quiero ahorrar 500 dólares en Banpro para el 15 de marzo', 'es', meta(500, 'USD', 'banpro', '2027-03-15'), HOY);
    ok('Quiero ahorrar 500 dólares para el 15 de marzo de 2027', 'es', meta(500, 'USD', null, '2027-03-15'), HOY);
    ok('Quiero ahorrar 500 dólares para el 25 de diciembre', 'es', meta(500, 'USD', null, '2026-12-25'), HOY);
    ok('I want to save 500 dollars by March 15', 'en', meta(500, 'USD', null, '2027-03-15'), HOY);
    ok('I want to save 500 dollars by March 15, 2027', 'en', meta(500, 'USD', null, '2027-03-15'), HOY);
    ok('I want to save 500 dollars by December 25', 'en', meta(500, 'USD', null, '2026-12-25'), HOY);
    ok('Quiero ahorrar 500 dólares para el 29 de febrero', 'es', meta(500, 'USD', null, '2024-02-29'), '2024-01-10');
  });
});

describe('plazos · relativas futuras', () => {
  test('mes, año, semana, mañana y cierres', () => {
    ok('Quiero ahorrar 500 dólares para el mes que viene', 'es', meta(500, 'USD', null, '2027-01-31'), HOY);
    ok('Quiero ahorrar 500 dólares para el próximo mes', 'es', meta(500, 'USD', null, '2027-01-31'), HOY);
    ok('I want to save 500 dollars by next month', 'en', meta(500, 'USD', null, '2027-01-31'), HOY);
    ok('Quiero ahorrar 500 dólares para el año que viene', 'es', meta(500, 'USD', null, '2027-12-31'), HOY);
    ok('Quiero ahorrar 500 dólares para el próximo año', 'es', meta(500, 'USD', null, '2027-12-31'), HOY);
    ok('I want to save 500 dollars by next year', 'en', meta(500, 'USD', null, '2027-12-31'), HOY);
    ok('Quiero ahorrar 500 dólares para fin de mes', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Quiero ahorrar 500 dólares para este mes', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('I want to save 500 dollars by the end of the month', 'en', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Quiero ahorrar 500 dólares para fin de año', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Quiero ahorrar 500 dólares para este año', 'es', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('I want to save 500 dollars by the end of the year', 'en', meta(500, 'USD', null, '2026-12-31'), HOY);
    ok('Quiero ahorrar 500 dólares para la próxima semana', 'es', meta(500, 'USD', null, '2026-12-27'), HOY);
    ok('Quiero ahorrar 500 dólares para la semana que viene', 'es', meta(500, 'USD', null, '2026-12-27'), HOY);
    ok('I want to save 500 dollars by next week', 'en', meta(500, 'USD', null, '2026-12-27'), HOY);
    ok('Quiero ahorrar 500 dólares para mañana', 'es', meta(500, 'USD', null, '2026-12-20'), HOY);
    ok('I want to save 500 dollars by tomorrow', 'en', meta(500, 'USD', null, '2026-12-20'), HOY);
  });
});

describe('órdenes de sujeto y plazo', () => {
  test('propósito + plazo y plazo al frente', () => {
    ok('Quiero ahorrar 1.000 dólares para el viaje para diciembre', 'es', meta(1000, 'USD', 'viaje', '2026-12-31'), HOY);
    ok('Quiero ahorrar 500 dólares en Banpro para el 15 de marzo', 'es', meta(500, 'USD', 'banpro', '2027-03-15'), HOY);
    ok('Para diciembre quiero ahorrar 1.000 dólares en Banpro', 'es', meta(1000, 'USD', 'banpro', '2026-12-31'), HOY);
    ok('I want to save 1,000 dollars for the trip by December', 'en', meta(1000, 'USD', 'trip', '2026-12-31'), HOY);
    ok('By December, I want to save 1,000 dollars in Banpro', 'en', meta(1000, 'USD', 'banpro', '2026-12-31'), HOY);
  });
});

describe('sin hoy y hoy inválido', () => {
  test('ancla sin hoy → null; hoy inválido → null', () => {
    nulo('Quiero ahorrar 500 dólares para diciembre', 'es');
    nulo('I want to save 500 dollars by December', 'en');
    nulo('I want to save 500 dollars by December 31', 'en');
    nulo('Quiero ahorrar 500 dólares para el 15 de marzo', 'es');
    nulo('Quiero ahorrar 500 dólares para diciembre de 2027', 'es');
    nulo('Quiero ahorrar 500 dólares para diciembre', 'es', '2026-02-30');
    nulo('Quiero ahorrar 500 dólares', 'es', '2026-02-30');
    nulo('I want to save 500 dollars by December', 'en', 'not-a-date');
    ok('Quiero ahorrar 500 dólares', 'es', meta(500, 'USD', null, null), HOY);
  });
});

describe('números hablados y separadores', () => {
  test('español · palabras, miles y decimales', () => {
    ok('Quiero ahorrar mil doscientos dólares', 'es', meta(1200, 'USD', null, null));
    ok('Quiero ahorrar 1.200,50 dólares', 'es', meta(1200.5, 'USD', null, null));
    ok('Quiero ahorrar 36,5 euros', 'es', meta(36.5, 'EUR', null, null));
    ok('Quiero ahorrar treinta y seis coma cinco dólares', 'es', meta(36.5, 'USD', null, null));
    ok('Quiero ahorrar un millón de dólares', 'es', meta(1_000_000, 'USD', null, null));
  });

  test('inglés · palabras, miles y point', () => {
    ok('I want to save one thousand two hundred dollars', 'en', meta(1200, 'USD', null, null));
    ok('I want to save 1,200.50 dollars', 'en', meta(1200.5, 'USD', null, null));
    ok('I want to save 36.5 euros', 'en', meta(36.5, 'EUR', null, null));
    ok('I want to save thirty six point five dollars', 'en', meta(36.5, 'USD', null, null));
    ok('I want to save one million dollars', 'en', meta(1_000_000, 'USD', null, null));
  });

  test('códigos ISO y millones hablados', () => {
    ok('Quiero ahorrar 300 USD', 'es', meta(300, 'USD', null, null));
    ok('I want to save 200 EUR', 'en', meta(200, 'EUR', null, null));
    ok('Quiero ahorrar dos millones de córdobas', 'es', meta(2_000_000, 'NIO', null, null));
  });
});

describe('censo de ambigüedad · cada clase → null', () => {
  test('1 · verbo de tenencia (frontera con grok/saldos/)', () => {
    nulo('La Chase tiene 1.200 dólares', 'es');
    nulo('En Banpro quedan 850 córdobas', 'es');
    nulo('Chase has 1,200 dollars', 'en');
  });

  test('2 · verbo de deuda (frontera con grok/deudas/)', () => {
    nulo('Debo 300 dólares en la Visa', 'es');
    nulo('Carlos me debe 300 dólares', 'es');
    nulo('I owe 200 dollars on the Visa', 'en');
  });

  test('3 · movimiento o programa (frontera con programa/movimiento)', () => {
    nulo('Voy a poner 100 dólares en Banpro el viernes', 'es');
    nulo('Voy a transferir 200 dólares el lunes', 'es');
    nulo("I'm going to deposit 100 dollars in Chase on Friday", 'en');
    nulo('Puse 100 dólares en la Chase', 'es');
    nulo('I deposited 100 dollars in Chase', 'en');
  });

  test('4 · plazo pasado respecto de hoy', () => {
    nulo('Quiero ahorrar 500 dólares para el mes pasado', 'es', HOY);
    nulo('Quiero ahorrar 500 dólares para ayer', 'es', HOY);
    nulo('I want to save 500 dollars by last month', 'en', HOY);
    nulo('I want to save 500 dollars by yesterday', 'en', HOY);
    nulo('Quiero ahorrar 500 dólares para el 5 de diciembre de 2025', 'es', HOY);
    nulo('Quiero ahorrar 500 dólares para el viernes', 'es', HOY);
    nulo('I want to save 500 dollars by Friday', 'en', HOY);
  });

  test('5 · plazo sin hoy o hoy inválido', () => {
    nulo('Quiero ahorrar 500 dólares para diciembre', 'es');
    nulo('I want to save 500 dollars by December 31', 'en');
    nulo('Quiero ahorrar 500 dólares para diciembre', 'es', '2026-02-30');
  });

  test('6 · meta sin cantidad', () => {
    nulo('Quiero ahorrar más', 'es');
    nulo('Mi meta es ahorrar más en Banpro', 'es');
    nulo('I want to save more', 'en');
    nulo('My goal is to save for the trip', 'en');
  });

  test('7 · falta la moneda', () => {
    nulo('Quiero ahorrar 500', 'es');
    nulo('Mi meta es llegar a 1.000 para diciembre', 'es', HOY);
    nulo('I want to save 500 by December', 'en', HOY);
    nulo('Mi meta es bajar la Visa a cero', 'es');
  });

  test('8 · dos metas, dos montos o dos plazos', () => {
    nulo('Quiero ahorrar 500 dólares para el viaje y 300 dólares para la casa', 'es');
    nulo('Quiero ahorrar 500 dólares para marzo y diciembre', 'es', HOY);
    nulo('I want to save 500 dollars and 200 euros', 'en');
  });

  test('9 · aproximaciones y rangos', () => {
    nulo('Quiero ahorrar como 500 dólares', 'es');
    nulo('Quiero juntar unos 1.000 dólares', 'es');
    nulo('I want to save about 500 dollars', 'en');
    nulo('Quiero ahorrar entre 500 y 1.000 dólares', 'es');
    nulo('Quiero ahorrar 500 o 600 dólares', 'es');
  });

  test('10 · cero de ahorro o cantidad negativa', () => {
    nulo('Quiero ahorrar 0 dólares', 'es');
    nulo('I want to save 0 dollars', 'en');
    nulo('Quiero ahorrar -500 dólares', 'es');
    nulo('I want to save -100 dollars', 'en');
    nulo('Quiero ahorrar cero dólares', 'es');
  });

  test('11 · moneda o símbolo ambiguo', () => {
    nulo('Quiero ahorrar 500 pesos', 'es');
    nulo('I want to save $500', 'en');
    nulo('Quiero ahorrar €300', 'es');
  });

  test('12 · horas, frecuencias, duraciones, cambios, residuo, cruce, vacío, idioma', () => {
    nulo('Quiero ahorrar 500 dólares cada mes', 'es');
    nulo('Quiero ahorrar 500 dólares a las 3 pm', 'es');
    nulo('Quiero ahorrar 500 dólares por dos semanas', 'es');
    nulo('Quiero ahorrar 1,000 dólares', 'es');
    nulo('I want to save 1.000 dollars', 'en');
    nulo('Quiero ahorrar 500 dólares porque sí', 'es');
    nulo('Quiero ahorrar 500 dollars', 'es');
    nulo('I want to save 500 dólares', 'en');
    nulo('', 'es');
    nulo('Quiero ahorrar 500 dólares', 'fr');
    nulo('Cambié 100 dólares por 3.650 córdobas', 'es');
  });
});

describe('bordes de números y monedas', () => {
  test('yuxtaposición inglesa 1–9 + decena redonda → null', () => {
    nulo('I want to save three sixty dollars', 'en');
    nulo('I want to save four eighty dollars', 'en');
  });

  test('separador cruzado adicional', () => {
    nulo('Quiero ahorrar 36.5 dólares', 'es');
    nulo('I want to save 36,5 dollars', 'en');
    nulo('Quiero ahorrar 3,650 córdobas', 'es');
    nulo('I want to save 3.650 córdobas', 'en');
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
      assert.equal(/Math\.random/.test(src), false, `${f} usa Math.random`);
      assert.equal(/writeFile|appendFile|createWriteStream/.test(src), false, `${f} escribe`);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    const a = leerMeta('Quiero ahorrar 500 dólares para diciembre', 'es', HOY);
    const b = leerMeta('Quiero ahorrar 500 dólares para diciembre', 'es', HOY);
    assert.deepEqual(a, b);
    assert.deepEqual(a, meta(500, 'USD', null, '2026-12-31'));
  });
});
