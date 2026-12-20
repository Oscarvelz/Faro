// Material de prueba sintético: cuentas y notas inventadas, cifras inventadas. Ningún dato real.

import type { Linea, Opciones } from './tipos.ts';

/**
 * El libro del caso a mano: dos cuentas, una en dólares («Cuenta Garza») y otra en córdobas («Billetera Lirio»),
 * reportado en córdobas, noviembre de 2026.
 */
export const LIBRO_A_MANO: readonly Linea[] = [
  // 0 · antes del período: abre la cuenta en dólares (su tasa propia no se usa: el saldo inicial se valora a la de apertura)
  { fecha: '2026-10-15', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Cuenta Garza', tasas: [{ de: 'USD', a: 'NIO', tasa: 36.4 }] },
  // 1 · antes del período: abre la billetera en córdobas
  { fecha: '2026-10-20', monto: 5000, moneda: 'NIO', tipo: 'ingreso', cuenta: 'Billetera Lirio' },
  // 2 · gasto en dólares a 36,55
  { fecha: '2026-11-05', monto: 200, moneda: 'USD', tipo: 'gasto', cuenta: 'Cuenta Garza', tasas: [{ de: 'USD', a: 'NIO', tasa: 36.55 }], id: 'g-farol' },
  // 3 · traspaso de 100 dólares a la billetera en córdobas, a 36,60
  {
    fecha: '2026-11-10',
    monto: 100,
    moneda: 'USD',
    tipo: 'transferencia',
    cuenta: 'Cuenta Garza',
    hacia: 'Billetera Lirio',
    monedaHacia: 'NIO',
    tasas: [{ de: 'USD', a: 'NIO', tasa: 36.6 }],
  },
  // 4 · gasto en córdobas
  { fecha: '2026-11-12', monto: 1250.5, moneda: 'NIO', tipo: 'gasto', cuenta: 'Billetera Lirio' },
  // 5 · ingreso en dólares a 36,70
  { fecha: '2026-11-20', monto: 450.2, moneda: 'USD', tipo: 'ingreso', cuenta: 'Cuenta Garza', tasas: [{ de: 'USD', a: 'NIO', tasa: 36.7 }] },
  // 6 · gasto en córdobas
  { fecha: '2026-11-25', monto: 800, moneda: 'NIO', tipo: 'gasto', cuenta: 'Billetera Lirio' },
  // 7 · después del período: no se lee
  { fecha: '2026-12-02', monto: 99, moneda: 'NIO', tipo: 'gasto', cuenta: 'Billetera Lirio' },
];

export const OPCIONES_A_MANO: Opciones = {
  moneda: 'NIO',
  desde: '2026-11-01',
  hasta: '2026-11-30',
  tasasApertura: [{ de: 'USD', a: 'NIO', tasa: 36.5 }],
  tasasCierre: [{ de: 'USD', a: 'NIO', tasa: 36.8 }],
};

/** Un libro de una sola moneda: dos cuentas en córdobas y un traspaso entre ellas. */
export const LIBRO_UNA_MONEDA: readonly Linea[] = [
  { fecha: '2026-10-01', monto: 3000, moneda: 'NIO', tipo: 'ingreso', cuenta: 'Caja Sauce' },
  { fecha: '2026-11-02', monto: 12000, moneda: 'NIO', tipo: 'ingreso', cuenta: 'Banco Tordo' },
  { fecha: '2026-11-03', monto: 2500, moneda: 'NIO', tipo: 'transferencia', cuenta: 'Banco Tordo', hacia: 'Caja Sauce' },
  { fecha: '2026-11-08', monto: 640.75, moneda: 'NIO', tipo: 'gasto', cuenta: 'Caja Sauce' },
  { fecha: '2026-11-15', monto: 3900, moneda: 'NIO', tipo: 'gasto', cuenta: 'Banco Tordo' },
  { fecha: '2026-11-21', monto: 1200, moneda: 'NIO', tipo: 'remesa', cuenta: 'Banco Tordo', nota: 'remesa recibida de la tía Brisa' },
];

export const OPCIONES_UNA_MONEDA: Opciones = { moneda: 'NIO', desde: '2026-11-01', hasta: '2026-11-30' };
