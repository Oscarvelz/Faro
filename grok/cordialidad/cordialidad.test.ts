import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { detectarForma, responderCordialidad } from './cordialidad.ts';
import { censoFormas } from './formas.ts';
import { todasLasPlantillas } from './repertorio.ts';
import type { ContextoCordial, Familia, Idioma } from './tipos.ts';

const DIR = dirname(fileURLToPath(import.meta.url));

const BASE: ContextoCordial = {
  nombre: 'Oscar',
  idioma: 'es',
  primerSaludo: false,
  primeraDespedida: false,
  indice: 0,
};

function ctx(parcial: Partial<ContextoCordial> = {}): ContextoCordial {
  return { ...BASE, ...parcial };
}

function r(texto: string, parcial: Partial<ContextoCordial> = {}): string | null {
  return responderCordialidad(texto, ctx(parcial));
}

function assertCordial(texto: string, parcial: Partial<ContextoCordial> = {}): string {
  const out = r(texto, parcial);
  assert.equal(typeof out, 'string', `se esperaba respuesta cordial para «${texto}»`);
  assert.ok(out && out.length > 0, `respuesta vacía para «${texto}»`);
  return out as string;
}

function assertNulo(texto: string, parcial: Partial<ContextoCordial> = {}): void {
  assert.equal(r(texto, parcial), null, `«${texto}» debía devolver null`);
}

const FUGAS_EN = /\b(hello|thanks|thank you|please|goodbye|good morning|good afternoon|see you|welcome|anytime)\b/i;
const FUGAS_ES = /\b(hola|gracias|adios|adiós|hasta luego|buenos dias|buenas|como estas|de nada|con gusto)\b/i;

function assertIdioma(linea: string, idioma: Idioma, texto: string): void {
  if (idioma === 'es') {
    assert.equal(FUGAS_EN.test(linea), false, `fuga de inglés en «${texto}» → ${linea}`);
  } else {
    assert.equal(FUGAS_ES.test(linea), false, `fuga de español en «${texto}» → ${linea}`);
  }
}

describe('espécimen', () => {
  test('«Hi» recibe una respuesta cordial en inglés', () => {
    const out = assertCordial('Hi', { idioma: 'es', primerSaludo: true });
    assertIdioma(out, 'en', 'Hi');
    assert.match(out, /Oscar/);
  });

  test('«Hi» dictado, sin mayúscula, también responde', () => {
    const out = assertCordial('hi', { idioma: 'en' });
    assertIdioma(out, 'en', 'hi');
  });
});

describe('saludo · español', () => {
  const formas = [
    'hola', 'Hola', '¡Hola!', 'HOLA', '  hola  ', 'hola.',
    'buenas', 'Buenas', 'buenos días', 'buenos dias', 'Buenos días',
    'buenas tardes', 'buenas noches', 'buen día', 'saludos', 'holaaa',
    'muy buenas', 'hola hola',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertCordial(forma, { idioma: 'en' });
      assertIdioma(out, 'es', forma);
      assert.equal(detectarForma(forma)?.familia, 'saludo');
    });
  }
});

describe('saludo · inglés', () => {
  const formas = [
    'hi', 'Hi', 'HI!', 'hello', 'Hello.', 'hey', 'Hey!',
    'good morning', 'Good morning', 'good afternoon', 'good evening',
    'hi there', 'hello there', 'heyyy', 'hiii', 'greetings', 'howdy',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const nucleo = forma.toLowerCase().replace(/[^a-z]/g, '').replace(/([a-z])\1{2,}/g, '$1');
      const compartida = nucleo === 'hey';
      const idiomaSesion: Idioma = compartida ? 'en' : 'es';
      const out = assertCordial(forma, { idioma: idiomaSesion });
      assertIdioma(out, compartida ? idiomaSesion : 'en', forma);
      assert.equal(detectarForma(forma)?.familia, 'saludo');
    });
  }
});

describe('despedida · español', () => {
  const formas = [
    'adiós', 'adios', 'Adiós!', 'nos vemos', 'hasta luego', 'Hasta luego.',
    'hasta pronto', 'hasta mañana', 'hasta manana', 'chao', 'chau', 'me voy',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertCordial(forma, { idioma: 'en' });
      assertIdioma(out, 'es', forma);
      assert.equal(detectarForma(forma)?.familia, 'despedida');
    });
  }
});

describe('despedida · inglés', () => {
  const formas = [
    'bye', 'Bye!', 'goodbye', 'good bye', 'see you', 'See you.',
    'see you later', 'see ya', 'take care', 'good night', "I'm off", 'im off',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertCordial(forma, { idioma: 'es' });
      assertIdioma(out, 'en', forma);
      assert.equal(detectarForma(forma)?.familia, 'despedida');
    });
  }
});

describe('agradecimiento · español', () => {
  const formas = [
    'gracias', 'Gracias!', 'muchas gracias', 'Muchas gracias.',
    'mil gracias', 'gracias por favor', 'te lo agradezco', 'muchísimas gracias',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertCordial(forma, { idioma: 'en', primerSaludo: true });
      assertIdioma(out, 'es', forma);
      assert.equal(out.includes('Oscar'), false, 'el nombre no entra en las gracias');
      assert.equal(detectarForma(forma)?.familia, 'agradecimiento');
    });
  }
});

describe('agradecimiento · inglés', () => {
  const formas = [
    'thanks', 'Thanks!', 'thank you', 'Thank you.', 'thanks a lot',
    'thank you so much', 'many thanks', 'thank you very much', 'cheers',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertCordial(forma, { idioma: 'es', primerSaludo: true });
      assertIdioma(out, 'en', forma);
      assert.equal(out.includes('Oscar'), false, 'the name stays out of thanks');
      assert.equal(detectarForma(forma)?.familia, 'agradecimiento');
    });
  }
});

describe('apertura social · español', () => {
  const formas = [
    '¿cómo estás?', 'como estas', 'Cómo estás', '¿qué tal?', 'que tal',
    'qué tal', 'como te va', 'cómo te va', 'como andas', 'todo bien',
    '¿cómo estamos?', 'quiubo',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertCordial(forma, { idioma: 'en', primerSaludo: true });
      assertIdioma(out, 'es', forma);
      assert.equal(out.includes('Oscar'), false, 'el nombre no entra en la apertura');
      assert.equal(detectarForma(forma)?.familia, 'apertura');
    });
  }
});

describe('apertura social · inglés', () => {
  const formas = [
    'how are you', 'How are you?', 'how are you doing', "how's it going",
    'hows it going', "what's up", 'whats up', 'how is everything',
    'how have you been', 'how are things',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertCordial(forma, { idioma: 'es', primerSaludo: true });
      assertIdioma(out, 'en', forma);
      assert.equal(out.includes('Oscar'), false, 'the name stays out of openings');
      assert.equal(detectarForma(forma)?.familia, 'apertura');
    });
  }
});

describe('turnos mixtos → null', () => {
  const mixtos = [
    'Hola, ¿cuánto gasté ayer?',
    'hola cuanto gaste ayer',
    'Hi, what\'s my balance?',
    'hi whats my balance',
    'Gracias, borra ese gasto',
    'gracias borra ese gasto',
    'Thanks, delete that expense',
    'thanks delete that expense',
    'Buenos días, ¿cuánto debo?',
    'Good morning, how much did I spend?',
    'Adiós, guarda 50',
    'Bye, save 50',
    '¿Cómo estás? ¿Cuál es mi saldo?',
    'How are you? What is my balance?',
    'Hola 123',
    'hello 20',
    'gracias, anota el café',
    'hello, how are you',
    'hola, ¿cómo estás?',
    '¿Cuánto gasté ayer?',
    'what is my balance',
    '',
    '   ',
    'asdf qwer',
  ];
  for (const texto of mixtos) {
    test(`null para «${texto}»`, () => {
      assertNulo(texto, { idioma: 'es', primerSaludo: true });
      assertNulo(texto, { idioma: 'en', primerSaludo: true });
    });
  }
});

describe('regla del nombre', () => {
  test('primer saludo con nombre: el nombre aparece una sola vez', () => {
    for (const indice of [0, 1, 2, 3, 4, 5]) {
      const es = assertCordial('hola', { primerSaludo: true, indice, idioma: 'es' });
      assert.equal(es.split('Oscar').length - 1, 1, es);
      const en = assertCordial('Hi', { primerSaludo: true, indice, idioma: 'en' });
      assert.equal(en.split('Oscar').length - 1, 1, en);
    }
  });

  test('saludos siguientes: el nombre no aparece', () => {
    for (const indice of [0, 1, 2, 3]) {
      const es = assertCordial('hola', { primerSaludo: false, indice });
      assert.equal(es.includes('Oscar'), false, es);
      const en = assertCordial('hello', { primerSaludo: false, indice, idioma: 'en' });
      assert.equal(en.includes('Oscar'), false, en);
    }
  });

  test('primera despedida con nombre: el nombre aparece una sola vez', () => {
    for (const indice of [0, 1, 2, 3, 4, 5]) {
      const es = assertCordial('adiós', { primeraDespedida: true, indice });
      assert.equal(es.split('Oscar').length - 1, 1, es);
      const en = assertCordial('bye', { primeraDespedida: true, indice, idioma: 'en' });
      assert.equal(en.split('Oscar').length - 1, 1, en);
    }
  });

  test('despedidas siguientes: el nombre no aparece', () => {
    const es = assertCordial('hasta luego', { primeraDespedida: false });
    assert.equal(es.includes('Oscar'), false, es);
    const en = assertCordial('see you', { primeraDespedida: false, idioma: 'en' });
    assert.equal(en.includes('Oscar'), false, en);
  });

  test('sin nombre: no se inventa ninguno', () => {
    const saludo = assertCordial('hola', { nombre: null, primerSaludo: true });
    assert.equal(/oscar/i.test(saludo), false, saludo);
    const vacio = assertCordial('hola', { nombre: '   ', primerSaludo: true });
    assert.equal(/oscar/i.test(vacio), false, vacio);
    const despedida = assertCordial('adiós', { nombre: null, primeraDespedida: true });
    assert.equal(/oscar/i.test(despedida), false, despedida);
  });

  test('el nombre no se usa como muleta en gracias ni en apertura', () => {
    const g = assertCordial('gracias', { primerSaludo: true, primeraDespedida: true });
    assert.equal(g.includes('Oscar'), false, g);
    const a = assertCordial('¿cómo estás?', { primerSaludo: true, primeraDespedida: true });
    assert.equal(a.includes('Oscar'), false, a);
    const ge = assertCordial('thanks', { primerSaludo: true, idioma: 'en' });
    assert.equal(ge.includes('Oscar'), false, ge);
    const ae = assertCordial('how are you', { primerSaludo: true, idioma: 'en' });
    assert.equal(ae.includes('Oscar'), false, ae);
  });
});

describe('repertorio determinista y variado', () => {
  const casos: Array<{ texto: string; idioma: Idioma; familia: Familia; extra?: Partial<ContextoCordial> }> = [
    { texto: 'hola', idioma: 'es', familia: 'saludo' },
    { texto: 'hola', idioma: 'es', familia: 'saludo', extra: { primerSaludo: true } },
    { texto: 'Hi', idioma: 'en', familia: 'saludo' },
    { texto: 'Hi', idioma: 'en', familia: 'saludo', extra: { primerSaludo: true } },
    { texto: 'adiós', idioma: 'es', familia: 'despedida' },
    { texto: 'adiós', idioma: 'es', familia: 'despedida', extra: { primeraDespedida: true } },
    { texto: 'bye', idioma: 'en', familia: 'despedida' },
    { texto: 'gracias', idioma: 'es', familia: 'agradecimiento' },
    { texto: 'thanks', idioma: 'en', familia: 'agradecimiento' },
    { texto: 'qué tal', idioma: 'es', familia: 'apertura' },
    { texto: 'how are you', idioma: 'en', familia: 'apertura' },
  ];

  for (const c of casos) {
    test(`«${c.texto}» (${c.familia}${c.extra?.primerSaludo ? ', primer saludo' : ''}${c.extra?.primeraDespedida ? ', primera despedida' : ''}) varía y es determinista`, () => {
      const a0 = assertCordial(c.texto, { idioma: c.idioma, indice: 0, ...c.extra });
      const a0b = assertCordial(c.texto, { idioma: c.idioma, indice: 0, ...c.extra });
      assert.equal(a0, a0b, 'el mismo índice produce la misma línea');
      for (let i = 0; i < 12; i++) {
        const actual = assertCordial(c.texto, { idioma: c.idioma, indice: i, ...c.extra });
        const siguiente = assertCordial(c.texto, { idioma: c.idioma, indice: i + 1, ...c.extra });
        assert.notEqual(actual, siguiente, `índices ${i} y ${i + 1} repiten: ${actual}`);
      }
      const otra = assertCordial(c.texto, { idioma: c.idioma, indice: 3, ...c.extra });
      const distinta = assertCordial(c.texto, { idioma: c.idioma, indice: 4, ...c.extra });
      assert.notEqual(otra, distinta);
    });
  }

  test('índices negativos también rotan sin azar', () => {
    const a = assertCordial('hola', { indice: -1 });
    const b = assertCordial('hola', { indice: -1 });
    const c = assertCordial('hola', { indice: 0 });
    assert.equal(a, b);
    assert.notEqual(a, c);
  });
});

describe('idioma: el turno manda, cero fugas', () => {
  test('«Hi» con sesión en español responde en inglés', () => {
    const out = assertCordial('Hi', { idioma: 'es' });
    assertIdioma(out, 'en', 'Hi');
  });

  test('«hola» con sesión en inglés responde en español', () => {
    const out = assertCordial('hola', { idioma: 'en' });
    assertIdioma(out, 'es', 'hola');
  });

  test('«hey» compartido sigue el idioma de la sesión', () => {
    assertIdioma(assertCordial('hey', { idioma: 'es' }), 'es', 'hey');
    assertIdioma(assertCordial('hey', { idioma: 'en' }), 'en', 'hey');
  });

  test('gracias / thanks no cruzan de lengua', () => {
    assertIdioma(assertCordial('gracias', { idioma: 'en' }), 'es', 'gracias');
    assertIdioma(assertCordial('thanks', { idioma: 'es' }), 'en', 'thanks');
  });
});

describe('cerca: sin dígitos ni datos del libro', () => {
  const libro = /\b(saldo|balance|libro|ledger|gasto|gastos|ahorro|deuda|cuenta|dinero|money|spent|saved)\b/i;

  test('ninguna plantilla del repertorio lleva dígitos ni afirma el libro', () => {
    for (const linea of todasLasPlantillas()) {
      assert.equal(/\d/.test(linea), false, linea);
      assert.equal(libro.test(linea), false, linea);
    }
  });

  test('ninguna respuesta viva lleva dígitos ni afirma el libro', () => {
    const turnos = censoFormas().map(([forma]) => forma);
    for (const turno of turnos) {
      for (const indice of [0, 1, 2, 7]) {
        for (const primer of [true, false]) {
          const out = r(turno, {
            idioma: 'es',
            indice,
            primerSaludo: primer,
            primeraDespedida: primer,
            nombre: 'Oscar',
          });
          if (out == null) continue;
          assert.equal(/\d/.test(out), false, `${turno} → ${out}`);
          assert.equal(libro.test(out), false, `${turno} → ${out}`);
        }
      }
    }
  });
});

describe('pureza', () => {
  test('el módulo no usa Math.random ni escribe estado', () => {
    const archivos = readdirSync(DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    for (const f of archivos) {
      const src = readFileSync(join(DIR, f), 'utf8');
      assert.equal(src.includes('Math.random'), false, f);
      assert.equal(/\blocalStorage\b|\bwriteFile|\bfetch\(/.test(src), false, f);
    }
  });

  test('la misma entrada congelada no se muta y siempre da lo mismo', () => {
    const entrada = Object.freeze({
      nombre: 'Oscar',
      idioma: 'es' as const,
      primerSaludo: true,
      primeraDespedida: false,
      indice: 2,
    });
    const a = responderCordialidad('hola', entrada);
    const b = responderCordialidad('hola', entrada);
    assert.equal(a, b);
    assert.equal(entrada.indice, 2);
    assert.equal(entrada.nombre, 'Oscar');
  });
});
