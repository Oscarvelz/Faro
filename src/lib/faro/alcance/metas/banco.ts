import type { CasoBanco } from './tipos.ts';

/**
 * El banco del lector de metas: 15 casos con la salida esperada fijada
 * a mano, al centavo, contra la ESPECIFICACION.md de esta carpeta.
 * Todos los nombres son inventados y todos los libros son de juguete.
 * Las cifras esperadas no salen de verificar.ts: se escribieron a mano
 * y verificar.ts las comprueba recomputando desde la especificacion.
 */

const F = 'Fijada por el banco: dato y linea; el texto lo pone el modulo.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'base',
    descripcion: 'Una meta declarada y dos ahorros que la nombran: el apartado es su suma.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01', nota: 'La meta del viaje' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 100, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'Apartado de octubre' },
      { fecha: '2026-11-01', tipo: 'ahorro', monto: 200.5, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'Apartado de noviembre' },
    ],
    esperado: {
      metas: [{ nombre: 'Viaje', objetivo: 1000, apartado: 300.5, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 3, metas: 1, apartadosAplicados: 2 },
    },
  },
  {
    id: 'sin-apartados',
    descripcion: 'Una meta declarada sin ningun ahorro que la nombre: su apartado es cero y la meta entra igual.',
    libro: [
      { fecha: '2026-12-01', tipo: 'meta', monto: 500, moneda: 'USD', meta: 'Fondo', plazo: '2027-06-01', nota: 'La meta del fondo' },
    ],
    esperado: {
      metas: [{ nombre: 'Fondo', objetivo: 500, apartado: 0, inicio: '2026-12-01', plazo: '2027-06-01', moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 1, metas: 1, apartadosAplicados: 0 },
    },
  },
  {
    id: 'apartado-huerfano',
    descripcion: 'Un ahorro que nombra una meta que el libro no declara no crea la meta: sale por su falta meta.',
    libro: [
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 100, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'Apartado sin meta' },
    ],
    esperado: {
      metas: [],
      faltas: [{ dato: 'meta', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, metas: 0, apartadosAplicados: 0 },
    },
  },
  {
    id: 'sin-plazo',
    descripcion: 'Una declaracion sin plazo no entra: sin fecha limite no hay ritmo que medir, y sale por su falta plazo.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', nota: 'Sin plazo' },
    ],
    esperado: {
      metas: [],
      faltas: [{ dato: 'plazo', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, metas: 0, apartadosAplicados: 0 },
    },
  },
  {
    id: 'plazo-imposible',
    descripcion: 'Un plazo con la forma ISO que no existe en el calendario no entra: sale por su falta plazo.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-02-30', nota: 'Plazo roto' },
    ],
    esperado: {
      metas: [],
      faltas: [{ dato: 'plazo', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, metas: 0, apartadosAplicados: 0 },
    },
  },
  {
    id: 'objetivos-invalidos',
    descripcion: 'Dos declaraciones con objetivos que no valen, uno en cero y otro que no es un numero: las dos salen por su falta monto.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 0, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01', nota: 'Objetivo en cero' },
      { fecha: '2026-09-02', tipo: 'meta', monto: Number.NaN, moneda: 'USD', meta: 'Fondo', plazo: '2027-03-01', nota: 'Objetivo roto' },
    ],
    esperado: {
      metas: [],
      faltas: [
        { dato: 'monto', linea: 0, detalle: F },
        { dato: 'monto', linea: 1, detalle: F },
      ],
      conteos: { lineasLibro: 2, metas: 0, apartadosAplicados: 0 },
    },
  },
  {
    id: 'duplicada',
    descripcion: 'La misma meta declarada dos veces con la escritura sucia entre una y otra: vale la primera, con su objetivo, y la segunda se nombra.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01', nota: 'La primera' },
      { fecha: '2026-10-01', tipo: 'meta', monto: 2000, moneda: 'USD', meta: ' VIAJE ', plazo: '2027-06-01', nota: 'La repetida' },
      { fecha: '2026-11-01', tipo: 'ahorro', monto: 100, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'Apartado' },
    ],
    esperado: {
      metas: [{ nombre: 'Viaje', objetivo: 1000, apartado: 100, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' }],
      faltas: [{ dato: 'meta_duplicada', linea: 1, detalle: F }],
      conteos: { lineasLibro: 3, metas: 1, apartadosAplicados: 1 },
    },
  },
  {
    id: 'apartado-con-tasa',
    descripcion: 'Un apartado en cordobas con su tasa propia entra convertido a la moneda de la meta.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01', nota: 'La meta' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 3650, moneda: 'NIO', cuenta: 'Banco Zulu', meta: 'Viaje', tasas: [{ de: 'NIO', a: 'USD', tasa: 0.025 }], nota: 'Apartado en cordobas' },
    ],
    esperado: {
      metas: [{ nombre: 'Viaje', objetivo: 1000, apartado: 91.25, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 2, metas: 1, apartadosAplicados: 1 },
    },
  },
  {
    id: 'apartado-sin-tasa',
    descripcion: 'Un apartado en otra moneda sin su tasa propia no entra ni se convierte con una inventada: sale por su falta tasa.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01', nota: 'La meta' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 3650, moneda: 'NIO', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'Apartado sin tasa' },
    ],
    esperado: {
      metas: [{ nombre: 'Viaje', objetivo: 1000, apartado: 0, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' }],
      faltas: [{ dato: 'tasa', linea: 1, detalle: F }],
      conteos: { lineasLibro: 2, metas: 1, apartadosAplicados: 0 },
    },
  },
  {
    id: 'identidad-del-nombre',
    descripcion: 'El apartado nombra su meta con doble espacio y en mayusculas: la identidad es la forma normalizada y el apartado entra en su meta.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 800, moneda: 'USD', meta: 'Viaje a la playa', plazo: '2027-03-01', nota: 'La meta' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 150, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'VIAJE  A LA PLAYA', nota: 'Apartado' },
    ],
    esperado: {
      metas: [{ nombre: 'Viaje a la playa', objetivo: 800, apartado: 150, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 2, metas: 1, apartadosAplicados: 1 },
    },
  },
  {
    id: 'plazo-antes-del-inicio',
    descripcion: 'Una declaracion cuyo plazo es anterior a su propio inicio no entra: sale por su falta plazo.',
    libro: [
      { fecha: '2026-12-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2026-11-01', nota: 'Al reves' },
    ],
    esperado: {
      metas: [],
      faltas: [{ dato: 'plazo', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, metas: 0, apartadosAplicados: 0 },
    },
  },
  {
    id: 'plazo-igual-al-inicio',
    descripcion: 'Una declaracion cuyo plazo es el mismo dia que su inicio no entra: el limite no es posterior al inicio y no hay ritmo que medir. Llego con la v1.1, con la direccion del Juez al verificar la v1: la cerca 1 se alinea con la redaccion del banco de consejos.',
    libro: [
      { fecha: '2026-12-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2026-12-01', nota: 'El mismo dia' },
    ],
    esperado: {
      metas: [],
      faltas: [{ dato: 'plazo', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, metas: 0, apartadosAplicados: 0 },
    },
  },
  {
    id: 'apartado-fecha-imposible',
    descripcion: 'Un apartado con la fecha «2026-12-32», que no existe, junto a un apartado bueno: el de la fecha imposible no se aplica y sale por su falta fecha, y el bueno si entra. Llego con la v1.2, con el fallo firmado sobre el hueco que el banco adverso nombro (cerca 8).',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01', nota: 'La declaracion' },
      { fecha: '2026-12-32', tipo: 'ahorro', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'El apartado de fecha imposible' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 300, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'El apartado bueno' },
    ],
    esperado: {
      metas: [
        { nombre: 'Viaje', objetivo: 1000, apartado: 300, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' },
      ],
      faltas: [{ dato: 'fecha', linea: 1, detalle: F }],
      conteos: { lineasLibro: 3, metas: 1, apartadosAplicados: 1 },
    },
  },
  {
    id: 'apartado-fecha-sin-forma',
    descripcion: 'Un apartado cuya fecha ni la forma tiene («ayer»), junto a un apartado bueno: el de la fecha sin forma no se aplica, en silencio y sin falta, porque es clase del auditor, y el bueno si entra. Llego con la v1.2.1, con la cura del Juez al verificar la v1.2: la mitad silenciosa de la cerca 8 construida y fijada.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01', nota: 'La declaracion' },
      { fecha: 'ayer', tipo: 'ahorro', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'El apartado de fecha sin forma' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 300, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'El apartado bueno' },
    ],
    esperado: {
      metas: [
        { nombre: 'Viaje', objetivo: 1000, apartado: 300, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' },
      ],
      faltas: [],
      conteos: { lineasLibro: 3, metas: 1, apartadosAplicados: 1 },
    },
  },
  {
    id: 'dos-metas-y-un-ahorro-libre',
    descripcion: 'Dos metas declaradas, un apartado para cada una y un ahorro que no nombra meta: ese ahorro no es de este lector y no cuenta en nada.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01', nota: 'La primera' },
      { fecha: '2026-09-01', tipo: 'meta', monto: 500, moneda: 'USD', meta: 'Fondo', plazo: '2027-06-01', nota: 'La segunda' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 100, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'Para el viaje' },
      { fecha: '2026-10-02', tipo: 'ahorro', monto: 50, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Fondo', nota: 'Para el fondo' },
      { fecha: '2026-10-03', tipo: 'ahorro', monto: 999, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Ahorro sin meta nombrada' },
    ],
    esperado: {
      metas: [
        { nombre: 'Viaje', objetivo: 1000, apartado: 100, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' },
        { nombre: 'Fondo', objetivo: 500, apartado: 50, inicio: '2026-09-01', plazo: '2027-06-01', moneda: 'USD' },
      ],
      faltas: [],
      conteos: { lineasLibro: 5, metas: 2, apartadosAplicados: 2 },
    },
  },
];
