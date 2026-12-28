// Libro de prueba del TOQUE de signos (ley de la casa del 19 dic). Datos sintéticos: ninguna cuenta, persona ni cifra es real.
// Libro aparte, para no mover las cuentas del libro principal (la falta «cuenta» de «el sueldo» cuenta 12 cuentas allí).
// hoy = 2026-12-19; ventana del ritmo = 2026-11-20 al 2026-12-19. Las cifras esperadas están en PRONOSTICO-toque.md.

import type { Linea } from './tipos.ts';

export const LIBRO_TOQUE: readonly Linea[] = [
  // Puesto: la venta suma en el saldo y en el ritmo. Saldo 1,000 + 150 − 600 = 550; ventana: entra 150, sale 600, neto 450.
  { fecha: '2026-10-01', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Puesto' },
  { fecha: '2026-12-05', monto: 150, moneda: 'USD', tipo: 'venta', cuenta: 'Puesto', nota: 'venta de verduras' },
  { fecha: '2026-12-10', monto: 600, moneda: 'USD', tipo: 'gasto', cuenta: 'Puesto', nota: 'mercadería' },

  // Kora: préstamo recibido (es). Saldo 300 + 600 − 300 = 600; neto 300.
  { fecha: '2026-10-01', monto: 300, moneda: 'USD', tipo: 'ingreso', cuenta: 'Kora' },
  { fecha: '2026-10-20', monto: 600, moneda: 'USD', tipo: 'préstamo', cuenta: 'Kora', nota: 'me prestaron para el carro' },
  { fecha: '2026-12-08', monto: 300, moneda: 'USD', tipo: 'gasto', cuenta: 'Kora' },

  // Lumo: préstamo recibido (en). Saldo 250 + 500 − 250 = 500; neto 250.
  { fecha: '2026-10-01', monto: 250, moneda: 'USD', tipo: 'ingreso', cuenta: 'Lumo' },
  { fecha: '2026-10-20', monto: 500, moneda: 'USD', tipo: 'préstamo', cuenta: 'Lumo', nota: 'a loan I took for school' },
  { fecha: '2026-12-08', monto: 250, moneda: 'USD', tipo: 'gasto', cuenta: 'Lumo' },

  // Nexa: préstamo dado (es), dentro de la ventana. Saldo 1,000 − 200 − 100 = 700; neto 300.
  { fecha: '2026-10-01', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Nexa' },
  { fecha: '2026-12-05', monto: 200, moneda: 'USD', tipo: 'préstamo', cuenta: 'Nexa', nota: 'le presté a un amigo' },
  { fecha: '2026-12-10', monto: 100, moneda: 'USD', tipo: 'gasto', cuenta: 'Nexa' },

  // Orba: préstamo dado (en). Saldo 500 − 100 = 400; neto 100.
  { fecha: '2026-10-01', monto: 500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Orba' },
  { fecha: '2026-12-05', monto: 100, moneda: 'USD', tipo: 'préstamo', cuenta: 'Orba', nota: 'I lent it to a coworker' },

  // Pira: préstamo sin palabra de dirección → falta el signo.
  { fecha: '2026-10-01', monto: 500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Pira' },
  { fecha: '2026-12-05', monto: 100, moneda: 'USD', tipo: 'préstamo', cuenta: 'Pira', nota: 'préstamo' },

  // Quen: remesa enviada por la nota. Saldo 900 − 300 = 600; neto 300.
  { fecha: '2026-10-01', monto: 900, moneda: 'USD', tipo: 'ingreso', cuenta: 'Quen' },
  { fecha: '2026-12-03', monto: 300, moneda: 'USD', tipo: 'remesa', cuenta: 'Quen', nota: 'mandé a la familia' },

  // Wira: remesa enviada por su tipo. Saldo 400 − 100 = 300; neto 100.
  { fecha: '2026-10-01', monto: 400, moneda: 'USD', tipo: 'ingreso', cuenta: 'Wira' },
  { fecha: '2026-12-05', monto: 100, moneda: 'USD', tipo: 'remesa_enviada', cuenta: 'Wira' },

  // Rilo: remesa recibida por la nota (en). Saldo 800 − 200 = 600; neto 200.
  { fecha: '2026-10-01', monto: 800, moneda: 'USD', tipo: 'remesa', cuenta: 'Rilo', nota: 'received from my sister' },
  { fecha: '2026-12-08', monto: 200, moneda: 'USD', tipo: 'gasto', cuenta: 'Rilo' },

  // Sumo: remesa sin marca de dirección → falta el signo.
  { fecha: '2026-10-01', monto: 500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Sumo' },
  { fecha: '2026-12-05', monto: 100, moneda: 'USD', tipo: 'remesa', cuenta: 'Sumo' },

  // Tavo: mover sin «hacia» y sin marca de dirección → falta el signo.
  { fecha: '2026-10-01', monto: 500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Tavo' },
  { fecha: '2026-12-05', monto: 100, moneda: 'USD', tipo: 'mover', cuenta: 'Tavo' },

  // Vela: mover sin «hacia» con marca de salida en la nota. Saldo 500 − 200 = 300; neto 200.
  { fecha: '2026-10-01', monto: 500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Vela' },
  { fecha: '2026-12-05', monto: 200, moneda: 'USD', tipo: 'mover', cuenta: 'Vela', nota: 'salida a otra cuenta' },
];
