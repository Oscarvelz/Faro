import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerModalidad } from './index.ts';
import type { Modalidad } from './index.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function es(frase: string, idioma: 'es' | 'en', esperada: Modalidad): void {
  assert.equal(leerModalidad(frase, idioma), esperada, `«${frase}» (${idioma})`);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(leerModalidad(frase, idioma as 'es' | 'en'), null, `«${frase}» (${idioma}) debía ser null`);
}

describe('pregunta: el signo en el texto crudo', () => {
  test('manda sobre las demás señales', () => {
    es('¿cuánto gasté en gasolina?', 'es', 'pregunta');
    es('¿si gasto 200, cuánto queda?', 'es', 'pregunta');
    es('how much did i spend on gas?', 'en', 'pregunta');
    es('¿mañana pagas la renta?', 'es', 'pregunta');
  });
});

describe('condicional: la condición abre', () => {
  test('si / if en apertura', () => {
    es('si gasto 200 en gasolina, me quedo sin nada', 'es', 'condicional');
    es('si hubiera ahorrado más', 'es', 'condicional');
    es('if i spend 200 on gas, i am broke', 'en', 'condicional');
    es('if it rains tomorrow', 'en', 'condicional');
  });
});

describe('negación', () => {
  test('el «no» de apertura y sus formas', () => {
    es('no gasté nada esta semana', 'es', 'negacion');
    es('no fui a trabajar', 'es', 'negacion');
    es('nunca pagué esa tarjeta', 'es', 'negacion');
    es('i didnt spend anything', 'en', 'negacion');
    es('i did not pay the rent', 'en', 'negacion');
    es('i never use that card', 'en', 'negacion');
    es('no voy a pagar eso', 'es', 'negacion');
  });

  test('el «no» de corrección no es de este lector', () => {
    nulo('no, eran 200', 'es');
    nulo('no fue el lunes', 'es');
    nulo('no lo anotes', 'es');
  });
});

describe('deseo: querer sin plan', () => {
  test('las formas del censo', () => {
    es('quiero comprar una camioneta', 'es', 'deseo');
    es('quisiera ahorrar más', 'es', 'deseo');
    es('ojalá me paguen el viernes', 'es', 'deseo');
    es('me gustaría cambiar de tarjeta', 'es', 'deseo');
    es('i want to buy a truck', 'en', 'deseo');
    es('i wish i had saved more', 'en', 'deseo');
    es('id like to change cards', 'en', 'deseo');
  });
});

describe('futuro: plan y compromiso', () => {
  test('voy a, i will y las anclas que abren', () => {
    es('voy a pagar la renta', 'es', 'futuro');
    es('mañana pago 200', 'es', 'futuro');
    es('el viernes me pagan', 'es', 'futuro');
    es('la próxima semana compro las llantas', 'es', 'futuro');
    es('i will pay the rent', 'en', 'futuro');
    es('im going to save 100', 'en', 'futuro');
    es('tomorrow i pay 200', 'en', 'futuro');
    es('next week i buy the tires', 'en', 'futuro');
  });
});

describe('pasado: verbo del censo y anclas', () => {
  test('las formas del censo', () => {
    es('gasté 200 en gasolina', 'es', 'pasado');
    es('pagué la renta', 'es', 'pasado');
    es('ayer compré el regalo', 'es', 'pasado');
    es('compré el regalo ayer', 'es', 'pasado');
    es('la semana pasada entró el sueldo', 'es', 'pasado');
    es('i spent 200 on gas', 'en', 'pasado');
    es('paid the rent yesterday', 'en', 'pasado');
    es('last week i bought the gift', 'en', 'pasado');
  });
});

describe('censo de sin-señal → null', () => {
  test('afirmaciones sin marca y fragmentos ajenos', () => {
    nulo('la gasolina está cara', 'es');
    nulo('el sueldo entra los viernes', 'es');
    nulo('200 dólares de gasolina', 'es');
    nulo('the gas is expensive', 'en');
    nulo('rent is 900', 'en');
    nulo('cuánto gasté en gasolina', 'es');
    nulo('cuando fui a la tienda, compré pan', 'es');
    nulo('pagar la renta', 'es');
    nulo('gasté 200 en gasolina', 'fr');
    nulo('', 'es');
  });
});

describe('pureza y determinismo', () => {
  test('el módulo no usa reloj, azar ni escrituras', () => {
    for (const nombre of readdirSync(DIR)) {
      if (!nombre.endsWith('.ts') || nombre.endsWith('.test.ts')) continue;
      const src = readFileSync(join(DIR, nombre), 'utf8');
      assert.equal(/\bDate\b|Math\.random|writeFile|createWriteStream/.test(src), false, nombre);
    }
  });

  test('la misma entrada produce la misma salida', () => {
    assert.equal(leerModalidad('gasté 200', 'es'), leerModalidad('gasté 200', 'es'));
    assert.equal(leerModalidad('if i spend 200', 'en'), leerModalidad('if i spend 200', 'en'));
  });
});
