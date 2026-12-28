// Pruebas de las cercas: ventana no cubierta, categoría ausente, total en cero, periodo sin resolver,
// dos monedas sin tasa, tasas nunca invertidas, «pesos», redondeo, «hoy» obligatorio, entrada intacta,
// módulo autocontenido. Datos 100 % sintéticos (libro-prueba.ts).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { responderDerivada as responder } from './derivadas.ts';
import { HOY, LIBRO, LIBRO_CORTO, LIBRO_NIO, LIBRO_SIN_INGRESO_EN_VENTANA } from './libro-prueba.ts';
import type { Linea, Resultado, ResultadoCalculado, ResultadoFaltaDato } from './tipos.ts';

const O = { hoy: HOY };
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');

function falta(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
function calc(r: Resultado): ResultadoCalculado {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  return r as ResultadoCalculado;
}
const datos = (r: ResultadoFaltaDato) => r.faltantes.map((f) => f.dato);

describe('cerca · la ventana no cubierta: falta el historial y se nombra', () => {
  // LIBRO_CORTO empieza el 2026-10-15.
  const casos = [
    ['¿Cuánto gasto en café por semana?', 'ritmo'],
    ['How much do I spend on coffee per week?', 'ritmo'],
    ['¿Qué porcentaje de mi ingreso se va en la renta?', 'parte'],
    ['What share of my income goes to rent?', 'parte'],
    ['¿Cuánto más gasté en gasolina en noviembre que en octubre?', 'diferencia'],
    ['How much more did I spend on gas in November than in October?', 'diferencia'],
  ] as const;
  for (const [q, forma] of casos) {
    for (const v of [q, sinSignos(q)]) {
      it(`${forma}: «${v}»`, () => {
        const r = falta(responder(LIBRO_CORTO, v, O));
        assert.equal(r.forma, forma);
        assert.deepEqual(datos(r), ['historial']);
        assert.match(r.faltantes[0].detalle, /2026-10-15/);
      });
    }
  }

  it('D1 con «este año»: el libro empieza en agosto, no cubre desde enero', () => {
    const r = falta(responder(LIBRO, '¿Cuánto gasto en café al mes este año?', O));
    assert.deepEqual(datos(r), ['historial']);
    assert.match(r.faltantes[0].detalle, /2026-01-01 al 2026-12-19/);
  });

  it('D3: solo el periodo no cubierto falla; nunca cuenta como cero', () => {
    // Octubre no está cubierto en LIBRO_CORTO; noviembre sí. No se devuelve 80 − 0.
    const r = falta(responder(LIBRO_CORTO, '¿Cuánto más gasté en gasolina en noviembre que en octubre?', O));
    assert.equal(r.faltantes.length, 1);
    assert.match(r.faltantes[0].detalle, /2026-10-01 al 2026-10-31/);
  });

  it('libro vacío: se nombra que no hay historial, después de la categoría', () => {
    const r = falta(responder([], '¿Cuánto gasto en café por semana?', O));
    assert.deepEqual(datos(r), ['gasto', 'historial']);
    assert.match(r.faltantes[1].detalle, /está vacío/);
  });
});

describe('cerca · la categoría ausente: falta el gasto y se nombra primero', () => {
  const casos = [
    ['¿Cuánto gasto en sushi por semana?', 'ritmo', 'gasto'],
    ['How much do I spend on sushi per week?', 'ritmo', 'gasto'],
    ['¿Qué porcentaje de mi ingreso se va en sushi?', 'parte', 'gasto'],
    ['What percentage of my spending is sushi?', 'parte', 'gasto'],
    ['¿Cuánto más gasté en sushi este mes que el mes pasado?', 'diferencia', 'gasto'],
    ['How much more did I spend on sushi this month than last month?', 'diferencia', 'gasto'],
  ] as const;
  for (const [q, forma, dato] of casos) {
    for (const v of [q, sinSignos(q)]) {
      it(`${forma}: «${v}»`, () => {
        const r = falta(responder(LIBRO, v, O));
        assert.equal(r.forma, forma);
        assert.deepEqual(datos(r), [dato]);
        assert.match(r.faltantes[0].detalle, /sushi/);
      });
    }
  }

  it('el gasto ausente va antes que el historial (libro corto)', () => {
    const r = falta(responder(LIBRO_CORTO, '¿Cuánto gasto en sushi por semana?', O));
    assert.deepEqual(datos(r), ['gasto', 'historial']);
  });

  it('el gasto ausente va antes que el periodo sin resolver', () => {
    const r = falta(responder(LIBRO, '¿Cuánto más gasté en sushi este mes que el pasado?', O));
    assert.deepEqual(datos(r), ['gasto', 'periodo']);
  });

  it('el gasto ausente va antes que la unidad que falta', () => {
    const r = falta(responder(LIBRO, '¿Cuál es mi gasto promedio en sushi?', O));
    assert.deepEqual(datos(r), ['gasto', 'unidad']);
  });

  it('el ingreso ausente se nombra como ingreso', () => {
    const r = falta(responder(LIBRO.filter((l) => l.tipo !== 'ingreso'), '¿Cuánto menos entró en noviembre que en octubre?', O));
    assert.deepEqual(datos(r), ['ingreso']);
  });
});

describe('cerca · el total en cero o fuera del libro: nunca se divide contra nada', () => {
  it('ingreso en cero en la ventana (es y en)', () => {
    for (const q of ['¿Qué porcentaje de mi ingreso se va en la renta?', 'What share of my income goes to rent?']) {
      const r = falta(responder(LIBRO_SIN_INGRESO_EN_VENTANA, q, O));
      assert.equal(r.forma, 'parte');
      assert.deepEqual(datos(r), ['total']);
      assert.match(r.faltantes[0].detalle, /0\.00 USD/);
    }
  });

  it('el libro no trae ninguna línea de ingreso', () => {
    const r = falta(responder(LIBRO.filter((l) => l.tipo !== 'ingreso'), '¿Qué porcentaje de mi ingreso se va en la renta?', O));
    // Sin las líneas de ingreso el libro empieza el 2026-09-03: tampoco cubre la ventana, y se nombra después.
    assert.deepEqual(datos(r), ['total', 'historial']);
    assert.match(r.faltantes[0].detalle, /no hay total/);
  });

  it('la frase no dice de qué total', () => {
    const r = falta(responder(LIBRO, '¿Qué porcentaje es la renta?', O));
    assert.equal(r.forma, 'parte');
    assert.ok(datos(r).includes('total'));
  });

  it('parte y total de la misma clase sin categoría: falta la categoría', () => {
    const r = falta(responder(LIBRO, '¿Qué parte de lo que gasté fue gasto?', O));
    assert.deepEqual(datos(r), ['categoria']);
  });
});

describe('cerca · el periodo sin resolver: falta el periodo y se nombra', () => {
  it('D3 «el pasado» (es) y «the previous one» (en) no se resuelven solos', () => {
    for (const q of ['¿Cuánto más gasté en gasolina este mes que el pasado?', 'How much more did I spend on gas this month than the previous one?']) {
      for (const v of [q, sinSignos(q)]) {
        const r = falta(responder(LIBRO, v, O));
        assert.equal(r.forma, 'diferencia');
        assert.deepEqual(datos(r), ['periodo']);
      }
    }
  });

  it('D3 con un solo periodo (es y en)', () => {
    for (const q of ['¿Cuánto más gasté en gasolina este mes?', 'How much more did I spend on gas this month?']) {
      const r = falta(responder(LIBRO, q, O));
      assert.deepEqual(datos(r), ['periodo']);
      assert.match(r.faltantes[0].detalle, /(solo uno|only one)/);
    }
  });

  it('D3 sin ningún periodo', () => {
    const r = falta(responder(LIBRO, '¿Cuánto más gasté en gasolina?', O));
    assert.deepEqual(datos(r), ['periodo']);
  });

  it('D1 con un periodo que no se fija en fechas', () => {
    const r = falta(responder(LIBRO, '¿Cuánto gasto en café por semana en las vacaciones?', O));
    assert.deepEqual(datos(r), ['periodo']);
  });

  it('D1 con dos periodos', () => {
    const r = falta(responder(LIBRO, '¿Cuánto gasto en café por semana en octubre y noviembre?', O));
    assert.deepEqual(datos(r), ['periodo']);
  });

  it('D2 con un periodo elíptico', () => {
    const r = falta(responder(LIBRO, 'What share of my income went to rent the previous one?', O));
    assert.deepEqual(datos(r), ['periodo']);
  });
});

describe('cerca · dos monedas sin tasa: falta la tasa', () => {
  // LIBRO_NIO: un café de 370 NIO el 2026-11-20, dentro de la ventana y de noviembre.
  it('D1 (es y en)', () => {
    for (const q of ['¿Cuánto gasto en café por semana?', 'How much do I spend on coffee per week?']) {
      const r = falta(responder(LIBRO_NIO, q, O));
      assert.deepEqual(datos(r), ['tasa']);
      assert.match(r.faltantes[0].detalle, /NIO→USD/);
    }
  });

  it('D2: la parte trae córdobas y el total dólares', () => {
    const libro: Linea[] = [...LIBRO, { fecha: '2026-11-04', monto: 5000, moneda: 'NIO', tipo: 'gasto', cuenta: 'Efectivo', nota: 'renta / rent' }];
    const r = falta(responder(libro, '¿Qué porcentaje de mi ingreso se va en la renta?', O));
    assert.deepEqual(datos(r), ['tasa']);
  });

  it('D3: un periodo en córdobas y otro en dólares', () => {
    const r = falta(responder(LIBRO_NIO, '¿Cuánto más gasté en café en noviembre que en octubre?', O));
    assert.deepEqual(datos(r), ['tasa']);
  });

  it('con la tasa dada se suma, y se declara', () => {
    const r = calc(responder(LIBRO_NIO, '¿Cuánto gasto en café por semana?', { hoy: HOY, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.027 }] }));
    assert.equal(r.forma, 'ritmo');
    if (r.forma !== 'ritmo') return;
    assert.equal(r.total.cifra.monto, 129.99); // 120 + 370 × 0.027
    assert.equal(r.ritmo.monto, 10); // 129.99 ÷ 91 × 7 = 9.9992…
    assert.ok(r.declaraciones.some((d) => /nunca se invierten ni se encadenan|sin invertir ni encadenar/.test(d)));
  });

  it('la tasa nunca se invierte: USD→NIO no sirve para NIO→USD', () => {
    const r = falta(responder(LIBRO_NIO, '¿Cuánto gasto en café por semana?', { hoy: HOY, tasas: [{ de: 'USD', a: 'NIO', tasa: 37 }] }));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /NIO→USD/);
  });

  it('las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD', () => {
    const tasas = [{ de: 'NIO', a: 'EUR', tasa: 0.025 }, { de: 'EUR', a: 'USD', tasa: 1.08 }];
    const r = falta(responder(LIBRO_NIO, '¿Cuánto gasto en café por semana?', { hoy: HOY, tasas }));
    assert.deepEqual(datos(r), ['tasa']);
  });

  it('«pesos» nunca se vuelven otra moneda por sí solos', () => {
    const libro: Linea[] = [...LIBRO, { fecha: '2026-11-21', monto: 100, moneda: 'pesos', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café / coffee' }];
    const r = falta(responder(libro, '¿Cuánto gasto en café por semana?', O));
    assert.match(r.faltantes[0].detalle, /PESOS→USD/);
  });

  it('la frase pide otra moneda: «en córdobas» con solo dólares y sin tasa → falta la tasa', () => {
    const r = falta(responder(LIBRO, '¿Cuánto gasto en café por semana en córdobas?', O));
    assert.match(r.faltantes[0].detalle, /USD→NIO/);
  });
});

describe('cerca · redondeo declarado', () => {
  it('montos a dos decimales y porcentaje a un decimal', () => {
    const r = calc(responder(LIBRO, '¿Qué parte de lo que gasté fue en comida?', O));
    if (r.forma !== 'parte') throw new Error('forma');
    assert.equal(r.porcentaje, 11.3);
    assert.equal(Math.round(r.porcentaje * 10), r.porcentaje * 10);
    assert.ok(r.declaraciones.some((d) => /dos decimales; porcentajes a un decimal/.test(d)));
    const s = calc(responder(LIBRO, '¿Cuánto gasto en café por semana?', O));
    if (s.forma !== 'ritmo') throw new Error('forma');
    assert.equal(s.ritmo.monto, 9.23);
  });
});

describe('cerca · «hoy» es parámetro; el módulo no lee el reloj', () => {
  it('sin «hoy» válido no responde', () => {
    assert.throws(() => responder(LIBRO, '¿Cuánto gasto en café por semana?', {} as never), TypeError);
    assert.throws(() => responder(LIBRO, '¿Cuánto gasto en café por semana?', { hoy: '2026-13-01' }), TypeError);
  });

  it('el resultado depende solo de «hoy»: otro «hoy», otra ventana', () => {
    const r = calc(responder(LIBRO, '¿Cuánto gasto en café por semana?', { hoy: '2026-12-01' }));
    if (r.forma !== 'ritmo') throw new Error('forma');
    assert.deepEqual([r.total.ventana.desde, r.total.ventana.hasta], ['2026-09-01', '2026-11-30']);
    const r2 = falta(responder(LIBRO, '¿Cuánto gasto en café por semana?', { hoy: '2026-10-20' }));
    assert.deepEqual(datos(r2), ['historial']); // ventana 2026-07-01 … 2026-09-30; el libro empieza el 1 de agosto
  });

  it('ninguna fuente del módulo lee el reloj', () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts') && !x.endsWith('.test.ts'))) {
      const src = readFileSync(join(dir, f), 'utf8');
      assert.doesNotMatch(src, /new Date\(\)|Date\.now\(|performance\.now\(/, f);
    }
  });
});

describe('cerca · el módulo no toca la entrada ni enruta', () => {
  it('el libro y las tasas quedan iguales (congelados y comparados)', () => {
    const libro = structuredClone(LIBRO_NIO) as Linea[];
    const tasas = [{ de: 'NIO', a: 'USD', tasa: 0.027 }];
    const copiaL = structuredClone(libro);
    const copiaT = structuredClone(tasas);
    libro.forEach((l) => Object.freeze(l));
    Object.freeze(libro);
    for (const q of ['¿Cuánto gasto en café por semana?', '¿Qué porcentaje de mi ingreso se va en la renta?', '¿Cuánto más gasté en gasolina este mes que el mes pasado?']) {
      responder(libro, q, { hoy: HOY, tasas });
    }
    assert.deepEqual(libro, copiaL);
    assert.deepEqual(tasas, copiaT);
  });

  it('los únicos estados de salida son calcular, nombrar lo que falta o no reconocer', () => {
    const estados = new Set(
      ['¿Cuánto gasto en café por semana?', '¿Cuánto gasto en sushi por semana?', 'Si hubiera ahorrado 50, ¿cuánto tendría?', 'hola']
        .map((q) => responder(LIBRO, q, O).estado),
    );
    assert.deepEqual([...estados].sort(), ['calculado', 'falta_dato', 'no_reconocida']);
  });

  it('el módulo es autocontenido: ninguna fuente importa de duet/contrafactual', () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts') && x !== 'frontera.test.ts')) {
      const src = readFileSync(join(dir, f), 'utf8');
      assert.doesNotMatch(src, /from ['"][^'"]*contrafactual/, f);
      assert.doesNotMatch(src, /import\(['"][^'"]*contrafactual/, f);
    }
  });
});

describe('puerta de no reconocido', () => {
  it('un total sin unidad no es ritmo: «¿Cuánto gasté en café en noviembre?»', () => {
    const r = responder(LIBRO, '¿Cuánto gasté en café en noviembre?', O);
    assert.equal(r.estado, 'no_reconocida');
    if (r.estado === 'no_reconocida') assert.equal(r.razon, 'sin_forma');
  });

  it('un condicional sin «si hubiera» tampoco entra: «¿Cuánto ahorraría al mes?»', () => {
    const r = responder(LIBRO, '¿Cuánto ahorraría al mes?', O);
    assert.equal(r.estado, 'no_reconocida');
    if (r.estado === 'no_reconocida') assert.equal(r.razon, 'supuesto');
  });
});
