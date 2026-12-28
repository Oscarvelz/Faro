// Las cercas del encargo: una sola operación, la división por cero como falta, el porcentaje sin base hacia su
// dueño, las faltas de operando, las cifras que no se leen, y que nada se asienta ni se escribe.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { calcular } from './calculadora.ts';
import { calculado, falta, noReconocida, sinSignos } from './ayuda-prueba.ts';
import type { DatoFaltante, Idioma, RazonNoReconocida } from './tipos.ts';

const conYSin = (q: string) => [...new Set([q, sinSignos(q)])];

describe('una sola operación por frase: la cadena sale con su motivo', () => {
  const casos: [string, Idioma, number][] = [
    ['¿Cuánto es el 15 por ciento de 2.300 más 50?', 'es', 2],
    ['¿Cuánto es 120 más 35 más 10?', 'es', 2],
    ['¿Cuánto es la mitad de 450 entre 3?', 'es', 2],
    ['¿Cuánto es 15 por 3 por 2 menos 1?', 'es', 3],
    ['What is 15 percent of 2,300 plus 50?', 'en', 2],
    ['What is 15 times 3 times 2?', 'en', 2],
    ['What is half of 450 minus 25?', 'en', 2],
  ];
  for (const [q, idioma, cuantas] of casos) {
    for (const v of conYSin(q)) {
      it(`«${v}»`, () => {
        const r = noReconocida(calcular(v, idioma));
        assert.equal(r.razon, 'cadena');
        assert.equal(r.dueno, 'quien_llama');
        assert.match(r.motivo, idioma === 'es' ? /no encadena; quien llama decide/ : /does not chain; the caller decides/);
        assert.match(r.motivo, new RegExp(`${cuantas} (operaciones|operations)`));
      });
    }
  }
});

describe('la división por cero sale como falta nombrada, nunca infinito ni cero', () => {
  const casos: [string, Idioma][] = [
    ['¿Cuánto es 100 entre 0?', 'es'],
    ['¿Cuánto es cien entre cero?', 'es'],
    ['¿Cuánto es 0 entre 0?', 'es'],
    ['¿Cuánto es 2.300 dividido entre 0,00?', 'es'],
    ['What is 100 divided by 0?', 'en'],
    ['What is one hundred divided by zero?', 'en'],
  ];
  for (const [q, idioma] of casos) {
    for (const v of conYSin(q)) {
      it(`«${v}»`, () => {
        const r = falta(calcular(v, idioma));
        assert.equal(r.operacion, 'division');
        assert.equal(r.faltante, 'divisor_distinto_de_cero');
        assert.ok(!('resultado' in r));
        assert.match(r.detalle, idioma === 'es' ? /No se da infinito ni cero/ : /Neither infinity nor zero/);
      });
    }
  }
});

describe('el porcentaje (o la fracción) sin base en la frase sale hacia su dueño', () => {
  const casos: [string, Idioma, 'derivadas' | 'contrafactual'][] = [
    ['¿Cuánto es el 15 por ciento de mis ingresos?', 'es', 'derivadas'],
    ['¿Cuánto es el 15% de lo que gasté en noviembre?', 'es', 'derivadas'],
    ['¿Cuánto es la mitad de mi sueldo?', 'es', 'derivadas'],
    ['¿Qué porcentaje de mis ingresos se va en comida?', 'es', 'derivadas'],
    ['What is 15 percent of my income?', 'en', 'derivadas'],
    ['What is half of my paycheck?', 'en', 'derivadas'],
    ['What percentage of my income goes to food?', 'en', 'derivadas'],
    // Con verbo de supuesto, el dueño es el de los contrafactuales.
    ['Si ahorro el 15 por ciento de mi sueldo, ¿cuánto es?', 'es', 'contrafactual'],
    ['¿Cuánto tendría si guardo la mitad de mis ingresos?', 'es', 'contrafactual'],
    ['If I save 15 percent of my salary, how much is that?', 'en', 'contrafactual'],
  ];
  for (const [q, idioma, dueno] of casos) {
    for (const v of conYSin(q)) {
      it(`«${v}» → ${dueno}`, () => {
        const r = noReconocida(calcular(v, idioma));
        assert.equal(r.razon, 'base_fuera_de_la_frase');
        assert.equal(r.dueno, dueno);
        assert.match(r.motivo, idioma === 'es' ? /la base vive en el libro/ : /the base lives in the book/);
      });
    }
  }
});

describe('un supuesto fuerte es de los contrafactuales, aunque traiga cifras', () => {
  const casos: [string, Idioma][] = [
    ['Si hubiera ahorrado el 15 por ciento de 2.300, ¿cuánto tendría?', 'es'],
    ['Si no hubiera gastado 120 más 35, ¿cuánto tendría?', 'es'],
    ['If I had saved half of 450, how much would I have?', 'en'],
  ];
  for (const [q, idioma] of casos) {
    it(`«${q}»`, () => {
      const r = noReconocida(calcular(q, idioma));
      assert.equal(r.razon, 'supuesto');
      assert.equal(r.dueno, 'contrafactual');
    });
  }
});

describe('la operación nombrada con un operando de menos sale como falta', () => {
  const casos: [string, Idioma, DatoFaltante, string][] = [
    ['¿Cuánto es el 15 por ciento?', 'es', 'base', '15 por ciento de …'],
    ['¿Cuánto es el 15 por ciento de?', 'es', 'base', '15 por ciento de …'],
    ['¿Cuánto es el por ciento de 2.300?', 'es', 'porcentaje', '… por ciento de 2.300'],
    ['¿Cuánto es la mitad de?', 'es', 'base', 'la mitad de …'],
    ['¿Cuánto es 2300 entre?', 'es', 'segundo_operando', '2.300 entre …'],
    ['¿Cuánto es entre 4?', 'es', 'primer_operando', '… entre 4'],
    ['What is 20 percent?', 'en', 'base', '20 percent of …'],
    ['What is half of?', 'en', 'base', 'half of …'],
    ['What is 2300 divided by?', 'en', 'segundo_operando', '2,300 divided by …'],
    ['What is plus 35?', 'en', 'primer_operando', '… plus 35'],
  ];
  for (const [q, idioma, faltante, leido] of casos) {
    for (const v of conYSin(q)) {
      it(`«${v}» → falta ${faltante}`, () => {
        const r = falta(calcular(v, idioma));
        assert.equal(r.faltante, faltante);
        assert.equal(r.leido, leido);
      });
    }
  }
});

describe('lo que la calculadora no toma, con su razón', () => {
  const casos: [string, Idioma, RazonNoReconocida][] = [
    // Forma inversa: no está en el encargo.
    ['¿Qué porcentaje es 345 de 2.300?', 'es', 'forma_fuera_del_encargo'],
    ['What percent of 2,300 is 345?', 'en', 'forma_fuera_del_encargo'],
    // Cifras que el idioma no resuelve.
    ['¿Cuánto es 2,300 entre 4?', 'es', 'cifra_ambigua'],
    ['¿Cuánto es 2,300.50 entre 2?', 'es', 'cifra_ambigua'],
    ['What is 2.300 divided by 4?', 'en', 'cifra_ambigua'],
    ['What is 2.300,50 divided by 2?', 'en', 'cifra_ambigua'],
    // Una cifra que no es operando.
    ['Tengo 500, ¿cuánto es 120 más 35?', 'es', 'cifra_suelta'],
    ['I have 500, what is 120 plus 35?', 'en', 'cifra_suelta'],
    // Dos monedas.
    ['¿Cuánto es 100 dólares más 50 córdobas?', 'es', 'dos_monedas'],
    ['What is $100 plus 50 euros?', 'en', 'dos_monedas'],
    // Un lado que no es cifra de la frase.
    ['¿Cuánto es mi sueldo menos 125?', 'es', 'operando_fuera_de_la_frase'],
    ['Compré café por 300', 'es', 'operando_fuera_de_la_frase'],
    ['What is my rent minus 125?', 'en', 'operando_fuera_de_la_frase'],
    // Sin operación.
    ['¿Cuánto gasté en café?', 'es', 'sin_operacion'],
    ['Tengo 300 y 400', 'es', 'sin_operacion'],
    ['How much did I spend on coffee?', 'en', 'sin_operacion'],
    // El vocabulario es el del idioma dado: una frase en español con idioma 'en' no dicta operación.
    ['¿Cuánto es 120 más 35?', 'en', 'sin_operacion'],
  ];
  for (const [q, idioma, razon] of casos) {
    it(`«${q}» (${idioma}) → ${razon}`, () => {
      assert.equal(noReconocida(calcular(q, idioma)).razon, razon);
    });
  }

  it('la cifra ambigua se nombra en el motivo', () => {
    assert.match(noReconocida(calcular('¿Cuánto es 2,300 entre 4?', 'es')).motivo, /«2,300»/);
  });
  it('la cifra suelta se nombra en el motivo', () => {
    assert.match(noReconocida(calcular('Tengo 500, ¿cuánto es 120 más 35?', 'es')).motivo, /«500»/);
  });
});

describe('cifras leídas con los separadores del idioma y su tolerancia declarada', () => {
  it('«0,125 por 8» = 1 (coma decimal con parte entera 0)', () => {
    assert.equal(calculado(calcular('¿Cuánto es 0,125 por 8?', 'es')).resultado, 1);
  });
  it('«12.5 por 2» en español = 25, con la tolerancia declarada', () => {
    const r = calculado(calcular('¿Cuánto es 12.5 por 2?', 'es'));
    assert.equal(r.resultado, 25);
    assert.ok(r.declaraciones.some((d) => d.includes('se leyó como decimal')), JSON.stringify(r.declaraciones));
  });
  it('«12,5 times 2» en inglés = 25, con la tolerancia declarada', () => {
    const r = calculado(calcular('What is 12,5 times 2?', 'en'));
    assert.equal(r.resultado, 25);
    assert.ok(r.declaraciones.some((d) => d.includes('read as a decimal')));
  });
  it('«2.300,50 entre 2» en español = 1.150,25', () => {
    const r = calculado(calcular('¿Cuánto es 2.300,50 entre 2?', 'es'));
    assert.equal(r.resultado, 1150.25);
    assert.equal(r.paso, '2.300,5 entre 2 = 2.300,5 ÷ 2 = 1.150,25');
  });
  it('«2,300.50 divided by 2» en inglés = 1,150.25', () => {
    assert.equal(calculado(calcular('What is 2,300.50 divided by 2?', 'en')).resultado, 1150.25);
  });
});

describe('nada se asienta ni se escribe; entrada y salida limpias', () => {
  it('misma frase, mismo resultado, objetos nuevos (sin estado)', () => {
    const a = calcular('¿Cuánto es el 15 por ciento de 2.300?', 'es');
    const b = calcular('¿Cuánto es el 15 por ciento de 2.300?', 'es');
    assert.deepEqual(a, b);
    assert.notEqual(a, b);
  });
  it('ningún resultado es infinito ni NaN', () => {
    const frases: [string, Idioma][] = [
      ['¿Cuánto es 100 entre 3?', 'es'], ['¿Cuánto es 1 entre 0?', 'es'], ['What is 1 divided by 0?', 'en'],
      ['¿Cuánto es un millón por un millón?', 'es'], ['What is 0 times 0?', 'en'], ['¿Cuánto es el 0 por ciento de 0?', 'es'],
    ];
    for (const [q, i] of frases) {
      const r = calcular(q, i);
      if (r.estado === 'calculado') assert.ok(Number.isFinite(r.resultado), q);
    }
  });
  it('idioma inválido o frase que no es texto lanzan TypeError', () => {
    assert.throws(() => calcular('15 por 3', 'fr' as Idioma), TypeError);
    assert.throws(() => calcular(15 as unknown as string, 'es'), TypeError);
  });
  it('el módulo es autocontenido: solo importa de su carpeta y de node:', () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    let imports = 0;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts'))) {
      for (const linea of readFileSync(join(dir, f), 'utf8').split('\n').filter((l) => /^import\b/.test(l) || /^\} from /.test(l))) {
        const m = /from '([^']+)'/.exec(linea);
        if (!m) continue;
        imports++;
        assert.ok(m[1].startsWith('./') || m[1].startsWith('node:'), `${f}: ${linea}`);
      }
    }
    assert.ok(imports > 15, `solo ${imports} imports leídos`);
  });
  it('ninguna fuente del módulo (fuera de las pruebas) toca el disco ni la red', () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts') && !x.endsWith('.test.ts') && x !== 'ayuda-prueba.ts')) {
      const src = readFileSync(join(dir, f), 'utf8');
      assert.doesNotMatch(src, /node:fs|node:http|fetch\(|writeFile|localStorage|indexedDB/, f);
    }
  });
});
