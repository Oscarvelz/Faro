// Pruebas del toque de la v3 (19 dic): contexto en la forma 7, clítica antepuesta,
// sobrante en el resumen de la forma 8, dos deudas nombradas y regla estricta de la remesa.
// Pronóstico registrado antes de correr en PRONOSTICO-toque-v3.md. Datos 100 % sintéticos.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { responderContrafactual as responder } from './contrafactual.ts';
import { HOY, LIBRO7 } from './libro-prueba.ts';
import type { Linea, Resultado, ResultadoCalculado, ResultadoFaltaDato } from './tipos.ts';

const O = { hoy: HOY };
function calc(r: Resultado): ResultadoCalculado {
  assert.equal(r.estado, 'calculado', JSON.stringify(r));
  return r as ResultadoCalculado;
}
function falta(r: Resultado): ResultadoFaltaDato {
  assert.equal(r.estado, 'falta_dato', JSON.stringify(r));
  return r as ResultadoFaltaDato;
}
const datos = (r: ResultadoFaltaDato) => r.faltantes.map((f) => f.dato);

describe('toque v3 · contexto en la forma 7', () => {
  it('la frase no dice la cuenta: se usa la de la casa', () => {
    const r = calc(responder(LIBRO7, 'Si no hubiera gastado en restaurantes en noviembre, ¿cuánto tendría?', { hoy: HOY, contexto: { puntoDeMedida: { cuenta: 'Chase' } } }));
    assert.equal(r.forma, 'categoria_negada');
    assert.deepEqual(r.hipotetica, { monto: 4115, moneda: 'USD' });
    assert.ok(r.declaraciones.some((d) => d.includes('punto de medida que dio la casa')));
  });
});

describe('toque v3 · clítica antepuesta al auxiliar (formas afirmativas)', () => {
  const q = 'Si le hubiera abonado 200 dólares más a la Visa, ¿cuánto debería?';
  it('forma 8 con «le»: es contrafactual y calcula', () => {
    const r = calc(responder(LIBRO7, q, O));
    assert.equal(r.forma, 'abono_deuda');
    assert.deepEqual(r.hipotetica, { monto: 450, moneda: 'USD' });
  });
  it('forma 8 con «le», sin signos', () => {
    const r = calc(responder(LIBRO7, q.replace(/[¿?]/g, ''), O));
    assert.deepEqual(r.hipotetica, { monto: 450, moneda: 'USD' });
  });
  it('forma 2 con «le»', () => {
    const r = calc(responder(LIBRO7, 'Si le hubiera metido $100 a mi cuenta de Chase, ¿cuánto tendría?', O));
    assert.equal(r.forma, 'deposito_unico');
    assert.deepEqual(r.hipotetica, { monto: 4115, moneda: 'USD' });
  });
});

describe('toque v3 · el sobrante en el resumen de la forma 8', () => {
  it('español: «y sobrarían …»', () => {
    const r = calc(responder(LIBRO7, 'Si hubiera abonado $800 más a la tarjeta Visa, ¿cuánto debería hoy?', O));
    assert.deepEqual(r.hipotetica, { monto: 0, moneda: 'USD' });
    assert.match(r.resumen, /sobrarían 150\.00 USD/);
  });
  it('inglés: «… left over»', () => {
    const r = calc(responder(LIBRO7, 'If I had paid an extra $800 toward my Visa card, how much would I owe now?', O));
    assert.match(r.resumen, /150\.00 USD left over/);
  });
});

describe('toque v3 · dos deudas nombradas', () => {
  it('las dos en el libro → falta de ambigüedad, nombrando las dos', () => {
    const libro: Linea[] = [...LIBRO7, { fecha: '2026-10-07', monto: 400, moneda: 'USD', tipo: 'deuda', cuenta: 'Mastercard', nota: '' }];
    const r = falta(responder(libro, 'If I had paid an extra $200 toward the Visa and the Mastercard, how much would I owe?', O));
    assert.deepEqual(datos(r), ['deuda']);
    assert.match(r.faltantes[0].detalle, /Visa/);
    assert.match(r.faltantes[0].detalle, /Mastercard/);
    assert.match(r.faltantes[0].detalle, /two debts/);
  });
  it('una no está en el libro → «no está en el libro» para esa', () => {
    const r = falta(responder(LIBRO7, 'Si hubiera abonado $200 más a la Visa y a la Mastercard, ¿cuánto debería?', O));
    assert.deepEqual(datos(r), ['deuda']);
    assert.match(r.faltantes[0].detalle, /«mastercard» no está en el libro/);
    assert.match(r.faltantes[0].detalle, /Visa/);
  });
});

describe('toque v3 · regla estricta de la remesa (mes como nombre → nota)', () => {
  // La remesa de octubre se pagó el 2 de noviembre; la de noviembre, el 2 de diciembre.
  const LIBRO_R: Linea[] = [
    { fecha: '2026-11-01', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase' },
    { fecha: '2026-11-02', monto: 120, moneda: 'USD', tipo: 'remesa_enviada', cuenta: 'Chase', nota: 'mamá / mom · octubre / october' },
    { fecha: '2026-12-02', monto: 100, moneda: 'USD', tipo: 'remesa_enviada', cuenta: 'Chase', nota: 'mamá / mom · noviembre / november' },
  ];
  // Saldo de Chase: 1000 − 120 − 100 = 780.

  it('«la remesa de noviembre» busca «noviembre» en la nota, no en la fecha', () => {
    const r = calc(responder(LIBRO_R, 'Si no le hubiera mandado la remesa de noviembre a mi mamá, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.equal(r.supuesto.hecho_fecha, '2026-12-02');
    assert.deepEqual(r.hipotetica, { monto: 880, moneda: 'USD' });
  });

  it('inglés: «November\'s remittance»', () => {
    const r = calc(responder(LIBRO_R, "If I hadn't sent November's remittance to my mom, how much would I have in my Chase account?", O));
    assert.equal(r.supuesto.hecho_fecha, '2026-12-02');
  });

  it('sin nota que nombre el mes → falta el hecho, con las dos lecturas', () => {
    const r = falta(responder(LIBRO_R, 'Si no le hubiera mandado la remesa de diciembre a mi mamá, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.deepEqual(datos(r), ['hecho']);
    assert.match(r.faltantes[0].detalle, /ninguna nota dice «diciembre»/);
    assert.match(r.faltantes[0].detalle, /2026-12-02/);
  });

  it('«la de este mes»: el mes en curso como nombre; sin nota, las dos lecturas', () => {
    const r = falta(responder(LIBRO_R, 'Si no le hubiera mandado la remesa de este mes a mi mamá, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.match(r.faltantes[0].detalle, /el mes en curso/);
    assert.match(r.faltantes[0].detalle, /2026-12-02/);
  });

  it('«en noviembre» sigue siendo periodo: busca por la fecha', () => {
    const r = calc(responder(LIBRO_R, 'Si no le hubiera mandado la remesa a mi mamá en noviembre, ¿cuánto tendría en mi cuenta de Chase?', O));
    assert.equal(r.supuesto.hecho_fecha, '2026-11-02');
    assert.deepEqual(r.hipotetica, { monto: 900, moneda: 'USD' });
  });
});
