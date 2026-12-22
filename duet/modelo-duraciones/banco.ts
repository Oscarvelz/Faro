import type { CasoBanco } from './tipos.ts';

/**
 * El banco del lector del modelo de duraciones: 9 casos con la
 * salida esperada fijada a mano, contra la ESPECIFICACION.md de
 * esta carpeta. Todos los nombres son inventados y todas las
 * cifras son de juguete. Hoy de los casos: 2026-12-20.
 */

const HOY = '2026-12-20';
const F = 'Fijada por el banco: el dato y la linea; el texto lo pone el lector.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'en-curso',
    descripcion: 'El tramo en curso: sus dias, los que van y los que faltan.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', plazo: '2027-03-01', tipo: 'duracion', cuenta: 'Préstamo Zulu' },
    ],
    esperado: {
      duraciones: [
        { cuenta: 'Préstamo Zulu', inicio: '2026-09-01', fin: '2027-03-01', diasTotales: 181, diasTranscurridos: 110, diasRestantes: 71, estado: 'en_curso' },
      ],
      faltas: [],
      conteos: { lineasLibro: 1, cosas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'vencida',
    descripcion: 'El tramo ya vencido: transcurridos son los del tramo y restantes son cero.',
    hoy: HOY,
    libro: [
      { fecha: '2026-10-01', plazo: '2026-12-01', tipo: 'duracion', cuenta: 'Revista Zulu' },
    ],
    esperado: {
      duraciones: [
        { cuenta: 'Revista Zulu', inicio: '2026-10-01', fin: '2026-12-01', diasTotales: 61, diasTranscurridos: 61, diasRestantes: 0, estado: 'vencida' },
      ],
      faltas: [],
      conteos: { lineasLibro: 1, cosas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'por-empezar',
    descripcion: 'El tramo que aun no empieza: transcurridos en cero y restantes los del tramo entero.',
    hoy: HOY,
    libro: [
      { fecha: '2027-01-01', plazo: '2027-07-01', tipo: 'duracion', cuenta: 'Plan Zulu' },
    ],
    esperado: {
      duraciones: [
        { cuenta: 'Plan Zulu', inicio: '2027-01-01', fin: '2027-07-01', diasTotales: 181, diasTranscurridos: 0, diasRestantes: 181, estado: 'por_empezar' },
      ],
      faltas: [],
      conteos: { lineasLibro: 1, cosas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'sin-tramo',
    descripcion: 'La cosa sin tramo declarado no aparece: para ella el destino sigue sin existir.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', cuenta: 'Préstamo Zulu' },
    ],
    esperado: {
      duraciones: [],
      faltas: [],
      conteos: { lineasLibro: 1, cosas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'fin-no-posterior',
    descripcion: 'El fin que no es posterior al inicio detiene la declaracion por su falta plazo, la ley de la meta.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-01', plazo: '2026-12-01', tipo: 'duracion', cuenta: 'Préstamo Zulu' },
    ],
    esperado: {
      duraciones: [],
      faltas: [{ dato: 'plazo', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, cosas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'fecha-imposible',
    descripcion: 'El fin que no es un dia real sale por su falta fecha.',
    hoy: HOY,
    libro: [
      { fecha: '2026-12-01', plazo: '2027-02-30', tipo: 'duracion', cuenta: 'Préstamo Zulu' },
    ],
    esperado: {
      duraciones: [],
      faltas: [{ dato: 'fecha', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, cosas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'duplicada',
    descripcion: 'Dos declaraciones de la misma cosa: vale la primera y la segunda se nombra; el tramo se edita, no se apila.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', plazo: '2027-03-01', tipo: 'duracion', cuenta: 'Préstamo Zulu' },
      { fecha: '2026-09-01', plazo: '2027-06-01', tipo: 'duracion', cuenta: 'Préstamo Zulu' },
    ],
    esperado: {
      duraciones: [
        { cuenta: 'Préstamo Zulu', inicio: '2026-09-01', fin: '2027-03-01', diasTotales: 181, diasTranscurridos: 110, diasRestantes: 71, estado: 'en_curso' },
      ],
      faltas: [{ dato: 'duracion_duplicada', linea: 1, detalle: F }],
      conteos: { lineasLibro: 2, cosas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'sin-cuenta',
    descripcion: 'La declaracion sin cosa sale por su falta cuenta.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', plazo: '2027-03-01', tipo: 'duracion' },
    ],
    esperado: {
      duraciones: [],
      faltas: [{ dato: 'cuenta', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, cosas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'cuenta-normalizada',
    descripcion: 'La declaracion se ata a su cosa por la identidad normalizada, y el nombre que se muestra es el de la primera escritura del libro.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', tipo: 'ingreso', cuenta: 'Préstamo Zulu' },
      { fecha: '2026-09-01', plazo: '2027-03-01', tipo: 'duracion', cuenta: '  Préstamo   ZULU ' },
    ],
    esperado: {
      duraciones: [
        { cuenta: 'Préstamo Zulu', inicio: '2026-09-01', fin: '2027-03-01', diasTotales: 181, diasTranscurridos: 110, diasRestantes: 71, estado: 'en_curso' },
      ],
      faltas: [],
      conteos: { lineasLibro: 2, cosas: 1, declaracionesAplicadas: 1 },
    },
  },
];
