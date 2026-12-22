import type { CasoBanco } from './tipos.ts';

/**
 * El banco del programa que viene sin saldo: 8 casos con la salida
 * esperada fijada a mano, contra la ESPECIFICACION.md de esta
 * carpeta y la forma declarada del calculo. Todos los nombres son
 * inventados y todas las cifras son de juguete. El mes de
 * proyeccion del banco es enero de 2027 y la moneda es USD.
 */

const F = 'Fijada por el banco: el dato y el nombre; el texto lo pone la pieza.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'dispara-sin-saldo',
    descripcion: 'El programa cuyo monto pasa del libre de hoy dispara, con el libre que lo sostiene.',
    vista: {
      libre: { monto: 500, moneda: 'USD' },
      programas: [
        { nombre: 'Renta Zulu', clase: 'gasto fijo', monto: 950, fecha: '2027-01-03', veredicto: 'sin_saldo' },
      ],
      faltas: [],
    },
    esperado: {
      consejos: [
        { tipo: 'programa_sin_saldo', nombre: 'Renta Zulu', clase: 'gasto fijo', monto: 950, moneda: 'USD', fecha: '2027-01-03', libre: 500 },
      ],
      faltas: [],
      conteos: { disparados: 1 },
    },
  },
  {
    id: 'cubierto-no-dispara',
    descripcion: 'El programa cubierto no es este consejo.',
    vista: {
      libre: { monto: 500, moneda: 'USD' },
      programas: [
        { nombre: 'Revista Zulu', clase: 'suscripción', monto: 25, fecha: '2027-01-10', veredicto: 'cubierto' },
      ],
      faltas: [],
    },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'libre-negativo',
    descripcion: 'Con el libre en negativo, el programa declarado viene sin saldo y el consejo trae ese libre tal cual.',
    vista: {
      libre: { monto: -1884.44, moneda: 'USD' },
      programas: [
        { nombre: 'Revista Zulu', clase: 'suscripción', monto: 25, fecha: '2027-01-10', veredicto: 'sin_saldo' },
      ],
      faltas: [],
    },
    esperado: {
      consejos: [
        { tipo: 'programa_sin_saldo', nombre: 'Revista Zulu', clase: 'suscripción', monto: 25, moneda: 'USD', fecha: '2027-01-10', libre: -1884.44 },
      ],
      faltas: [],
      conteos: { disparados: 1 },
    },
  },
  {
    id: 'sin-libre-guarda',
    descripcion: 'Sin libre compuesto no se sirve ningun consejo, aunque la vista trajera un veredicto contra su forma: la falta manda.',
    vista: {
      libre: null,
      programas: [
        { nombre: 'Renta Zulu', clase: 'gasto fijo', monto: 950, fecha: '2027-01-03', veredicto: 'sin_saldo' },
      ],
      faltas: [{ dato: 'libre' }],
    },
    esperado: {
      consejos: [],
      faltas: [{ dato: 'libre', detalle: F }],
      conteos: { disparados: 0 },
    },
  },
  {
    id: 'falta-tasa',
    descripcion: 'El programa sin veredicto por su tasa sale por su falta, con su nombre, y no recibe consejo.',
    vista: {
      libre: { monto: 500, moneda: 'USD' },
      programas: [],
      faltas: [{ dato: 'tasa', nombre: 'Remesa Zulu' }],
    },
    esperado: {
      consejos: [],
      faltas: [{ dato: 'tasa', nombre: 'Remesa Zulu', detalle: F }],
      conteos: { disparados: 0 },
    },
  },
  {
    id: 'mes-no-declarado',
    descripcion: 'La lista vacia sin faltas se lee como ausencia: ni consejo ni falta ni frase sobre programas.',
    vista: {
      libre: { monto: 500, moneda: 'USD' },
      programas: [],
      faltas: [],
    },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'combinado-orden',
    descripcion: 'Dos programas sin saldo salen ordenados por fecha, y el cubierto queda fuera.',
    vista: {
      libre: { monto: 500, moneda: 'USD' },
      programas: [
        { nombre: 'Cuota Zulu', clase: 'cuota del préstamo', monto: 285, fecha: '2027-01-28', veredicto: 'sin_saldo' },
        { nombre: 'Renta Zulu', clase: 'gasto fijo', monto: 950, fecha: '2027-01-03', veredicto: 'sin_saldo' },
        { nombre: 'Revista Zulu', clase: 'suscripción', monto: 25, fecha: '2027-01-10', veredicto: 'cubierto' },
      ],
      faltas: [],
    },
    esperado: {
      consejos: [
        { tipo: 'programa_sin_saldo', nombre: 'Renta Zulu', clase: 'gasto fijo', monto: 950, moneda: 'USD', fecha: '2027-01-03', libre: 500 },
        { tipo: 'programa_sin_saldo', nombre: 'Cuota Zulu', clase: 'cuota del préstamo', monto: 285, moneda: 'USD', fecha: '2027-01-28', libre: 500 },
      ],
      faltas: [],
      conteos: { disparados: 2 },
    },
  },
  {
    id: 'sin-vista',
    descripcion: 'Sin vista no hay consejo ni falta.',
    vista: undefined,
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
];
