import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { leerCorreccion } from './index.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

function retracta(frase: string, idioma: 'es' | 'en', objetivo: string | null = null): void {
  assert.deepEqual(leerCorreccion(frase, idioma), { tipo: 'retractacion', objetivo }, `«${frase}» (${idioma})`);
}

function sustituye(frase: string, idioma: 'es' | 'en', nuevo: string): void {
  assert.deepEqual(leerCorreccion(frase, idioma), { tipo: 'sustitucion', nuevo }, `«${frase}» (${idioma})`);
}

function nulo(frase: string, idioma: 'es' | 'en' | string): void {
  assert.equal(leerCorreccion(frase, idioma as 'es' | 'en'), null, `«${frase}» (${idioma}) debía ser null`);
}

describe('retractación total en español', () => {
  test('las formas del censo', () => {
    retracta('olvida eso', 'es');
    retracta('olvídalo', 'es');
    retracta('olvida lo anterior', 'es');
    retracta('borra eso', 'es');
    retracta('cancela lo último', 'es');
    retracta('eso no', 'es');
    retracta('eso no pasó', 'es');
    retracta('no lo anotes', 'es');
    retracta('no lo registres', 'es');
    retracta('me equivoqué', 'es');
    retracta('fue un error', 'es');
    retracta('¡Olvida eso!', 'es');
  });
});

describe('retractación total en inglés', () => {
  test('las formas del censo', () => {
    retracta('forget that', 'en');
    retracta('forget it', 'en');
    retracta('scratch that', 'en');
    retracta('never mind', 'en');
    retracta("don't record that", 'en');
    retracta('do not record that', 'en');
    retracta('that did not happen', 'en');
    retracta('that was wrong', 'en');
    retracta('my mistake', 'en');
    retracta('i made a mistake', 'en');
  });
});

describe('retractación con parte nombrada', () => {
  test('verbo + lo de + objetivo', () => {
    retracta('quita lo de la gasolina', 'es', 'la gasolina');
    retracta('borra lo del súper', 'es', 'super');
    retracta('olvida lo de ayer', 'es', 'ayer');
    retracta('delete the gas entry', 'en', 'gas entry');
    retracta('forget the taxi', 'en', 'taxi');
  });
});

describe('sustitución en español', () => {
  test('marcas con su carga', () => {
    sustituye('mejor dicho 200', 'es', '200');
    sustituye('mejor dicho, en efectivo', 'es', 'en efectivo');
    sustituye('eran 200 dólares', 'es', '200 dolares');
    sustituye('era en la tarjeta', 'es', 'en la tarjeta');
    sustituye('no, eran doscientos', 'es', 'doscientos');
    sustituye('no fue el lunes, fue el martes', 'es', 'el lunes fue el martes');
    sustituye('quiero decir el viernes', 'es', 'el viernes');
    sustituye('corrijo: 150', 'es', '150');
  });
});

describe('sustitución en inglés', () => {
  test('marcas con su carga', () => {
    sustituye('i mean 200', 'en', '200');
    sustituye('make that 200 dollars', 'en', '200 dollars');
    sustituye('make it friday', 'en', 'friday');
    sustituye('no, it was 200', 'en', '200');
    sustituye('actually 200', 'en', '200');
    sustituye('correction, 150', 'en', '150');
  });
});

describe('la cortesía que abre no carga ni bloquea', () => {
  test('lo que sigue se lee por su propia marca', () => {
    sustituye('perdón, eran 200', 'es', '200');
    sustituye('perdón, corrijo 150', 'es', '150');
    sustituye('perdón, mejor dicho 200', 'es', '200');
    sustituye('sorry, make that 200', 'en', '200');
    sustituye('sorry, i mean 200', 'en', '200');
    retracta('perdón, olvida eso', 'es');
    retracta('sorry, forget that', 'en');
  });

  test('la cortesía sola o ante ruido sigue en null', () => {
    nulo('perdón', 'es');
    nulo('sorry', 'en');
    nulo('perdón por el ruido', 'es');
    nulo('sorry, i am late', 'en');
  });
});

describe('censo de no-correcciones → null', () => {
  test('hechos y negaciones del hecho sin marca', () => {
    nulo('fui a la tienda', 'es');
    nulo('fue a comprar gasolina', 'es');
    nulo('fueron 200 personas', 'es');
    nulo('no fui a trabajar', 'es');
    nulo('no pasó el camión', 'es');
    nulo('it was a gift', 'en');
    nulo('that was yesterday', 'en');
    nulo('sorry, i am late', 'en');
    nulo('gasté 200 en gasolina', 'es');
    nulo('i spent 200 on gas', 'en');
  });

  test('marcas sin carga, cortesías y pausas', () => {
    nulo('mejor dicho', 'es');
    nulo('eran', 'es');
    nulo('i mean', 'en');
    nulo('perdón', 'es');
    nulo('perdón por el ruido', 'es');
    nulo('espera', 'es');
    nulo('wait', 'en');
    nulo('no', 'es');
    nulo('no sé', 'es');
    nulo('¿cuánto era?', 'es');
  });

  test('dos actos en un respiro y lengua cruzada', () => {
    nulo('olvida eso y anota 200', 'es');
    nulo('forget that, it was 200', 'en');
    nulo('olvida eso', 'en');
    nulo('forget that', 'es');
    nulo('', 'es');
    nulo('olvida eso', 'fr');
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
    assert.deepEqual(leerCorreccion('eran 200', 'es'), leerCorreccion('eran 200', 'es'));
    assert.deepEqual(leerCorreccion('forget that', 'en'), leerCorreccion('forget that', 'en'));
  });
});
