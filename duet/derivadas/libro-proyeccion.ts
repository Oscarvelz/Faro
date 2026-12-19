// Libro sintético de las pruebas de la tajada 2: el de la tajada 1 más transporte. Ningún dato real.
// El libro de la tajada 1 (libro-prueba.ts) no se toca, para que sus pruebas no muevan nada.

import { LIBRO, LIBRO_CORTO } from './libro-prueba.ts';
import type { Linea } from './tipos.ts';

export { HOY } from './libro-prueba.ts';

const TRANSPORTE: readonly Linea[] = [
  { fecha: '2026-09-12', monto: 60, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'transporte / transport' },
  { fecha: '2026-10-12', monto: 60, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'transporte / transport' },
  { fecha: '2026-11-12', monto: 60, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Demo', nota: 'transporte / transport' },
];

/** Ventana por omisión (sep–nov, 91 días, 3 meses completos): comida 300, transporte 180, café 120, ahorro 300 (todo el ahorro del libro). */
export const LIBRO_P: readonly Linea[] = [...LIBRO, ...TRANSPORTE];

/** Con un café de 370 NIO dentro de la ventana: dos monedas en el cálculo. */
export const LIBRO_P_NIO: readonly Linea[] = [
  ...LIBRO_P,
  { fecha: '2026-11-20', monto: 370, moneda: 'NIO', tipo: 'gasto', cuenta: 'Efectivo', nota: 'café / coffee' },
];

/** Empieza el 2026-10-15: no cubre la ventana por omisión. */
export const LIBRO_P_CORTO: readonly Linea[] = [...LIBRO_CORTO, ...TRANSPORTE.filter((l) => l.fecha >= '2026-10-15')];
