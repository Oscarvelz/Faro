import type { CasoBanco } from './tipos.ts';

/**
 * El banco del lector del modelo de horas: 9 casos con la salida
 * esperada fijada a mano, contra la ESPECIFICACION.md de esta
 * carpeta. Todos los nombres son inventados y todas las cifras
 * son de juguete. Hoy de los casos: 2026-12-20; la ventana es la
 * semana del 14 al 20 de diciembre de 2026, salvo el caso que
 * pide otra.
 */

const HOY = '2026-12-20';
const DESDE = '2026-12-14';
const HASTA = '2026-12-20';
const F = 'Fijada por el banco: el dato y la linea; el texto lo pone el lector.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'basico-con-ingreso',
    descripcion: 'Horas e ingreso del mismo trabajo en la ventana: el total, los dias y el ingreso por hora.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-15', monto: 8, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
      { fecha: '2026-12-17', monto: 7.5, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
      { fecha: '2026-12-18', monto: 310, moneda: 'USD', tipo: 'ingreso', cuenta: 'Jardín Zulu' },
    ],
    esperado: {
      porTrabajo: [
        { cuenta: 'Jardín Zulu', horas: 15.5, dias: 2, asientos: 2, moneda: 'USD', porHora: 20 },
      ],
      faltas: [],
      conteos: { lineasLibro: 3, trabajos: 1, asientosAplicados: 2 },
    },
  },
  {
    id: 'dos-ratos-mismo-dia',
    descripcion: 'Dos asientos el mismo dia en el mismo trabajo se suman: son dos ratos, no un duplicado.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-15', monto: 4, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
      { fecha: '2026-12-15', monto: 3, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
    ],
    esperado: {
      porTrabajo: [
        { cuenta: 'Jardín Zulu', horas: 7, dias: 1, asientos: 2, moneda: null, porHora: null },
      ],
      faltas: [],
      conteos: { lineasLibro: 2, trabajos: 1, asientosAplicados: 2 },
    },
  },
  {
    id: 'sin-ingreso',
    descripcion: 'Horas sin ingreso en la ventana: el por hora sale en nulo y no se inventa.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-15', monto: 8, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
    ],
    esperado: {
      porTrabajo: [
        { cuenta: 'Jardín Zulu', horas: 8, dias: 1, asientos: 1, moneda: null, porHora: null },
      ],
      faltas: [],
      conteos: { lineasLibro: 1, trabajos: 1, asientosAplicados: 1 },
    },
  },
  {
    id: 'ingreso-sin-horas',
    descripcion: 'El trabajo con ingreso y sin horas no aparece: su ingreso solo no finge la division.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-18', monto: 310, moneda: 'USD', tipo: 'ingreso', cuenta: 'Jardín Zulu' },
    ],
    esperado: {
      porTrabajo: [],
      faltas: [],
      conteos: { lineasLibro: 1, trabajos: 0, asientosAplicados: 0 },
    },
  },
  {
    id: 'fuera-de-ventana',
    descripcion: 'El asiento de la semana pasada no entra en la ventana de esta, ni su ingreso.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-08', monto: 8, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
      { fecha: '2026-12-08', monto: 160, moneda: 'USD', tipo: 'ingreso', cuenta: 'Jardín Zulu' },
      { fecha: '2026-12-15', monto: 8, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
    ],
    esperado: {
      porTrabajo: [
        { cuenta: 'Jardín Zulu', horas: 8, dias: 1, asientos: 1, moneda: null, porHora: null },
      ],
      faltas: [],
      conteos: { lineasLibro: 3, trabajos: 1, asientosAplicados: 1 },
    },
  },
  {
    id: 'futura',
    descripcion: 'El asiento con fecha despues de hoy no entra y no es falta.',
    hoy: HOY, desde: DESDE, hasta: '2026-12-31',
    libro: [
      { fecha: '2026-12-25', monto: 8, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
    ],
    esperado: {
      porTrabajo: [],
      faltas: [],
      conteos: { lineasLibro: 1, trabajos: 0, asientosAplicados: 0 },
    },
  },
  {
    id: 'horas-rotas',
    descripcion: 'Las horas en cero y las no finitas salen por su falta horas: ninguna entra en el registro.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-15', monto: 0, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
      { fecha: '2026-12-16', monto: Number.POSITIVE_INFINITY, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
    ],
    esperado: {
      porTrabajo: [],
      faltas: [
        { dato: 'horas', linea: 0, detalle: F },
        { dato: 'horas', linea: 1, detalle: F },
      ],
      conteos: { lineasLibro: 2, trabajos: 0, asientosAplicados: 0 },
    },
  },
  {
    id: 'fecha-imposible',
    descripcion: 'El asiento con fecha que no es un dia real sale por su falta fecha.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-32', monto: 8, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
    ],
    esperado: {
      porTrabajo: [],
      faltas: [{ dato: 'fecha', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, trabajos: 0, asientosAplicados: 0 },
    },
  },
  {
    id: 'cuenta-normalizada',
    descripcion: 'Los asientos y el ingreso se juntan por la identidad normalizada del trabajo, y el nombre que se muestra es el de la primera escritura.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-15', monto: 10, moneda: 'USD', tipo: 'horas', cuenta: 'Jardín Zulu' },
      { fecha: '2026-12-18', monto: 200, moneda: 'USD', tipo: 'ingreso', cuenta: '  Jardín   ZULU ' },
    ],
    esperado: {
      porTrabajo: [
        { cuenta: 'Jardín Zulu', horas: 10, dias: 1, asientos: 1, moneda: 'USD', porHora: 20 },
      ],
      faltas: [],
      conteos: { lineasLibro: 2, trabajos: 1, asientosAplicados: 1 },
    },
  },
];
