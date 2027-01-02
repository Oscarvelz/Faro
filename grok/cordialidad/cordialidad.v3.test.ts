import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { detectarForma, responderCordialidad } from './cordialidad.ts';
import { censoFormas } from './formas.ts';
import { plantillasIngles, repertorioDe, tejerNombre, todasLasPlantillas } from './repertorio.ts';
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
const LIBRO = /\b(saldo|balance|libro|ledger|gasto|gastos|ahorro|deuda|cuenta|dinero|money|spent|saved)\b/i;
const FECHA = /\b(hoy|ayer|today|tomorrow|yesterday|lunes|martes|miercoles|jueves|viernes|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|january|february|march|april|june|july|august|september|october|november|december|navidad|christmas|cumpleanos|cumpleaños|birthday|nochebuena|halloween|thanksgiving|easter|pascua|pascuas)\b/i;
const TRADUCIDO = /\b(I am here|I am listening|Whenever you are ready|You are welcome|I will be here|Here, glad to talk)\b/;

const FAMILIAS: readonly Familia[] = [
  'saludo',
  'despedida',
  'agradecimiento',
  'apertura',
  'buenosDeseos',
  'respuestaGracias',
  'felicitacion',
  'disculpa',
  'chequeo',
  'deseoOcasion',
];

function assertIdioma(linea: string, idioma: Idioma, texto: string): void {
  if (idioma === 'es') {
    assert.equal(FUGAS_EN.test(linea), false, `fuga de inglés en «${texto}» → ${linea}`);
  } else {
    assert.equal(FUGAS_ES.test(linea), false, `fuga de español en «${texto}» → ${linea}`);
  }
}

function lineasDe(familia: Familia, idioma: Idioma, conNombre: boolean, nombre: string): string[] {
  const rep = repertorioDe(familia, idioma);
  if (conNombre && rep.conNombre) return rep.conNombre.map((p) => tejerNombre(p, nombre));
  return [...rep.sinNombre];
}

function assertEnRepertorio(
  texto: string,
  familia: Familia,
  idioma: Idioma,
  parcial: Partial<ContextoCordial> = {},
): string {
  const out = assertCordial(texto, { idioma, ...parcial });
  const usaNombre = (familia === 'saludo' && parcial.primerSaludo === true)
    || (familia === 'despedida' && parcial.primeraDespedida === true);
  const lista = lineasDe(familia, idioma, usaNombre, 'Oscar');
  assert.ok(lista.includes(out), `«${texto}» salió «${out}», fuera del repertorio ${familia}/${idioma}`);
  return out;
}

function assertCercaLinea(linea: string, etiqueta: string): void {
  assert.equal(/\d/.test(linea), false, `${etiqueta}: dígito en «${linea}»`);
  assert.equal(LIBRO.test(linea), false, `${etiqueta}: libro en «${linea}»`);
  assert.equal(FECHA.test(linea), false, `${etiqueta}: fecha u ocasión en «${linea}»`);
}

describe('v3 · pieza 0 · voz inglesa de respuestaGracias', () => {
  test('«Of course.» ya no aparece en respuestaGracias EN', () => {
    // v2 tenía «Of course.» en esta silla. Ante «you're welcome»
    // esa línea sonaba a acuse de un favor, no a gratitud.
    // Ninguna prueba de v1 ni de v2 fijaba esa cadena; solo se
    // exigía que la respuesta saliera del repertorio. El cambio
    // queda marcado aquí y en LEEME.md.
    const lineas = repertorioDe('respuestaGracias', 'en').sinNombre;
    assert.equal(lineas.includes('Of course.'), false, lineas.join(' | '));
    for (const indice of [0, 1, 2, 3, 4, 5, 6, 7]) {
      const out = assertCordial("you're welcome", { idioma: 'en', indice });
      assert.notEqual(out, 'Of course.', out);
    }
  });

  test('la silla sustituida habla en voz de gratitud', () => {
    const lineas = repertorioDe('respuestaGracias', 'en').sinNombre;
    const gratitud = /\b(thank you|thanks|appreciate|glad|happy to)\b/i;
    assert.ok(
      lineas.some((l) => gratitud.test(l)),
      `el repertorio EN de respuestaGracias no tiene voz de gratitud: ${lineas.join(' | ')}`,
    );
    assert.ok(lineas.includes('Thank you.'), 'se esperaba «Thank you.» como recambio de «Of course.»');
  });
});

describe('v3 · chequeo · español', () => {
  const formas = [
    '¿me escuchas?', 'me escuchas', 'Me escuchas', 'ME ESCUCHAS', 'me escuchaaas',
    '¿me oyes?', 'me oyes', 'Me oyes.', 'me oyeees',
    '¿estás ahí?', 'estas ahi', 'Estás ahí', 'estas ahí?',
    '¿sigues ahí?', 'sigues ahi', 'Sigues ahí.', 'sigues ahiii',
    'probando', 'Probando!', 'PROBANDO', 'probandooo',
    'probando probando', 'Probando, probando.', 'probando probandooo',
    'me escuchas bien', '¿me oyes bien?', 'estas por ahi', 'sigues por ahí',
    'me estás escuchando', 'me estas oyendo', 'hay alguien ahí', 'me recibes',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'chequeo', 'es', { idioma: 'en', primerSaludo: true });
      assertIdioma(out, 'es', forma);
      assert.equal(out.includes('Oscar'), false, 'el nombre no entra en el chequeo');
      assert.equal(detectarForma(forma)?.familia, 'chequeo');
    });
  }
});

describe('v3 · chequeo · inglés', () => {
  const formas = [
    'can you hear me?', 'can you hear me', 'Can you hear me?', 'CAN YOU HEAR ME',
    'can you hear meee',
    'are you there?', 'are you there', 'Are you there.', 'are you thereee',
    'you still there', 'You still there?', 'you still there.',
    'testing', 'Testing!', 'TESTING', 'testinggg',
    'testing testing', 'Testing, testing.', 'testing testinggg',
    'are you still there', 'still there', 'you there?', 'do you hear me',
    'can you hear me now', 'is anyone there', 'anybody there',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'chequeo', 'en', { idioma: 'es', primerSaludo: true });
      assertIdioma(out, 'en', forma);
      assert.equal(out.includes('Oscar'), false, 'the name stays out of presence checks');
      assert.equal(detectarForma(forma)?.familia, 'chequeo');
    });
  }
});

describe('v3 · deseo de ocasión · español', () => {
  const formas = [
    'feliz cumpleaños', 'Feliz cumpleaños!', 'FELIZ CUMPLEAÑOS', 'feliz cumpleanos',
    'feliz cumpleañooos',
    'feliz navidad', '¡Feliz Navidad!', 'feliz navidaaad',
    'feliz año nuevo', 'feliz ano nuevo', 'Feliz año nuevo.',
    'próspero año nuevo', 'prospero ano nuevo', 'Próspero año nuevo!',
    'felices fiestas', '¡Felices fiestas!', 'felices fiestaaas',
    'muy feliz cumpleaños', 'feliz y próspero año nuevo', 'feliz cumple',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'deseoOcasion', 'es', { idioma: 'en', primerSaludo: true });
      assertIdioma(out, 'es', forma);
      assert.equal(out.includes('Oscar'), false, 'el nombre no entra en el deseo de ocasión');
      assert.equal(detectarForma(forma)?.familia, 'deseoOcasion');
    });
  }
});

describe('v3 · deseo de ocasión · inglés', () => {
  const formas = [
    'happy birthday', 'Happy birthday!', 'HAPPY BIRTHDAY', 'happy birthdayyy',
    'merry christmas', 'Merry Christmas!', 'merry christmas.',
    'happy new year', 'Happy New Year!', 'happy new yearrr',
    'happy holidays', 'Happy holidays.', 'HAPPY HOLIDAYS',
    'happy birthday to you', 'merry christmas to you', 'happy new year to you',
    'seasons greetings', "season's greetings",
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'deseoOcasion', 'en', { idioma: 'es', primerSaludo: true });
      assertIdioma(out, 'en', forma);
      assert.equal(out.includes('Oscar'), false, 'the name stays out of occasion wishes');
      assert.equal(detectarForma(forma)?.familia, 'deseoOcasion');
    });
  }
});

describe('v3 · turnos mixtos de las familias nuevas → null', () => {
  const mixtos = [
    '¿me escuchas? cuánto gasté',
    'me escuchas cuanto gaste',
    'testing, what\'s my balance',
    'testing whats my balance',
    'are you there, show my expenses',
    'probando, anota el café',
    'feliz cumpleaños, ¿cuánto gasté?',
    'feliz cumpleanos cuanto gaste',
    'happy new year, show my expenses',
    'merry christmas, what is my balance',
    'feliz navidad 123',
    'happy birthday 20',
    'me escuchas Oscar',
    'testing Faro',
    'feliz cumpleaños Oscar',
    'happy holidays Faro',
  ];
  for (const texto of mixtos) {
    test(`null para «${texto}»`, () => {
      assertNulo(texto, { idioma: 'es', primerSaludo: true });
      assertNulo(texto, { idioma: 'en', primerSaludo: true });
    });
  }
});

describe('v3 · dos familias en un turno → null', () => {
  const pares = [
    'hola me escuchas',
    'hello can you hear me',
    'gracias probando',
    'thanks testing',
    'adiós feliz navidad',
    'bye happy holidays',
    'felicidades feliz cumpleaños',
    'congrats happy birthday',
    'feliz navidad y gracias',
    'happy new year and thanks',
    'me escuchas, ¿cómo estás?',
    'are you there, how are you',
    'felices fiestas, hasta luego',
    'merry christmas, see you',
    'testing, you\'re welcome',
    'probando de nada',
  ];
  for (const texto of pares) {
    test(`null para «${texto}»`, () => {
      assertNulo(texto, { idioma: 'es' });
      assertNulo(texto, { idioma: 'en' });
    });
  }
});

describe('v3 · el nombre no entra en chequeo ni en deseo de ocasión', () => {
  const turnos: Array<{ texto: string; idioma: Idioma }> = [
    { texto: '¿me escuchas?', idioma: 'es' },
    { texto: 'probando', idioma: 'es' },
    { texto: 'can you hear me?', idioma: 'en' },
    { texto: 'testing', idioma: 'en' },
    { texto: 'feliz cumpleaños', idioma: 'es' },
    { texto: 'felices fiestas', idioma: 'es' },
    { texto: 'happy birthday', idioma: 'en' },
    { texto: 'merry christmas', idioma: 'en' },
  ];
  for (const t of turnos) {
    test(`«${t.texto}» no usa el nombre aunque primerSaludo y primeraDespedida`, () => {
      for (const indice of [0, 1, 2, 3, 4, 5]) {
        const out = assertCordial(t.texto, {
          idioma: t.idioma,
          indice,
          primerSaludo: true,
          primeraDespedida: true,
          nombre: 'Oscar',
        });
        assert.equal(out.includes('Oscar'), false, out);
      }
    });
  }
});

describe('v3 · rotación determinista de las familias nuevas', () => {
  const casos: Array<{ texto: string; idioma: Idioma; familia: Familia }> = [
    { texto: '¿me escuchas?', idioma: 'es', familia: 'chequeo' },
    { texto: 'can you hear me?', idioma: 'en', familia: 'chequeo' },
    { texto: 'feliz cumpleaños', idioma: 'es', familia: 'deseoOcasion' },
    { texto: 'happy birthday', idioma: 'en', familia: 'deseoOcasion' },
  ];

  for (const c of casos) {
    test(`«${c.texto}» (${c.familia}) varía y es determinista`, () => {
      const a0 = assertCordial(c.texto, { idioma: c.idioma, indice: 0 });
      const a0b = assertCordial(c.texto, { idioma: c.idioma, indice: 0 });
      assert.equal(a0, a0b, 'el mismo índice produce la misma línea');
      const vistos = new Set<string>();
      for (let i = 0; i < 12; i++) {
        const actual = assertCordial(c.texto, { idioma: c.idioma, indice: i });
        const siguiente = assertCordial(c.texto, { idioma: c.idioma, indice: i + 1 });
        assert.notEqual(actual, siguiente, `índices ${i} y ${i + 1} repiten: ${actual}`);
        vistos.add(actual);
      }
      assert.ok(vistos.size >= 4, `poca variedad en ${c.familia}: ${[...vistos].join(' | ')}`);
    });
  }
});

describe('v3 · profundidad del repertorio', () => {
  test('las diez familias tienen al menos cuatro líneas distintas por idioma', () => {
    assert.equal(FAMILIAS.length, 10);
    for (const familia of FAMILIAS) {
      for (const idioma of ['es', 'en'] as Idioma[]) {
        const rep = repertorioDe(familia, idioma);
        const distintas = new Set(rep.sinNombre);
        assert.ok(
          distintas.size >= 4,
          `${familia}/${idioma} sinNombre tiene ${distintas.size} líneas`,
        );
        assert.equal(distintas.size, rep.sinNombre.length, `${familia}/${idioma} sinNombre repite líneas`);
        if (familia === 'saludo' || familia === 'despedida') {
          assert.ok(rep.conNombre, `${familia}/${idioma} necesita lista con nombre`);
          const conNombre = new Set(rep.conNombre);
          assert.ok(
            conNombre.size >= 4,
            `${familia}/${idioma} conNombre tiene ${conNombre.size} líneas`,
          );
          assert.equal(conNombre.size, rep.conNombre!.length, `${familia}/${idioma} conNombre repite líneas`);
        } else {
          assert.equal(rep.conNombre, undefined, `${familia} no debe tejer nombre`);
        }
      }
    }
  });
});

describe('v3 · cerca: dígitos, fechas, libro y ocasión', () => {
  test('ninguna plantilla del repertorio entero lleva dígitos, fechas ni libro', () => {
    for (const linea of todasLasPlantillas()) {
      assertCercaLinea(linea, 'plantilla');
    }
  });

  test('ninguna plantilla inglesa suena a calco ni afirma fecha u ocasión', () => {
    for (const linea of plantillasIngles()) {
      assertCercaLinea(linea, 'plantilla EN');
      assert.equal(TRADUCIDO.test(linea), false, linea);
      assert.equal(FUGAS_ES.test(linea), false, linea);
    }
  });

  test('ninguna respuesta viva de las diez familias lleva dígitos, fechas ni libro', () => {
    for (const [forma, entrada] of censoFormas()) {
      for (const idioma of ['es', 'en'] as Idioma[]) {
        for (const indice of [0, 1, 2, 3, 7]) {
          for (const flags of [false, true]) {
            const out = r(forma, {
              idioma,
              indice,
              primerSaludo: flags,
              primeraDespedida: flags,
              nombre: 'Oscar',
            });
            assert.ok(out, forma);
            assertCercaLinea(out, `${forma} → ${out}`);
            if (entrada.familia !== 'saludo' && entrada.familia !== 'despedida') {
              assert.equal(out.includes('Oscar'), false, `${forma} → ${out}`);
            }
          }
        }
      }
    }
  });

  test('el deseo de ocasión no afirma el día ni de quién es la ocasión', () => {
    const turnos = [
      'feliz cumpleaños', 'feliz navidad', 'feliz año nuevo', 'felices fiestas',
      'happy birthday', 'merry christmas', 'happy new year', 'happy holidays',
    ];
    for (const turno of turnos) {
      for (const indice of [0, 1, 2, 3, 4, 5]) {
        const out = assertCordial(turno, { indice, primerSaludo: true, primeraDespedida: true });
        assertCercaLinea(out, `${turno} → ${out}`);
        assert.equal(out.includes('Oscar'), false, out);
      }
    }
  });
});

describe('v3 · idioma de las familias nuevas', () => {
  test('el turno exclusivo manda aunque la sesión hable otra lengua', () => {
    assertIdioma(assertCordial('¿me escuchas?', { idioma: 'en' }), 'es', '¿me escuchas?');
    assertIdioma(assertCordial('can you hear me?', { idioma: 'es' }), 'en', 'can you hear me?');
    assertIdioma(assertCordial('feliz navidad', { idioma: 'en' }), 'es', 'feliz navidad');
    assertIdioma(assertCordial('happy holidays', { idioma: 'es' }), 'en', 'happy holidays');
  });
});

describe('v3 · pureza', () => {
  test('el módulo no usa Date ni Math.random', () => {
    const archivos = readdirSync(DIR).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    for (const f of archivos) {
      const src = readFileSync(join(DIR, f), 'utf8');
      assert.equal(src.includes('Math.random'), false, f);
      assert.equal(/\bDate\b/.test(src), false, `${f} usa Date`);
      assert.equal(/\blocalStorage\b|\bwriteFile|\bfetch\(/.test(src), false, f);
    }
  });
});
