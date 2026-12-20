/**
 * Los casos del banco adverso del lector de metas.
 *
 * Cada esperado se fijo a mano contra la especificacion cerrada del
 * lector (duet/metas, v1.1), cerca por cerca, antes de correr contra
 * su modulo. Las faltas se fijan por su dato y su linea; el texto de
 * la falta lo pone el modulo y no se fija aqui.
 */
import type { CasoAdverso } from './tipos.ts';

export const CASOS: readonly CasoAdverso[] = [
  {
    id: 'm-identidad-tres-escrituras',
    familia: 'identidad_sucia',
    descripcion: 'La meta declarada una vez y apartada con dos escrituras que la forma normalizada declara la misma: mayusculas con doble espacio y minusculas. Los dos apartados entran a la misma meta.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Fondo Viaje', plazo: '2027-03-01' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 100, moneda: 'USD', meta: 'FONDO  VIAJE', nota: 'El apartado de octubre' },
      { fecha: '2026-11-01', tipo: 'ahorro', monto: 50, moneda: 'USD', meta: 'fondo viaje', nota: 'El apartado de noviembre' },
    ],
    esperado: {
      metas: [{ nombre: 'Fondo Viaje', objetivo: 1000, apartado: 150, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 3, metas: 1, apartadosAplicados: 2 },
    },
  },
  {
    id: 'm-duplicada-con-cifras-distintas',
    familia: 'duplicado_sucio',
    descripcion: 'La misma meta declarada dos veces, la segunda con la escritura sucia y otro objetivo, otro plazo y la misma moneda: vale la primera entera, la segunda sale por su falta meta_duplicada y el apartado entra a la primera.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01' },
      { fecha: '2026-10-01', tipo: 'meta', monto: 500, moneda: 'USD', meta: ' viaje ', plazo: '2027-06-01' },
      { fecha: '2026-11-01', tipo: 'ahorro', monto: 200, moneda: 'USD', meta: 'Viaje', nota: 'Un apartado' },
    ],
    esperado: {
      metas: [{ nombre: 'Viaje', objetivo: 1000, apartado: 200, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' }],
      faltas: [{ dato: 'meta_duplicada', linea: 1 }],
      conteos: { lineasLibro: 3, metas: 1, apartadosAplicados: 1 },
    },
  },
  {
    id: 'm-plazo-igual-con-apartado',
    familia: 'plazo_que_no_mide',
    descripcion: 'La declaracion cuyo plazo es igual a su inicio no entra, por su falta plazo, y el apartado que la nombra no crea nada: sale por su falta meta. La redaccion del banco de consejos, atacada con el apartado puesto.',
    libro: [
      { fecha: '2026-12-01', tipo: 'meta', monto: 800, moneda: 'USD', meta: 'Viaje', plazo: '2026-12-01' },
      { fecha: '2026-12-05', tipo: 'ahorro', monto: 100, moneda: 'USD', meta: 'Viaje', nota: 'Un apartado a la meta muerta' },
    ],
    esperado: {
      metas: [],
      faltas: [
        { dato: 'plazo', linea: 0 },
        { dato: 'meta', linea: 1 },
      ],
      conteos: { lineasLibro: 2, metas: 0, apartadosAplicados: 0 },
    },
  },
  {
    id: 'm-plazo-anterior',
    familia: 'plazo_que_no_mide',
    descripcion: 'La declaracion cuyo plazo cae antes de su inicio no entra, por su falta plazo, y el libro queda sin metas.',
    libro: [
      { fecha: '2026-12-01', tipo: 'meta', monto: 800, moneda: 'USD', meta: 'Viaje', plazo: '2026-11-01' },
    ],
    esperado: {
      metas: [],
      faltas: [{ dato: 'plazo', linea: 0 }],
      conteos: { lineasLibro: 1, metas: 0, apartadosAplicados: 0 },
    },
  },
  {
    id: 'm-tasa-del-vecino',
    familia: 'tasa_trampa',
    descripcion: 'El apartado en cordobas sin su tasa, con la tasa del par viviendo en un gasto vecino: nunca se toma la de otra linea, y el apartado sale por su falta tasa.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 3650, moneda: 'NIO', meta: 'Viaje', nota: 'El apartado en cordobas, sin tasa' },
      { fecha: '2026-10-02', tipo: 'gasto', monto: 50, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Un gasto que si guarda la tasa', tasas: [{ de: 'NIO', a: 'USD', tasa: 0.025 }] },
    ],
    esperado: {
      metas: [{ nombre: 'Viaje', objetivo: 1000, apartado: 0, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' }],
      faltas: [{ dato: 'tasa', linea: 1 }],
      conteos: { lineasLibro: 3, metas: 1, apartadosAplicados: 0 },
    },
  },
  {
    id: 'm-tasa-al-reves',
    familia: 'tasa_trampa',
    descripcion: 'El apartado en dolares a una meta en cordobas, con su tasa guardada apuntando al reves (de cordobas a dolares): convertirlo pediria invertirla, y nunca se invierte; sale por su falta tasa.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 36500, moneda: 'NIO', meta: 'Viaje', plazo: '2027-03-01' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 100, moneda: 'USD', meta: 'Viaje', nota: 'El apartado con la tasa al reves', tasas: [{ de: 'NIO', a: 'USD', tasa: 0.025 }] },
    ],
    esperado: {
      metas: [{ nombre: 'Viaje', objetivo: 36500, apartado: 0, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'NIO' }],
      faltas: [{ dato: 'tasa', linea: 1 }],
      conteos: { lineasLibro: 2, metas: 1, apartadosAplicados: 0 },
    },
  },
  {
    id: 'm-ahorro-libre-y-gasto-con-campo',
    familia: 'dato_que_no_es',
    descripcion: 'Un ahorro sin el campo meta es libre y no cuenta en nada, y un gasto que trae el campo meta no es un apartado: solo entra el ahorro que nombra a la meta, y ninguno de los dos primeros deja falta.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01' },
      { fecha: '2026-10-01', tipo: 'ahorro', monto: 500, moneda: 'USD', nota: 'El ahorro libre' },
      { fecha: '2026-10-02', tipo: 'gasto', monto: 200, moneda: 'USD', cuenta: 'Banco Zulu', meta: 'Viaje', nota: 'Un gasto que trae el campo' },
      { fecha: '2026-10-03', tipo: 'ahorro', monto: 300, moneda: 'USD', meta: 'Viaje', nota: 'El apartado de verdad' },
    ],
    esperado: {
      metas: [{ nombre: 'Viaje', objetivo: 1000, apartado: 300, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' }],
      faltas: [],
      conteos: { lineasLibro: 4, metas: 1, apartadosAplicados: 1 },
    },
  },
  {
    id: 'm-apartado-fecha-imposible',
    familia: 'fecha_imposible',
    descripcion: 'Un apartado con la fecha «2026-12-32», que no existe. En la v1 de este banco el caso se fijo como la especificacion estaba escrita, sin cerca, y el apartado se aplicaba: era el hueco nombrado. La v1.2 de la especificacion del lector lo cerro con su cerca 8, por el fallo del Juez firmado por el comandante: el apartado no se aplica y sale por su falta fecha. Este esperado es el de la especificacion v1.2.',
    libro: [
      { fecha: '2026-09-01', tipo: 'meta', monto: 1000, moneda: 'USD', meta: 'Viaje', plazo: '2027-03-01' },
      { fecha: '2026-12-32', tipo: 'ahorro', monto: 200, moneda: 'USD', meta: 'Viaje', nota: 'El apartado de fecha imposible' },
    ],
    esperado: {
      metas: [{ nombre: 'Viaje', objetivo: 1000, apartado: 0, inicio: '2026-09-01', plazo: '2027-03-01', moneda: 'USD' }],
      faltas: [{ dato: 'fecha', linea: 1 }],
      conteos: { lineasLibro: 2, metas: 1, apartadosAplicados: 0 },
    },
  },
];
