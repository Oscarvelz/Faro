// TOQUE de signos (ley de la casa del 19 dic): la venta suma; el préstamo, la remesa y el mover firman por dirección,
// leída de la propia línea; sin dirección, falta el signo nombrado citando la ley. Libro: libro-toque.ts, hoy = 2026-12-19.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderHorizonte } from './horizonte.ts';
import { HOY } from './libro-prueba.ts';
import { LIBRO_TOQUE } from './libro-toque.ts';
import type { Resultado, ResultadoSeAcaba } from './tipos.ts';

const O = { hoy: HOY };
const pregunta = (cuenta: string) => `¿Cuándo se me acaba lo de ${cuenta}?`;

function seAcaba(r: Resultado): ResultadoSeAcaba {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  if (r.estado !== 'calculado' || r.veredicto !== 'se_acaba') throw new Error(JSON.stringify(r));
  return r;
}

type Caso = [cuenta: string, nota: string, saldo: number, neto: number, diario: number, dias: number, fecha: string];

const CON_FECHA: readonly Caso[] = [
  ['Puesto', 'la venta suma en el saldo y en el ritmo', 550, 450, 15, 36, '2027-01-24'],
  ['Kora', 'préstamo recibido: «me prestaron»', 600, 300, 10, 60, '2027-02-17'],
  ['Lumo', 'préstamo recibido: «a loan I took»', 500, 250, 8.33, 60, '2027-02-17'],
  ['Nexa', 'préstamo dado: «le presté a»', 700, 300, 10, 70, '2027-02-27'],
  ['Orba', 'préstamo dado: «I lent»', 400, 100, 3.33, 120, '2027-04-18'],
  ['Quen', 'remesa enviada por la nota: «mandé»', 600, 300, 10, 60, '2027-02-17'],
  ['Wira', 'remesa enviada por su tipo', 300, 100, 3.33, 90, '2027-03-19'],
  ['Rilo', 'remesa recibida por la nota: «received»', 600, 200, 6.67, 90, '2027-03-19'],
  ['Vela', 'mover sin «hacia» con marca de salida', 300, 200, 6.67, 45, '2027-02-02'],
];

describe('toque de signos · firman y entran en la cuenta', () => {
  for (const [cuenta, nota, saldo, neto, diario, dias, fecha] of CON_FECHA) {
    it(`${cuenta}: ${nota} → saldo ${saldo}, ${diario} al día, ${dias} días, ${fecha}`, () => {
      const r = seAcaba(responderHorizonte(LIBRO_TOQUE, pregunta(cuenta), O));
      assert.equal(r.cuenta, cuenta);
      assert.deepEqual(r.saldo, { monto: saldo, moneda: 'USD' });
      assert.equal(r.ritmo.neto.monto, neto);
      assert.equal(r.ritmo.diario.monto, diario);
      assert.equal(r.dias, dias);
      assert.equal(r.fecha, fecha);
    });
  }
  it('Puesto: la venta de 150 cuenta como entrada en la ventana', () => {
    const r = seAcaba(responderHorizonte(LIBRO_TOQUE, pregunta('Puesto'), O));
    assert.equal(r.ritmo.entradas.monto, 150);
    assert.equal(r.ritmo.salidas.monto, 600);
  });
});

describe('toque de signos · sin dirección, falta el signo citando la ley', () => {
  for (const [cuenta, tipo] of [
    ['Pira', 'prestamo'],
    ['Sumo', 'remesa'],
    ['Tavo', 'mover'],
  ] as const) {
    it(`${cuenta}: ${tipo} sin dirección → falta signo`, () => {
      const r = responderHorizonte(LIBRO_TOQUE, pregunta(cuenta), O);
      assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
      if (r.estado !== 'falta_dato') return;
      assert.deepEqual(r.faltantes.map((f) => f.dato), ['signo']);
      assert.match(r.faltantes[0].detalle, new RegExp(`tipo ${tipo} sin palabra de dirección`));
      assert.match(r.faltantes[0].detalle, /la dirección no se adivina \(ley de la casa, 19 dic/);
    });
  }
});
