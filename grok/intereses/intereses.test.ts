import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerInteres } from './index.ts';
import type { LecturaInteres } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(
  frase: string,
  idioma: 'es' | 'en',
  esperado: LecturaInteres,
): void {
  const out = leerInteres(frase, idioma);
  assert.notEqual(out, null, `«${frase}» (${idioma}) debía leerse`);
  assert.deepEqual(out, esperado, `«${frase}» (${idioma})`);
  assert.equal(Number.isFinite(out!.tasa) && out!.tasa >= 0, true, `tasa inválida en «${frase}»`);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(
    leerInteres(frase, idioma as 'es' | 'en'),
    null,
    `«${frase}» (${idioma}) debía ser null`,
  );
}

const tasa = (
  sujeto: string | null,
  valor: number,
  periodo: 'mes' | 'anio' | null,
): LecturaInteres => ({ sujeto, tasa: valor, periodo });

describe('anual y mensual · español', () => {
  test('formas de periodo anual y mensual', () => {
    ok('La Visa me cobra 24% anual', 'es', tasa('visa', 24, 'anio'));
    ok('el préstamo es al 3% mensual', 'es', tasa('prestamo', 3, 'mes'));
    ok('24% anuales', 'es', tasa(null, 24, 'anio'));
    ok('3% mensuales', 'es', tasa(null, 3, 'mes'));
    ok('al 24% al año', 'es', tasa(null, 24, 'anio'));
    ok('al 24% al ano', 'es', tasa(null, 24, 'anio'));
    ok('3% por mes', 'es', tasa(null, 3, 'mes'));
    ok('3% cada mes', 'es', tasa(null, 3, 'mes'));
    ok('3% mensualmente', 'es', tasa(null, 3, 'mes'));
    ok('3%/mes', 'es', tasa(null, 3, 'mes'));
    ok('24% por año', 'es', tasa(null, 24, 'anio'));
    ok('24% cada año', 'es', tasa(null, 24, 'anio'));
    ok('24% anualmente', 'es', tasa(null, 24, 'anio'));
    ok('24%/año', 'es', tasa(null, 24, 'anio'));
    ok('24% TEA', 'es', tasa(null, 24, 'anio'));
    ok('24% TNA', 'es', tasa(null, 24, 'anio'));
    ok('veinticuatro por ciento anual', 'es', tasa(null, 24, 'anio'));
    ok('tres porciento mensual', 'es', tasa(null, 3, 'mes'));
  });
});

describe('anual y mensual · inglés', () => {
  test('formas de periodo annual y monthly', () => {
    ok('my Visa charges 24% annual interest', 'en', tasa('visa', 24, 'anio'));
    ok('3% monthly', 'en', tasa(null, 3, 'mes'));
    ok('24% annually', 'en', tasa(null, 24, 'anio'));
    ok('24% yearly', 'en', tasa(null, 24, 'anio'));
    ok('3% per month', 'en', tasa(null, 3, 'mes'));
    ok('3% a month', 'en', tasa(null, 3, 'mes'));
    ok('3% each month', 'en', tasa(null, 3, 'mes'));
    ok('3% every month', 'en', tasa(null, 3, 'mes'));
    ok('3%/month', 'en', tasa(null, 3, 'mes'));
    ok('3%/mo', 'en', tasa(null, 3, 'mes'));
    ok('24% per year', 'en', tasa(null, 24, 'anio'));
    ok('24% a year', 'en', tasa(null, 24, 'anio'));
    ok('24% each year', 'en', tasa(null, 24, 'anio'));
    ok('24% every year', 'en', tasa(null, 24, 'anio'));
    ok('24%/year', 'en', tasa(null, 24, 'anio'));
    ok('24%/yr', 'en', tasa(null, 24, 'anio'));
    ok('24% APR', 'en', tasa(null, 24, 'anio'));
    ok('24% APY', 'en', tasa(null, 24, 'anio'));
    ok('twenty-four percent annual', 'en', tasa(null, 24, 'anio'));
    ok('three per cent monthly', 'en', tasa(null, 3, 'mes'));
  });
});

describe('periodo omitido', () => {
  test('sin marca de periodo → periodo null', () => {
    ok('la Visa me cobra 24%', 'es', tasa('visa', 24, null));
    ok('24% de interés', 'es', tasa(null, 24, null));
    ok('my Visa charges 24% interest', 'en', tasa('visa', 24, null));
    ok('24% interest', 'en', tasa(null, 24, null));
  });
});

describe('sujeto omitido', () => {
  test('sin sujeto nombrado → sujeto null', () => {
    ok('es al 3% mensual', 'es', tasa(null, 3, 'mes'));
    ok('al 24% anual', 'es', tasa(null, 24, 'anio'));
    ok("it's 3% monthly", 'en', tasa(null, 3, 'mes'));
    ok('24% APR', 'en', tasa(null, 24, 'anio'));
  });
});

describe('normalización de sujeto', () => {
  test('artículos, posesivos y pliegue ASCII', () => {
    ok('La Visa me cobra 24% anual', 'es', tasa('visa', 24, 'anio'));
    ok('mi tarjeta Visa cobra 24% anual', 'es', tasa('visa', 24, 'anio'));
    ok('el préstamo es al 3% mensual', 'es', tasa('prestamo', 3, 'mes'));
    ok('my Visa charges 24% interest', 'en', tasa('visa', 24, null));
    ok('our Amex charges 18% APR', 'en', tasa('amex', 18, 'anio'));
    ok('their loan is at 5% monthly', 'en', tasa('loan', 5, 'mes'));
    ok('la tarjeta de credito cobra 24% anual', 'es', tasa('tarjeta de credito', 24, 'anio'));
    ok('I pay 24% interest on my Visa', 'en', tasa('visa', 24, null));
    ok('un 3% mensual', 'es', tasa(null, 3, 'mes'));
  });
});

describe('decimales y números hablados', () => {
  test('español · punto, coma y palabras', () => {
    ok('3.5% mensual', 'es', tasa(null, 3.5, 'mes'));
    ok('3,5% mensual', 'es', tasa(null, 3.5, 'mes'));
    ok('0.75% anual', 'es', tasa(null, 0.75, 'anio'));
    ok('0,75% anual', 'es', tasa(null, 0.75, 'anio'));
    ok('dos punto cinco por ciento anual', 'es', tasa(null, 2.5, 'anio'));
    ok('dos coma cinco por ciento mensual', 'es', tasa(null, 2.5, 'mes'));
    ok('tres por ciento de interés', 'es', tasa(null, 3, null));
  });

  test('inglés · punto y palabras', () => {
    ok('3.5% monthly', 'en', tasa(null, 3.5, 'mes'));
    ok('0.75% APR', 'en', tasa(null, 0.75, 'anio'));
    ok('two point five percent annual', 'en', tasa(null, 2.5, 'anio'));
    ok('three percent interest', 'en', tasa(null, 3, null));
    nulo('3,5% monthly', 'en');
  });
});

describe('cero y negativos', () => {
  test('0% con contexto es tasa válida', () => {
    ok('0% anual', 'es', tasa(null, 0, 'anio'));
    ok('0% de interés', 'es', tasa(null, 0, null));
    ok('0% APR', 'en', tasa(null, 0, 'anio'));
    ok('0% interest', 'en', tasa(null, 0, null));
  });

  test('tasas negativas → null', () => {
    nulo('-3%', 'es');
    nulo('-3% anual', 'es');
    nulo('-3% monthly', 'en');
    nulo('menos 3% anual', 'es');
  });
});

describe('interés sin cifra', () => {
  test('interés sin número → null', () => {
    nulo('me cobra mucho interés', 'es');
    nulo('tiene intereses altos', 'es');
    nulo('sin intereses', 'es');
    nulo('charges a lot of interest', 'en');
    nulo('interest-free', 'en');
    nulo('interest free', 'en');
  });
});

describe('interés no financiero', () => {
  test('curiosidad o interés personal → null', () => {
    nulo('no tengo interés en eso', 'es');
    nulo('perdí el interés', 'es');
    nulo('me interesa mucho', 'es');
    nulo('I have no interest in that', 'en');
    nulo('lost interest', 'en');
    nulo('sounds interesting', 'en');
  });
});

describe('porcentajes que no son interés', () => {
  test('descuentos, metas, propinas, impuestos, inflación y cifras desnudas → null', () => {
    nulo('20% de descuento en la tienda', 'es');
    nulo('15% de rebaja', 'es');
    nulo('20% discount at the store', 'en');
    nulo('30% off', 'en');
    nulo('ya ahorré el 50%', 'es');
    nulo('llevo el 80% de mi meta', 'es');
    nulo('I already saved 50%', 'en');
    nulo('75% of my goal', 'en');
    nulo('dejé 15% de propina', 'es');
    nulo('18% tip', 'en');
    nulo('15% de IVA', 'es');
    nulo('10% de comisión', 'es');
    nulo('5% de inflación anual', 'es');
    nulo('8% sales tax', 'en');
    nulo('2% cashback', 'en');
    nulo('5% annual inflation', 'en');
    nulo('batería al 20%', 'es');
    nulo('20%', 'es');
    nulo('el 50%', 'es');
    nulo('subió 10%', 'es');
    nulo('20%', 'en');
  });
});

describe('importe monetario de interés', () => {
  test('cantidad de dinero de interés → null', () => {
    nulo('24 dólares de interés al mes', 'es');
    nulo('pago $24 de intereses mensuales', 'es');
    nulo('500 córdobas de interés', 'es');
    nulo('$50 in interest per month', 'en');
    nulo('24 dollars of interest monthly', 'en');
  });
});

describe('periodos no soportados y contradicción', () => {
  test('otro periodo o mensual + anual → null', () => {
    nulo('3% diario', 'es');
    nulo('3% al día', 'es');
    nulo('3% semanal', 'es');
    nulo('3% a la semana', 'es');
    nulo('3% quincenal', 'es');
    nulo('3% trimestral', 'es');
    nulo('3% semestral', 'es');
    nulo('3% daily', 'en');
    nulo('3% weekly', 'en');
    nulo('3% biweekly', 'en');
    nulo('3% quarterly', 'en');
    nulo('3% semiannual', 'en');
    nulo('3% mensual anual', 'es');
    nulo('3% monthly annual', 'en');
  });
});

describe('varias tasas o rangos', () => {
  test('más de una tasa o un rango → null', () => {
    nulo('entre 18% y 24% anual', 'es');
    nulo('3% to 5% monthly', 'en');
    nulo('la Visa 24% anual y la Amex 28% anual', 'es');
  });
});

describe('separación estricta de lengua', () => {
  test('clave del otro idioma → null', () => {
    nulo('24% anual', 'en');
    nulo('3% monthly', 'es');
    nulo('24% de interés', 'en');
    nulo('24% interest', 'es');
    nulo('three percent', 'es');
    nulo('tres por ciento', 'en');
    nulo('24% APR', 'es');
    nulo('24% TEA', 'en');
  });

  test('idioma inválido, vacío o marca ausente → null', () => {
    nulo('24% anual', 'fr');
    nulo('', 'es');
    nulo('la Visa me cobra 24', 'es');
    nulo('my Visa charges 24', 'en');
  });
});

describe('toque · periodo anual inglés a year / per year / per annum', () => {
  test('a year, per year y per annum con % y percent, entero y decimal', () => {
    ok('24% a year', 'en', tasa(null, 24, 'anio'));
    ok('24 percent a year', 'en', tasa(null, 24, 'anio'));
    ok('3.5% a year', 'en', tasa(null, 3.5, 'anio'));
    ok('3.5 percent a year', 'en', tasa(null, 3.5, 'anio'));
    ok('24% per year', 'en', tasa(null, 24, 'anio'));
    ok('24 percent per year', 'en', tasa(null, 24, 'anio'));
    ok('3.5% per year', 'en', tasa(null, 3.5, 'anio'));
    ok('3.5 percent per year', 'en', tasa(null, 3.5, 'anio'));
    ok('24% per annum', 'en', tasa(null, 24, 'anio'));
    ok('24 percent per annum', 'en', tasa(null, 24, 'anio'));
    ok('18.5% per annum', 'en', tasa(null, 18.5, 'anio'));
    ok('18.5 percent per annum', 'en', tasa(null, 18.5, 'anio'));
  });

  test('con sujeto · per annum no se filtra al sujeto', () => {
    ok('my Visa charges 24% per year', 'en', tasa('visa', 24, 'anio'));
    ok('my Visa charges 24% a year', 'en', tasa('visa', 24, 'anio'));
    ok('my Visa charges 3.5 percent per year', 'en', tasa('visa', 3.5, 'anio'));
    ok('my card charges 24% per annum', 'en', tasa('card', 24, 'anio'));
    ok('my card charges 18% per annum', 'en', tasa('card', 18, 'anio'));
    ok('my card charges 18.5 percent per annum', 'en', tasa('card', 18.5, 'anio'));
    ok('the card charges 18% a year', 'en', tasa('card', 18, 'anio'));
    ok('my card charges 18% per year', 'en', tasa('card', 18, 'anio'));
  });
});

describe('toque · artículo colgante en sujeto español', () => {
  test('el artículo delante de la cifra no entra en sujeto', () => {
    ok('La Visa cobra el 24 por ciento al año', 'es', tasa('visa', 24, 'anio'));
    ok('La Visa cobra el 24% al año', 'es', tasa('visa', 24, 'anio'));
    ok('Visa cobra el 24 por ciento anual', 'es', tasa('visa', 24, 'anio'));
    ok('el préstamo cobra el 3 por ciento mensual', 'es', tasa('prestamo', 3, 'mes'));
    ok('la tarjeta de credito cobra el 24% anual', 'es', tasa('tarjeta de credito', 24, 'anio'));
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa reloj, azar ni escrituras', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    assert.ok(files.length > 0, 'no hay archivos de lectura');
    const prohibido = new RegExp(
      ['\\bDa' + 'te\\b', '\\bIn' + 'tl\\b', '\\bTem' + 'poral\\b', '\\bperfor' + 'mance\\b', 'Math\\.ran' + 'dom', 'writeFile', 'appendFile', 'createWriteStream'].join('|'),
    );
    for (const f of files) {
      const src = readFileSync(join(DIR, f), 'utf8');
      assert.equal(prohibido.test(src), false, `${f} usa reloj, azar o escritura`);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    const a = leerInteres('La Visa me cobra 24% anual', 'es');
    const b = leerInteres('La Visa me cobra 24% anual', 'es');
    assert.deepEqual(a, b);
    assert.deepEqual(a, tasa('visa', 24, 'anio'));
    const c = leerInteres('my Visa charges 24% interest', 'en');
    const d = leerInteres('my Visa charges 24% interest', 'en');
    assert.deepEqual(c, d);
  });
});
