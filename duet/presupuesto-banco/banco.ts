import type { CasoBanco } from './tipos.ts';

/**
 * El banco de presupuesto por categoria: 19 casos con la salida esperada
 * fijada a mano, al centavo, contra la ESPECIFICACION.md de esta carpeta.
 * Todos los nombres son inventados y todos los libros son de juguete.
 * Las cifras esperadas no salen de verificar.ts: se escribieron a mano y
 * verificar.ts las comprueba recomputando desde la especificacion.
 * El caso 15 (fecha-imposible) llego con la v1.1, por direccion del Juez
 * · Circulo ❄️: la v1 no decidia la fecha imposible. Los casos 16 a 18
 * llegaron con la v1.2 y fijan los tres fallos firmados del banco
 * adverso: el monto no finito, la identidad de cuenta normalizada y la
 * tabla del tipo alineada. Los 15 de la v1.1 quedaron intactos.
 */

const OPS = { moneda: 'USD', desde: '2026-12-01', hasta: '2026-12-31' } as const;

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'base',
    descripcion: 'Tres categorias con tope, gasto parcial en dos y una intacta; un ingreso no aplica.',
    libro: [
      { fecha: '2026-12-01', tipo: 'ingreso', monto: 1000, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Salario de Ana Inventada' },
      { fecha: '2026-12-02', tipo: 'gasto', monto: 45.5, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado semanal' },
      { fecha: '2026-12-09', tipo: 'gasto', monto: 60.25, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado semanal' },
      { fecha: '2026-12-11', tipo: 'gasto', monto: 100, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Transporte', nota: 'Combustible del mes' },
    ],
    presupuestos: [
      { categoria: 'Mercado', tope: 300, moneda: 'USD' },
      { categoria: 'Transporte', tope: 100, moneda: 'USD' },
      { categoria: 'Salud', tope: 80, moneda: 'USD' },
    ],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 300, gastado: 105.75, restante: 194.25, porcentaje: 35.25, estado: 'en_rango' },
        { categoria: 'Transporte', tope: 100, gastado: 100, restante: 0, porcentaje: 100, estado: 'en_el_tope' },
        { categoria: 'Salud', tope: 80, gastado: 0, restante: 80, porcentaje: 0, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 480, gastado: 205.75, restante: 274.25, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 4, aplicadas: 3, noAplican: 1 },
    },
  },
  {
    id: 'pasado',
    descripcion: 'Una categoria se pasa del tope: restante negativo y estado pasado.',
    libro: [
      { fecha: '2026-12-03', tipo: 'gasto', monto: 60, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado' },
      { fecha: '2026-12-20', tipo: 'gasto', monto: 55.75, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado' },
    ],
    presupuestos: [{ categoria: 'Mercado', tope: 100, moneda: 'USD' }],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 100, gastado: 115.75, restante: -15.75, porcentaje: 115.75, estado: 'pasado' },
      ],
      sinPresupuesto: [],
      totales: { tope: 100, gastado: 115.75, restante: -15.75, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 2, aplicadas: 2, noAplican: 0 },
    },
  },
  {
    id: 'cerca-y-redondeo',
    descripcion: 'El umbral de cerca es 80 sobre el porcentaje redondeado: 160 de 200 da 80 exacto, y 159.99 de 200 da 79.995 que redondea a 80.',
    libro: [
      { fecha: '2026-12-05', tipo: 'gasto', monto: 160, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Transporte', nota: 'Combustible' },
      { fecha: '2026-12-06', tipo: 'gasto', monto: 159.99, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado' },
    ],
    presupuestos: [
      { categoria: 'Transporte', tope: 200, moneda: 'USD' },
      { categoria: 'Mercado', tope: 200, moneda: 'USD' },
    ],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Transporte', tope: 200, gastado: 160, restante: 40, porcentaje: 80, estado: 'cerca_del_tope' },
        { categoria: 'Mercado', tope: 200, gastado: 159.99, restante: 40.01, porcentaje: 80, estado: 'cerca_del_tope' },
      ],
      sinPresupuesto: [],
      totales: { tope: 400, gastado: 319.99, restante: 80.01, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 2, aplicadas: 2, noAplican: 0 },
    },
  },
  {
    id: 'sin-presupuesto',
    descripcion: 'Gasto en una categoria sin tope y gasto sin categoria: van a sinPresupuesto, ordenados, y no se mezclan con los totales contra tope.',
    libro: [
      { fecha: '2026-12-04', tipo: 'gasto', monto: 50, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado' },
      { fecha: '2026-12-05', tipo: 'gasto', monto: 30, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Ocio', nota: 'Cine' },
      { fecha: '2026-12-06', tipo: 'gasto', monto: 12.3, moneda: 'USD', cuenta: 'Banco Zulu', nota: 'Gasto sin categoria anotada' },
    ],
    presupuestos: [{ categoria: 'Mercado', tope: 300, moneda: 'USD' }],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 300, gastado: 50, restante: 250, porcentaje: 16.67, estado: 'en_rango' },
      ],
      sinPresupuesto: [
        { categoria: '(sin categoría)', gastado: 12.3 },
        { categoria: 'Ocio', gastado: 30 },
      ],
      totales: { tope: 300, gastado: 50, restante: 250, gastadoSinPresupuesto: 42.3 },
      faltas: [],
      conteos: { enPeriodo: 3, aplicadas: 3, noAplican: 0 },
    },
  },
  {
    id: 'multimoneda-con-tasa',
    descripcion: 'Un gasto en cordobas con su tasa propia guardada entra convertido al centavo.',
    libro: [
      { fecha: '2026-12-10', tipo: 'gasto', monto: 2000, moneda: 'NIO', cuenta: 'Efectivo Zulu', categoria: 'Mercado', nota: 'Mercado en cordobas', tasas: [{ de: 'NIO', a: 'USD', tasa: 0.025 }] },
    ],
    presupuestos: [{ categoria: 'Mercado', tope: 300, moneda: 'USD' }],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 300, gastado: 50, restante: 250, porcentaje: 16.67, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 300, gastado: 50, restante: 250, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'multimoneda-sin-tasa',
    descripcion: 'El mismo gasto sin tasa guardada no entra: sale por su falta nombrada con su linea, y la categoria queda intacta.',
    libro: [
      { fecha: '2026-12-10', tipo: 'gasto', monto: 2000, moneda: 'NIO', cuenta: 'Efectivo Zulu', categoria: 'Mercado', nota: 'Mercado en cordobas' },
    ],
    presupuestos: [{ categoria: 'Mercado', tope: 300, moneda: 'USD' }],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 300, gastado: 0, restante: 300, porcentaje: 0, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 300, gastado: 0, restante: 300, gastadoSinPresupuesto: 0 },
      faltas: [{ dato: 'tasa', linea: 0, detalle: 'Fijada por el banco: dato y linea; el texto lo pone el modulo.' }],
      conteos: { enPeriodo: 1, aplicadas: 0, noAplican: 0 },
    },
  },
  {
    id: 'credito-cuenta-abono-no',
    descripcion: 'La compra a credito cuenta como gasto de categoria; el abono a la deuda, no.',
    libro: [
      { fecha: '2026-12-04', tipo: 'compra_credito', monto: 75, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Salud', nota: 'Farmacia a credito' },
      { fecha: '2026-12-18', tipo: 'abono', monto: 75, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Salud', nota: 'Abono a la tarjeta' },
    ],
    presupuestos: [{ categoria: 'Salud', tope: 200, moneda: 'USD' }],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Salud', tope: 200, gastado: 75, restante: 125, porcentaje: 37.5, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 200, gastado: 75, restante: 125, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 2, aplicadas: 1, noAplican: 1 },
    },
  },
  {
    id: 'duplicado',
    descripcion: 'Dos presupuestos para la misma categoria: vale el primero, el segundo sale por su falta.',
    libro: [
      { fecha: '2026-12-07', tipo: 'gasto', monto: 30, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado' },
    ],
    presupuestos: [
      { categoria: 'Mercado', tope: 300, moneda: 'USD' },
      { categoria: 'Mercado', tope: 250, moneda: 'USD' },
    ],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 300, gastado: 30, restante: 270, porcentaje: 10, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 300, gastado: 30, restante: 270, gastadoSinPresupuesto: 0 },
      faltas: [{ dato: 'presupuesto_duplicado', detalle: 'Fijada por el banco: el dato; el texto lo pone el modulo.' }],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'tope-cero',
    descripcion: 'Un tope en cero es valido: el porcentaje sale null; con gasto, el estado es pasado; sin gasto, en rango.',
    libro: [
      { fecha: '2026-12-08', tipo: 'gasto', monto: 10, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Ocio', nota: 'Cine' },
    ],
    presupuestos: [
      { categoria: 'Ocio', tope: 0, moneda: 'USD' },
      { categoria: 'Viajes', tope: 0, moneda: 'USD' },
    ],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Ocio', tope: 0, gastado: 10, restante: -10, porcentaje: null, estado: 'pasado' },
        { categoria: 'Viajes', tope: 0, gastado: 0, restante: 0, porcentaje: null, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 0, gastado: 10, restante: -10, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'tope-invalido',
    descripcion: 'Un tope negativo no entra: su categoria queda sin presupuesto y su gasto va a sinPresupuesto.',
    libro: [
      { fecha: '2026-12-09', tipo: 'gasto', monto: 20, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado' },
      { fecha: '2026-12-09', tipo: 'gasto', monto: 40, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Transporte', nota: 'Combustible' },
    ],
    presupuestos: [
      { categoria: 'Mercado', tope: -50, moneda: 'USD' },
      { categoria: 'Transporte', tope: 100, moneda: 'USD' },
    ],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Transporte', tope: 100, gastado: 40, restante: 60, porcentaje: 40, estado: 'en_rango' },
      ],
      sinPresupuesto: [{ categoria: 'Mercado', gastado: 20 }],
      totales: { tope: 100, gastado: 40, restante: 60, gastadoSinPresupuesto: 20 },
      faltas: [{ dato: 'tope_invalido', detalle: 'Fijada por el banco: el dato; el texto lo pone el modulo.' }],
      conteos: { enPeriodo: 2, aplicadas: 2, noAplican: 0 },
    },
  },
  {
    id: 'periodo',
    descripcion: 'El periodo incluye los dos extremos; el gasto del mes anterior y el del siguiente no se cuentan en nada.',
    libro: [
      { fecha: '2026-12-01', tipo: 'gasto', monto: 10, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Primero del mes' },
      { fecha: '2026-12-31', tipo: 'gasto', monto: 20, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Ultimo del mes' },
      { fecha: '2026-11-30', tipo: 'gasto', monto: 999, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mes pasado' },
      { fecha: '2027-01-01', tipo: 'gasto', monto: 999, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mes que viene' },
    ],
    presupuestos: [{ categoria: 'Mercado', tope: 300, moneda: 'USD' }],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 300, gastado: 30, restante: 270, porcentaje: 10, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 300, gastado: 30, restante: 270, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 2, aplicadas: 2, noAplican: 0 },
    },
  },
  {
    id: 'libro-vacio',
    descripcion: 'Sin movimientos, los topes quedan enteros y el gasto es cero en todo.',
    libro: [],
    presupuestos: [
      { categoria: 'Mercado', tope: 300, moneda: 'USD' },
      { categoria: 'Salud', tope: 80, moneda: 'USD' },
    ],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 300, gastado: 0, restante: 300, porcentaje: 0, estado: 'en_rango' },
        { categoria: 'Salud', tope: 80, gastado: 0, restante: 80, porcentaje: 0, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 380, gastado: 0, restante: 380, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 0, aplicadas: 0, noAplican: 0 },
    },
  },
  {
    id: 'ingreso-no-resta',
    descripcion: 'Un ingreso con categoria no resta gasto en esta version: la devolucion como resta es una cerca declarada fuera.',
    libro: [
      { fecha: '2026-12-02', tipo: 'ingreso', monto: 500, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Devolucion anotada como ingreso' },
      { fecha: '2026-12-03', tipo: 'gasto', monto: 40, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado' },
    ],
    presupuestos: [{ categoria: 'Mercado', tope: 300, moneda: 'USD' }],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 300, gastado: 40, restante: 260, porcentaje: 13.33, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 300, gastado: 40, restante: 260, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 2, aplicadas: 1, noAplican: 1 },
    },
  },
  {
    id: 'moneda-presupuesto',
    descripcion: 'Un presupuesto en otra moneda no entra: su gasto en la moneda de reporte va a sinPresupuesto.',
    libro: [
      { fecha: '2026-12-10', tipo: 'gasto', monto: 40, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Transporte', nota: 'Combustible' },
    ],
    presupuestos: [
      { categoria: 'Mercado', tope: 300, moneda: 'USD' },
      { categoria: 'Transporte', tope: 5000, moneda: 'NIO' },
    ],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 300, gastado: 0, restante: 300, porcentaje: 0, estado: 'en_rango' },
      ],
      sinPresupuesto: [{ categoria: 'Transporte', gastado: 40 }],
      totales: { tope: 300, gastado: 0, restante: 300, gastadoSinPresupuesto: 40 },
      faltas: [{ dato: 'moneda_presupuesto', detalle: 'Fijada por el banco: el dato; el texto lo pone el modulo.' }],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'fecha-imposible',
    descripcion: 'Una fecha con la forma ISO que no existe en el calendario no entra, aunque como texto caiga dentro del periodo: sale por su falta fecha y su gasto no se aplica.',
    libro: [
      { fecha: '2026-12-10', tipo: 'gasto', monto: 50, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado semanal' },
      { fecha: '2026-12-32', tipo: 'gasto', monto: 999, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Un dia que no existe' },
    ],
    presupuestos: [{ categoria: 'Mercado', tope: 200, moneda: 'USD' }],
    opciones: { moneda: 'USD', desde: '2026-12-01', hasta: '2027-01-31' },
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 200, gastado: 50, restante: 150, porcentaje: 25, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 200, gastado: 50, restante: 150, gastadoSinPresupuesto: 0 },
      faltas: [{ dato: 'fecha', linea: 1, detalle: 'Fijada por el banco: dato y linea; el texto lo pone el modulo.' }],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'monto-no-finito',
    descripcion: 'Dos gastos con montos que no son numeros finitos (uno no es un numero, el otro es infinito) no entran y salen por su falta monto; el gasto sano entra solo. Cerca 12 de la v1.2, por el fallo firmado del banco adverso.',
    libro: [
      { fecha: '2026-12-05', tipo: 'gasto', monto: Number.NaN, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Un monto roto' },
      { fecha: '2026-12-06', tipo: 'gasto', monto: Number.POSITIVE_INFINITY, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Un monto sin fin' },
      { fecha: '2026-12-07', tipo: 'gasto', monto: 40, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado semanal' },
    ],
    presupuestos: [{ categoria: 'Mercado', tope: 200, moneda: 'USD' }],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 200, gastado: 40, restante: 160, porcentaje: 20, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 200, gastado: 40, restante: 160, gastadoSinPresupuesto: 0 },
      faltas: [
        { dato: 'monto', linea: 0, detalle: 'Fijada por el banco: dato y linea; el texto lo pone el modulo.' },
        { dato: 'monto', linea: 1, detalle: 'Fijada por el banco: dato y linea; el texto lo pone el modulo.' },
      ],
      conteos: { enPeriodo: 3, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'cuenta-escritura-no-parte',
    descripcion: 'La misma cuenta escrita de dos maneras en dos gastos de la misma categoria: el gasto cuenta junto, porque la identidad de la cuenta es una sola para la casa (cerca 13 de la v1.2).',
    libro: [
      { fecha: '2026-12-05', tipo: 'gasto', monto: 30, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Mercado', nota: 'Mercado del lunes' },
      { fecha: '2026-12-06', tipo: 'gasto', monto: 20, moneda: 'USD', cuenta: 'BANCO ZULU', categoria: 'Mercado', nota: 'Mercado del martes' },
    ],
    presupuestos: [{ categoria: 'Mercado', tope: 200, moneda: 'USD' }],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Mercado', tope: 200, gastado: 50, restante: 150, porcentaje: 25, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 200, gastado: 50, restante: 150, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 2, aplicadas: 2, noAplican: 0 },
    },
  },
  {
    id: 'tipo-frase-credito',
    descripcion: 'El codigo de credito escrito como frase, con espacios, cuenta como gasto: la tabla del tipo es la alineada con la de liquidez y trae las dos escrituras (cerca 14 de la v1.2).',
    libro: [
      { fecha: '2026-12-08', tipo: 'compra a credito', monto: 60, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Hogar', nota: 'La lampara de la sala' },
    ],
    presupuestos: [{ categoria: 'Hogar', tope: 300, moneda: 'USD' }],
    opciones: OPS,
    esperado: {
      porCategoria: [
        { categoria: 'Hogar', tope: 300, gastado: 60, restante: 240, porcentaje: 20, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 300, gastado: 60, restante: 240, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
  {
    id: 'mes-corto-ajustado',
    descripcion: 'La fecha de referencia del periodo nombra el 31 de noviembre, que no existe: se desplaza al 30, y el gasto del 30 entra solo por ese ajuste; el del 15 queda antes del periodo leido. Llego con la v1.3, con la cola del comandante tras la v1.1 del banco de consejos (cerca 15).',
    libro: [
      { fecha: '2026-11-15', tipo: 'gasto', monto: 50, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Comida', nota: 'Antes del periodo leido' },
      { fecha: '2026-11-30', tipo: 'gasto', monto: 120, moneda: 'USD', cuenta: 'Banco Zulu', categoria: 'Comida', nota: 'El ultimo dia del mes' },
    ],
    presupuestos: [{ categoria: 'Comida', tope: 200, moneda: 'USD' }],
    opciones: { moneda: 'USD', desde: '2026-11-31', hasta: '2026-12-31' },
    esperado: {
      porCategoria: [
        { categoria: 'Comida', tope: 200, gastado: 120, restante: 80, porcentaje: 60, estado: 'en_rango' },
      ],
      sinPresupuesto: [],
      totales: { tope: 200, gastado: 120, restante: 80, gastadoSinPresupuesto: 0 },
      faltas: [],
      conteos: { enPeriodo: 1, aplicadas: 1, noAplican: 0 },
    },
  },
];
