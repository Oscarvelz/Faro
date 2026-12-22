import type { CasoBanco } from './tipos.ts';

/**
 * El banco del lector del modelo de sesion: 9 casos con la
 * salida esperada fijada a mano, contra la ESPECIFICACION.md de
 * esta carpeta. Todos los nombres son inventados. Hoy de los
 * casos: 2026-12-20.
 */

const HOY = '2026-12-20';
const F = 'Fijada por el banco: el dato y la linea; el texto lo pone el lector.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'sesion-de-hoy',
    descripcion: 'La sesion de hoy entera: su foco, sus temas en orden y sus cosas con la ultima primero.',
    hoy: HOY,
    registro: [
      { fecha: '2026-12-20', clase: 'cosa', nombre: 'Tarjeta Zulu' },
      { fecha: '2026-12-20', clase: 'tema', nombre: 'el corte' },
      { fecha: '2026-12-20', clase: 'foco', nombre: 'Tarjeta Zulu' },
      { fecha: '2026-12-20', clase: 'cosa', nombre: 'Préstamo Zulu' },
      { fecha: '2026-12-20', clase: 'tema', nombre: 'el ritmo' },
    ],
    esperado: {
      sesion: { dia: '2026-12-20', esDeHoy: true, foco: 'Tarjeta Zulu', temas: ['el corte', 'el ritmo'], cosas: ['Préstamo Zulu', 'Tarjeta Zulu'] },
      faltas: [],
      conteos: { marcasRegistro: 5, marcasSesion: 5 },
    },
  },
  {
    id: 'sesion-vieja-nombrada',
    descripcion: 'Sin marcas de hoy, el lector trae la sesion mas reciente y la nombra de otro dia, sin disfrazarla.',
    hoy: HOY,
    registro: [
      { fecha: '2026-12-18', clase: 'foco', nombre: 'Meta Zulu' },
      { fecha: '2026-12-18', clase: 'tema', nombre: 'el plazo' },
    ],
    esperado: {
      sesion: { dia: '2026-12-18', esDeHoy: false, foco: 'Meta Zulu', temas: ['el plazo'], cosas: [] },
      faltas: [],
      conteos: { marcasRegistro: 2, marcasSesion: 2 },
    },
  },
  {
    id: 'dos-dias-no-se-mezclan',
    descripcion: 'Las marcas de ayer no entran en la sesion de hoy: cada dia es su sesion.',
    hoy: HOY,
    registro: [
      { fecha: '2026-12-19', clase: 'foco', nombre: 'Meta Zulu' },
      { fecha: '2026-12-19', clase: 'tema', nombre: 'el plazo' },
      { fecha: '2026-12-20', clase: 'cosa', nombre: 'Tarjeta Zulu' },
    ],
    esperado: {
      sesion: { dia: '2026-12-20', esDeHoy: true, foco: null, temas: [], cosas: ['Tarjeta Zulu'] },
      faltas: [],
      conteos: { marcasRegistro: 3, marcasSesion: 1 },
    },
  },
  {
    id: 'foco-el-ultimo-manda',
    descripcion: 'Dos marcas de foco en el dia: manda la ultima, que es donde el trabajo quedo.',
    hoy: HOY,
    registro: [
      { fecha: '2026-12-20', clase: 'foco', nombre: 'Tarjeta Zulu' },
      { fecha: '2026-12-20', clase: 'foco', nombre: 'Préstamo Zulu' },
    ],
    esperado: {
      sesion: { dia: '2026-12-20', esDeHoy: true, foco: 'Préstamo Zulu', temas: [], cosas: [] },
      faltas: [],
      conteos: { marcasRegistro: 2, marcasSesion: 2 },
    },
  },
  {
    id: 'cosa-repetida-se-mueve',
    descripcion: 'La cosa que vuelve a la mesa se mueve al frente: su lugar lo da su ultima marca, no la primera.',
    hoy: HOY,
    registro: [
      { fecha: '2026-12-20', clase: 'cosa', nombre: 'Tarjeta Zulu' },
      { fecha: '2026-12-20', clase: 'cosa', nombre: 'Préstamo Zulu' },
      { fecha: '2026-12-20', clase: 'cosa', nombre: 'Tarjeta Zulu' },
    ],
    esperado: {
      sesion: { dia: '2026-12-20', esDeHoy: true, foco: null, temas: [], cosas: ['Tarjeta Zulu', 'Préstamo Zulu'] },
      faltas: [],
      conteos: { marcasRegistro: 3, marcasSesion: 3 },
    },
  },
  {
    id: 'registro-vacio',
    descripcion: 'Sin marcas en ningun dia no hay sesion que leer: el dia sale en nulo y no se inventa.',
    hoy: HOY,
    registro: [],
    esperado: {
      sesion: { dia: null, esDeHoy: false, foco: null, temas: [], cosas: [] },
      faltas: [],
      conteos: { marcasRegistro: 0, marcasSesion: 0 },
    },
  },
  {
    id: 'futura-no-forma-sesion',
    descripcion: 'Las marcas de un dia futuro no forman sesion y no son falta.',
    hoy: HOY,
    registro: [
      { fecha: '2026-12-25', clase: 'foco', nombre: 'Tarjeta Zulu' },
    ],
    esperado: {
      sesion: { dia: null, esDeHoy: false, foco: null, temas: [], cosas: [] },
      faltas: [],
      conteos: { marcasRegistro: 1, marcasSesion: 0 },
    },
  },
  {
    id: 'fecha-imposible',
    descripcion: 'La marca con fecha que no es un dia real sale por su falta fecha.',
    hoy: HOY,
    registro: [
      { fecha: '2026-12-32', clase: 'foco', nombre: 'Tarjeta Zulu' },
    ],
    esperado: {
      sesion: { dia: null, esDeHoy: false, foco: null, temas: [], cosas: [] },
      faltas: [{ dato: 'fecha', linea: 0, detalle: F }],
      conteos: { marcasRegistro: 1, marcasSesion: 0 },
    },
  },
  {
    id: 'marca-sin-dato',
    descripcion: 'La marca sin clase conocida o sin nombre sale por su falta dato.',
    hoy: HOY,
    registro: [
      { fecha: '2026-12-20', clase: 'nota', nombre: 'Tarjeta Zulu' },
      { fecha: '2026-12-20', clase: 'foco', nombre: 'Préstamo Zulu' },
    ],
    esperado: {
      sesion: { dia: '2026-12-20', esDeHoy: true, foco: 'Préstamo Zulu', temas: [], cosas: [] },
      faltas: [{ dato: 'dato', linea: 0, detalle: F }],
      conteos: { marcasRegistro: 2, marcasSesion: 1 },
    },
  },
];
