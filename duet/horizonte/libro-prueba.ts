// Libro de prueba declarado del módulo de horizonte. Datos sintéticos: ninguna cuenta, persona ni cifra es real.
// hoy = 2026-12-19; ventana del ritmo = 2026-11-20 al 2026-12-19 (30 días, hoy dentro).
// Las cifras esperadas de cada cuenta están hechas a mano en PRONOSTICO.md, antes de correr nada.

import type { Linea } from './tipos.ts';

export const HOY = '2026-12-19';

export const LIBRO: readonly Linea[] = [
  // Chase (USD): saldo 1,450.00; ventana: entradas 500, salidas 1,400 (incluye remesa, abono y mover de salida), neto 900.
  { fecha: '2026-10-01', monto: 3000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase', nota: 'sueldo' },
  { fecha: '2026-10-15', monto: 400, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'super' },
  { fecha: '2026-11-05', monto: 200, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'luz' },
  { fecha: '2026-11-19', monto: 50, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'un día antes de la ventana' },
  { fecha: '2026-11-20', monto: 300, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'primer día de la ventana' },
  { fecha: '2026-11-25', monto: 150, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'comida' },
  { fecha: '2026-12-01', monto: 500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase', nota: 'trabajo extra' },
  { fecha: '2026-12-05', monto: 250, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'gasolina' },
  { fecha: '2026-12-10', monto: 200, moneda: 'USD', tipo: 'remesa', cuenta: 'Chase', nota: 'remesa enviada' },
  { fecha: '2026-12-15', monto: 100, moneda: 'USD', tipo: 'abono', cuenta: 'Chase', nota: 'pago de tarjeta' },
  { fecha: '2026-12-18', monto: 300, moneda: 'USD', tipo: 'mover', cuenta: 'Chase', hacia: 'Ahorro BAC', nota: 'a ahorro' },
  { fecha: '2026-12-19', monto: 100, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'hoy' },
  { fecha: '2026-12-25', monto: 999, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'después de hoy: no entra' },

  // Ahorro BAC (USD): saldo 1,300.00; ventana: solo el mover de entrada de 300 → no se acaba.
  { fecha: '2026-10-01', monto: 1000, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro BAC' },

  // BAC Credomatic (USD): casa con «BAC» junto con Ahorro BAC (cuenta ambigua).
  { fecha: '2026-05-01', monto: 100, moneda: 'USD', tipo: 'ingreso', cuenta: 'BAC Credomatic' },

  // Visa: tarjeta por nombre.
  { fecha: '2026-12-02', monto: 400, moneda: 'USD', tipo: 'deuda', cuenta: 'Visa' },
  { fecha: '2026-12-09', monto: 120, moneda: 'USD', tipo: 'compra_credito', cuenta: 'Visa' },

  // Siman: tarjeta por sus líneas (todas de tarjeta), sin palabra de tarjeta en el nombre.
  { fecha: '2026-12-03', monto: 90, moneda: 'USD', tipo: 'compra_credito', cuenta: 'Siman' },
  { fecha: '2026-12-10', monto: 30, moneda: 'USD', tipo: 'abono', cuenta: 'Siman' },

  // Banpro (NIO): saldo 10,350.00; ventana: salidas 7,000, entradas 1,000, neto 6,000; una deuda que no entra.
  { fecha: '2026-09-01', monto: 20350, moneda: 'NIO', tipo: 'ingreso', cuenta: 'Banpro' },
  { fecha: '2026-10-10', monto: 4000, moneda: 'NIO', tipo: 'gasto', cuenta: 'Banpro' },
  { fecha: '2026-11-28', monto: 3000, moneda: 'NIO', tipo: 'gasto', cuenta: 'Banpro' },
  { fecha: '2026-12-03', monto: 2500, moneda: 'NIO', tipo: 'gasto', cuenta: 'Banpro' },
  { fecha: '2026-12-04', monto: 800, moneda: 'NIO', tipo: 'deuda', cuenta: 'Banpro', nota: 'no es saldo de dinero' },
  { fecha: '2026-12-12', monto: 1000, moneda: 'NIO', tipo: 'ingreso', cuenta: 'Banpro' },
  { fecha: '2026-12-17', monto: 1500, moneda: 'NIO', tipo: 'gasto', cuenta: 'Banpro' },

  // Lafise (USD): saldo 0.00 → ya en cero.
  { fecha: '2026-08-01', monto: 500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Lafise' },
  { fecha: '2026-08-20', monto: 500, moneda: 'USD', tipo: 'gasto', cuenta: 'Lafise' },

  // Efectivo (USD): saldo −30.00 → ya bajo cero (con movimiento en la ventana, sin proyectar).
  { fecha: '2026-12-01', monto: 50, moneda: 'USD', tipo: 'ingreso', cuenta: 'Efectivo' },
  { fecha: '2026-12-02', monto: 80, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo' },

  // Ficohsa (USD): saldo 700.00, ningún movimiento en la ventana → falta el ritmo.
  { fecha: '2026-06-01', monto: 800, moneda: 'USD', tipo: 'ingreso', cuenta: 'Ficohsa' },
  { fecha: '2026-07-01', monto: 100, moneda: 'USD', tipo: 'gasto', cuenta: 'Ficohsa' },

  // Avanz (USD y NIO): sin la tasa NIO→USD falta la tasa; con 0.027: saldo 850.05, neto 149.95.
  { fecha: '2026-11-01', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Avanz' },
  { fecha: '2026-12-01', monto: 100, moneda: 'USD', tipo: 'gasto', cuenta: 'Avanz' },
  { fecha: '2026-12-05', monto: 1850, moneda: 'NIO', tipo: 'gasto', cuenta: 'Avanz' },

  // Neutra (USD): en la ventana entra lo mismo que sale → ritmo 0, no se acaba.
  { fecha: '2026-01-15', monto: 100, moneda: 'USD', tipo: 'ingreso', cuenta: 'Neutra' },
  { fecha: '2026-12-01', monto: 50, moneda: 'USD', tipo: 'gasto', cuenta: 'Neutra' },
  { fecha: '2026-12-10', monto: 50, moneda: 'USD', tipo: 'ingreso', cuenta: 'Neutra' },

  // BDF (USD): una remesa recibida suma; saldo 540.00, neto 60.
  { fecha: '2026-10-01', monto: 600, moneda: 'USD', tipo: 'remesa_recibida', cuenta: 'BDF' },
  { fecha: '2026-12-01', monto: 60, moneda: 'USD', tipo: 'gasto', cuenta: 'BDF' },

  // Tienda (USD): una venta. Antes del TOQUE de signos, falta el signo; con el toque (ley 1), la venta suma → saldo 500.00.
  { fecha: '2026-11-01', monto: 200, moneda: 'USD', tipo: 'ingreso', cuenta: 'Tienda' },
  { fecha: '2026-12-05', monto: 300, moneda: 'USD', tipo: 'venta', cuenta: 'Tienda' },

  // Mini (USD): saldo 5.00, neto 300 → no cubre ni un día: 0 días, la fecha es hoy.
  { fecha: '2026-10-01', monto: 305, moneda: 'USD', tipo: 'ingreso', cuenta: 'Mini' },
  { fecha: '2026-12-10', monto: 300, moneda: 'USD', tipo: 'gasto', cuenta: 'Mini' },
];

/** Un libro con una sola cuenta de dinero (las líneas de Banpro): para la frase que no nombra cuenta. */
export const LIBRO_UNA: readonly Linea[] = LIBRO.filter((l) => l.cuenta === 'Banpro');
