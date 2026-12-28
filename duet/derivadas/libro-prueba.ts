// Libro sintético de las pruebas. Ningún dato real: montos, fechas, cuentas y notas inventados.

import type { Linea } from './tipos.ts';

export const HOY = '2026-12-19'; // sábado. Ventana por omisión: 2026-09-01 … 2026-11-30 (91 días).

export const LIBRO: readonly Linea[] = [
  // Ingreso
  { fecha: '2026-08-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'salario de prueba' },
  { fecha: '2026-09-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'salario de prueba' },
  { fecha: '2026-10-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'salario de prueba' },
  { fecha: '2026-10-25', monto: 200, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'bono de prueba' },
  { fecha: '2026-11-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'salario de prueba' },
  { fecha: '2026-12-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'salario de prueba' },
  // Renta
  { fecha: '2026-09-03', monto: 500, moneda: 'USD', tipo: 'gasto', cuenta: 'Banco Demo', nota: 'renta / rent' },
  { fecha: '2026-10-03', monto: 500, moneda: 'USD', tipo: 'gasto', cuenta: 'Banco Demo', nota: 'renta / rent' },
  { fecha: '2026-11-03', monto: 500, moneda: 'USD', tipo: 'gasto', cuenta: 'Banco Demo', nota: 'renta / rent' },
  { fecha: '2026-12-03', monto: 500, moneda: 'USD', tipo: 'gasto', cuenta: 'Banco Demo', nota: 'renta / rent' },
  // Café
  { fecha: '2026-09-05', monto: 30, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café / coffee' },
  { fecha: '2026-10-07', monto: 45, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café / coffee' },
  { fecha: '2026-11-09', monto: 45, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café / coffee' },
  // Gasolina
  { fecha: '2026-10-12', monto: 60, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'gasolina / gas' },
  { fecha: '2026-11-10', monto: 40, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'gasolina / gas' },
  { fecha: '2026-11-24', monto: 40, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'gasolina / gas' },
  { fecha: '2026-12-05', monto: 50, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'gasolina / gas' },
  { fecha: '2026-12-15', monto: 50, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'gasolina / gas' },
  // Súper
  { fecha: '2026-09-10', monto: 200, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'súper / groceries' },
  { fecha: '2026-10-10', monto: 220, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'súper / groceries' },
  { fecha: '2026-11-10', monto: 180, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'súper / groceries' },
  // Comida fuera
  { fecha: '2026-09-15', monto: 100, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'comida / food' },
  { fecha: '2026-10-15', monto: 120, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'comida / food' },
  { fecha: '2026-11-15', monto: 80, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'comida / food' },
  // Ahorro
  { fecha: '2026-09-20', monto: 100, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro Demo' },
  { fecha: '2026-10-20', monto: 100, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro Demo' },
  { fecha: '2026-11-20', monto: 100, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro Demo' },
];
// Ventana por omisión (sep–nov): ingreso 4,700 (1500 × 3 + 200); gasto 2,660
// (renta 1,500 + café 120 + gasolina 140 + súper 600 + comida 300); ahorro 300.
// Gasolina: oct 60, nov 80, dic (al 19) 100. Ingreso: oct 1,700, nov 1,500.

/** El mismo libro con un café en córdobas dentro de la ventana: dos monedas en el cálculo. */
export const LIBRO_NIO: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-11-20', monto: 370, moneda: 'NIO', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café / coffee' },
];

/** Un libro que empieza tarde (2026-10-15): no cubre la ventana por omisión ni octubre entero. */
export const LIBRO_CORTO: readonly Linea[] = LIBRO.filter((l) => l.fecha >= '2026-10-15');

/** Un libro sin ingreso en la ventana (el ingreso está fuera): total cero para la forma D2. */
export const LIBRO_SIN_INGRESO_EN_VENTANA: readonly Linea[] = LIBRO.filter(
  (l) => !(l.tipo === 'ingreso' && l.fecha >= '2026-09-01' && l.fecha <= '2026-11-30'),
);
