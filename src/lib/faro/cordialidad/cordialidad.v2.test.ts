import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { detectarForma, responderCordialidad } from './cordialidad.ts';
import { censoFormas, familiaEfectiva } from './formas.ts';
import { plantillasIngles, repertorioDe, tejerNombre, todasLasPlantillas } from './repertorio.ts';
import type { ContextoCordial, Familia, Idioma } from './tipos.ts';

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
const TRADUCIDO = /\b(I am here|I am listening|Whenever you are ready|You are welcome|I will be here|Here, glad to talk)\b/;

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

describe('v2 · buenos deseos · español', () => {
  const formas = [
    'que tengas un buen día', 'Que tengas un buen dia', '¡Que tengas un buen día!',
    'que te vaya bien', 'Que te vaya bien.', 'que te vaya bieeen',
    'pásala bien', 'pasala bien', 'Pásala bien!',
    'cuídate', 'cuidate', 'Cuídate.', 'cuidateee',
    'pásalo bien', 'que estés bien', 'que tengas un lindo día',
    'disfruta tu día', 'que te vaya muy bien',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'buenosDeseos', 'es', { idioma: 'en', primerSaludo: true });
      assertIdioma(out, 'es', forma);
      assert.equal(out.includes('Oscar'), false, 'el nombre no entra en los buenos deseos');
      assert.equal(detectarForma(forma)?.familia, 'buenosDeseos');
    });
  }
});

describe('v2 · buenos deseos · inglés', () => {
  const formas = [
    'have a nice day', 'Have a nice day!', 'have a nice day.',
    'have a good one', 'Have a good one.', 'have a good oneee',
    'enjoy your day', 'Enjoy your day!', 'enjoy your day',
    'have a good day', 'have a great day', 'have a lovely day',
    'enjoy the rest of your day', 'all the best',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'buenosDeseos', 'en', { idioma: 'es', primerSaludo: true });
      assertIdioma(out, 'en', forma);
      assert.equal(out.includes('Oscar'), false, 'the name stays out of well-wishes');
      assert.equal(detectarForma(forma)?.familia, 'buenosDeseos');
    });
  }

  test('«take care» sigue en despedida', () => {
    assert.equal(detectarForma('take care')?.familia, 'despedida');
    assert.equal(detectarForma('Take care!')?.familia, 'despedida');
    const out = assertEnRepertorio('take care', 'despedida', 'en', { idioma: 'es' });
    assertIdioma(out, 'en', 'take care');
  });
});

describe('v2 · respuesta al agradecimiento · español', () => {
  const formas = [
    'de nada', 'De nada!', 'DE NADA', 'de nadaaa',
    'no hay de qué', 'no hay de que', 'No hay de qué.',
    'a la orden', 'A la orden!', 'a la orden.',
    'no hay problema', 'no es nada', 'con gusto',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'respuestaGracias', 'es', { idioma: 'en', primerSaludo: true });
      assertIdioma(out, 'es', forma);
      assert.equal(out.includes('Oscar'), false, 'el nombre no entra en la respuesta al agradecimiento');
      assert.equal(detectarForma(forma)?.familia, 'respuestaGracias');
    });
  }
});

describe('v2 · respuesta al agradecimiento · inglés', () => {
  const formas = [
    "you're welcome", 'youre welcome', "You're welcome!", 'you are welcome',
    'no problem', 'No problem.', 'no problemmm',
    'anytime', 'Anytime!', 'anytime.',
    "don't mention it", 'dont mention it', 'no worries', 'my pleasure',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'respuestaGracias', 'en', { idioma: 'es', primerSaludo: true });
      assertIdioma(out, 'en', forma);
      assert.equal(out.includes('Oscar'), false, 'the name stays out of welcome-replies');
      assert.equal(detectarForma(forma)?.familia, 'respuestaGracias');
    });
  }
});

describe('v2 · felicitación · español', () => {
  const formas = [
    'felicidades', 'Felicidades!', 'FELICIDADES', 'felicidadeees',
    'felicitaciones', 'Felicitaciones.', 'enhorabuena', '¡Enhorabuena!',
    'muchas felicidades', 'te felicito', 'en hora buena',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'felicitacion', 'es', { idioma: 'en', primerSaludo: true });
      assertIdioma(out, 'es', forma);
      assert.equal(out.includes('Oscar'), false, 'el nombre no entra en la felicitación');
      assert.equal(detectarForma(forma)?.familia, 'felicitacion');
    });
  }
});

describe('v2 · felicitación · inglés', () => {
  const formas = [
    'congrats', 'Congrats!', 'CONGRATS', 'congratsss',
    'congratulations', 'Congratulations.', 'congrats to you',
    'congratulations to you', 'many congratulations',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'felicitacion', 'en', { idioma: 'es', primerSaludo: true });
      assertIdioma(out, 'en', forma);
      assert.equal(out.includes('Oscar'), false, 'the name stays out of congratulations');
      assert.equal(detectarForma(forma)?.familia, 'felicitacion');
    });
  }
});

describe('v2 · disculpa · español', () => {
  const formas = [
    'perdón', 'perdon', 'Perdón!', 'PERDON', 'perdonnn',
    'disculpa', 'Disculpa.', 'perdón por eso', 'perdon por eso',
    'discúlpame', 'perdóname', 'lo siento', 'mil disculpas',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'disculpa', 'es', { idioma: 'en', primerSaludo: true });
      assertIdioma(out, 'es', forma);
      assert.equal(out.includes('Oscar'), false, 'el nombre no entra en la disculpa');
      assert.equal(/\d/.test(out), false, out);
      assert.equal(LIBRO.test(out), false, out);
      assert.equal(detectarForma(forma)?.familia, 'disculpa');
    });
  }
});

describe('v2 · disculpa · inglés', () => {
  const formas = [
    'sorry', 'Sorry!', 'SORRY', 'sorryyy',
    'my bad', 'My bad.', 'sorry about that', 'Sorry about that!',
    "I'm sorry", 'im sorry', 'i am sorry', 'so sorry', 'apologies',
  ];
  for (const forma of formas) {
    test(`reconoce «${forma}»`, () => {
      const out = assertEnRepertorio(forma, 'disculpa', 'en', { idioma: 'es', primerSaludo: true });
      assertIdioma(out, 'en', forma);
      assert.equal(out.includes('Oscar'), false, 'the name stays out of apologies');
      assert.equal(/\d/.test(out), false, out);
      assert.equal(LIBRO.test(out), false, out);
      assert.equal(detectarForma(forma)?.familia, 'disculpa');
    });
  }
});

describe('v2 · turnos mixtos de las familias nuevas → null', () => {
  const mixtos = [
    'que tengas un buen día y dime el saldo',
    'have a nice day, what is my balance',
    'de nada, borra ese gasto',
    "you're welcome, delete that expense",
    'felicidades, ¿cuánto gasté?',
    'congrats, how much did I spend?',
    'perdón, anota el café',
    'sorry, save 50',
    'cuídate 123',
    'have a nice day 20',
    'felicidades Oscar',
    'sorry Faro',
  ];
  for (const texto of mixtos) {
    test(`null para «${texto}»`, () => {
      assertNulo(texto, { idioma: 'es', primerSaludo: true });
      assertNulo(texto, { idioma: 'en', primerSaludo: true });
    });
  }
});

describe('v2 · dos familias en un turno → null', () => {
  const pares = [
    'hola felicidades',
    'gracias de nada',
    'thanks anytime',
    'adiós cuídate',
    'bye have a nice day',
    'perdón gracias',
    'sorry thanks',
    'felicidades y gracias',
    'congrats and thanks',
    'have a nice day, take care',
    'que te vaya bien, hasta luego',
    'hello sorry',
    'how are you congrats',
    'de nada, hasta luego',
  ];
  for (const texto of pares) {
    test(`null para «${texto}»`, () => {
      assertNulo(texto, { idioma: 'es' });
      assertNulo(texto, { idioma: 'en' });
    });
  }
});

describe('v2 · el nombre no entra en las cuatro familias nuevas', () => {
  const turnos: Array<{ texto: string; idioma: Idioma }> = [
    { texto: 'que tengas un buen día', idioma: 'es' },
    { texto: 'have a nice day', idioma: 'en' },
    { texto: 'de nada', idioma: 'es' },
    { texto: "you're welcome", idioma: 'en' },
    { texto: 'felicidades', idioma: 'es' },
    { texto: 'congrats', idioma: 'en' },
    { texto: 'perdón', idioma: 'es' },
    { texto: 'sorry', idioma: 'en' },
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

describe('v2 · rotación determinista de las familias nuevas', () => {
  const casos: Array<{ texto: string; idioma: Idioma; familia: Familia }> = [
    { texto: 'que tengas un buen día', idioma: 'es', familia: 'buenosDeseos' },
    { texto: 'have a nice day', idioma: 'en', familia: 'buenosDeseos' },
    { texto: 'de nada', idioma: 'es', familia: 'respuestaGracias' },
    { texto: "you're welcome", idioma: 'en', familia: 'respuestaGracias' },
    { texto: 'felicidades', idioma: 'es', familia: 'felicitacion' },
    { texto: 'congrats', idioma: 'en', familia: 'felicitacion' },
    { texto: 'perdón', idioma: 'es', familia: 'disculpa' },
    { texto: 'sorry', idioma: 'en', familia: 'disculpa' },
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
      assert.ok(vistos.size >= 2, `poca variedad en ${c.familia}: ${[...vistos].join(' | ')}`);
    });
  }
});

describe('v2 · cierre de sesión', () => {
  test('sin cierre, «buenas noches» sigue siendo saludo', () => {
    assert.equal(detectarForma('buenas noches')?.familia, 'saludo');
    const omitido = assertEnRepertorio('buenas noches', 'saludo', 'es', { idioma: 'en' });
    const falso = assertEnRepertorio('buenas noches', 'saludo', 'es', { idioma: 'en', cierre: false });
    assert.equal(omitido, falso);
    assertIdioma(omitido, 'es', 'buenas noches');
  });

  test('sin cierre, «good night» sigue siendo despedida', () => {
    assert.equal(detectarForma('good night')?.familia, 'despedida');
    const omitido = assertEnRepertorio('good night', 'despedida', 'en', { idioma: 'es' });
    const falso = assertEnRepertorio('good night', 'despedida', 'en', { idioma: 'es', cierre: false });
    assert.equal(omitido, falso);
    assertIdioma(omitido, 'en', 'good night');
  });

  test('con cierre, «buenas noches» se contesta como despedida', () => {
    const forma = detectarForma('buenas noches');
    assert.ok(forma);
    assert.equal(familiaEfectiva(forma, true), 'despedida');
    const out = assertEnRepertorio('buenas noches', 'despedida', 'es', { cierre: true, idioma: 'en' });
    assertIdioma(out, 'es', 'buenas noches');
    const saludo = lineasDe('saludo', 'es', false, 'Oscar');
    assert.equal(saludo.includes(out), false, out);
  });

  test('con cierre, «good night» se contesta como despedida', () => {
    const forma = detectarForma('good night');
    assert.ok(forma);
    assert.equal(familiaEfectiva(forma, true), 'despedida');
    const out = assertEnRepertorio('good night', 'despedida', 'en', { cierre: true, idioma: 'es' });
    assertIdioma(out, 'en', 'good night');
  });

  test('con cierre, las variantes dictadas de noche también cierran', () => {
    const noches = [
      '¡Buenas noches!', 'BUENAS NOCHES', 'buenas noches.', 'buenas nochesss',
      'muy buenas noches', 'Muy buenas noches!',
    ];
    for (const forma of noches) {
      const out = assertEnRepertorio(forma, 'despedida', 'es', { cierre: true });
      assertIdioma(out, 'es', forma);
    }
    const nights = ['Good night!', 'GOOD NIGHT', 'good night.', 'good niiight'];
    for (const forma of nights) {
      const out = assertEnRepertorio(forma, 'despedida', 'en', { cierre: true, idioma: 'es' });
      assertIdioma(out, 'en', forma);
    }
  });

  test('con cierre y primeraDespedida, el nombre entra una sola vez', () => {
    for (const indice of [0, 1, 2, 3, 4, 5]) {
      const es = assertEnRepertorio('buenas noches', 'despedida', 'es', {
        cierre: true,
        primeraDespedida: true,
        indice,
      });
      assert.equal(es.split('Oscar').length - 1, 1, es);
      const en = assertEnRepertorio('good night', 'despedida', 'en', {
        cierre: true,
        primeraDespedida: true,
        indice,
        idioma: 'en',
      });
      assert.equal(en.split('Oscar').length - 1, 1, en);
    }
  });

  test('con cierre y despedida posterior, el nombre no aparece', () => {
    const es = assertCordial('buenas noches', { cierre: true, primeraDespedida: false });
    assert.equal(es.includes('Oscar'), false, es);
    const en = assertCordial('good night', { cierre: true, primeraDespedida: false, idioma: 'en' });
    assert.equal(en.includes('Oscar'), false, en);
  });

  test('con cierre, primerSaludo no teje el nombre en «buenas noches»', () => {
    const out = assertCordial('buenas noches', {
      cierre: true,
      primerSaludo: true,
      primeraDespedida: false,
    });
    assert.equal(out.includes('Oscar'), false, out);
  });

  test('cierre no mueve otras formas de noche ajenas al encargo ni el resto del censo', () => {
    const hola = assertCordial('hola', { cierre: true, indice: 2 });
    const holaSin = assertCordial('hola', { indice: 2 });
    assert.equal(hola, holaSin);
    const bye = assertCordial('bye', { cierre: true, idioma: 'en', indice: 1 });
    const byeSin = assertCordial('bye', { idioma: 'en', indice: 1 });
    assert.equal(bye, byeSin);
  });
});

describe('v2 · cerca: dígitos, libro y voz inglesa', () => {
  test('ninguna plantilla lleva dígitos ni afirma el libro', () => {
    for (const linea of todasLasPlantillas()) {
      assert.equal(/\d/.test(linea), false, linea);
      assert.equal(LIBRO.test(linea), false, linea);
    }
  });

  test('ninguna plantilla inglesa suena a calco ni lleva dígitos', () => {
    for (const linea of plantillasIngles()) {
      assert.equal(/\d/.test(linea), false, linea);
      assert.equal(LIBRO.test(linea), false, linea);
      assert.equal(TRADUCIDO.test(linea), false, linea);
      assert.equal(FUGAS_ES.test(linea), false, linea);
    }
  });

  test('ninguna respuesta viva de las formas nuevas lleva dígitos ni afirma el libro', () => {
    const nuevas = new Set<Familia>(['buenosDeseos', 'respuestaGracias', 'felicitacion', 'disculpa']);
    for (const [forma, entrada] of censoFormas()) {
      if (!nuevas.has(entrada.familia)) continue;
      for (const indice of [0, 1, 2, 7]) {
        const out = r(forma, {
          idioma: 'es',
          indice,
          primerSaludo: true,
          primeraDespedida: true,
          nombre: 'Oscar',
        });
        assert.ok(out, forma);
        assert.equal(/\d/.test(out), false, `${forma} → ${out}`);
        assert.equal(LIBRO.test(out), false, `${forma} → ${out}`);
        assert.equal(out.includes('Oscar'), false, `${forma} → ${out}`);
      }
    }
  });

  test('con cierre, las respuestas de noche tampoco llevan dígitos ni libro', () => {
    for (const turno of ['buenas noches', 'good night', 'muy buenas noches']) {
      for (const indice of [0, 1, 5]) {
        const out = r(turno, { cierre: true, primeraDespedida: true, indice, idioma: 'es' });
        assert.ok(out, turno);
        assert.equal(/\d/.test(out), false, `${turno} → ${out}`);
        assert.equal(LIBRO.test(out), false, `${turno} → ${out}`);
      }
    }
  });
});

describe('v2 · idioma de las familias nuevas', () => {
  test('el turno exclusivo manda aunque la sesión hable otra lengua', () => {
    assertIdioma(assertCordial('felicidades', { idioma: 'en' }), 'es', 'felicidades');
    assertIdioma(assertCordial('congrats', { idioma: 'es' }), 'en', 'congrats');
    assertIdioma(assertCordial('de nada', { idioma: 'en' }), 'es', 'de nada');
    assertIdioma(assertCordial('sorry', { idioma: 'es' }), 'en', 'sorry');
    assertIdioma(assertCordial('que tengas un buen día', { idioma: 'en' }), 'es', 'que tengas un buen día');
    assertIdioma(assertCordial('have a nice day', { idioma: 'es' }), 'en', 'have a nice day');
  });
});
