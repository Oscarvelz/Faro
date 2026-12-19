// Las cercas: lo que falta se nombra lado por lado; nunca se inventa una cifra, una ventana ni una tasa;
// el lado sin registro compara contra cero, declarado; «hoy» es parámetro; la entrada queda intacta;
// el módulo es autocontenido.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { responderComparacion } from './comparaciones.ts';
import {
  HOY, LIBRO, LIBRO_BANPRO_NIO, LIBRO_CARLOS_DEVUELVE, LIBRO_CHASE_REMESA, LIBRO_CORTO, LIBRO_DOS_CARLOS, LIBRO_NIO, LIBRO_PESOS, LIBRO_VISA_GASTO,
} from './libro-prueba.ts';
import type { Faltante, Linea, Resultado, ResultadoComparado, ResultadoFaltaDato } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');

function faltaDato(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
function comparado(r: Resultado): ResultadoComparado {
  assert.equal(r.estado, 'comparado', JSON.stringify(r));
  return r as ResultadoComparado;
}
const datos = (r: ResultadoFaltaDato) => r.faltantes.map((f: Faltante) => `${f.dato}:${f.lado ?? '-'}`);

describe('cerca · un lado sin registro: se declara y compara contra cero', () => {
  const casos: [string, string, number][] = [
    ['¿Quién me debe más, Carlos o Raúl?', 'raul', 500],
    ['Who owes me more, Carlos or Raul?', 'raul', 500],
    ['¿Tengo más en Chase o en BAC?', 'bac', 1900],
    ['Do I have more in Chase or in BAC?', 'bac', 1900],
    ['¿Cuál tarjeta debo más, la Visa o la Amex?', 'amex', 700],
    ['Which card do I owe more on, the Visa or the Amex?', 'amex', 700],
  ];
  for (const [q, ausente, otra] of casos) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = comparado(responderComparacion(LIBRO, v, O));
        assert.equal(r.b.nombre, ausente);
        assert.equal(r.b.registro, 'sin_registro');
        assert.equal(r.b.cifra.monto, 0);
        assert.equal(r.b.lineas, 0);
        assert.equal(r.a.cifra.monto, otra);
        assert.equal(r.respuesta, 'a');
        assert.ok(r.declaraciones.some((d) => d.includes(`«${ausente}»`) || d.includes(`"${ausente}"`)), JSON.stringify(r.declaraciones));
        assert.match(r.resumen, /sin registro en el libro|no record in the book/);
        assert.ok(r.resumen.includes('0.00 USD'));
      });
    }
  }
  it('el lado sin registro también puede ser el que responde («menos»)', () => {
    const r = comparado(responderComparacion(LIBRO, '¿A quién le presté menos, a Carlos o a Raúl?', O));
    assert.equal(r.respuesta, 'b');
    assert.equal(r.b.registro, 'sin_registro');
  });
});

describe('cerca · los dos lados sin registro: falta el dato y se nombran los dos', () => {
  const casos: [string, string, string][] = [
    ['¿Quién me debe más, Raúl o Sofía?', 'raul', 'sofia'],
    ['Who owes me more, Raul or Sofia?', 'raul', 'sofia'],
    ['¿Tengo más en BAC o en Ficohsa?', 'bac', 'ficohsa'],
    ['Do I have more in BAC or in Ficohsa?', 'bac', 'ficohsa'],
  ];
  for (const [q, a, b] of casos) {
    for (const v of [q, sinSignos(q)]) {
      it(`«${v}»`, () => {
        const r = faltaDato(responderComparacion(LIBRO, v, O));
        assert.deepEqual(datos(r), ['registro:-']);
        assert.ok(r.faltantes[0].detalle.includes(a) && r.faltantes[0].detalle.includes(b), r.faltantes[0].detalle);
      });
    }
  }
});

describe('cerca · C1, el frente sin ninguna línea: falta su gasto (ley de la categoría ausente), lado por lado', () => {
  it('«¿Gasté más en comida o en sushi?» (es y en)', () => {
    for (const q of ['¿Gasté más en comida o en sushi?', 'Did I spend more on food or on sushi?']) {
      const r = faltaDato(responderComparacion(LIBRO, q, O));
      assert.deepEqual(datos(r), ['gasto:b']);
      assert.ok(r.faltantes[0].detalle.includes('sushi'));
    }
  });
  it('los dos frentes ausentes se nombran los dos, en orden', () => {
    const r = faltaDato(responderComparacion(LIBRO, '¿Gasté más en sushi o en pizza?', O));
    assert.deepEqual(datos(r), ['gasto:a', 'gasto:b']);
  });
  it('el frente ausente va antes que el historial (libro corto)', () => {
    const r = faltaDato(responderComparacion(LIBRO_CORTO, '¿Gasté más en comida o en sushi?', O));
    assert.deepEqual(datos(r), ['gasto:b', 'historial:-']);
  });
  it('el ingreso ausente se nombra como ingreso', () => {
    const r = faltaDato(responderComparacion(LIBRO, '¿Entró más por el sueldo o por las propinas?', O));
    assert.deepEqual(datos(r), ['ingreso:b']);
  });
  it('un frente con líneas en el libro pero ninguna en la ventana compara contra cero, declarado', () => {
    const r = comparado(responderComparacion(LIBRO, '¿Gasté más en comida o en jardín?', O));
    assert.equal(r.b.registro, 'cero_en_ventana');
    assert.equal(r.b.cifra.monto, 0);
    assert.ok(r.declaraciones.some((d) => d.includes('jardin') && d.includes('cero')));
  });
});

describe('cerca · ventana: nunca se inventa', () => {
  it('ventana no cubierta → falta el historial (es y en)', () => {
    for (const q of ['¿Gasté más en comida o en transporte?', 'Did I spend more on food or on gas?']) {
      const r = faltaDato(responderComparacion(LIBRO_CORTO, q, O));
      assert.deepEqual(datos(r), ['historial:-']);
    }
  });
  it('«este año» no lo cubre un libro que empieza en agosto', () => {
    const r = faltaDato(responderComparacion(LIBRO, '¿Gasté más en comida o en transporte este año?', O));
    assert.deepEqual(datos(r), ['historial:-']);
  });
  it('un periodo que no se fija en fechas → falta el periodo (es y en)', () => {
    for (const q of ['¿Gasté más en comida o en transporte en las vacaciones?', 'Did I spend more on food or on gas over the holidays?']) {
      const r = faltaDato(responderComparacion(LIBRO, q, O));
      assert.deepEqual(datos(r), ['periodo:-']);
    }
  });
  it('dos frentes con dos periodos → falta el periodo (una sola ventana para los dos lados)', () => {
    const r = faltaDato(responderComparacion(LIBRO, '¿Gasté más en comida en noviembre o en transporte en octubre?', O));
    assert.deepEqual(datos(r), ['periodo:-']);
  });
  it('un flujo de C2 con periodo no cubierto → falta el historial', () => {
    const r = faltaDato(responderComparacion(LIBRO, '¿A quién le presté más en julio, a Carlos o a Luis?', O));
    assert.deepEqual(datos(r), ['historial:-']);
  });
});

describe('cerca · dos monedas sin tasa: falta la tasa, lado por lado', () => {
  it('C1 (es y en): transporte trae córdobas', () => {
    for (const q of ['¿Gasté más en comida o en transporte?', 'Did I spend more on food or on transport?']) {
      const r = faltaDato(responderComparacion(LIBRO_NIO, q, O));
      assert.deepEqual(datos(r), ['tasa:b']);
      assert.ok(r.faltantes[0].detalle.includes('NIO→USD'));
    }
  });
  it('C2: Luis prestado en córdobas', () => {
    const r = faltaDato(responderComparacion(LIBRO_BANPRO_NIO, '¿Quién me debe más, Carlos o Luis?', O));
    assert.deepEqual(datos(r), ['tasa:b']);
  });
  it('C3: Banpro llevado en córdobas', () => {
    const r = faltaDato(responderComparacion(LIBRO_BANPRO_NIO, '¿Tengo más en Chase o en Banpro?', O));
    assert.deepEqual(datos(r), ['tasa:b']);
    assert.ok(r.faltantes[0].detalle.includes('NIO→USD'));
  });
  it('con la tasa dada se compara, y la tasa se declara', () => {
    const r = comparado(responderComparacion(LIBRO_BANPRO_NIO, '¿Tengo más en Chase o en Banpro?', { hoy: HOY, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.027 }] }));
    assert.deepEqual([r.a.cifra.monto, r.b.cifra.monto, r.diferencia.monto], [1900, 729, 1171]);
    assert.ok(r.declaraciones.some((d) => d.includes('1 NIO = 0.027 USD')));
    const c1 = comparado(responderComparacion(LIBRO_NIO, '¿Gasté más en comida o en transporte?', { hoy: HOY, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.027 }] }));
    assert.deepEqual([c1.a.cifra.monto, c1.b.cifra.monto], [300, 229.99]);
  });
  it('la tasa nunca se invierte: USD→NIO no sirve para NIO→USD', () => {
    const r = faltaDato(responderComparacion(LIBRO_NIO, '¿Gasté más en comida o en transporte?', { hoy: HOY, tasas: [{ de: 'USD', a: 'NIO', tasa: 36.6 }] }));
    assert.deepEqual(datos(r), ['tasa:b']);
  });
  it('las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD', () => {
    const tasas = [{ de: 'NIO', a: 'EUR', tasa: 0.025 }, { de: 'EUR', a: 'USD', tasa: 1.08 }];
    const r = faltaDato(responderComparacion(LIBRO_NIO, '¿Gasté más en comida o en transporte?', { hoy: HOY, tasas }));
    assert.deepEqual(datos(r), ['tasa:b']);
  });
  it('«pesos» nunca se vuelven otra moneda por sí solos', () => {
    const r = faltaDato(responderComparacion(LIBRO_PESOS, '¿Gasté más en comida o en transporte?', O));
    assert.deepEqual(datos(r), ['tasa:a']);
    assert.ok(r.faltantes[0].detalle.includes('PESOS→USD'));
  });
  it('la frase pide otra moneda: «en córdobas» sin tasa → falta la tasa en los dos lados', () => {
    const r = faltaDato(responderComparacion(LIBRO, '¿Tengo más en Chase o en Banpro en córdobas?', O));
    assert.deepEqual(datos(r), ['tasa:a', 'tasa:b']);
    assert.ok(r.faltantes.every((f) => f.detalle.includes('USD→NIO')));
  });
});

describe('cerca · líneas que el libro no dice si suben o bajan: se pregunta, no se supone', () => {
  it('C2: Carlos con un ingreso en su cuenta → falta la deuda de Carlos', () => {
    const r = faltaDato(responderComparacion(LIBRO_CARLOS_DEVUELVE, '¿Quién me debe más, Carlos o Luis?', O));
    assert.deepEqual(datos(r), ['deuda:a']);
  });
  it('C2: lo prestado (bruto) no pregunta por esas líneas', () => {
    const r = comparado(responderComparacion(LIBRO_CARLOS_DEVUELVE, '¿A quién le presté más, a Carlos o a Luis?', O));
    assert.equal(r.a.cifra.monto, 500);
  });
  it('C3: la Visa con un gasto en su cuenta → falta la deuda (como la forma 8)', () => {
    const r = faltaDato(responderComparacion(LIBRO_VISA_GASTO, '¿Cuál tarjeta debo más, la Visa o la Mastercard?', O));
    assert.deepEqual(datos(r), ['deuda:a']);
  });
  it('C3: una remesa sin dirección en Chase → falta el saldo', () => {
    const r = faltaDato(responderComparacion(LIBRO_CHASE_REMESA, '¿Tengo más en Chase o en Banpro?', O));
    assert.deepEqual(datos(r), ['saldo:a']);
  });
});

describe('cerca · nunca elige en silencio', () => {
  it('C2: «Carlos» casa con dos personas → falta el ciudadano', () => {
    const r = faltaDato(responderComparacion(LIBRO_DOS_CARLOS, '¿Quién me debe más, Carlos o Luis?', O));
    assert.deepEqual(datos(r), ['ciudadano:a']);
    assert.ok(r.faltantes[0].detalle.includes('Carlos Ruiz'));
  });
  it('C3: «Banpro» casa con dos cuentas → falta la cuenta', () => {
    const libro: Linea[] = [...LIBRO, { fecha: '2026-09-04', monto: 50, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banpro Ahorro', nota: 'deposito de prueba' }];
    const r = faltaDato(responderComparacion(libro, '¿Tengo más en Chase o en Banpro?', O));
    assert.deepEqual(datos(r), ['cuenta:b']);
  });
  it('C2 sin qué medir: «¿Quién gastó más, Carlos o Luis?» → falta la medida', () => {
    const r = faltaDato(responderComparacion(LIBRO, '¿Quién gastó más, Carlos o Luis?', O));
    assert.deepEqual(datos(r), ['medida:-']);
  });
});

describe('cerca · «hoy» es parámetro; el módulo no lee el reloj', () => {
  it('sin «hoy» válido no responde', () => {
    assert.throws(() => responderComparacion(LIBRO, '¿Gasté más en comida o en transporte?', { hoy: '' }));
    assert.throws(() => responderComparacion(LIBRO, '¿Gasté más en comida o en transporte?', { hoy: '2026-13-01' }));
  });
  it('otro «hoy», otra ventana', () => {
    const r = comparado(responderComparacion(LIBRO, '¿Gasté más en comida o en transporte?', { hoy: '2026-12-02' }));
    assert.deepEqual([r.ventana.desde, r.ventana.hasta], ['2026-09-01', '2026-11-30']);
    const r2 = faltaDato(responderComparacion(LIBRO, '¿Gasté más en comida o en transporte?', { hoy: '2026-10-05' }));
    assert.deepEqual(datos(r2), ['historial:-']);
  });
  it('líneas después de hoy quedan fuera, y se declara', () => {
    const r = comparado(responderComparacion(LIBRO, '¿Tengo más en Chase o en Banpro?', { hoy: '2026-10-31' }));
    assert.deepEqual([r.a.cifra.monto, r.b.cifra.monto], [1700, 750]);
    assert.ok(r.declaraciones.some((d) => /después de hoy/.test(d)));
  });
  it('ninguna fuente del módulo lee el reloj', () => {
    for (const f of fuentes()) {
      const src = readFileSync(join(AQUI, f), 'utf8');
      assert.doesNotMatch(src, /Date\.now|new Date\(\)|performance\.now/, f);
    }
  });
});

describe('cerca · el módulo no toca la entrada ni enruta', () => {
  it('el libro y las tasas quedan iguales (congelados y comparados)', () => {
    const libro = structuredClone(LIBRO_BANPRO_NIO) as Linea[];
    const tasas = [{ de: 'NIO', a: 'USD', tasa: 0.027 }];
    const copia = structuredClone({ libro, tasas });
    for (const l of libro) Object.freeze(l);
    Object.freeze(libro);
    for (const q of ['¿Tengo más en Chase o en Banpro?', '¿Quién me debe más, Carlos o Luis?', '¿Gasté más en comida o en transporte?']) {
      responderComparacion(libro, q, { hoy: HOY, tasas });
    }
    assert.deepEqual({ libro, tasas }, copia);
  });
  it('los únicos estados de salida son comparar, nombrar lo que falta o no reconocer', () => {
    const frases = ['¿Gasté más en comida o en transporte?', '¿Quién me debe más, Raúl o Sofía?', '¿Cuánto gasté en comida?', 'Si hubiera gastado menos, ¿tendría más?'];
    for (const q of frases) assert.ok(['comparado', 'falta_dato', 'no_reconocida'].includes(responderComparacion(LIBRO, q, O).estado));
  });
  it('el módulo es autocontenido: ninguna fuente importa de fuera de su carpeta', () => {
    let leidos = 0;
    for (const f of fuentes()) {
      if (f === 'frontera.test.ts') continue; // la frontera importa los módulos hermanos de forma dinámica, solo en pruebas
      const src = readFileSync(join(AQUI, f), 'utf8');
      const imports = [...src.matchAll(/^import [^;]*? from '([^']+)';$/gm)].map((m) => m[1]);
      leidos += imports.length;
      for (const i of imports) assert.ok(i.startsWith('./') || i.startsWith('node:'), `${f}: ${i}`);
      assert.doesNotMatch(src, /\.\.\/(contrafactual|derivadas)/, f);
    }
    assert.ok(leidos > 20, `solo se leyeron ${leidos} imports: la prueba no está leyendo las fuentes`);
  });
  it('las dos cifras van siempre, también en el cero declarado y en el empate', () => {
    for (const q of ['¿Quién me debe más, Carlos o Raúl?', '¿Gasté más en cine o en libros?', '¿Gasté más en comida o en jardín?']) {
      const r = comparado(responderComparacion(LIBRO, q, O));
      assert.equal(typeof r.a.cifra.monto, 'number');
      assert.equal(typeof r.b.cifra.monto, 'number');
      assert.equal((r.resumen.match(/\d+\.\d\d USD/g) ?? []).length >= 2, true, r.resumen);
    }
  });
});

describe('puerta de no reconocido', () => {
  it('sin «más» ni «menos» no es comparación', () => {
    const r = responderComparacion(LIBRO, '¿Cuánto gasté en comida y en transporte?', O);
    assert.equal(r.estado, 'no_reconocida');
    if (r.estado === 'no_reconocida') assert.equal(r.razon, 'sin_forma');
  });
  it('con «más» pero sin dos lados tampoco', () => {
    const r = responderComparacion(LIBRO, '¿En qué gasté más?', O);
    assert.equal(r.estado, 'no_reconocida');
  });
});

const AQUI = dirname(fileURLToPath(import.meta.url));
function fuentes(): string[] {
  return readdirSync(AQUI).filter((f) => f.endsWith('.ts'));
}
