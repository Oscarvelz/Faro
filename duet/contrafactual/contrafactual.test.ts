// Pruebas del módulo de contrafactuales. Datos 100 % sintéticos.
// Correr desde la raíz del repo: npx tsx --test duet/contrafactual/*.test.ts

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as modulo from './contrafactual.ts';
import { responderContrafactual as responder } from './contrafactual.ts';
import type { Linea, Resultado, ResultadoCalculado, ResultadoFaltaDato } from './tipos.ts';
import { HOY, LIBRO } from './libro-prueba.ts';

const O = { hoy: HOY };

function calc(r: Resultado): ResultadoCalculado {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  return r as ResultadoCalculado;
}
function falta(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
function sinSignos(s: string): string {
  return s.replace(/[¿?¡!]/g, '');
}
function datos(r: ResultadoFaltaDato): string[] {
  return r.faltantes.map((f) => f.dato);
}

// ---------------------------------------------------------------- especímenes

const ESPECIMEN = {
  ahorroEs: 'Si hubiera guardado $50 mensual, ¿cuánto hubiera tenido a fin de mes?',
  ahorroEn: 'If I had saved $50 a month, how much would I have had by the end of the month?',
  depositoEs: 'Si hubiera metido 2300 pesos la vez pasada, ¿cuánto tuviera en mi cuenta de Chase hoy?',
  depositoEn: 'If I had put 2300 pesos in last time, how much would I have in my Chase account today?',
  ingresoEs: 'Si hubiera trabajado tiempo extra la semana pasada, ganando $15 dólares la hora, ¿cuánto dinero habría ahorrado hasta ahora?',
  ingresoEn: 'If I had worked overtime last week, earning $15 dollars an hour, how much money would I have saved so far?',
  porcentajeEs: 'Si hubiera usado el 15 por ciento de mis ingresos, ¿cuánto dinero hubiera gastado?',
  porcentajeEn: 'If I had used 15 percent of my income, how much money would I have spent?',
} as const;

describe('forma 1 · ahorro periódico', () => {
  for (const [nombre, q] of [['es', ESPECIMEN.ahorroEs], ['en', ESPECIMEN.ahorroEn]] as const) {
    for (const variante of [q, sinSignos(q)]) {
      it(`espécimen ${nombre}${variante === q ? '' : ' sin signos'}`, () => {
        const r = calc(responder(LIBRO, variante, O));
        assert.equal(r.forma, 'ahorro_periodico');
        assert.equal(r.idioma, nombre);
        assert.deepEqual(r.hipotetica, { monto: 50, moneda: 'USD' });
        assert.deepEqual(r.periodo && [r.periodo.desde, r.periodo.hasta, r.periodo.origen], ['2026-12-01', '2026-12-31', 'frase']);
        assert.equal(r.supuesto.cuotas, 1);
        assert.deepEqual(r.real.cifra, { monto: 120, moneda: 'USD' });
        assert.equal(r.real.lineas, 2);
        assert.deepEqual(r.diferencia, { monto: -70, moneda: 'USD' });
      });
    }
  }

  it('semanal desde octubre, real no disponible por ahorro en córdobas sin tasa', () => {
    const r = calc(responder(LIBRO, 'Si hubiera ahorrado 20 dólares cada semana desde octubre, ¿cuánto tendría hoy?', O));
    assert.equal(r.supuesto.cuotas, 12); // 2026-10-01 + 7k ≤ 2026-12-19 → k = 0…11
    assert.deepEqual(r.hipotetica, { monto: 240, moneda: 'USD' });
    assert.equal(r.real.disponible, false);
    assert.match(r.real.motivo ?? '', /NIO→USD/);
    assert.equal(r.diferencia, undefined);
  });

  it('semanal desde octubre con tasa NIO→USD dada: real disponible', () => {
    const r = calc(
      responder(LIBRO, 'Si hubiera ahorrado 20 dólares cada semana desde octubre, ¿cuánto tendría hoy?', {
        hoy: HOY,
        tasas: [{ de: 'NIO', a: 'USD', tasa: 0.027 }],
      }),
    );
    assert.deepEqual(r.real.cifra, { monto: 247, moneda: 'USD' }); // 27 + 100 + 80 + 40
    assert.deepEqual(r.diferencia, { monto: -7, moneda: 'USD' });
  });

  it('inglés, mensual este año, sin signo', () => {
    const r = calc(responder(LIBRO, 'if I had saved 100 dollars every month this year how much would I have now', O));
    assert.equal(r.idioma, 'en');
    assert.equal(r.supuesto.cuotas, 12);
    assert.deepEqual(r.hipotetica, { monto: 1200, moneda: 'USD' });
  });

  it('córdobas quincenal el mes pasado', () => {
    const r = calc(responder(LIBRO, 'Si hubiera guardado C$500 quincenal el mes pasado, ¿cuánto tendría?', O));
    assert.equal(r.supuesto.cuotas, 2); // 2026-11-01 y 2026-11-16
    assert.deepEqual(r.hipotetica, { monto: 1000, moneda: 'NIO' });
    assert.equal(r.real.disponible, false); // ahorro de noviembre en USD, sin tasa USD→NIO
  });

  it('pesos en la forma 1: la cifra queda en PESOS y la real pide su tasa', () => {
    const r = calc(responder(LIBRO, 'Si hubiera guardado 500 pesos al mes, ¿cuánto tendría a fin de mes?', O));
    assert.deepEqual(r.hipotetica, { monto: 500, moneda: 'PESOS' });
    assert.equal(r.real.disponible, false);
    assert.match(r.real.motivo ?? '', /USD→PESOS/);
  });

  it('sin periodo: mes en curso hasta hoy, declarado', () => {
    const r = calc(responder(LIBRO, 'Si hubiera guardado $10 diario, ¿cuánto tendría?', O));
    assert.equal(r.periodo?.origen, 'mes_en_curso_por_omision');
    assert.deepEqual([r.periodo?.desde, r.periodo?.hasta], ['2026-12-01', HOY]);
    assert.equal(r.supuesto.cuotas, 19);
    assert.ok(r.declaraciones.some((d) => d.includes('mes en curso')));
  });
});

describe('forma 2 · depósito único a una cuenta nombrada', () => {
  for (const [nombre, q] of [['es', ESPECIMEN.depositoEs], ['en', ESPECIMEN.depositoEn]] as const) {
    for (const variante of [q, sinSignos(q)]) {
      it(`espécimen ${nombre}${variante === q ? '' : ' sin signos'}: pesos sin tasa → falta la tasa PESOS→USD`, () => {
        const r = falta(responder(LIBRO, variante, O));
        assert.equal(r.forma, 'deposito_unico');
        assert.equal(r.idioma, nombre);
        assert.deepEqual(datos(r), ['tasa']);
        assert.match(r.faltantes[0].detalle, /PESOS→USD/);
        assert.equal(r.supuesto.cuenta, 'Chase');
      });
    }
    it(`espécimen ${nombre} con tasa dada`, () => {
      const r = calc(responder(LIBRO, q, { hoy: HOY, tasas: [{ de: 'PESOS', a: 'USD', tasa: 0.05 }] }));
      assert.deepEqual(r.real.cifra, { monto: 4150, moneda: 'USD' });
      assert.deepEqual(r.diferencia, { monto: 115, moneda: 'USD' });
      assert.deepEqual(r.hipotetica, { monto: 4265, moneda: 'USD' });
      assert.equal(r.supuesto.fecha_referencia, '2026-12-15');
      assert.ok(r.declaraciones.some((d) => d.includes('1 PESOS = 0.05 USD')));
    });
  }

  it('«pesos» nunca se vuelve la moneda de la cuenta por sí solo, ni con la cuenta en MXN', () => {
    const libro: Linea[] = [
      { fecha: '2026-12-01', monto: 5000, moneda: 'MXN', tipo: 'ingreso', cuenta: 'Banco Demo MX' },
      { fecha: '2026-12-02', monto: 700, moneda: 'MXN', tipo: 'gasto', cuenta: 'Banco Demo MX' },
    ];
    const q = 'Si hubiera metido 2300 pesos, ¿cuánto tendría en mi cuenta de Banco Demo MX?';
    const r = falta(responder(libro, q, O));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /PESOS→MXN/);
    const c = calc(responder(libro, q, { hoy: HOY, tasas: [{ de: 'PESOS', a: 'MXN', tasa: 1 }] }));
    assert.deepEqual(c.hipotetica, { monto: 6600, moneda: 'MXN' });
  });

  it('pesos sin cuenta → falta la cuenta, no la moneda', () => {
    const r = falta(responder(LIBRO, 'Si hubiera metido 2300 pesos, ¿cuánto tendría?', O));
    assert.deepEqual(datos(r), ['cuenta']);
  });

  it('remesa sin dirección en la cuenta → falta saldo; recibida suma, enviada resta', () => {
    const base: Linea[] = [{ fecha: '2026-12-01', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase' }];
    const q = 'Si hubiera depositado $100 en mi cuenta de Chase, ¿cuánto tendría hoy?';
    const sinDir = falta(responder([...base, { fecha: '2026-12-02', monto: 50, moneda: 'USD', tipo: 'remesa', cuenta: 'Chase' }], q, O));
    assert.deepEqual(datos(sinDir), ['saldo']);
    const recibida = calc(responder([...base, { fecha: '2026-12-02', monto: 50, moneda: 'USD', tipo: 'remesa_recibida', cuenta: 'Chase' }], q, O));
    assert.deepEqual(recibida.real.cifra, { monto: 1050, moneda: 'USD' });
    const enviada = calc(responder([...base, { fecha: '2026-12-02', monto: 50, moneda: 'USD', tipo: 'remesa_enviada', cuenta: 'Chase' }], q, O));
    assert.deepEqual(enviada.real.cifra, { monto: 950, moneda: 'USD' });
  });

  it('misma moneda, sin tasa necesaria', () => {
    const r = calc(responder(LIBRO, 'Si hubiera depositado $300 en mi cuenta de Chase, ¿cuánto tendría hoy?', O));
    assert.deepEqual(r.hipotetica, { monto: 4450, moneda: 'USD' });
  });

  it('una tasa dada al revés no se invierte', () => {
    const r = falta(responder(LIBRO, 'Si hubiera metido C$500, ¿cuánto tendría en mi cuenta de Chase?', { hoy: HOY, tasas: [{ de: 'USD', a: 'NIO', tasa: 36 }] }));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /NIO→USD/);
  });
});

describe('forma 3 · ingreso hipotético', () => {
  for (const [nombre, q] of [['es', ESPECIMEN.ingresoEs], ['en', ESPECIMEN.ingresoEn]] as const) {
    for (const variante of [q, sinSignos(q)]) {
      it(`espécimen ${nombre}${variante === q ? '' : ' sin signos'}: faltan las horas`, () => {
        const r = falta(responder(LIBRO, variante, O));
        assert.equal(r.forma, 'ingreso_hipotetico');
        assert.equal(r.idioma, nombre);
        assert.deepEqual(datos(r), ['horas']);
        assert.equal(r.supuesto.tarifa_hora, 15);
        assert.equal(r.supuesto.moneda, 'USD');
      });
    }
  }

  it('con horas: ahorro real de la semana pasada hasta hoy más lo ganado de más', () => {
    const r = calc(responder(LIBRO, 'Si hubiera trabajado 8 horas extra la semana pasada a $15 la hora, ¿cuánto habría ahorrado hasta ahora?', O));
    assert.deepEqual(r.diferencia, { monto: 120, moneda: 'USD' });
    assert.deepEqual(r.real.cifra, { monto: 120, moneda: 'USD' }); // 80 + 40, del 2026-12-07 al 2026-12-19
    assert.deepEqual(r.hipotetica, { monto: 240, moneda: 'USD' });
    assert.deepEqual([r.periodo?.desde, r.periodo?.hasta], ['2026-12-07', HOY]);
  });

  it('inglés, horas en palabras, «earned» compara con ingresos de la semana', () => {
    const r = calc(responder(LIBRO, 'if i had worked five extra hours last week at $20 an hour how much would i have earned', O));
    assert.equal(r.supuesto.objetivo, 'ingreso');
    assert.equal(r.supuesto.horas, 5);
    assert.deepEqual(r.real.cifra, { monto: 0, moneda: 'USD' });
    assert.deepEqual(r.hipotetica, { monto: 100, moneda: 'USD' });
  });

  it('horas por día sin número de días → falta horas', () => {
    const r = falta(responder(LIBRO, 'Si hubiera trabajado 2 horas extra al día la semana pasada a $15 la hora, ¿cuánto habría ahorrado?', O));
    assert.deepEqual(datos(r), ['horas']);
  });

  it('sin tarifa → falta tarifa', () => {
    const r = falta(responder(LIBRO, 'Si hubiera trabajado 10 horas extra la semana pasada, ¿cuánto habría ahorrado?', O));
    assert.deepEqual(datos(r), ['tarifa']);
  });

  it('sin periodo → falta periodo', () => {
    const r = falta(responder(LIBRO, 'Si hubiera trabajado 10 horas extra a $15 la hora, ¿cuánto habría ahorrado?', O));
    assert.deepEqual(datos(r), ['periodo']);
  });

  it('tarifa en córdobas y ahorro en dólares sin tasa → falta tasa', () => {
    const r = falta(responder(LIBRO, 'Si hubiera trabajado 3 horas extra la semana pasada a C$100 la hora, ¿cuánto habría ahorrado hasta hoy?', O));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /USD→NIO/);
  });
});

describe('forma 4 · porcentaje de los ingresos', () => {
  for (const [nombre, q] of [['es', ESPECIMEN.porcentajeEs], ['en', ESPECIMEN.porcentajeEn]] as const) {
    for (const variante of [q, sinSignos(q)]) {
      it(`espécimen ${nombre}${variante === q ? '' : ' sin signos'}: mes en curso declarado`, () => {
        const r = calc(responder(LIBRO, variante, O));
        assert.equal(r.forma, 'porcentaje_ingresos');
        assert.equal(r.idioma, nombre);
        assert.equal(r.periodo?.origen, 'mes_en_curso_por_omision');
        assert.equal(r.supuesto.ingresos, 1500);
        assert.deepEqual(r.hipotetica, { monto: 225, moneda: 'USD' });
        assert.deepEqual(r.real.cifra, { monto: 250, moneda: 'USD' });
        assert.deepEqual(r.diferencia, { monto: -25, moneda: 'USD' });
      });
    }
  }

  it('ahorro del 10 % del sueldo el mes pasado', () => {
    const r = calc(responder(LIBRO, 'Si hubiera guardado el 10% de mi sueldo el mes pasado, ¿cuánto habría ahorrado?', O));
    assert.equal(r.supuesto.comparable, 'ahorro');
    assert.deepEqual(r.hipotetica, { monto: 150, moneda: 'USD' });
    assert.deepEqual(r.real.cifra, { monto: 100, moneda: 'USD' });
  });

  it('inglés con símbolo % y sin signo', () => {
    const r = calc(responder(LIBRO, 'if i had saved 20% of my income last month how much would i have saved', O));
    assert.deepEqual(r.hipotetica, { monto: 300, moneda: 'USD' });
  });

  it('ingresos en dos monedas sin tasa → falta tasa', () => {
    const libro: Linea[] = [
      { fecha: '2026-12-01', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase' },
      { fecha: '2026-12-02', monto: 900, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase' },
      { fecha: '2026-12-05', monto: 5000, moneda: 'NIO', tipo: 'ingreso', cuenta: 'Banco Demo' },
    ];
    const r = falta(responder(libro, ESPECIMEN.porcentajeEs, O));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /NIO→USD/);
  });

  it('sin ingresos en el periodo → falta la base', () => {
    const r = falta(responder(LIBRO, 'Si hubiera gastado el 15% de mis ingresos la semana pasada, ¿cuánto habría gastado?', O));
    assert.deepEqual(datos(r), ['base_del_porcentaje']);
  });
});

// ---------------------------------------------------------------- cercas

describe('cercas', () => {
  it('moneda ausente en el monto → falta moneda', () => {
    const r = falta(responder(LIBRO, 'Si hubiera guardado 50 mensual, ¿cuánto hubiera tenido a fin de mes?', O));
    assert.deepEqual(datos(r), ['moneda']);
  });

  it('cuenta desconocida → falta cuenta, con el nombre', () => {
    const r = falta(responder(LIBRO, 'Si hubiera metido $100 la vez pasada, ¿cuánto tuviera en mi cuenta de Banco Ficticio hoy?', O));
    assert.deepEqual(datos(r), ['cuenta']);
    assert.match(r.faltantes[0].detalle, /banco ficticio/);
  });

  it('cuenta sin nombre → falta cuenta', () => {
    const r = falta(responder(LIBRO, 'If I had deposited $100, how much would I have in my account today?', O));
    assert.deepEqual(datos(r), ['cuenta']);
  });

  it('nombre que casa con dos cuentas → falta cuenta', () => {
    const libro: Linea[] = [
      { fecha: '2026-12-01', monto: 10, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase Ahorro' },
      { fecha: '2026-12-01', monto: 10, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase Cheques' },
    ];
    const r = falta(responder(libro, 'Si hubiera metido $100, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.deepEqual(datos(r), ['cuenta']);
  });

  it('cuenta con línea de signo desconocido (préstamo) → falta saldo', () => {
    const libro: Linea[] = [
      ...LIBRO,
      { fecha: '2026-12-10', monto: 500, moneda: 'USD', tipo: 'préstamo', cuenta: 'Chase' },
    ];
    const r = falta(responder(libro, 'Si hubiera metido $100, ¿cuánto tendría en mi cuenta de Chase hoy?', O));
    assert.deepEqual(datos(r), ['saldo']);
  });

  it('periodo ausente con «hasta ahora» sin inicio → falta periodo', () => {
    const r = falta(responder(LIBRO, 'Si hubiera guardado $50 a la semana, ¿cuánto tendría hasta ahora?', O));
    assert.deepEqual(datos(r), ['periodo']);
  });

  it('varios datos faltan a la vez → se nombran todos', () => {
    const r = falta(responder(LIBRO, 'Si hubiera trabajado tiempo extra ganando 15 la hora, ¿cuánto habría ahorrado?', O));
    assert.deepEqual(datos(r).sort(), ['horas', 'moneda', 'periodo']);
  });

  it('«hoy» es parámetro: otro hoy, otro periodo', () => {
    const a = calc(responder(LIBRO, ESPECIMEN.ahorroEs, { hoy: '2026-12-19' }));
    const b = calc(responder(LIBRO, ESPECIMEN.ahorroEs, { hoy: '2026-11-03' }));
    assert.equal(a.periodo?.desde, '2026-12-01');
    assert.equal(b.periodo?.desde, '2026-11-01');
    assert.equal(b.periodo?.hasta, '2026-11-30');
  });

  it('sin «hoy» o con «hoy» inválido lanza error en vez de leer el reloj', () => {
    // @ts-expect-error a propósito
    assert.throws(() => responder(LIBRO, ESPECIMEN.ahorroEs, {}), TypeError);
    assert.throws(() => responder(LIBRO, ESPECIMEN.ahorroEs, { hoy: '2026-13-40' }), TypeError);
    assert.throws(() => responder(LIBRO, ESPECIMEN.ahorroEs, { hoy: '19/12/2026' }), TypeError);
  });

  it('no lee el reloj: Date() sin argumentos y Date.now() rotos no cambian nada', () => {
    const Original = globalThis.Date;
    const esperado = JSON.stringify(responder(LIBRO, ESPECIMEN.ingresoEn.replace('overtime', '6 hours of overtime'), O));
    class Trampa extends Original {
      constructor(...args: unknown[]) {
        if (args.length === 0) throw new Error('el módulo leyó el reloj');
        super(...(args as [number]));
      }
      static now(): number {
        throw new Error('el módulo leyó el reloj');
      }
    }
    globalThis.Date = Trampa as DateConstructor;
    try {
      const r = JSON.stringify(responder(LIBRO, ESPECIMEN.ingresoEn.replace('overtime', '6 hours of overtime'), O));
      assert.equal(r, esperado);
    } finally {
      globalThis.Date = Original;
    }
  });

  it('no modifica la entrada (libro congelado y comparado byte a byte)', () => {
    const copia = structuredClone(LIBRO);
    const antes = JSON.stringify(copia);
    const congelado = Object.freeze(copia.map((l) => Object.freeze({ ...l })));
    const tasas = Object.freeze([Object.freeze({ de: 'PESOS', a: 'USD', tasa: 0.05 })]);
    for (const q of Object.values(ESPECIMEN)) {
      responder(congelado, q, Object.freeze({ hoy: HOY, tasas }));
      responder(copia, q, { hoy: HOY, tasas: [...tasas] });
    }
    assert.equal(JSON.stringify(copia), antes);
    assert.equal(JSON.stringify(congelado), antes);
  });

  it('no asienta: solo exporta funciones de cálculo y el resultado es dato plano', () => {
    assert.deepEqual(Object.keys(modulo).sort(), ['contarCuotas', 'responderContrafactual']);
    for (const q of Object.values(ESPECIMEN)) {
      const r = responder(LIBRO, q, { hoy: HOY, tasas: [{ de: 'PESOS', a: 'USD', tasa: 0.05 }] });
      assert.deepEqual(JSON.parse(JSON.stringify(r)), r);
      assert.doesNotMatch(JSON.stringify(Object.keys(r)), /borrador|asiento|asentar|draft|write/i);
    }
  });

  it('líneas ilegibles quedan fuera y se declaran', () => {
    const libro = [...LIBRO, { fecha: 'ayer', monto: 999, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro Demo' }];
    const r = calc(responder(libro, ESPECIMEN.ahorroEs, O));
    assert.deepEqual(r.real.cifra, { monto: 120, moneda: 'USD' });
    assert.ok(r.declaraciones.some((d) => d.startsWith('1 línea')));
  });
});

describe('lo que no es de esta familia', () => {
  it('pregunta de hecho, sin «si hubiera»', () => {
    assert.equal(responder(LIBRO, '¿Cuánto ahorré el mes pasado?', O).estado, 'no_es_contrafactual');
    assert.equal(responder(LIBRO, 'How much had I spent by the end of last month?', O).estado, 'no_es_contrafactual');
  });

  it('hipotético futuro («si guardo…») no es contrafactual', () => {
    assert.equal(responder(LIBRO, 'Si guardo $50 al mes, ¿cuánto tendré en diciembre?', O).estado, 'no_es_contrafactual');
  });

  it('contrafactual negativo sin movimiento que buscar queda fuera', () => {
    assert.equal(responder(LIBRO, 'Si no hubiera estudiado otra carrera, ¿cuánto tendría?', O).estado, 'forma_no_reconocida');
    assert.equal(responder(LIBRO, "If I hadn't moved to another city, how much would I have?", O).estado, 'forma_no_reconocida');
  });

  it('contrafactual sin ninguna de las cuatro formas', () => {
    assert.equal(responder(LIBRO, 'Si hubiera estudiado otra carrera, ¿dónde estaría?', O).estado, 'forma_no_reconocida');
  });
});
