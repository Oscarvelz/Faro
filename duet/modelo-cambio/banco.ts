import type { CasoBanco } from './tipos.ts';

/**
 * El banco del lector del modelo de cambio: 9 casos con la salida
 * esperada fijada a mano, contra la ESPECIFICACION.md de esta
 * carpeta. Todos los nombres son inventados y todas las cifras
 * son de juguete. El par de los casos es USD a NIO, como la
 * cotizacion guardada de la casa lo dice: 1 USD por la tasa da NIO.
 * Hoy de los casos: 2026-12-20, salvo el que pide otra fecha.
 */

const HOY = '2026-12-20';
const F = 'Fijada por el banco: el dato y la linea; el texto lo pone el lector.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'vigente-basica',
    descripcion: 'La vigente es la ultima lectura hasta hoy, y la variacion sale de la primera a la ultima.',
    hoy: HOY, de: 'USD', a: 'NIO',
    libro: [
      { fecha: '2026-12-01', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 36.5, origen: 'publica' },
      { fecha: '2026-12-15', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 36.8, origen: 'publica' },
    ],
    esperado: {
      de: 'USD', a: 'NIO',
      vigente: { fecha: '2026-12-15', tasa: 36.8, origen: 'publica' },
      serie: [
        { fecha: '2026-12-01', tasa: 36.5, origen: 'publica' },
        { fecha: '2026-12-15', tasa: 36.8, origen: 'publica' },
      ],
      variacion: { desde: 36.5, hasta: 36.8, diferencia: 0.3 },
      faltas: [],
      conteos: { lineasLibro: 2, lecturasAplicadas: 2 },
    },
  },
  {
    id: 'en-fecha-pasada',
    descripcion: 'El mismo lector con el dia 10 por hoy da la tasa de ese dia: asi se pregunta por el pasado.',
    hoy: '2026-12-10', de: 'USD', a: 'NIO',
    libro: [
      { fecha: '2026-12-01', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 36.5, origen: 'publica' },
      { fecha: '2026-12-15', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 36.8, origen: 'publica' },
    ],
    esperado: {
      de: 'USD', a: 'NIO',
      vigente: { fecha: '2026-12-01', tasa: 36.5, origen: 'publica' },
      serie: [{ fecha: '2026-12-01', tasa: 36.5, origen: 'publica' }],
      variacion: null,
      faltas: [],
      conteos: { lineasLibro: 2, lecturasAplicadas: 1 },
    },
  },
  {
    id: 'manual-manda',
    descripcion: 'El mismo dia trae una publica y una manual: la del dia es la manual, como manda la disciplina de la casa.',
    hoy: HOY, de: 'USD', a: 'NIO',
    libro: [
      { fecha: '2026-12-01', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 36.5, origen: 'publica' },
      { fecha: '2026-12-15', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 36.8, origen: 'publica' },
      { fecha: '2026-12-15', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 36.9, origen: 'manual' },
    ],
    esperado: {
      de: 'USD', a: 'NIO',
      vigente: { fecha: '2026-12-15', tasa: 36.9, origen: 'manual' },
      serie: [
        { fecha: '2026-12-01', tasa: 36.5, origen: 'publica' },
        { fecha: '2026-12-15', tasa: 36.9, origen: 'manual' },
      ],
      variacion: { desde: 36.5, hasta: 36.9, diferencia: 0.4 },
      faltas: [],
      conteos: { lineasLibro: 3, lecturasAplicadas: 2 },
    },
  },
  {
    id: 'sin-lecturas',
    descripcion: 'El par sin lecturas viene vacio: su ausencia se lee como ausencia.',
    hoy: HOY, de: 'USD', a: 'NIO',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso' },
    ],
    esperado: {
      de: 'USD', a: 'NIO',
      vigente: null,
      serie: [],
      variacion: null,
      faltas: [],
      conteos: { lineasLibro: 1, lecturasAplicadas: 0 },
    },
  },
  {
    id: 'futura',
    descripcion: 'La lectura con fecha despues de hoy no entra y no es falta.',
    hoy: HOY, de: 'USD', a: 'NIO',
    libro: [
      { fecha: '2026-12-25', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 37, origen: 'publica' },
    ],
    esperado: {
      de: 'USD', a: 'NIO',
      vigente: null,
      serie: [],
      variacion: null,
      faltas: [],
      conteos: { lineasLibro: 1, lecturasAplicadas: 0 },
    },
  },
  {
    id: 'duplicada',
    descripcion: 'Dos lecturas el mismo dia, del mismo par y origen: vale la primera y la segunda se nombra.',
    hoy: HOY, de: 'USD', a: 'NIO',
    libro: [
      { fecha: '2026-12-15', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 36.8, origen: 'publica' },
      { fecha: '2026-12-15', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 36.85, origen: 'publica' },
    ],
    esperado: {
      de: 'USD', a: 'NIO',
      vigente: { fecha: '2026-12-15', tasa: 36.8, origen: 'publica' },
      serie: [{ fecha: '2026-12-15', tasa: 36.8, origen: 'publica' }],
      variacion: null,
      faltas: [{ dato: 'tasa_duplicada', linea: 1, detalle: F }],
      conteos: { lineasLibro: 2, lecturasAplicadas: 1 },
    },
  },
  {
    id: 'fecha-imposible',
    descripcion: 'La lectura con fecha que no es un dia real sale por su falta fecha.',
    hoy: HOY, de: 'USD', a: 'NIO',
    libro: [
      { fecha: '2026-12-32', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 36.8, origen: 'publica' },
    ],
    esperado: {
      de: 'USD', a: 'NIO',
      vigente: null,
      serie: [],
      variacion: null,
      faltas: [{ dato: 'fecha', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, lecturasAplicadas: 0 },
    },
  },
  {
    id: 'tasa-rota',
    descripcion: 'La tasa en cero y la no finita salen por su falta tasa: ninguna de las dos entra en el registro.',
    hoy: HOY, de: 'USD', a: 'NIO',
    libro: [
      { fecha: '2026-12-10', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: 0, origen: 'publica' },
      { fecha: '2026-12-11', tipo: 'tasa', de: 'USD', a: 'NIO', tasa: Number.POSITIVE_INFINITY, origen: 'publica' },
    ],
    esperado: {
      de: 'USD', a: 'NIO',
      vigente: null,
      serie: [],
      variacion: null,
      faltas: [
        { dato: 'tasa', linea: 0, detalle: F },
        { dato: 'tasa', linea: 1, detalle: F },
      ],
      conteos: { lineasLibro: 2, lecturasAplicadas: 0 },
    },
  },
  {
    id: 'par-incompleto',
    descripcion: 'La lectura sin su par entero sale por su falta par.',
    hoy: HOY, de: 'USD', a: 'NIO',
    libro: [
      { fecha: '2026-12-10', tipo: 'tasa', de: 'USD', tasa: 36.8, origen: 'publica' },
    ],
    esperado: {
      de: 'USD', a: 'NIO',
      vigente: null,
      serie: [],
      variacion: null,
      faltas: [{ dato: 'par', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, lecturasAplicadas: 0 },
    },
  },
];
