/**
 * Los casos del banco adverso del lector de corte.
 *
 * Cada esperado se fijo a mano contra la especificacion cerrada del
 * lector (duet/corte, v1.1), cerca por cerca, antes de correr contra
 * su modulo. Las faltas se fijan por su dato y su linea o su cuenta;
 * el texto de la falta lo pone el modulo y no se fija aqui.
 */
import type { CasoAdverso } from './tipos.ts';

const HOY = '2026-12-20';

export const CASOS: readonly CasoAdverso[] = [
  {
    id: 'c-duplicada-con-saldo',
    familia: 'duplicado_sucio',
    descripcion: 'La misma tarjeta declarada dos veces, la segunda con la escritura sucia y otro corte: vale la primera con su corte 23, la segunda sale por su falta tarjeta_duplicada, y la compra y el abono entran al saldo de la primera.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23 },
      { fecha: '2026-02-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: ' TARJETA ZULU ', corte: 10 },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Una compra' },
      { fecha: '2026-12-06', tipo: 'abono', monto: 40, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Un abono' },
    ],
    hoy: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 60, corte: 23, moneda: 'USD' }],
      faltas: [{ dato: 'tarjeta_duplicada', linea: 1 }],
      conteos: { lineasLibro: 4, tarjetas: 1, lineasDeuda: 2 },
    },
  },
  {
    id: 'c-deuda-sin-declaracion',
    familia: 'dato_que_falta',
    descripcion: 'Una tarjeta con una compra, un abono y una deuda, y sin ninguna declaracion: no entra, y su falta corte sale una sola vez, con su cuenta. La deuda tampoco entra: sin declaracion no es deuda de tarjeta.',
    libro: [
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 300, moneda: 'USD', cuenta: 'Tarjeta Norte', nota: 'Una compra' },
      { fecha: '2026-12-06', tipo: 'abono', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Norte', nota: 'Un abono' },
      { fecha: '2026-12-07', tipo: 'deuda', monto: 500, moneda: 'USD', cuenta: 'Tarjeta Norte', nota: 'Una deuda con su nombre' },
    ],
    hoy: HOY,
    esperado: {
      tarjetas: [],
      faltas: [{ dato: 'corte', cuenta: 'Tarjeta Norte' }],
      conteos: { lineasLibro: 3, tarjetas: 0, lineasDeuda: 0 },
    },
  },
  {
    id: 'c-abono-mayor',
    familia: 'cifras_al_reves',
    descripcion: 'El abono pasa a la compra por 150: el saldo sale en -150 y sale tal cual, porque lo abonado de mas no es deuda y el consejo decide con el numero verdadero.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23 },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Una compra' },
      { fecha: '2026-12-06', tipo: 'abono', monto: 250, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'El abono que pasa' },
    ],
    hoy: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: -150, corte: 23, moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 2 },
    },
  },
  {
    id: 'c-compra-futura',
    familia: 'fecha_que_no_es',
    descripcion: 'Una compra fechada despues de hoy todavia no se debe: no entra y no es falta. La compra anterior a hoy si entra, y el saldo es solo la suya.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23 },
      { fecha: '2026-12-10', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'La compra que ya se debe' },
      { fecha: '2026-12-25', tipo: 'compra_credito', monto: 400, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'La compra futura' },
    ],
    hoy: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 100, corte: 23, moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 1 },
    },
  },
  {
    id: 'c-declaracion-invalida-marca',
    familia: 'duplicado_sucio',
    descripcion: 'Una declaracion con el corte en 32 no entra, por su falta corte en su linea, y marca la identidad: la compra de esa tarjeta no produce una segunda falta ni entra a ningun saldo.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 32 },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'La compra de la tarjeta marcada' },
    ],
    hoy: HOY,
    esperado: {
      tarjetas: [],
      faltas: [{ dato: 'corte', linea: 0 }],
      conteos: { lineasLibro: 2, tarjetas: 0, lineasDeuda: 0 },
    },
  },
  {
    id: 'c-tasa-del-vecino',
    familia: 'tasa_trampa',
    descripcion: 'Una compra en cordobas sin su tasa, con la tasa del par guardada en otra compra de la misma tarjeta: nunca se toma la de otra linea, y la compra en cordobas sale por su falta tasa. La compra en dolares si entra.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23 },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 3650, moneda: 'NIO', cuenta: 'Tarjeta Zulu', nota: 'La compra en cordobas, sin tasa' },
      { fecha: '2026-12-06', tipo: 'compra_credito', monto: 50, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'La compra que si guarda la tasa', tasas: [{ de: 'NIO', a: 'USD', tasa: 0.025 }] },
    ],
    hoy: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 50, corte: 23, moneda: 'USD' }],
      faltas: [{ dato: 'tasa', linea: 1 }],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 1 },
    },
  },
  {
    id: 'c-identidad-en-movimientos',
    familia: 'identidad_sucia',
    descripcion: 'La compra y el abono nombran la tarjeta con la escritura sucia, en mayusculas con doble espacio y en minusculas: la forma normalizada los declara de la tarjeta declarada, y los dos entran a su saldo.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23 },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: ' TARJETA  ZULU ', nota: 'La compra con la escritura sucia' },
      { fecha: '2026-12-06', tipo: 'abono', monto: 30, moneda: 'USD', cuenta: 'tarjeta zulu', nota: 'El abono en minusculas' },
    ],
    hoy: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 70, corte: 23, moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 2 },
    },
  },
  {
    id: 'c-deuda-declarada-y-suelta',
    familia: 'dato_que_no_es',
    descripcion: 'Una deuda que nombra la tarjeta declarada suma a su saldo. Una deuda mayor que nombra a una persona sin declaracion no es deuda de tarjeta: no entra y no deja falta.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23 },
      { fecha: '2026-12-05', tipo: 'deuda', monto: 200, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'La deuda de la tarjeta' },
      { fecha: '2026-12-06', tipo: 'deuda', monto: 900, moneda: 'USD', cuenta: 'Vecino Zulu', nota: 'La deuda con una persona' },
    ],
    hoy: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 200, corte: 23, moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 1 },
    },
  },
];
