import type { CasoBanco } from './tipos.ts';

/**
 * El banco del lector del modelo de frecuencias: 9 casos con la
 * salida esperada fijada a mano, contra la ESPECIFICACION.md de
 * esta carpeta. Todos los nombres son inventados y todas las
 * cifras son de juguete. Hoy de los casos: 2026-12-20; la ventana
 * es diciembre de 2026, salvo el caso que pide otra.
 */

const HOY = '2026-12-20';
const DESDE = '2026-12-01';
const HASTA = '2026-12-31';
const F = 'Fijada por el banco: el dato y la linea; el texto lo pone el lector.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'quincenal',
    descripcion: 'Cada dos semanas desde su ancla: las ocurrencias de la ventana y la proxima despues de hoy.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-05', tipo: 'programa', cuenta: 'Gimnasio Zulu', cada: 2, unidad: 'semanas' },
    ],
    esperado: {
      frecuencias: [
        { cuenta: 'Gimnasio Zulu', cada: 2, unidad: 'semanas', ocurrencias: ['2026-12-05', '2026-12-19'], proxima: '2027-01-02', veces: 2 },
      ],
      faltas: [],
      conteos: { lineasLibro: 1, cosas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'cada-diez-dias',
    descripcion: 'Cada diez dias desde el primero: cuatro ocurrencias en el mes y la proxima el 21.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-01', tipo: 'programa', cuenta: 'Agua Zulu', cada: 10, unidad: 'dias' },
    ],
    esperado: {
      frecuencias: [
        { cuenta: 'Agua Zulu', cada: 10, unidad: 'dias', ocurrencias: ['2026-12-01', '2026-12-11', '2026-12-21', '2026-12-31'], proxima: '2026-12-21', veces: 4 },
      ],
      faltas: [],
      conteos: { lineasLibro: 1, cosas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'mensual-ajustada',
    descripcion: 'El patron mensual cae en el dia del ancla y se ajusta al ultimo dia del mes corto, la ley del corte.',
    hoy: HOY, desde: DESDE, hasta: '2027-02-28',
    libro: [
      { fecha: '2026-10-30', tipo: 'programa', cuenta: 'Revista Zulu', cada: 1, unidad: 'meses' },
    ],
    esperado: {
      frecuencias: [
        { cuenta: 'Revista Zulu', cada: 1, unidad: 'meses', ocurrencias: ['2026-12-30', '2027-01-30', '2027-02-28'], proxima: '2026-12-30', veces: 3 },
      ],
      faltas: [],
      conteos: { lineasLibro: 1, cosas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'anual-sin-ocurrencia',
    descripcion: 'El patron anual no cae en la ventana: sus ocurrencias vienen vacias y su proxima es la del ano que viene.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-01-15', tipo: 'programa', cuenta: 'Seguro Zulu', cada: 1, unidad: 'anos' },
    ],
    esperado: {
      frecuencias: [
        { cuenta: 'Seguro Zulu', cada: 1, unidad: 'anos', ocurrencias: [], proxima: '2027-01-15', veces: 0 },
      ],
      faltas: [],
      conteos: { lineasLibro: 1, cosas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'sin-frecuencia',
    descripcion: 'El programa sin patron declarado no aparece: su vencimiento guardado es su foto, no una regla.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-15', tipo: 'programa', cuenta: 'Gimnasio Zulu' },
    ],
    esperado: {
      frecuencias: [],
      faltas: [],
      conteos: { lineasLibro: 1, cosas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'intervalo-roto',
    descripcion: 'El intervalo en cero detiene la declaracion por su falta frecuencia.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-05', tipo: 'programa', cuenta: 'Gimnasio Zulu', cada: 0, unidad: 'semanas' },
    ],
    esperado: {
      frecuencias: [],
      faltas: [{ dato: 'frecuencia', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, cosas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'unidad-mala',
    descripcion: 'La unidad fuera de las cuatro detiene la declaracion por su falta frecuencia.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-05', tipo: 'programa', cuenta: 'Gimnasio Zulu', cada: 2, unidad: 'quincenas' },
    ],
    esperado: {
      frecuencias: [],
      faltas: [{ dato: 'frecuencia', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, cosas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'ancla-imposible',
    descripcion: 'El ancla que no es un dia real sale por su falta fecha.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-02-30', tipo: 'programa', cuenta: 'Gimnasio Zulu', cada: 2, unidad: 'semanas' },
    ],
    esperado: {
      frecuencias: [],
      faltas: [{ dato: 'fecha', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, cosas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'duplicada',
    descripcion: 'Dos declaraciones de la misma cosa: vale la primera y la segunda se nombra.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-05', tipo: 'programa', cuenta: 'Gimnasio Zulu', cada: 2, unidad: 'semanas' },
      { fecha: '2026-12-06', tipo: 'programa', cuenta: 'Gimnasio Zulu', cada: 1, unidad: 'semanas' },
    ],
    esperado: {
      frecuencias: [
        { cuenta: 'Gimnasio Zulu', cada: 2, unidad: 'semanas', ocurrencias: ['2026-12-05', '2026-12-19'], proxima: '2027-01-02', veces: 2 },
      ],
      faltas: [{ dato: 'frecuencia_duplicada', linea: 1, detalle: F }],
      conteos: { lineasLibro: 2, cosas: 1, declaracionesAplicadas: 1 },
    },
  },
];
