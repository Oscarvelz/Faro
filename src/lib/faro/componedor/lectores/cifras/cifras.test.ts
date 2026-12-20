import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerCifra } from './index.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function ok(fragmento: string, idioma: 'es' | 'en', valor: number, moneda?: string): void {
  const out = leerCifra(fragmento, idioma);
  assert.notEqual(out, null, `«${fragmento}» (${idioma}) debía leerse`);
  assert.equal(out!.valor, valor, `valor de «${fragmento}» (${idioma})`);
  if (moneda === undefined) {
    assert.equal('moneda' in out!, false, `«${fragmento}» no debía traer moneda`);
  } else {
    assert.equal(out!.moneda, moneda);
  }
  assert.equal(Object.is(out!.valor, -0), false, 'nunca -0');
}

function nulo(fragmento: string, idioma: 'es' | 'en' | string): void {
  assert.equal(leerCifra(fragmento, idioma as 'es' | 'en'), null, `«${fragmento}» (${idioma}) debía ser null`);
}

describe('dígitos · contrato de separadores', () => {
  test('enteros sin separador en ambos idiomas', () => {
    for (const idioma of ['es', 'en'] as const) {
      ok('150', idioma, 150);
      ok('1200', idioma, 1200);
      ok('0', idioma, 0);
      ok('7', idioma, 7);
    }
  });

  test('español: coma de miles y punto decimal (tabla de la casa)', () => {
    ok('2,400', 'es', 2400);
    ok('1,250', 'es', 1250);
    ok('1,250,000', 'es', 1250000);
    ok('12,345', 'es', 12345);
    ok('1,250.50', 'es', 1250.5);
    ok('1,200,000.50', 'es', 1200000.5);
    ok('142.35', 'es', 142.35);
    ok('3.5', 'es', 3.5);
    ok('50.25', 'es', 50.25);
    ok('1.20', 'es', 1.2);
    ok('142,35', 'es', 142.35);
    ok('3,5', 'es', 3.5);
    ok('50,25', 'es', 50.25);
    ok('0,5', 'es', 0.5);
    ok('2,400 dólares', 'es', 2400, 'USD');
    ok('142.35 dólares', 'es', 142.35, 'USD');
  });

  test('inglés: coma de miles y punto decimal', () => {
    ok('1,200', 'en', 1200);
    ok('1,200,000', 'en', 1200000);
    ok('12,345', 'en', 12345);
    ok('1,200.50', 'en', 1200.5);
    ok('1,200,000.50', 'en', 1200000.5);
    ok('50.25', 'en', 50.25);
    ok('1.200', 'en', 1.2);
    ok('0.5', 'en', 0.5);
  });

  test('español: el punto que agrupa de tres lee miles (tabla corregida)', () => {
    ok('2.400', 'es', 2400);
    ok('1.250', 'es', 1250);
    ok('11.700', 'es', 11700);
    ok('1.200.000', 'es', 1200000);
    ok('11.700 dólares', 'es', 11700, 'USD');
    nulo('3.1416', 'es');
    nulo('1.20.000', 'es');
  });

  test('español: la composición de los dos signos lee en los dos órdenes', () => {
    ok('2.400,50', 'es', 2400.5);
    ok('1.200,50', 'es', 1200.5);
    ok('1.200.000,50', 'es', 1200000.5);
    ok('2.400,5', 'es', 2400.5);
    ok('1,250.50', 'es', 1250.5);
    nulo('1.200,500', 'es');
    nulo('12,34.56', 'es');
    nulo('1.200,50', 'en');
  });

  test('agrupación inválida → null', () => {
    nulo('1.2000', 'es');
    nulo('50,25', 'en');
    nulo('1,20', 'en');
    nulo('1,2000', 'en');
    nulo('1,20,000', 'en');
    nulo('1.200,50', 'en');
  });

  test('signo menos en dígitos y nunca -0', () => {
    ok('-150', 'es', -150);
    ok('-150', 'en', -150);
    ok('-1,200.50', 'es', -1200.5);
    ok('-1,200.50', 'en', -1200.5);
    ok('-0', 'es', 0);
    ok('-0', 'en', 0);
    ok('-0,0', 'es', 0);
  });
});

describe('español · palabras', () => {
  test('cero a veintinueve y dictado sin tildes', () => {
    ok('cero', 'es', 0);
    ok('uno', 'es', 1);
    ok('un', 'es', 1);
    ok('una', 'es', 1);
    ok('quince', 'es', 15);
    ok('dieciseis', 'es', 16);
    ok('dieciséis', 'es', 16);
    ok('veinte', 'es', 20);
    ok('veintiuno', 'es', 21);
    ok('veintidos', 'es', 22);
    ok('veintidós', 'es', 22);
    ok('veintinueve', 'es', 29);
  });

  test('decenas con y, cienes y femeninos', () => {
    ok('treinta y uno', 'es', 31);
    ok('cuarenta y cinco', 'es', 45);
    ok('noventa y nueve', 'es', 99);
    ok('cien', 'es', 100);
    ok('ciento cincuenta', 'es', 150);
    ok('doscientos treinta y cuatro', 'es', 234);
    ok('doscientas', 'es', 200);
    ok('quinientos', 'es', 500);
    ok('quinientas', 'es', 500);
    ok('setecientos', 'es', 700);
    ok('novecientos', 'es', 900);
    ok('novecientas noventa y nueve', 'es', 999);
    nulo('treinta uno', 'es');
    nulo('cien cincuenta', 'es');
    nulo('ciento', 'es');
  });

  test('miles y millones', () => {
    ok('mil', 'es', 1000);
    ok('mil doscientos', 'es', 1200);
    ok('un mil', 'es', 1000);
    ok('cien mil', 'es', 100000);
    ok('ciento un mil', 'es', 101000);
    ok('cuarenta y cinco mil', 'es', 45000);
    ok('treinta y un mil', 'es', 31000);
    ok('veintiun mil', 'es', 21000);
    ok('doscientos cincuenta mil trescientos', 'es', 250300);
    ok('un millón', 'es', 1000000);
    ok('un millon', 'es', 1000000);
    ok('un millón doscientos mil', 'es', 1200000);
    ok('dos millones', 'es', 2000000);
    ok('millón y medio', 'es', 1500000);
    ok('millon y medio', 'es', 1500000);
    ok('un millón y medio', 'es', 1500000);
    ok('dos millones y medio', 'es', 2500000);
  });

  test('mayúsculas, espacios y puntuación de dictado', () => {
    ok('CIENTO CINCUENTA', 'es', 150);
    ok('  mil doscientos  ', 'es', 1200);
    ok('ciento cincuenta.', 'es', 150);
  });
});

describe('inglés · palabras', () => {
  test('cero a 99 con y sin guion', () => {
    ok('zero', 'en', 0);
    ok('fifty', 'en', 50);
    ok('twenty-five', 'en', 25);
    ok('twenty five', 'en', 25);
    ok('thirty-one', 'en', 31);
    ok('nineteen', 'en', 19);
  });

  test('cientos, miles y millones', () => {
    ok('a hundred and fifty', 'en', 150);
    ok('one hundred fifty', 'en', 150);
    ok('one hundred and fifty', 'en', 150);
    ok('three hundred fifty', 'en', 350);
    ok('two thousand five hundred', 'en', 2500);
    ok('forty-five thousand', 'en', 45000);
    ok('forty five thousand', 'en', 45000);
    ok('a thousand', 'en', 1000);
    ok('one thousand', 'en', 1000);
    ok('one million two hundred thousand', 'en', 1200000);
    ok('a million', 'en', 1000000);
    ok('a million and a half', 'en', 1500000);
    ok('one million and a half', 'en', 1500000);
    ok('two million and a half', 'en', 2500000);
    ok('one million', 'en', 1000000);
    ok('two million', 'en', 2000000);
    nulo('twenty and five', 'en');
  });

  test('mayúsculas y dictado', () => {
    ok('ONE HUNDRED FIFTY', 'en', 150);
    ok('  two thousand  ', 'en', 2000);
  });
});

describe('dinero con centavos', () => {
  test('español: entero + con + centavos inequívocos', () => {
    ok('diez con cincuenta', 'es', 10.5);
    ok('diez con cero cinco', 'es', 10.05);
    ok('diez con cero', 'es', 10);
    ok('diez con diez', 'es', 10.1);
    ok('diez con 50', 'es', 10.5);
    ok('diez con 05', 'es', 10.05);
    ok('20 con 25', 'es', 20.25);
    ok('ciento cincuenta con noventa y nueve', 'es', 150.99);
  });

  test('español: centavos ambiguos o fuera de rango → null', () => {
    nulo('diez con cinco', 'es');
    nulo('diez con uno', 'es');
    nulo('diez con 5', 'es');
    nulo('diez con cien', 'es');
    nulo('diez con ciento', 'es');
    nulo('diez con 100', 'es');
  });

  test('inglés: entero + centavos 10-99, salvo años', () => {
    ok('ten fifty', 'en', 10.5);
    ok('eleven fifty', 'en', 11.5);
    ok('ten thirty', 'en', 10.3);
    ok('ten oh five', 'en', 10.05);
    ok('ten zero five', 'en', 10.05);
    ok('forty fifty', 'en', 40.5);
  });

  test('inglés: 1–9 + decena redonda es ambiguo (cientos vs centavos) → null', () => {
    nulo('three sixty', 'en');
    nulo('four eighty', 'en');
    nulo('one twenty', 'en');
    nulo('five fifty', 'en');
    nulo('nine ninety', 'en');
    nulo('three thirty', 'en');
    nulo('minus three sixty', 'en');
    nulo('three sixty dollars', 'en');
    nulo('minus four eighty dollars', 'en');
    nulo('minus one twenty pesos', 'en');
    ok('ten fifty', 'en', 10.5);
    ok('eleven fifty', 'en', 11.5);
    ok('minus ten fifty dollars', 'en', -10.5, 'USD');
  });

  test('inglés: centavos de un dígito o año → null', () => {
    nulo('ten five', 'en');
    nulo('twenty twenty', 'en');
    nulo('nineteen fifty', 'en');
    nulo('twenty fifteen', 'en');
    nulo('ten hundred', 'en');
    nulo('mil millones', 'es');
    nulo('one billion', 'en');
    nulo('un billón', 'es');
  });
});

describe('moneda nombrada', () => {
  test('normalización USD y canónicos', () => {
    ok('ciento cincuenta dólares', 'es', 150, 'USD');
    ok('ciento cincuenta dolares', 'es', 150, 'USD');
    ok('un dólar', 'es', 1, 'USD');
    ok('un dolar', 'es', 1, 'USD');
    ok('two hundred dollars', 'en', 200, 'USD');
    ok('one dollar', 'en', 1, 'USD');
    ok('two hundred pesos', 'en', 200, 'pesos');
    ok('un peso', 'es', 1, 'pesos');
    ok('cincuenta euros', 'es', 50, 'euros');
    ok('one euro', 'en', 1, 'euros');
    ok('quinientos córdobas', 'es', 500, 'córdobas');
    ok('quinientos cordobas', 'es', 500, 'córdobas');
    ok('un cordoba', 'es', 1, 'córdobas');
    ok('150 dólares', 'es', 150, 'USD');
    ok('150 dollars', 'en', 150, 'USD');
    ok('doscientas pesos', 'es', 200, 'pesos');
    ok('minus ten fifty dollars', 'en', -10.5, 'USD');
  });

  test('sin moneda se omite la clave', () => {
    const out = leerCifra('150', 'es');
    assert.deepEqual(out, { valor: 150 });
    assert.equal(Object.prototype.hasOwnProperty.call(out, 'moneda'), false);
  });
});

describe('negativo inicial', () => {
  test('menos / minus / - solo al frente', () => {
    ok('menos 150', 'es', -150);
    ok('menos ciento cincuenta', 'es', -150);
    ok('menos cero', 'es', 0);
    ok('minus 150', 'en', -150);
    ok('minus one hundred', 'en', -100);
    ok('minus twenty-five', 'en', -25);
    ok('-1,200', 'es', -1200);
  });

  test('menos / minus / - fuera del frente → null', () => {
    nulo('diez menos cinco', 'es');
    nulo('ciento menos', 'es');
    nulo('menos menos cinco', 'es');
    nulo('ten minus five', 'en');
    nulo('minus minus five', 'en');
    nulo('150-', 'es');
    nulo('15-20', 'es');
  });
});

describe('censo de ambigüedad y no-cifras → null', () => {
  test('mitad ambigua bajo el millón', () => {
    nulo('dos mil y medio', 'es');
    nulo('mil y medio', 'es');
    nulo('two thousand and a half', 'en');
    nulo('a thousand and a half', 'en');
    nulo('one hundred and a half', 'en');
  });

  test('escalas repetidas o mal formadas', () => {
    nulo('mil mil', 'es');
    nulo('cien cien', 'es');
    nulo('million million', 'en');
    nulo('thousand thousand', 'en');
    nulo('ciento', 'es');
    nulo('hundred', 'en');
  });

  test('pares año / dos números', () => {
    nulo('veinte veinte', 'es');
    nulo('twenty twenty', 'en');
    nulo('ciento cincuenta y doscientos', 'es');
    nulo('fifty and sixty', 'en');
    nulo('10 20', 'es');
    nulo('10 20', 'en');
  });

  test('fechas, horas, fracciones, órdenes, vacío', () => {
    nulo('15 de marzo', 'es');
    nulo('March 15', 'en');
    nulo('las tres y media', 'es');
    nulo('three thirty pm', 'en');
    nulo('3:30', 'es');
    nulo('3:30', 'en');
    nulo('diez menos cinco', 'es');
    nulo('mitad de cien', 'es');
    nulo('suma cien', 'es');
    nulo('hello', 'en');
    nulo('hola', 'es');
    nulo('', 'es');
    nulo('   ', 'en');
    nulo('\t', 'es');
  });

  test('mezcla de lenguas y $ ambiguo', () => {
    nulo('ciento fifty', 'es');
    nulo('ciento fifty', 'en');
    nulo('cien dollars', 'es');
    nulo('cien dollars', 'en');
    nulo('one hundred dólares', 'en');
    nulo('one hundred dólares', 'es');
    nulo('150 dollars', 'es');
    nulo('150 dólares', 'en');
    nulo('$150', 'es');
    nulo('$150', 'en');
    nulo('150$', 'es');
    nulo('$', 'en');
  });

  test('no extrae una cifra de una frase', () => {
    nulo('tengo 150', 'es');
    nulo('about fifty', 'en');
    nulo('son ciento cincuenta dólares en total', 'es');
  });

  test('idioma inválido', () => {
    nulo('150', 'fr');
    nulo('150', 'ES');
    nulo('ciento', '');
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa Date ni Math.random ni escrituras', () => {
    const archivos = readdirSync(DIR).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'));
    assert.ok(archivos.length > 0);
    for (const nombre of archivos) {
      const src = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\b/.test(src), false, `${nombre} menciona Date`);
      assert.equal(/Math\.random/.test(src), false, `${nombre} menciona Math.random`);
      assert.equal(/\bwriteFile/.test(src), false, `${nombre} escribe archivos`);
      assert.equal(/\blocalStorage\b/.test(src), false, `${nombre} usa localStorage`);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    const a = leerCifra('un millón doscientos mil', 'es');
    const b = leerCifra('un millón doscientos mil', 'es');
    assert.deepEqual(a, b);
    const c = leerCifra('ten fifty', 'en');
    const d = leerCifra('ten fifty', 'en');
    assert.deepEqual(c, d);
  });
});
