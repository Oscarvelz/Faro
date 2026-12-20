// Libro de prueba declarado del módulo de liquidación. Datos sintéticos: ninguna cuenta, persona ni cifra es real.
// hoy = 2026-12-19; ventana del ritmo de abonos (la de la D1 por omisión) = 2026-09-01 al 2026-11-30, 3 meses completos.
// El libro empieza el 2026-08-15: cubre la ventana. Las cifras esperadas están hechas a mano en PRONOSTICO.md.

import type { Linea } from './tipos.ts';

export const HOY = '2026-12-19';

export const LIBRO: readonly Linea[] = [
  // Cuentas de dinero (no son deudas): la primera línea del libro y un gasto.
  { fecha: '2026-08-15', monto: 2000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase', nota: 'sueldo' },
  { fecha: '2026-12-01', monto: 100, moneda: 'USD', tipo: 'gasto', cuenta: 'Chase', nota: 'super' },
  { fecha: '2026-09-20', monto: 40, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'almuerzo' },

  // Visa (USD): registrado 5,337 − abonado 600 = 4,737.00. Ritmo: 450 en la ventana ÷ 3 = 150.00 al mes.
  // Una línea futura (2027-03-01) que no entra.
  { fecha: '2026-08-20', monto: 5337, moneda: 'USD', tipo: 'deuda', cuenta: 'Visa', nota: 'saldo de la tarjeta' },
  { fecha: '2026-09-15', monto: 150, moneda: 'USD', tipo: 'abono', cuenta: 'Visa', nota: 'abono' },
  { fecha: '2026-10-15', monto: 150, moneda: 'USD', tipo: 'abono', cuenta: 'Visa', nota: 'abono' },
  { fecha: '2026-11-15', monto: 150, moneda: 'USD', tipo: 'abono', cuenta: 'Visa', nota: 'abono' },
  { fecha: '2026-12-15', monto: 150, moneda: 'USD', tipo: 'abono', cuenta: 'Visa', nota: 'abono de diciembre' },
  { fecha: '2027-03-01', monto: 500, moneda: 'USD', tipo: 'abono', cuenta: 'Visa', nota: 'abono futuro' },

  // Carlos (USD, persona): registrado 1,800 − abonado 300 = 1,500.00. Un abono sale del efectivo con la nota
  // «abono a Carlos» y entra. Ritmo: 300 en la ventana ÷ 3 = 100.00 al mes.
  { fecha: '2026-08-25', monto: 1800, moneda: 'USD', tipo: 'deuda', cuenta: 'Carlos', nota: 'me prestó' },
  { fecha: '2026-10-01', monto: 150, moneda: 'USD', tipo: 'abono', cuenta: 'Carlos', nota: 'abono' },
  { fecha: '2026-11-01', monto: 150, moneda: 'USD', tipo: 'abono', cuenta: 'Efectivo', nota: 'abono a Carlos' },

  // Dos Mastercard: «Mastercard» sola casa con las dos; «Mastercard Black» casa con una.
  { fecha: '2026-09-10', monto: 300, moneda: 'USD', tipo: 'deuda', cuenta: 'Mastercard Clásica', nota: 'saldo' },
  { fecha: '2026-09-12', monto: 500, moneda: 'USD', tipo: 'deuda', cuenta: 'Mastercard Black', nota: 'saldo' },

  // Banpro (NIO y USD): registrado 20,000 NIO; abonado 2,000 NIO + 100 USD. Se cuenta en NIO (2 líneas contra 1).
  // Con USD→NIO 36.6: 100 USD = 3,660 NIO; deuda 20,000 − 2,000 − 3,660 = 14,340.00 NIO.
  { fecha: '2026-08-30', monto: 20000, moneda: 'NIO', tipo: 'deuda', cuenta: 'Banpro', nota: 'préstamo personal' },
  { fecha: '2026-10-30', monto: 2000, moneda: 'NIO', tipo: 'abono', cuenta: 'Banpro', nota: 'cuota' },
  { fecha: '2026-11-30', monto: 100, moneda: 'USD', tipo: 'abono', cuenta: 'Banpro', nota: 'cuota en dólares' },

  // Luis: registrado 400 − abonado 400 = 0.00 (ya en cero).
  { fecha: '2026-09-05', monto: 400, moneda: 'USD', tipo: 'deuda', cuenta: 'Luis', nota: 'me prestó' },
  { fecha: '2026-10-05', monto: 250, moneda: 'USD', tipo: 'abono', cuenta: 'Luis', nota: 'abono' },
  { fecha: '2026-11-05', monto: 150, moneda: 'USD', tipo: 'abono', cuenta: 'Luis', nota: 'abono' },

  // Ana: registrado 300 − abonado 350 = −50.00 (abonado de más por 50.00).
  { fecha: '2026-09-08', monto: 300, moneda: 'USD', tipo: 'deuda', cuenta: 'Ana', nota: 'me prestó' },
  { fecha: '2026-11-08', monto: 350, moneda: 'USD', tipo: 'abono', cuenta: 'Ana', nota: 'abono' },

  // Marta: registrado 600 − abonado 100 = 500.00; su único abono es de diciembre: ninguno en la ventana del ritmo.
  { fecha: '2026-10-10', monto: 600, moneda: 'USD', tipo: 'deuda', cuenta: 'Marta', nota: 'me prestó' },
  { fecha: '2026-12-05', monto: 100, moneda: 'USD', tipo: 'abono', cuenta: 'Marta', nota: 'abono' },

  // Sofía: una deuda y un gasto en su cuenta: no sé si el gasto sube o baja lo que se debe.
  { fecha: '2026-10-12', monto: 300, moneda: 'USD', tipo: 'deuda', cuenta: 'Sofía', nota: 'me prestó' },
  { fecha: '2026-11-12', monto: 20, moneda: 'USD', tipo: 'gasto', cuenta: 'Sofía', nota: 'regalo' },

  // Claro: una deuda menor que el abono de la frase: 120.00.
  { fecha: '2026-11-20', monto: 120, moneda: 'USD', tipo: 'deuda', cuenta: 'Claro', nota: 'teléfono a plazos' },

  // Pedro: solo un préstamo que le di; está en el libro, pero sin deuda mía.
  { fecha: '2026-10-20', monto: 250, moneda: 'USD', tipo: 'préstamo', cuenta: 'Pedro', nota: 'le presté' },
];

// Libro de una sola deuda: empieza el 2026-11-01 (no cubre la ventana del ritmo, que empieza el 2026-09-01).
// Lafise: registrado 1,000 − abonado 250 = 750.00.
export const LIBRO_UNA: readonly Linea[] = [
  { fecha: '2026-11-01', monto: 500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Chase', nota: 'sueldo' },
  { fecha: '2026-11-01', monto: 1000, moneda: 'USD', tipo: 'deuda', cuenta: 'Lafise', nota: 'préstamo' },
  { fecha: '2026-12-01', monto: 250, moneda: 'USD', tipo: 'abono', cuenta: 'Lafise', nota: 'cuota' },
];
