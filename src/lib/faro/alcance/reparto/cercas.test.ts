// Las cercas del encargo: el exceso sobre el entero, la base fuera de la frase, la parte única, la cadena nombrando
// a la calculadora, las faltas, los huecos marcados, y que nada se asienta ni se escribe. Datos 100 % sintéticos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { repartir } from './reparto.ts';
import { falta, noReconocida, repartido, sinSignos } from './ayuda-prueba.ts';
import type { DatoFaltante, Idioma, RazonNoReconocida } from './tipos.ts';

const conYSin = (q: string): [string, string][] => [['con signos', q], ['sin signos', sinSignos(q)]];

describe('R2 · las fracciones que pasan del entero no reparten: sale la no reconocida nombrando el exceso', () => {
  const casos: [string, Idioma, string, number][] = [
    ['De los 900, la mitad para Carlos y dos tercios para Luis', 'es', '1/6', 150],
    ['Out of 900, half for Carlos and two thirds for Luis', 'en', '1/6', 150],
    ['De 900, la mitad para Carlos, la mitad para Luis, un tercio para Ana y el resto para mí', 'es', '1/3', 300],
  ];
  for (const [q, idioma, fr, monto] of casos) {
    it(`«${q}» → exceso ${fr} (${monto})`, () => {
      const r = noReconocida(repartir(q, idioma));
      assert.equal(r.razon, 'fracciones_exceden_el_entero');
      assert.deepEqual(r.exceso, { fraccion: fr, monto });
      assert.match(r.motivo, idioma === 'es' ? /pasan del entero por .*una parte negativa no se inventa/ : /exceed the whole by .*a negative share is not invented/);
    });
  }
});

describe('la cantidad fuera de la frase sale nombrando a quien llama', () => {
  const casos: [string, Idioma][] = [
    ['Repartí lo del sueldo entre mis hijos', 'es'],
    ['¿Cuánto le toca a cada uno si reparto mi quincena entre Carlos y Luis?', 'es'],
    ['De mi sueldo, la mitad para Carlos y el resto para mí', 'es'],
    ['Split my paycheck between my kids', 'en'],
  ];
  for (const [q, idioma] of casos) {
    for (const [etiqueta, v] of conYSin(q)) {
      it(`«${v}» (${etiqueta})`, () => {
        const r = noReconocida(repartir(v, idioma));
        assert.equal(r.razon, 'base_fuera_de_la_frase');
        assert.equal(r.dueno, 'quien_llama');
        assert.match(r.motivo, idioma === 'es' ? /Quien llama la busca/ : /The caller looks it up/);
      });
    }
  }
});

describe('una sola parte no es reparto: sale con su motivo', () => {
  const casos: [string, Idioma][] = [
    ['Reparto 900 entre Carlos', 'es'],
    ['Reparte 900 entre 1 persona', 'es'],
    ['Split 900 between 1 person', 'en'],
    ['De los 900, la mitad para Carlos', 'es'],
    ['Out of 900, half for Carlos', 'en'],
  ];
  for (const [q, idioma] of casos) {
    it(`«${q}»`, () => {
      const r = noReconocida(repartir(q, idioma));
      assert.equal(r.razon, 'una_sola_parte');
      assert.match(r.motivo, idioma === 'es' ? /Una sola parte no es reparto/ : /A single share is no split/);
    });
  }
});

describe('la cadena (repartir y operar sobre una parte, u operar y repartir) sale con su motivo, nombrando a la calculadora', () => {
  const casos: [string, Idioma, string[]][] = [
    ['Si reparto 900 entre Carlos, Luis y yo, ¿cuánto es la mitad de lo que le toca a Carlos?', 'es', ['repartir', 'la mitad']],
    ['Reparto la mitad de 900 entre Carlos y Luis', 'es', ['repartir', 'la mitad']],
    ['De los 900, la mitad para Carlos y el resto para mí, y a lo de Carlos le sumo 50', 'es', ['repartir', 'sumo']],
    ['Reparto 900 entre los 3 y a cada parte le quito el 10 por ciento', 'es', ['repartir', 'quito', 'por ciento']],
    ['De los 900, la mitad para Carlos y el resto entre Luis y yo', 'es', ['repartir', 'repartir una parte']],
    ["Split 900 between Carlos and Luis, then what is 10 percent of Carlos's share?", 'en', ['split', 'percent']],
    ['Out of 900, half for Carlos and the rest for me, then add 50 to my part', 'en', ['split', 'add']],
  ];
  for (const [q, idioma, ops] of casos) {
    it(`«${q}»`, () => {
      const r = noReconocida(repartir(q, idioma));
      assert.equal(r.razon, 'cadena');
      assert.equal(r.dueno, 'quien_llama');
      assert.deepEqual(r.operaciones, ops);
      assert.match(r.motivo, idioma === 'es' ? /no encadena; quien llama decide/ : /does not chain; the caller decides/);
      assert.match(r.motivo, /calculadora \(duet\/calculadora\)|calculator \(duet\/calculadora\)/);
      assert.match(r.motivo, new RegExp(`${ops.length} (operaciones|operations)`));
    });
  }
});

describe('las faltas: la cantidad o las partes', () => {
  const casos: [string, Idioma, 'R1' | 'R2', DatoFaltante][] = [
    ['Reparte entre Carlos y Luis, ¿cuánto toca?', 'es', 'R1', 'cantidad'],
    ['Split between Carlos and Luis, how much does each get?', 'en', 'R1', 'cantidad'],
    ['Reparto 900, ¿cuánto toca a cada uno?', 'es', 'R1', 'partes'],
    ['Reparto 900 entre mis hijos', 'es', 'R1', 'partes'],
    ['Reparto 900 entre nosotros', 'es', 'R1', 'partes'],
    ['Split 900 between us', 'en', 'R1', 'partes'],
    ['Reparto 900 entre 0', 'es', 'R1', 'partes'],
  ];
  for (const [q, idioma, forma, faltante] of casos) {
    it(`«${q}» → falta ${faltante}`, () => {
      const r = falta(repartir(q, idioma));
      assert.equal(r.forma, forma);
      assert.equal(r.faltante, faltante);
    });
  }
});

describe('lo que no se lee sin adivinar, y los huecos para la casa', () => {
  const casos: [string, Idioma, RazonNoReconocida, string | undefined][] = [
    ['Reparto 900 con Carlos y Luis', 'es', 'partes_no_reconocidas', undefined],
    ['Split 900 with Carlos and Luis', 'en', 'partes_no_reconocidas', undefined],
    ['Reparto 900 entre Carlos y 2 amigos', 'es', 'partes_no_reconocidas', undefined],
    ['De los 900, la mitad para Carlos, el resto para Luis y el resto para mí', 'es', 'partes_no_reconocidas', undefined],
    ['De los 900, el 50 % para Carlos y el resto para mí', 'es', 'forma_fuera_del_encargo', undefined],
    ['Out of 900, 50% for Carlos and the rest for me', 'en', 'forma_fuera_del_encargo', undefined],
    ['Si hubiera repartido 900 entre Carlos y Luis, ¿cuánto le habría tocado a cada uno?', 'es', 'supuesto', 'contrafactual'],
    ['If I had split 900 between Carlos and Luis, how much would each have got?', 'en', 'supuesto', 'contrafactual'],
    ['Reparto 900 y 50 entre Carlos y Luis', 'es', 'cifra_suelta', undefined],
    ['Reparto 10,5555 entre Carlos y Luis', 'es', 'cantidad_con_mas_de_dos_decimales', undefined],
    ['Split 10.5555 between Carlos and Luis', 'en', 'cantidad_con_mas_de_dos_decimales', undefined],
    ['Reparto 2,300 entre Carlos y Luis', 'es', 'cifra_ambigua', undefined],
    ['¿Cuánto es 2300 entre 4?', 'es', 'sin_reparto', 'calculadora'],
    ['¿Cuánto es 900 dividido entre 3?', 'es', 'sin_reparto', 'calculadora'],
    ['What is 900 divided by 3?', 'en', 'sin_reparto', 'calculadora'],
  ];
  for (const [q, idioma, razon, dueno] of casos) {
    it(`«${q}» → ${razon}`, () => {
      const r = noReconocida(repartir(q, idioma));
      assert.equal(r.razon, razon);
      assert.equal(r.dueno, dueno);
    });
  }
});

describe('nada se asienta ni se escribe; entrada y salida limpias', () => {
  it('misma frase, mismo resultado, objetos nuevos (sin estado)', () => {
    const q = 'De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí';
    const a = repartir(q, 'es');
    const b = repartir(q, 'es');
    assert.deepEqual(a, b);
    assert.notEqual(a, b);
  });
  it('ningún monto es infinito ni NaN, y la reconciliación cierra al centavo', () => {
    const frases: [string, Idioma][] = [
      ['Reparto 1 entre 3 personas', 'es'], ['Reparto 0 entre Carlos y Luis', 'es'], ['Split 1,000,000 seven ways', 'en'],
      ['De 0,01, la mitad para Ana y el resto para Luis', 'es'], ['Out of 7, a third for Ana and a third for Luis', 'en'],
    ];
    for (const [q, i] of frases) {
      const r = repartido(repartir(q, i));
      for (const p of r.partes) assert.ok(Number.isFinite(p.monto), q);
      const suma = Math.round((r.reconciliacion.sumaPartes + r.reconciliacion.sobrante + r.reconciliacion.sinAsignar) * 100);
      assert.equal(suma, Math.round(r.total * 100), q);
    }
  });
  it('idioma inválido o frase que no es texto lanzan TypeError', () => {
    assert.throws(() => repartir('Reparto 900 entre Carlos y Luis', 'fr' as Idioma), TypeError);
    assert.throws(() => repartir(900 as unknown as string, 'es'), TypeError);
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
