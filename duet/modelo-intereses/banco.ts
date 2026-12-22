import type { CasoBanco } from './tipos.ts';

/**
 * El banco del lector del modelo de intereses: 9 casos con la
 * salida esperada fijada a mano, contra la ESPECIFICACION.md de
 * esta carpeta. Todos los nombres son inventados y todas las
 * cifras son de juguete. Hoy de los casos: 2026-12-20; la ventana
 * es el ano 2026 hasta hoy, salvo el caso que pide otra.
 */

const HOY = '2026-12-20';
const DESDE = '2026-01-01';
const HASTA = '2026-12-20';
const F = 'Fijada por el banco: el dato y la linea; el texto lo pone el lector.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'basico',
    descripcion: 'Dos cargos de la misma deuda en la ventana: el total, el ultimo y el conteo.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-11-25', monto: 45.5, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
      { fecha: '2026-12-15', monto: 38.25, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
    ],
    esperado: {
      porDeuda: [
        { cuenta: 'Tarjeta Zulu', moneda: 'USD', totalPeriodo: 83.75, ultimoCargo: { fecha: '2026-12-15', monto: 38.25 }, lecturas: 2 },
      ],
      totales: [{ moneda: 'USD', monto: 83.75 }],
      faltas: [],
      conteos: { lineasLibro: 2, deudas: 1, lecturasAplicadas: 2 },
    },
  },
  {
    id: 'ventana-corta',
    descripcion: 'La ventana de diciembre deja fuera el cargo de noviembre: el lector responde al periodo que se le pide.',
    hoy: HOY, desde: '2026-12-01', hasta: HASTA,
    libro: [
      { fecha: '2026-11-25', monto: 45.5, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
      { fecha: '2026-12-15', monto: 38.25, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
    ],
    esperado: {
      porDeuda: [
        { cuenta: 'Tarjeta Zulu', moneda: 'USD', totalPeriodo: 38.25, ultimoCargo: { fecha: '2026-12-15', monto: 38.25 }, lecturas: 1 },
      ],
      totales: [{ moneda: 'USD', monto: 38.25 }],
      faltas: [],
      conteos: { lineasLibro: 2, deudas: 1, lecturasAplicadas: 1 },
    },
  },
  {
    id: 'dos-deudas',
    descripcion: 'Dos deudas salen por su cuenta en su orden, y el total por moneda suma las dos.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-15', monto: 38.25, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
      { fecha: '2026-12-05', monto: 120, moneda: 'USD', tipo: 'interes', cuenta: 'Préstamo Zulu' },
    ],
    esperado: {
      porDeuda: [
        { cuenta: 'Préstamo Zulu', moneda: 'USD', totalPeriodo: 120, ultimoCargo: { fecha: '2026-12-05', monto: 120 }, lecturas: 1 },
        { cuenta: 'Tarjeta Zulu', moneda: 'USD', totalPeriodo: 38.25, ultimoCargo: { fecha: '2026-12-15', monto: 38.25 }, lecturas: 1 },
      ],
      totales: [{ moneda: 'USD', monto: 158.25 }],
      faltas: [],
      conteos: { lineasLibro: 2, deudas: 2, lecturasAplicadas: 2 },
    },
  },
  {
    id: 'sin-lecturas',
    descripcion: 'Sin lecturas de interes no hay deuda que nombrar: la salida viene vacia.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-01', monto: 100, moneda: 'USD', tipo: 'gasto', cuenta: 'Tarjeta Zulu' },
    ],
    esperado: {
      porDeuda: [],
      totales: [],
      faltas: [],
      conteos: { lineasLibro: 1, deudas: 0, lecturasAplicadas: 0 },
    },
  },
  {
    id: 'futura',
    descripcion: 'La lectura con fecha despues de hoy no entra y no es falta.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-25', monto: 40, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
    ],
    esperado: {
      porDeuda: [],
      totales: [],
      faltas: [],
      conteos: { lineasLibro: 1, deudas: 0, lecturasAplicadas: 0 },
    },
  },
  {
    id: 'duplicada',
    descripcion: 'Dos lecturas el mismo dia en la misma deuda y moneda: vale la primera y la segunda se nombra.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-15', monto: 38.25, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
      { fecha: '2026-12-15', monto: 39, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
    ],
    esperado: {
      porDeuda: [
        { cuenta: 'Tarjeta Zulu', moneda: 'USD', totalPeriodo: 38.25, ultimoCargo: { fecha: '2026-12-15', monto: 38.25 }, lecturas: 1 },
      ],
      totales: [{ moneda: 'USD', monto: 38.25 }],
      faltas: [{ dato: 'interes_duplicado', linea: 1, detalle: F }],
      conteos: { lineasLibro: 2, deudas: 1, lecturasAplicadas: 1 },
    },
  },
  {
    id: 'fecha-imposible',
    descripcion: 'La lectura con fecha que no es un dia real sale por su falta fecha.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-32', monto: 40, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
    ],
    esperado: {
      porDeuda: [],
      totales: [],
      faltas: [{ dato: 'fecha', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, deudas: 0, lecturasAplicadas: 0 },
    },
  },
  {
    id: 'monto-roto',
    descripcion: 'El monto negativo y el no finito salen por su falta monto: ninguno entra en el registro.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-12-10', monto: -10, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
      { fecha: '2026-12-11', monto: Number.POSITIVE_INFINITY, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
    ],
    esperado: {
      porDeuda: [],
      totales: [],
      faltas: [
        { dato: 'monto', linea: 0, detalle: F },
        { dato: 'monto', linea: 1, detalle: F },
      ],
      conteos: { lineasLibro: 2, deudas: 0, lecturasAplicadas: 0 },
    },
  },
  {
    id: 'cuenta-normalizada',
    descripcion: 'Las lecturas se juntan por la identidad normalizada de la deuda, y el nombre que se muestra es el de la primera escritura.',
    hoy: HOY, desde: DESDE, hasta: HASTA,
    libro: [
      { fecha: '2026-11-25', monto: 45.5, moneda: 'USD', tipo: 'interes', cuenta: 'Tarjeta Zulu' },
      { fecha: '2026-12-15', monto: 38.25, moneda: 'USD', tipo: 'interes', cuenta: '  Tarjeta   ZULU ' },
    ],
    esperado: {
      porDeuda: [
        { cuenta: 'Tarjeta Zulu', moneda: 'USD', totalPeriodo: 83.75, ultimoCargo: { fecha: '2026-12-15', monto: 38.25 }, lecturas: 2 },
      ],
      totales: [{ moneda: 'USD', monto: 83.75 }],
      faltas: [],
      conteos: { lineasLibro: 2, deudas: 1, lecturasAplicadas: 2 },
    },
  },
];
