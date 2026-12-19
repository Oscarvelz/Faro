// Las formas del encargo: R1 (partes iguales, por lista nombrada y por número dicho) y R2 (fracciones nombradas con
// el resto calculado), en los dos idiomas, con signos, sin signos y dictadas; el sobrante del redondeo declarado y
// la reconciliación de las partes contra el total. Datos 100 % sintéticos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { repartir } from './reparto.ts';
import { plano, repartido, variantes } from './ayuda-prueba.ts';
import type { Idioma } from './tipos.ts';

interface CasoR1 {
  q: string;
  idioma: Idioma;
  total: number;
  partes: number;
  porParte: number;
  nombres: string[] | null;
  moneda: string | null;
  sobrante: number;
}

const R1_LISTA: CasoR1[] = [
  { q: 'Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?', idioma: 'es', total: 900, partes: 3, porParte: 300, nombres: ['Carlos', 'Luis', 'yo'], moneda: 'USD', sobrante: 0 },
  { q: 'Reparte 1.200 córdobas entre Ana, Marta, José y yo', idioma: 'es', total: 1200, partes: 4, porParte: 300, nombres: ['Ana', 'Marta', 'José', 'yo'], moneda: 'NIO', sobrante: 0 },
  { q: 'Divide 600 entre Carlos y Luis', idioma: 'es', total: 600, partes: 2, porParte: 300, nombres: ['Carlos', 'Luis'], moneda: null, sobrante: 0 },
  { q: 'If I split 900 dollars between Carlos, Luis and me, how much does each get?', idioma: 'en', total: 900, partes: 3, porParte: 300, nombres: ['Carlos', 'Luis', 'me'], moneda: 'USD', sobrante: 0 },
  { q: 'Split $1,500 among Ana, Marta, Jose, and me', idioma: 'en', total: 1500, partes: 4, porParte: 375, nombres: ['Ana', 'Marta', 'Jose', 'me'], moneda: 'USD', sobrante: 0 },
];

const R1_NUMERO: CasoR1[] = [
  { q: 'Repartiendo 500 entre los 4, ¿cuánto toca?', idioma: 'es', total: 500, partes: 4, porParte: 125, nombres: null, moneda: null, sobrante: 0 },
  { q: 'Reparte 900 entre 3 personas', idioma: 'es', total: 900, partes: 3, porParte: 300, nombres: null, moneda: null, sobrante: 0 },
  { q: '¿Cuánto toca a cada uno si repartimos novecientos dólares entre los tres?', idioma: 'es', total: 900, partes: 3, porParte: 300, nombres: null, moneda: 'USD', sobrante: 0 },
  { q: 'Split 500 four ways', idioma: 'en', total: 500, partes: 4, porParte: 125, nombres: null, moneda: null, sobrante: 0 },
  { q: 'Split 900 dollars between the three of us', idioma: 'en', total: 900, partes: 3, porParte: 300, nombres: null, moneda: 'USD', sobrante: 0 },
  { q: 'Divide 1,000 into 4 equal parts', idioma: 'en', total: 1000, partes: 4, porParte: 250, nombres: null, moneda: null, sobrante: 0 },
];

function probarR1(casos: CasoR1[], origen: 'lista' | 'numero') {
  for (const c of casos) {
    for (const [etiqueta, v] of variantes(c.q)) {
      it(`«${v}» (${etiqueta})`, () => {
        const r = repartido(repartir(v, c.idioma));
        assert.equal(r.forma, 'R1');
        assert.equal(r.origenPartes, origen);
        assert.equal(r.total, c.total);
        assert.equal(r.numeroPartes, c.partes);
        assert.equal(r.porParte, c.porParte);
        assert.equal(r.partes.length, c.partes);
        assert.ok(r.partes.every((p) => p.monto === c.porParte && !p.calculada && p.fraccion === null));
        assert.equal(r.moneda, c.moneda);
        assert.equal(r.reconciliacion.sobrante, c.sobrante);
        assert.equal(r.reconciliacion.sinAsignar, 0);
        if (c.nombres) {
          const esperados = etiqueta === 'dictada' ? c.nombres.map(plano) : c.nombres;
          assert.deepEqual(r.partes.map((p) => p.nombre), esperados);
        } else assert.ok(r.partes.every((p) => p.nombre === null));
      });
    }
  }
}

describe('R1 · partes iguales por lista nombrada', () => probarR1(R1_LISTA, 'lista'));
describe('R1 · partes iguales por número dicho', () => probarR1(R1_NUMERO, 'numero'));

describe('R1 · el sobrante del redondeo se declara, nunca se pierde ni se reparte en silencio', () => {
  const casos: [string, Idioma, number, number, string, RegExp][] = [
    ['Reparto 1.000 entre Carlos, Luis y yo', 'es', 333.33, 0.01, '1000/3', /tocan 333,33 a cada uno y sobran 0,01/],
    ['Split 1,000 dollars three ways', 'en', 333.33, 0.01, '1000/3', /each gets 333\.33, and 0\.01 is left over/],
    ['Reparto 2 entre 3 personas', 'es', 0.66, 0.02, '2/3', /tocan 0,66 a cada uno y sobran 0,02/],
    ['Reparto 100 entre 7', 'es', 14.28, 0.04, '100/7', /tocan 14,28 a cada uno y sobran 0,04/],
  ];
  for (const [q, idioma, parte, sobrante, exacto, resumen] of casos) {
    it(`«${q}» → ${parte} por parte, sobrante ${sobrante}`, () => {
      const r = repartido(repartir(q, idioma));
      assert.equal(r.porParte, parte);
      assert.equal(r.reconciliacion.sobrante, sobrante);
      assert.ok(r.partes.every((p) => p.redondeado && p.exacto === exacto));
      assert.match(r.resumen, resumen);
      assert.ok(r.declaraciones.some((d) => /hacia abajo|cut down/.test(d) && /(no se reparten ni se cargan a nadie|neither split nor loaded on anyone)/.test(d)));
      // El sobrante no se carga a la primera parte: todas iguales.
      assert.equal(new Set(r.partes.map((p) => p.monto)).size, 1);
    });
  }
  it('«Reparto 10 entre 4 personas» → 2,50 exacto, sin sobrante ni declaración de redondeo', () => {
    const r = repartido(repartir('Reparto 10 entre 4 personas', 'es'));
    assert.equal(r.porParte, 2.5);
    assert.equal(r.reconciliacion.sobrante, 0);
    assert.match(r.resumen, /tocan 2,50 a cada uno; no sobra nada/);
    assert.ok(r.partes.every((p) => !p.redondeado));
    assert.ok(!r.declaraciones.some((d) => /hacia abajo/.test(d)));
  });
  it('«Reparto 2.300,50 entre 2» → 1.150,25', () => {
    const r = repartido(repartir('Reparto 2.300,50 entre 2', 'es'));
    assert.equal(r.porParte, 1150.25);
    assert.equal(r.totalTexto, '2.300,5');
  });
  it('el resumen de la R1 con lista nombra las partes', () => {
    const r = repartido(repartir('Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?', 'es'));
    assert.equal(r.resumen, '900 USD entre 3 (Carlos, Luis, yo): tocan 300 a cada uno; no sobra nada.');
    assert.ok(r.declaraciones.some((d) => d === '«yo» cuenta como una parte.'));
    assert.ok(r.declaraciones.some((d) => /no se buscan en ningún registro/.test(d)));
  });
});

interface CasoR2 {
  q: string;
  idioma: Idioma;
  total: number;
  partes: [string, string | null, number][]; // nombre, fracción («1/2») o null para el resto, monto
  sobrante: number;
  sinAsignar: number;
}

const R2: CasoR2[] = [
  {
    q: 'De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí',
    idioma: 'es',
    total: 900,
    partes: [['Carlos', '1/2', 450], ['Luis', '1/3', 300], ['mí', null, 150]],
    sobrante: 0,
    sinAsignar: 0,
  },
  {
    q: 'Out of 900, half for Carlos, a third for Luis, and the rest for me',
    idioma: 'en',
    total: 900,
    partes: [['Carlos', '1/2', 450], ['Luis', '1/3', 300], ['me', null, 150]],
    sobrante: 0,
    sinAsignar: 0,
  },
  {
    q: 'Out of 1,200, a quarter for Ana, two thirds for Luis, and the rest for me',
    idioma: 'en',
    total: 1200,
    partes: [['Ana', '1/4', 300], ['Luis', '2/3', 800], ['me', null, 100]],
    sobrante: 0,
    sinAsignar: 0,
  },
  {
    q: 'De 600, dos quintos para Ana, la cuarta parte para Luis y lo demás para mí',
    idioma: 'es',
    total: 600,
    partes: [['Ana', '2/5', 240], ['Luis', '1/4', 150], ['mí', null, 210]],
    sobrante: 0,
    sinAsignar: 0,
  },
];

describe('R2 · reparto por fracciones nombradas, con el resto calculado', () => {
  for (const c of R2) {
    for (const [etiqueta, v] of variantes(c.q)) {
      it(`«${v}» (${etiqueta})`, () => {
        const r = repartido(repartir(v, c.idioma));
        assert.equal(r.forma, 'R2');
        assert.equal(r.origenPartes, 'fracciones');
        assert.equal(r.total, c.total);
        assert.equal(r.porParte, null);
        assert.equal(r.numeroPartes, c.partes.length);
        const nombres = c.partes.map(([n]) => (etiqueta === 'dictada' ? plano(n) : n));
        assert.deepEqual(r.partes.map((p) => p.nombre), nombres);
        assert.deepEqual(r.partes.map((p) => p.fraccion), c.partes.map(([, f]) => f));
        assert.deepEqual(r.partes.map((p) => p.monto), c.partes.map(([, , m]) => m));
        assert.deepEqual(r.partes.map((p) => p.calculada), c.partes.map(([, f]) => f === null));
        assert.equal(r.reconciliacion.sumaPartes, c.total);
        assert.equal(r.reconciliacion.sobrante, c.sobrante);
        assert.equal(r.reconciliacion.sinAsignar, c.sinAsignar);
      });
    }
  }
  it('el resto se declara como calculado y el resumen lo marca', () => {
    const r = repartido(repartir('De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí', 'es'));
    assert.equal(r.resumen, 'De 900: Carlos 450 (la mitad), Luis 300 (un tercio), mí 150 (el resto, calculado); no sobra nada.');
    assert.ok(r.declaraciones.some((d) => /El resto \(para mí\) es calculado: 900 menos las partes nombradas a dos decimales = 150\./.test(d)));
    assert.ok(r.declaraciones.some((d) => d === 'Reconciliación: partes 900 = 900.'));
  });
});

describe('R2 · redondeo de cada parte declarado y la suma reconciliada contra el total', () => {
  it('«De 1.000 dólares, un tercio para Ana y el resto para mí»: Ana 333,33; el resto 666,67 lleva el corte', () => {
    const r = repartido(repartir('De 1.000 dólares, un tercio para Ana y el resto para mí', 'es'));
    assert.deepEqual(r.partes.map((p) => p.monto), [333.33, 666.67]);
    assert.equal(r.partes[0].redondeado, true);
    assert.equal(r.partes[0].exacto, '1000/3');
    assert.equal(r.partes[1].exacto, '2000/3');
    assert.equal(r.partes[1].redondeado, true);
    assert.equal(r.reconciliacion.sumaPartes, 1000);
    assert.equal(r.reconciliacion.sobrante, 0);
    assert.equal(r.moneda, 'USD');
    assert.ok(r.declaraciones.some((d) => /un tercio de 1\.000 es 1000\/3 exacto: se corta hacia abajo al centavo, 333,33\./.test(d)));
    assert.ok(r.declaraciones.some((d) => /queda dentro del resto, porque el resto es lo que queda/.test(d)));
  });
  it('«De 1.000, un tercio para Ana, un tercio para Luis y un tercio para Marta»: 333,33 cada una y sobran 0,01', () => {
    const r = repartido(repartir('De 1.000, un tercio para Ana, un tercio para Luis y un tercio para Marta', 'es'));
    assert.deepEqual(r.partes.map((p) => p.monto), [333.33, 333.33, 333.33]);
    assert.equal(r.reconciliacion.sumaPartes, 999.99);
    assert.equal(r.reconciliacion.sobrante, 0.01);
    assert.equal(r.reconciliacion.sinAsignar, 0);
    assert.match(r.resumen, /sobran 0,01\.$/);
    assert.ok(r.declaraciones.some((d) => d === 'Reconciliación: partes 999,99 + sobrante 0,01 = 1.000.'));
  });
  it('sin «el resto», lo que las fracciones no cubren queda sin asignar y se dice', () => {
    const r = repartido(repartir('De los 900, la mitad para Carlos y un tercio para Luis', 'es'));
    assert.deepEqual(r.partes.map((p) => p.monto), [450, 300]);
    assert.equal(r.reconciliacion.sinAsignar, 150);
    assert.equal(r.reconciliacion.sobrante, 0);
    assert.match(r.resumen, /quedan 150 sin asignar\.$/);
  });
});

describe('R2 · fracciones que suman el entero exacto con «el resto»: el resto es cero y se declara', () => {
  const casos: [string, Idioma][] = [
    ['De los 900, la mitad para Carlos, la mitad para Luis y el resto para mí', 'es'],
    ['Out of 900, half for Carlos, half for Luis, and the rest for me', 'en'],
  ];
  for (const [q, idioma] of casos) {
    it(`«${q}»`, () => {
      const r = repartido(repartir(q, idioma));
      assert.deepEqual(r.partes.map((p) => p.monto), [450, 450, 0]);
      assert.equal(r.partes[2].calculada, true);
      assert.ok(r.declaraciones.some((d) => (idioma === 'es' ? /el resto \(para mí\) es cero/ : /the rest \(for me\) is zero/).test(d)));
    });
  }
});
