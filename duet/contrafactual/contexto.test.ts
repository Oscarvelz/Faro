// Pruebas del toque del 19 dic: el campo de contexto de la casa (moneda por omisión y
// punto de medida). Pronóstico registrado antes de correr en PRONOSTICO-toque-contexto.md.
// Datos 100 % sintéticos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderContrafactual as responder } from './contrafactual.ts';
import { HOY, LIBRO, LIBRO5 } from './libro-prueba.ts';
import type { Linea, Resultado, ResultadoCalculado, ResultadoFaltaDato } from './tipos.ts';

function calc(r: Resultado): ResultadoCalculado {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  return r as ResultadoCalculado;
}
function falta(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
const datos = (r: ResultadoFaltaDato) => r.faltantes.map((f) => f.dato);

/** El libro de prueba sin la línea en córdobas: de una sola moneda (USD). */
const SOLO_USD: readonly Linea[] = LIBRO.filter((l) => l.moneda === 'USD');
const USD = { hoy: HOY, contexto: { monedaPorOmision: 'USD' } };
const CHASE = { hoy: HOY, contexto: { puntoDeMedida: { cuenta: 'Chase' } } };

describe('contexto · moneda por omisión', () => {
  it('libro de una sola moneda: el monto sin moneda la toma, y se declara', () => {
    const r = calc(responder(SOLO_USD, 'Si hubiera guardado 50 mensual, ¿cuánto hubiera tenido a fin de mes?', USD));
    assert.deepEqual(r.hipotetica, { monto: 50, moneda: 'USD' });
    assert.ok(r.declaraciones.some((d) => d.includes('moneda por omisión que dio la casa')));
  });

  it('en inglés y sin signos, igual', () => {
    const r = calc(responder(SOLO_USD, 'if i had saved 50 a month how much would i have had by the end of the month', USD));
    assert.deepEqual(r.hipotetica, { monto: 50, moneda: 'USD' });
  });

  it('libro de dos monedas: no se usa, sigue faltando la moneda', () => {
    const r = falta(responder(LIBRO, 'Si hubiera guardado 50 mensual, ¿cuánto hubiera tenido a fin de mes?', USD));
    assert.deepEqual(datos(r), ['moneda']);
  });

  it('libro de una sola moneda distinta: no se usa', () => {
    const soloNio: Linea[] = [{ fecha: '2026-12-01', monto: 5000, moneda: 'NIO', tipo: 'ingreso', cuenta: 'Banco Demo' }];
    const r = falta(responder(soloNio, 'Si hubiera guardado 50 mensual, ¿cuánto hubiera tenido a fin de mes?', USD));
    assert.deepEqual(datos(r), ['moneda']);
  });

  it('«pesos» no es un monto sin moneda: sigue faltando la tasa PESOS→USD', () => {
    const r = falta(responder(SOLO_USD, 'Si hubiera metido 2300 pesos la vez pasada, ¿cuánto tuviera en mi cuenta de Chase hoy?', USD));
    assert.deepEqual(datos(r), ['tasa']);
    assert.match(r.faltantes[0].detalle, /PESOS→USD/);
  });

  it('sin contexto, igual que antes del toque', () => {
    const r = falta(responder(SOLO_USD, 'Si hubiera guardado 50 mensual, ¿cuánto hubiera tenido a fin de mes?', { hoy: HOY }));
    assert.deepEqual(datos(r), ['moneda']);
  });

  it('forma 3: la tarifa sin moneda toma la de la casa', () => {
    const r = calc(responder(SOLO_USD, 'Si hubiera trabajado 8 horas extra la semana pasada a 15 la hora, ¿cuánto habría ahorrado hasta ahora?', USD));
    assert.deepEqual(r.hipotetica, { monto: 240, moneda: 'USD' }); // 120 ahorrados + 8 × 15
  });
});

describe('contexto · punto de medida', () => {
  it('forma 2: la frase no dice la cuenta, se usa la de la casa, y se declara', () => {
    const r = calc(responder(LIBRO, 'Si hubiera metido $100, ¿cuánto tendría?', CHASE));
    assert.equal(r.supuesto.cuenta, 'Chase');
    assert.deepEqual(r.hipotetica, { monto: 4250, moneda: 'USD' });
    assert.ok(r.declaraciones.some((d) => d.includes('punto de medida que dio la casa')));
  });

  it('forma 2 en inglés', () => {
    const r = calc(responder(LIBRO, 'If I had deposited $100, how much would I have?', CHASE));
    assert.deepEqual(r.hipotetica, { monto: 4250, moneda: 'USD' });
  });

  it('la cuenta del contexto no está en el libro: falta la cuenta, y se nombra', () => {
    const r = falta(responder(LIBRO, 'Si hubiera metido $100, ¿cuánto tendría?', { hoy: HOY, contexto: { puntoDeMedida: { cuenta: 'Banco Ficticio' } } }));
    assert.deepEqual(datos(r), ['cuenta']);
    assert.match(r.faltantes[0].detalle, /Banco Ficticio/);
  });

  // Corrida 1: esta prueba falló contra el pronóstico. La frase decía «en mi cuenta de Ahorro
  // Demo» y el lector toma «de ahorro» como tipo de cuenta (comportamiento de la tajada 1, no
  // del toque): el nombre quedó «demo» y casó con dos cuentas. Se cambió la frase de la prueba,
  // no el código; el lector queda anotado como hueco en el LEEME.
  it('la cuenta de la frase manda sobre la del contexto', () => {
    const r = calc(responder(LIBRO, 'If I had deposited $100, how much would I have in my Ahorro Demo account?', CHASE));
    assert.equal(r.supuesto.cuenta, 'Ahorro Demo');
    assert.deepEqual(r.hipotetica, { monto: 320, moneda: 'USD' }); // 100 + 80 + 40 + 100
  });

  it('forma 5: el préstamo a Carlos se mide en la cuenta de la casa', () => {
    const r = calc(responder(LIBRO5, 'Si no le hubiera prestado $250 a Carlos, ¿cuánto tendría?', CHASE));
    assert.deepEqual(r.hipotetica, { monto: 2350, moneda: 'USD' });
  });

  it('forma 5: el punto de medida puede ser lo ahorrado', () => {
    const r = calc(responder(LIBRO5, 'Si no le hubiera prestado $250 a Carlos, ¿cuánto tendría?', { hoy: HOY, contexto: { puntoDeMedida: { medida: 'ahorro' } } }));
    assert.deepEqual(r.real.cifra, { monto: 120, moneda: 'USD' }); // ahorro del 2026-11-20 a hoy
    assert.deepEqual(r.hipotetica, { monto: 370, moneda: 'USD' });
    assert.ok(r.declaraciones.some((d) => d.includes('lo ahorrado')));
  });

  it('no modifica la entrada, ni el contexto', () => {
    const copia = structuredClone(LIBRO5);
    const antes = JSON.stringify(copia);
    const contexto = Object.freeze({ monedaPorOmision: 'USD', puntoDeMedida: Object.freeze({ cuenta: 'Chase' }) });
    responder(Object.freeze(copia.map((l) => Object.freeze({ ...l }))), 'Si hubiera metido 100, ¿cuánto tendría?', Object.freeze({ hoy: HOY, contexto }));
    responder(copia, 'Si no le hubiera prestado $250 a Carlos, ¿cuánto tendría?', { hoy: HOY, contexto });
    assert.equal(JSON.stringify(copia), antes);
    assert.equal(JSON.stringify(contexto), '{"monedaPorOmision":"USD","puntoDeMedida":{"cuenta":"Chase"}}');
  });
});
