// Variantes del libro sintético para la forma C4 (tajada 2). El libro de la tajada 1 (libro-prueba.ts) no se toca.
// Ningún dato real.

import { LIBRO } from './libro-prueba.ts';
import type { Linea } from './tipos.ts';

/** Luz: 40 cada mes de agosto a noviembre. Noviembre medido contra agosto–octubre (120 ÷ 3 = 40): empate. */
export const LIBRO_C4: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-08-05', monto: 40, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'luz / power' },
  { fecha: '2026-09-05', monto: 40, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'luz / power' },
  { fecha: '2026-10-05', monto: 40, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'luz / power' },
  { fecha: '2026-11-05', monto: 40, moneda: 'USD', tipo: 'gasto', cuenta: 'Efectivo', nota: 'luz / power' },
];

/** Comida con una línea en córdobas dentro del periodo medido (diciembre). */
export const LIBRO_C4_NIO_MEDIDO: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-12-12', monto: 370, moneda: 'NIO', tipo: 'gasto', cuenta: 'Efectivo', nota: 'comida / food' },
];

/** Comida con una línea en córdobas dentro de la ventana base (octubre). */
export const LIBRO_C4_NIO_BASE: readonly Linea[] = [
  ...LIBRO,
  { fecha: '2026-10-28', monto: 370, moneda: 'NIO', tipo: 'gasto', cuenta: 'Efectivo', nota: 'comida / food' },
];
