// Libro sintético de las pruebas. Ningún dato real: montos, fechas, cuentas y notas inventados.

import type { Linea } from './tipos.ts';

export const HOY = '2026-12-19'; // sábado; «la semana pasada» = 2026-12-07 … 2026-12-13

export const LIBRO: readonly Linea[] = [
  { fecha: '2026-10-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase', nota: 'salario de prueba' },
  { fecha: '2026-10-10', monto: 1000, moneda: 'NIO', tipo: 'ahorro', cuenta: 'Ahorro Córdobas' },
  { fecha: '2026-11-02', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase' },
  { fecha: '2026-11-05', monto: 300, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'súper de prueba' },
  { fecha: '2026-11-15', monto: 100, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro Demo' },
  { fecha: '2026-12-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase' },
  { fecha: '2026-12-03', monto: 200, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase' },
  { fecha: '2026-12-04', monto: 50, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase' },
  { fecha: '2026-12-08', monto: 80, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro Demo' },
  { fecha: '2026-12-12', monto: 40, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro Demo' },
  { fecha: '2026-12-15', monto: 200, moneda: 'USD', tipo: 'remesa_recibida', cuenta: 'Chase' },
  // Gastos fuera de Chase, para la forma 6 (ventana 2026-09-01 … 2026-11-30).
  { fecha: '2026-09-01', monto: 25, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'gimnasio / gym' },
  { fecha: '2026-10-01', monto: 25, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'gimnasio / gym' },
  { fecha: '2026-11-01', monto: 25, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'gimnasio / gym' },
  { fecha: '2026-09-05', monto: 30, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café / coffee' },
  { fecha: '2026-10-07', monto: 45, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café / coffee' },
  { fecha: '2026-11-09', monto: 45, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café / coffee' },
];
// Saldo de Chase según el libro hasta HOY: 1500×3 − 300 − 200 − 50 + 200 = 4150 USD.


/** El libro de la forma 5: el de arriba más un préstamo y una compra asentados en Chase. */
export const LIBRO5: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-09-14', monto: 1800, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'compra de la moto / motorcycle' },
  { fecha: '2026-11-20', monto: 250, moneda: 'USD', tipo: 'préstamo', cuenta: 'Chase', nota: 'préstamo a Carlos' },
];
// Saldo de Chase en LIBRO5 con el préstamo como salida: 4150 − 1800 − 250 = 2100 USD.
