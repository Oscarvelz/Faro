// Pruebas de la segunda tajada: forma 5 (el hecho que no ocurrió) y forma 6 (el cese).
// Datos 100 % sintéticos (libro-prueba.ts).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderContrafactual as responder } from './contrafactual.ts';
import { HOY, LIBRO, LIBRO5 } from './libro-prueba.ts';
import type { Linea, Resultado, ResultadoCalculado, ResultadoFaltaDato } from './tipos.ts';

const O = { hoy: HOY };
const NIO = { hoy: HOY, tasas: [{ de: 'NIO', a: 'USD', tasa: 0.027 }] };

function calc(r: Resultado): ResultadoCalculado {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  return r as ResultadoCalculado;
}
function falta(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
const sinSignos = (s: string) => s.replace(/[¿?¡!]/g, '');
const datos = (r: ResultadoFaltaDato) => r.faltantes.map((f) => f.dato);

const ESPECIMEN5 = {
  prestamoEs: 'Si no le hubiera prestado $250 a Carlos, ¿cuánto tendría en mi cuenta de Chase?',
  prestamoEn: "If I hadn't lent $250 to Carlos, how much would I have in my Chase account?",
  motoEs: 'Si no hubiera comprado la moto, ¿cuánto hubiera ahorrado?',
  motoEn: "If I hadn't bought the motorcycle, how much would I have saved?",
} as const;

const ESPECIMEN6 = {
  cafeEs: 'Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?',
  cafeEn: 'If I stop spending on coffee, how much would I save in three months?',
  gimnasioEs: 'Si dejara de pagar el gimnasio, ¿cuánto tendría a fin de año?',
  gimnasioEn: 'If I stopped paying for the gym, how much would I have by the end of the year?',
} as const;

describe('forma 5 · el hecho que no ocurrió', () => {
  for (const [idioma, q] of [['es', ESPECIMEN5.prestamoEs], ['en', ESPECIMEN5.prestamoEn]] as const) {
    for (const v of [q, sinSignos(q)]) {
      it(`espécimen préstamo ${idioma}${v === q ? '' : ' sin signos'}: saldo de Chase más lo prestado`, () => {
        const r = calc(responder(LIBRO5, v, O));
        assert.equal(r.forma, 'hecho_negado');
        assert.equal(r.idioma, idioma);
        assert.deepEqual(r.real.cifra, { monto: 2100, moneda: 'USD' });
        assert.deepEqual(r.hipotetica, { monto: 2350, moneda: 'USD' });
        assert.deepEqual(r.diferencia, { monto: 250, moneda: 'USD' });
        assert.equal(r.supuesto.hecho_fecha, '2026-11-20');
      });
    }
  }

  for (const [idioma, q] of [['es', ESPECIMEN5.motoEs], ['en', ESPECIMEN5.motoEn]] as const) {
    for (const v of [q, sinSignos(q)]) {
      it(`espécimen moto ${idioma}${v === q ? '' : ' sin signos'}: ahorro real más la compra`, () => {
        const r = calc(responder(LIBRO5, v, NIO));
        assert.equal(r.forma, 'hecho_negado');
        assert.equal(r.idioma, idioma);
        // Ahorro del 2026-09-14 a hoy: 1000 NIO × 0.027 + 100 + 80 + 40 = 247 USD.
        assert.deepEqual(r.real.cifra, { monto: 247, moneda: 'USD' });
        assert.deepEqual(r.hipotetica, { monto: 2047, moneda: 'USD' });
        assert.deepEqual(r.diferencia, { monto: 1800, moneda: 'USD' });
      });
    }
  }

  it('moto sin tasa NIO→USD → falta la tasa (el ahorro trae córdobas)', () => {
    const r = falta(responder(LIBRO5, ESPECIMEN5.motoEs, O));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /NIO→USD/);
  });

  it('moto medida como gasto: gasto real menos la compra', () => {
    const r = calc(responder(LIBRO5, 'Si no hubiera comprado la moto, ¿cuánto hubiera gastado?', O));
    // Gasto del 2026-09-14 a hoy: 1800 + 25 + 25 + 45 + 45 + 300 + 200 + 50 = 2490.
    assert.deepEqual(r.real.cifra, { monto: 2490, moneda: 'USD' });
    assert.deepEqual(r.hipotetica, { monto: 690, moneda: 'USD' });
  });

  // Tajada 3: expectativa cambiada por fallo de la casa (19 dic), bajo la enmienda del contrato.
  // Antes: forma 5, faltante 'hecho' con las 3 líneas. Ahora: las marcas nombran una clase de
  // líneas de gasto, así que manda la forma 7 y el dato faltante es el periodo.
  it('marcas que casan con varias líneas de gasto → forma 7, falta el periodo (antes: forma 5 ambigua)', () => {
    const r = falta(responder(LIBRO5, 'Si no hubiera gastado en café, ¿cuánto hubiera ahorrado?', NIO));
    assert.equal(r.forma, 'categoria_negada');
    assert.deepEqual(datos(r), ['periodo']);
    assert.match(r.faltantes[0].detalle, /3 líneas/);
  });

  it('marcas que casan con varias líneas que no son de gasto → la forma 5 sigue preguntando cuál', () => {
    const libro: Linea[] = [
      ...LIBRO5,
      { fecha: '2026-12-05', monto: 100, moneda: 'USD', tipo: 'préstamo', cuenta: 'Chase', nota: 'préstamo a Carlos' },
    ];
    const r = falta(responder(libro, 'Si no le hubiera prestado a Carlos, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.equal(r.forma, 'hecho_negado');
    assert.deepEqual(datos(r), ['hecho']);
    assert.match(r.faltantes[0].detalle, /2 líneas/);
  });

  it('el monto desempata: una sola línea de café de 30', () => {
    const r = calc(responder(LIBRO5, 'Si no hubiera gastado $30 en café, ¿cuánto hubiera gastado?', O));
    assert.equal(r.supuesto.hecho_fecha, '2026-09-05');
  });

  it('ninguna línea casa → falta el hecho, con las marcas', () => {
    const r = falta(responder(LIBRO5, 'Si no le hubiera prestado $300 a Carlos, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.deepEqual(datos(r), ['hecho']);
    assert.match(r.faltantes[0].detalle, /300\.00 USD/);
    assert.match(r.faltantes[0].detalle, /«carlos»/);
  });

  it('las marcas se leen tal cual: una palabra que no está en la línea no casa', () => {
    const r = falta(responder(LIBRO5, "If I hadn't bought the scooter, how much would I have saved?", NIO));
    assert.deepEqual(datos(r), ['hecho']);
  });

  it('el hecho no está asentado en la cuenta preguntada → falta cuenta', () => {
    const libro: Linea[] = [
      ...LIBRO,
      { fecha: '2026-11-20', monto: 250, moneda: 'USD', tipo: 'préstamo', cuenta: 'Carlos', nota: 'préstamo' },
    ];
    const r = falta(responder(libro, ESPECIMEN5.prestamoEs, O));
    assert.deepEqual(datos(r), ['cuenta']);
    assert.match(r.faltantes[0].detalle, /Carlos/);
  });

  it('otra línea sin signo en la cuenta → falta saldo', () => {
    const libro: Linea[] = [...LIBRO5, { fecha: '2026-12-10', monto: 90, moneda: 'USD', tipo: 'deuda', cuenta: 'Chase' }];
    const r = falta(responder(libro, ESPECIMEN5.prestamoEs, O));
    assert.deepEqual(datos(r), ['saldo']);
  });

  it('sin dónde medirlo (ni cuenta, ni ahorro, ni gasto) → falta cuenta', () => {
    const r = falta(responder(LIBRO5, 'Si no le hubiera prestado $250 a Carlos, ¿cuánto tendría?', O));
    assert.deepEqual(datos(r), ['cuenta']);
  });

  it('sin marcas para hallar el hecho → falta el hecho', () => {
    const r = falta(responder(LIBRO5, 'Si no hubiera gastado tanto, ¿cuánto hubiera ahorrado?', O));
    assert.deepEqual(datos(r), ['hecho']);
  });

  it('no modifica la entrada', () => {
    const copia = structuredClone(LIBRO5);
    const antes = JSON.stringify(copia);
    for (const q of Object.values(ESPECIMEN5)) responder(Object.freeze(copia.map((l) => Object.freeze({ ...l }))), q, NIO);
    for (const q of Object.values(ESPECIMEN5)) responder(copia, q, NIO);
    assert.equal(JSON.stringify(copia), antes);
  });
});

describe('forma 6 · el cese', () => {
  for (const [idioma, q] of [['es', ESPECIMEN6.cafeEs], ['en', ESPECIMEN6.cafeEn]] as const) {
    for (const v of [q, sinSignos(q)]) {
      it(`espécimen café ${idioma}${v === q ? '' : ' sin signos'}: 120 en la ventana → 40 por mes × 3`, () => {
        const r = calc(responder(LIBRO, v, O));
        assert.equal(r.forma, 'cese');
        assert.equal(r.idioma, idioma);
        assert.equal(r.supuesto.ventana, '2026-09-01…2026-11-30');
        assert.deepEqual(r.real.cifra, { monto: 120, moneda: 'USD' });
        assert.equal(r.real.lineas, 3);
        assert.equal(r.supuesto.por_mes, 40);
        assert.deepEqual(r.hipotetica, { monto: 120, moneda: 'USD' });
        assert.ok(r.declaraciones.some((d) => /2026-09-01/.test(d)));
      });
    }
  }

  for (const [idioma, q] of [['es', ESPECIMEN6.gimnasioEs], ['en', ESPECIMEN6.gimnasioEn]] as const) {
    for (const v of [q, sinSignos(q)]) {
      it(`espécimen gimnasio ${idioma}${v === q ? '' : ' sin signos'}: tasa diaria × días hasta el 31 de diciembre`, () => {
        const r = calc(responder(LIBRO, v, O));
        assert.equal(r.forma, 'cese');
        assert.deepEqual(r.real.cifra, { monto: 75, moneda: 'USD' });
        assert.equal(r.supuesto.horizonte, '12 día(s)'); // del 2026-12-20 al 2026-12-31
        assert.deepEqual(r.hipotetica, { monto: 9.89, moneda: 'USD' }); // 75 ÷ 91 × 12
        assert.ok(r.declaraciones.some((d) => /tendr|would have/i.test(d)));
      });
    }
  }

  it('al mes', () => {
    const r = calc(responder(LIBRO, 'Si dejo de comprar café, ¿cuánto ahorraría al mes?', O));
    assert.deepEqual(r.hipotetica, { monto: 40, moneda: 'USD' });
  });

  it('en un año', () => {
    const r = calc(responder(LIBRO, 'if i quit coffee how much would i save in a year', O));
    assert.deepEqual(r.hipotetica, { monto: 480, moneda: 'USD' });
  });

  it('en dos semanas, con la tasa diaria', () => {
    const r = calc(responder(LIBRO, 'Si dejo de gastar en café, ¿cuánto ahorraría en dos semanas?', O));
    assert.deepEqual(r.hipotetica, { monto: 18.46, moneda: 'USD' }); // 120 ÷ 91 × 14
  });

  it('el libro no trae ese gasto → lo dice', () => {
    const r = falta(responder(LIBRO, 'Si dejo de gastar en zapatos, ¿cuánto ahorraría en tres meses?', O));
    assert.deepEqual(datos(r), ['gasto']);
    assert.match(r.faltantes[0].detalle, /zapatos/);
  });

  it('categoría sin ninguna línea en todo el libro y libro corto → nombra primero el gasto, luego el historial', () => {
    const corto = LIBRO.filter((l) => l.fecha >= '2026-10-01');
    const r = falta(responder(corto, 'Si dejo de gastar en zapatos, ¿cuánto ahorraría en tres meses?', O));
    assert.deepEqual(datos(r), ['gasto', 'historial']);
    assert.match(r.faltantes[0].detalle, /zapatos/);
  });

  it('categoría con líneas en el libro pero fuera de la ventana → falta el gasto de la ventana', () => {
    const libro: Linea[] = [...LIBRO, { fecha: '2026-12-05', monto: 60, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'zapatos' }];
    const r = falta(responder(libro, 'Si dejo de gastar en zapatos, ¿cuánto ahorraría en tres meses?', O));
    assert.deepEqual(datos(r), ['gasto']);
    assert.match(r.faltantes[0].detalle, /2026-09-01/);
  });

  it('sin horizonte → falta periodo', () => {
    const r = falta(responder(LIBRO, 'Si dejo de gastar en café, ¿cuánto ahorraría?', O));
    assert.deepEqual(datos(r), ['periodo']);
  });

  it('el libro no cubre la ventana entera → falta historial', () => {
    const corto = LIBRO.filter((l) => l.fecha >= '2026-10-01');
    const r = falta(responder(corto, ESPECIMEN6.cafeEs, O));
    assert.deepEqual(datos(r), ['historial']);
  });

  it('gasto en dos monedas sin tasa → falta tasa', () => {
    const libro: Linea[] = [...LIBRO, { fecha: '2026-10-20', monto: 200, moneda: 'NIO', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café' }];
    const r = falta(responder(libro, ESPECIMEN6.cafeEs, O));
    assert.deepEqual(datos(r), ['tasa']);
  });

  it('las líneas fuera de la ventana no cuentan', () => {
    const libro: Linea[] = [...LIBRO, { fecha: '2026-12-02', monto: 500, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café' }];
    const r = calc(responder(libro, ESPECIMEN6.cafeEs, O));
    assert.deepEqual(r.real.cifra, { monto: 120, moneda: 'USD' });
  });

  it('cese que no es de gasto («dejo de trabajar») queda fuera', () => {
    assert.equal(responder(LIBRO, 'Si dejo de trabajar, ¿cuánto tendría en tres meses?', O).estado, 'forma_no_reconocida');
    assert.equal(responder(LIBRO, 'If I stop going to work, how much would I have in three months?', O).estado, 'forma_no_reconocida');
  });

  it('cese en pasado («si hubiera dejado de…») queda fuera', () => {
    assert.equal(responder(LIBRO, 'Si hubiera dejado de gastar en café, ¿cuánto tendría?', O).estado, 'forma_no_reconocida');
  });

  it('plan futuro genérico («si guardo $50 al mes») sigue fuera', () => {
    assert.equal(responder(LIBRO, 'Si guardo $50 al mes, ¿cuánto tendré en tres meses?', O).estado, 'no_es_contrafactual');
    assert.equal(responder(LIBRO, 'If I save $50 a month, how much will I have in three months?', O).estado, 'no_es_contrafactual');
  });
});
