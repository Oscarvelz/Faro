import type { CasoBanco } from './tipos.ts';

/**
 * El banco del lector del dia de corte y de deudas de tarjeta: 14 casos
 * con la salida esperada fijada a mano, al centavo, contra la
 * ESPECIFICACION.md de esta carpeta. Todos los nombres son inventados y
 * todos los libros son de juguete. El dia de la pregunta en todos los
 * casos es 2026-12-20. Las cifras esperadas no salen de verificar.ts:
 * se escribieron a mano y verificar.ts las comprueba recomputando
 * desde la especificacion.
 */

const F = 'Fijada por el banco: dato, linea y cuenta; el texto lo pone el modulo.';
const HOY = { hoy: '2026-12-20' };

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'base',
    descripcion: 'Una tarjeta declarada con su corte, dos compras y un abono: el saldo es lo comprado menos lo abonado.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23, nota: 'La declaracion' },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 300, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra' },
      { fecha: '2026-12-10', tipo: 'compra_credito', monto: 200, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra' },
      { fecha: '2026-12-15', tipo: 'abono', monto: 150, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Abono' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 350, corte: 23, moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 4, tarjetas: 1, lineasDeuda: 3 },
    },
  },
  {
    id: 'sin-declaracion',
    descripcion: 'Compras y un abono de una tarjeta que el libro nunca declaro: sin dia de corte guardado la tarjeta no entra y sale por su falta corte, con su cuenta.',
    libro: [
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 300, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra' },
      { fecha: '2026-12-15', tipo: 'abono', monto: 50, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Abono' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [],
      faltas: [{ dato: 'corte', cuenta: 'Tarjeta Zulu', detalle: F }],
      conteos: { lineasLibro: 2, tarjetas: 0, lineasDeuda: 0 },
    },
  },
  {
    id: 'corte-invalido',
    descripcion: 'Una declaracion con el corte en 32 no vale: la tarjeta no entra, sus compras no producen una segunda falta y ninguna linea cuenta como deuda entregada.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 32, nota: 'Corte roto' },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 300, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [],
      faltas: [{ dato: 'corte', linea: 0, detalle: F }],
      conteos: { lineasLibro: 2, tarjetas: 0, lineasDeuda: 0 },
    },
  },
  {
    id: 'declaracion-sin-corte',
    descripcion: 'Una declaracion que no trae el campo del corte: la misma falta corte, por su linea.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Sin corte' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [],
      faltas: [{ dato: 'corte', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, tarjetas: 0, lineasDeuda: 0 },
    },
  },
  {
    id: 'duplicada',
    descripcion: 'La misma tarjeta declarada dos veces, la segunda con la escritura sucia y otro corte: vale la primera, con su corte, y la segunda sale por su falta tarjeta_duplicada. Llego con la v1.1, con la direccion del Juez al verificar la v1: la cerca 2 viva fijada y no solo declarada.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23, nota: 'La primera' },
      { fecha: '2026-02-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: ' TARJETA ZULU ', corte: 10, nota: 'La repetida' },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 100, corte: 23, moneda: 'USD' }],
      faltas: [{ dato: 'tarjeta_duplicada', linea: 1, detalle: F }],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 1 },
    },
  },
  {
    id: 'abono-mayor',
    descripcion: 'Un abono mayor que lo comprado: el saldo sale negativo, tal cual, y el consejo decidira que con saldo asi no dispara.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 10, nota: 'La declaracion' },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra' },
      { fecha: '2026-12-15', tipo: 'abono', monto: 130, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Abono de mas' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: -30, corte: 10, moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 2 },
    },
  },
  {
    id: 'deuda-declarada',
    descripcion: 'La deuda registrada contra una tarjeta declarada suma a su saldo, con la compra y contra el abono.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 15, nota: 'La declaracion' },
      { fecha: '2026-11-01', tipo: 'deuda', monto: 500, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'El saldo que ya venia' },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra' },
      { fecha: '2026-12-15', tipo: 'abono', monto: 50, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Abono' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 550, corte: 15, moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 4, tarjetas: 1, lineasDeuda: 3 },
    },
  },
  {
    id: 'deuda-sin-declaracion-no-es-tarjeta',
    descripcion: 'Una deuda suelta que nombra una cuenta no es deuda de tarjeta hasta que la tarjeta esta declarada: no entra, no falta y no cuenta.',
    libro: [
      { fecha: '2026-11-01', tipo: 'deuda', monto: 900, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Deuda suelta' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [],
      faltas: [],
      conteos: { lineasLibro: 1, tarjetas: 0, lineasDeuda: 0 },
    },
  },
  {
    id: 'identidad',
    descripcion: 'La compra nombra la tarjeta gritada y con espacios: la identidad es la forma normalizada y la compra entra en su tarjeta.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23, nota: 'La declaracion' },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 200, moneda: 'USD', cuenta: ' TARJETA ZULU ', nota: 'Compra' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 200, corte: 23, moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 2, tarjetas: 1, lineasDeuda: 1 },
    },
  },
  {
    id: 'monto-no-finito',
    descripcion: 'Una compra cuyo monto no es un numero no suma nada y sale por su falta monto; la compra sana entra.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23, nota: 'La declaracion' },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: Number.NaN, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra rota' },
      { fecha: '2026-12-06', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra sana' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 100, corte: 23, moneda: 'USD' }],
      faltas: [{ dato: 'monto', linea: 1, detalle: F }],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 1 },
    },
  },
  {
    id: 'fecha-futura',
    descripcion: 'Una compra con fecha despues de hoy todavia no se debe: no entra al saldo y no es falta.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23, nota: 'La declaracion' },
      { fecha: '2026-12-28', tipo: 'compra_credito', monto: 500, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra futura' },
      { fecha: '2026-12-10', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra de hoy' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 100, corte: 23, moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 1 },
    },
  },
  {
    id: 'fecha-imposible',
    descripcion: 'Una compra con una fecha que no existe en el calendario no entra y sale por su falta fecha.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23, nota: 'La declaracion' },
      { fecha: '2026-12-32', tipo: 'compra_credito', monto: 500, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra con fecha rota' },
      { fecha: '2026-12-10', tipo: 'compra_credito', monto: 100, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra sana' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 100, corte: 23, moneda: 'USD' }],
      faltas: [{ dato: 'fecha', linea: 1, detalle: F }],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 1 },
    },
  },
  {
    id: 'multimoneda',
    descripcion: 'Una compra en cordobas con su tasa propia entra convertida; la que no trae tasa sale por su falta tasa y no entra.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 23, nota: 'La declaracion' },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 3650, moneda: 'NIO', cuenta: 'Tarjeta Zulu', tasas: [{ de: 'NIO', a: 'USD', tasa: 0.025 }], nota: 'Compra con tasa' },
      { fecha: '2026-12-06', tipo: 'compra_credito', monto: 3650, moneda: 'NIO', cuenta: 'Tarjeta Zulu', nota: 'Compra sin tasa' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [{ nombre: 'Tarjeta Zulu', saldo: 91.25, corte: 23, moneda: 'USD' }],
      faltas: [{ dato: 'tasa', linea: 2, detalle: F }],
      conteos: { lineasLibro: 3, tarjetas: 1, lineasDeuda: 1 },
    },
  },
  {
    id: 'dos-tarjetas',
    descripcion: 'Dos tarjetas declaradas, cada una con sus movimientos: los saldos no se mezclan y la salida guarda el orden de declaracion.',
    libro: [
      { fecha: '2026-01-05', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Zulu', corte: 5, nota: 'La primera' },
      { fecha: '2026-01-06', tipo: 'tarjeta', monto: 0, moneda: 'USD', cuenta: 'Tarjeta Yunque', corte: 28, nota: 'La segunda' },
      { fecha: '2026-12-05', tipo: 'compra_credito', monto: 120, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Compra' },
      { fecha: '2026-12-06', tipo: 'abono', monto: 20, moneda: 'USD', cuenta: 'Tarjeta Zulu', nota: 'Abono' },
      { fecha: '2026-12-07', tipo: 'compra_credito', monto: 40, moneda: 'USD', cuenta: 'Tarjeta Yunque', nota: 'Compra' },
    ],
    opciones: HOY,
    esperado: {
      tarjetas: [
        { nombre: 'Tarjeta Zulu', saldo: 100, corte: 5, moneda: 'USD' },
        { nombre: 'Tarjeta Yunque', saldo: 40, corte: 28, moneda: 'USD' },
      ],
      faltas: [],
      conteos: { lineasLibro: 5, tarjetas: 2, lineasDeuda: 3 },
    },
  },
];
