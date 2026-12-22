import type { CasoBanco } from './tipos.ts';

/**
 * El banco del lector del modelo de saldos: 9 casos con la salida
 * esperada fijada a mano, contra la ESPECIFICACION.md de esta
 * carpeta. Todos los nombres son inventados y todas las cifras
 * son de juguete. Hoy de los casos: 2026-12-20.
 */

const HOY = '2026-12-20';
const F = 'Fijada por el banco: el dato y la linea; el texto lo pone el lector.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'ancla-basica',
    descripcion: 'La lectura ancla: la diferencia sale contra los movimientos hasta su dia y el saldo sigue desde ella.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-01', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Zulu' },
      { fecha: '2026-12-05', monto: 200, moneda: 'USD', tipo: 'gasto', cuenta: 'Banco Zulu' },
      { fecha: '2026-12-10', monto: 750, moneda: 'USD', tipo: 'saldo', cuenta: 'Banco Zulu' },
      { fecha: '2026-12-12', monto: 100, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Zulu' },
    ],
    esperado: {
      saldos: [
        { cuenta: 'Banco Zulu', moneda: 'USD', declarado: 750, fechaLectura: '2026-12-10', diferenciaEnLectura: 50, saldo: 850, lecturas: 1 },
      ],
      faltas: [],
      conteos: { lineasLibro: 4, posiciones: 1, lecturasAplicadas: 1 },
    },
  },
  {
    id: 'sin-lectura',
    descripcion: 'La cuenta sin lectura no aparece: para ella el destino sigue sin existir.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-01', monto: 1000, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Zulu' },
    ],
    esperado: { saldos: [], faltas: [], conteos: { lineasLibro: 1, posiciones: 0, lecturasAplicadas: 0 } },
  },
  {
    id: 'lectura-futura',
    descripcion: 'La lectura con fecha despues de hoy no entra y no es falta.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-25', monto: 750, moneda: 'USD', tipo: 'saldo', cuenta: 'Banco Zulu' },
    ],
    esperado: { saldos: [], faltas: [], conteos: { lineasLibro: 1, posiciones: 0, lecturasAplicadas: 0 } },
  },
  {
    id: 'duplicada',
    descripcion: 'Dos lecturas el mismo dia en la misma cuenta y moneda: vale la primera y la segunda se nombra.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-10', monto: 750, moneda: 'USD', tipo: 'saldo', cuenta: 'Banco Zulu' },
      { fecha: '2026-12-10', monto: 700, moneda: 'USD', tipo: 'saldo', cuenta: 'Banco Zulu' },
    ],
    esperado: {
      saldos: [
        { cuenta: 'Banco Zulu', moneda: 'USD', declarado: 750, fechaLectura: '2026-12-10', diferenciaEnLectura: -750, saldo: 750, lecturas: 1 },
      ],
      faltas: [{ dato: 'saldo_duplicado', linea: 1, detalle: F }],
      conteos: { lineasLibro: 2, posiciones: 1, lecturasAplicadas: 1 },
    },
  },
  {
    id: 'fecha-imposible',
    descripcion: 'La lectura con fecha que no es un dia real sale por su falta fecha.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-32', monto: 750, moneda: 'USD', tipo: 'saldo', cuenta: 'Banco Zulu' },
    ],
    esperado: {
      saldos: [],
      faltas: [{ dato: 'fecha', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, posiciones: 0, lecturasAplicadas: 0 },
    },
  },
  {
    id: 'monto-no-finito',
    descripcion: 'La lectura con monto no finito sale por su falta monto.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-10', monto: Number.POSITIVE_INFINITY, moneda: 'USD', tipo: 'saldo', cuenta: 'Banco Zulu' },
    ],
    esperado: {
      saldos: [],
      faltas: [{ dato: 'monto', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, posiciones: 0, lecturasAplicadas: 0 },
    },
  },
  {
    id: 'lectura-sola',
    descripcion: 'La lectura sin movimientos: el saldo es el declarado y la diferencia es todo el declarado, en negativo.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-10', monto: 300, moneda: 'USD', tipo: 'saldo', cuenta: 'Banco Zulu' },
    ],
    esperado: {
      saldos: [
        { cuenta: 'Banco Zulu', moneda: 'USD', declarado: 300, fechaLectura: '2026-12-10', diferenciaEnLectura: -300, saldo: 300, lecturas: 1 },
      ],
      faltas: [],
      conteos: { lineasLibro: 1, posiciones: 1, lecturasAplicadas: 1 },
    },
  },
  {
    id: 'cuenta-normalizada',
    descripcion: 'La lectura y los movimientos se juntan por la identidad normalizada de la cuenta, y el nombre que se muestra es el de la primera escritura.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-01', monto: 500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Zulu' },
      { fecha: '2026-12-05', monto: 400, moneda: 'USD', tipo: 'saldo', cuenta: '  Banco   ZULU ' },
    ],
    esperado: {
      saldos: [
        { cuenta: 'Banco Zulu', moneda: 'USD', declarado: 400, fechaLectura: '2026-12-05', diferenciaEnLectura: 100, saldo: 400, lecturas: 1 },
      ],
      faltas: [],
      conteos: { lineasLibro: 2, posiciones: 1, lecturasAplicadas: 1 },
    },
  },
  {
    id: 'antes-no-suma-tras-ancla',
    descripcion: 'Lo anterior a la lectura queda reemplazado por el ancla: solo lo posterior mueve el saldo.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-01', monto: 500, moneda: 'USD', tipo: 'ingreso', cuenta: 'Banco Zulu' },
      { fecha: '2026-12-05', monto: 400, moneda: 'USD', tipo: 'saldo', cuenta: 'Banco Zulu' },
      { fecha: '2026-12-06', monto: 50, moneda: 'USD', tipo: 'gasto', cuenta: 'Banco Zulu' },
    ],
    esperado: {
      saldos: [
        { cuenta: 'Banco Zulu', moneda: 'USD', declarado: 400, fechaLectura: '2026-12-05', diferenciaEnLectura: 100, saldo: 350, lecturas: 1 },
      ],
      faltas: [],
      conteos: { lineasLibro: 3, posiciones: 1, lecturasAplicadas: 1 },
    },
  },
];
