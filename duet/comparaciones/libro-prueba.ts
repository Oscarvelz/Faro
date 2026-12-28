// Libro sintético de las pruebas. Ningún dato real: montos, fechas, cuentas, personas y notas inventados.

import type { Linea } from './tipos.ts';

export const HOY = '2026-12-19'; // sábado. Ventana por omisión de C1: 2026-09-01 … 2026-11-30 (91 días).

export const LIBRO: readonly Linea[] = [
  // Sueldo (ingreso) en Banco Demo
  { fecha: '2026-08-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'sueldo / salary' },
  { fecha: '2026-09-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'sueldo / salary' },
  { fecha: '2026-10-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'sueldo / salary' },
  { fecha: '2026-11-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'sueldo / salary' },
  { fecha: '2026-12-01', monto: 1500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Demo', nota: 'sueldo / salary' },
  // Ventas (tipo venta) en Banco Demo
  { fecha: '2026-09-12', monto: 400, moneda: 'USD', tipo: 'venta', cuenta: 'Banco Demo', nota: 'pan de prueba / test bread' },
  { fecha: '2026-10-12', monto: 300, moneda: 'USD', tipo: 'venta', cuenta: 'Banco Demo', nota: 'pan de prueba / test bread' },
  { fecha: '2026-11-12', monto: 500, moneda: 'USD', tipo: 'venta', cuenta: 'Banco Demo', nota: 'pan de prueba / test bread' },
  // Comida, transporte, gasolina (gasto) en Efectivo
  { fecha: '2026-09-15', monto: 100, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'comida / food' },
  { fecha: '2026-10-15', monto: 120, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'comida / food' },
  { fecha: '2026-11-15', monto: 80, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'comida / food' },
  { fecha: '2026-12-10', monto: 90, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'comida / food' },
  { fecha: '2026-09-08', monto: 70, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'transporte / transport' },
  { fecha: '2026-10-08', monto: 90, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'transporte / transport' },
  { fecha: '2026-11-08', monto: 60, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'transporte / transport' },
  { fecha: '2026-12-08', monto: 90, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'transporte / transport' },
  { fecha: '2026-10-20', monto: 60, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'gasolina / gas' },
  { fecha: '2026-11-10', monto: 40, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'gasolina / gas' },
  { fecha: '2026-11-24', monto: 40, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'gasolina / gas' },
  // Cine y libros: empate en la ventana por omisión (100 y 100)
  { fecha: '2026-09-20', monto: 50, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'cine / movies' },
  { fecha: '2026-10-20', monto: 50, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'cine / movies' },
  { fecha: '2026-11-21', monto: 100, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'libros / books' },
  // Jardín: líneas solo en agosto (fuera de la ventana por omisión)
  { fecha: '2026-08-10', monto: 45, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'jardin / garden' },
  // Ahorro para el viaje y para la boda
  { fecha: '2026-09-25', monto: 100, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro Demo', nota: 'viaje / trip' },
  { fecha: '2026-10-25', monto: 100, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro Demo', nota: 'viaje / trip' },
  { fecha: '2026-11-25', monto: 150, moneda: 'USD', tipo: 'ahorro', cuenta: 'Ahorro Demo', nota: 'boda / wedding' },
  // Cuentas: Chase 1,900; Banpro 750; Lafise 750 (empate con Banpro)
  { fecha: '2026-08-15', monto: 2000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase', nota: 'deposito de prueba' },
  { fecha: '2026-10-05', monto: 300, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'compra de prueba' },
  { fecha: '2026-11-05', monto: 200, moneda: 'USD', tipo: 'remesa_recibida', cuenta: 'Chase', nota: 'remesa de prueba' },
  { fecha: '2026-09-02', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banpro', nota: 'deposito de prueba' },
  { fecha: '2026-10-02', monto: 250, moneda: 'USD', tipo: 'gasto', cuenta: 'Banpro', nota: 'compra de prueba' },
  { fecha: '2026-09-03', monto: 750, moneda: 'USD', tipo: 'ingreso', cuenta: 'Lafise', nota: 'deposito de prueba' },
  // Tarjetas: Visa 700 (800 − 300 + 200); Mastercard 400 (500 − 100)
  { fecha: '2026-09-18', monto: 800, moneda: 'USD', tipo: 'deuda', cuenta: 'Tarjeta Visa', nota: 'saldo de prueba' },
  { fecha: '2026-10-18', monto: 300, moneda: 'USD', tipo: 'abono', cuenta: 'Tarjeta Visa', nota: 'abono de prueba' },
  { fecha: '2026-11-18', monto: 200, moneda: 'USD', tipo: 'deuda', cuenta: 'Tarjeta Visa', nota: 'saldo de prueba' },
  { fecha: '2026-10-19', monto: 500, moneda: 'USD', tipo: 'deuda', cuenta: 'Tarjeta Mastercard', nota: 'saldo de prueba' },
  { fecha: '2026-11-19', monto: 100, moneda: 'USD', tipo: 'abono', cuenta: 'Tarjeta Mastercard', nota: 'abono de prueba' },
  // Préstamos que hice: Carlos 500 (300 + 200), Luis 150, Ana 250, Pedro 400
  { fecha: '2026-09-05', monto: 300, moneda: 'USD', tipo: 'préstamo', cuenta: 'Carlos', nota: 'prestamo de prueba' },
  { fecha: '2026-11-06', monto: 200, moneda: 'USD', tipo: 'préstamo', cuenta: 'Carlos', nota: 'prestamo de prueba' },
  { fecha: '2026-10-06', monto: 150, moneda: 'USD', tipo: 'préstamo', cuenta: 'Luis', nota: 'prestamo de prueba' },
  { fecha: '2026-09-07', monto: 250, moneda: 'USD', tipo: 'préstamo', cuenta: 'Ana', nota: 'prestamo de prueba' },
  { fecha: '2026-10-07', monto: 400, moneda: 'USD', tipo: 'préstamo', cuenta: 'Pedro', nota: 'prestamo de prueba' },
  // Lo que debo: Marta 400 (600 − 200), Jorge 400 (empate). Lo que me prestaron: Marta 600, Jorge 400.
  { fecha: '2026-10-09', monto: 600, moneda: 'USD', tipo: 'deuda', cuenta: 'Marta', nota: 'me presto / lent me' },
  { fecha: '2026-11-09', monto: 200, moneda: 'USD', tipo: 'abono', cuenta: 'Marta', nota: 'abono de prueba' },
  { fecha: '2026-09-09', monto: 400, moneda: 'USD', tipo: 'deuda', cuenta: 'Jorge', nota: 'me presto / lent me' },
];
// Ventana por omisión (sep–nov): comida 300, transporte 220, gasolina 140, cine 100, libros 100,
// sueldo 4,500, ventas 1,200, ahorro viaje 200, ahorro boda 150. Noviembre: comida 80, transporte 60.

/** Transporte con una línea en córdobas dentro de la ventana: dos monedas en el lado b. */
export const LIBRO_NIO: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-11-28', monto: 370, moneda: 'NIO', tipo: 'gasto', cuenta: 'Efectivo', nota: 'transporte / transport' },
];

/** Comida con una línea en pesos dentro de la ventana. */
export const LIBRO_PESOS: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-11-28', monto: 500, moneda: 'pesos', tipo: 'gasto', cuenta: 'Efectivo', nota: 'comida / food' },
];

/** Banpro llevado en córdobas: 36,000 − 9,000 = 27,000 NIO; Chase sigue en dólares. Luis prestado en córdobas (5,400 NIO). */
export const LIBRO_BANPRO_NIO: readonly Linea[] = LIBRO.map((l) => {
  if (l.cuenta === 'Banpro') return { ...l, moneda: 'NIO', monto: l.monto * 36 };
  if (l.cuenta === 'Luis') return { ...l, moneda: 'NIO', monto: 5400 };
  return l;
});

/** Un libro que empieza tarde (2026-10-15): no cubre la ventana por omisión. */
export const LIBRO_CORTO: readonly Linea[] = LIBRO.filter((l) => l.fecha >= '2026-10-15');

/** Carlos también aparece con un ingreso en su cuenta (¿te devolvió?): la deuda con él no se sabe. */
export const LIBRO_CARLOS_DEVUELVE: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-12-02', monto: 100, moneda: 'USD', tipo: 'ingreso', cuenta: 'Carlos', nota: 'me devolvio' },
];

/** La Visa con un gasto asentado en su cuenta: como la forma 8, no se sabe si sube la deuda. */
export const LIBRO_VISA_GASTO: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-12-04', monto: 60, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Visa', nota: 'compra con tarjeta' },
];

/** Chase con una remesa sin dirección: no se sabe si suma o resta. */
export const LIBRO_CHASE_REMESA: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-12-06', monto: 80, moneda: 'USD', tipo: 'remesa', cuenta: 'Chase', nota: 'remesa sin direccion' },
];

/** Dos personas con el mismo nombre de pila. */
export const LIBRO_DOS_CARLOS: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-10-11', monto: 90, moneda: 'USD', tipo: 'préstamo', cuenta: 'Carlos Ruiz', nota: 'prestamo de prueba' },
];
