import type { CasoBanco } from './tipos.ts';

/**
 * El banco de la meta sin movimiento: 8 casos con la salida esperada
 * fijada a mano, contra la ESPECIFICACION.md de esta carpeta.
 * Todos los nombres son inventados y todas las cifras son de juguete.
 * El dia de la pregunta es 2026-12-20 y el tramo del banco es 30 dias,
 * salvo el caso que lo mide a otra medida.
 */

const HOY = '2026-12-20';
const F = 'Fijada por el banco: dato e indice; el texto lo pone la pieza.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'dispara-apartado-viejo',
    descripcion: 'El ultimo apartado queda a 40 dias: dispara con su fecha citada.',
    metas: [
      { nombre: 'Viaje', objetivo: 1000, ahorrado: 200, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01', ultimoApartado: '2026-11-10' },
    ],
    opciones: { hoy: HOY, diasTramo: 30 },
    esperado: {
      consejos: [
        { tipo: 'meta_sin_movimiento', nombre: 'Viaje', objetivo: 1000, ahorrado: 200, ultimoApartado: '2026-11-10', desde: '2026-11-10', diasSinMovimiento: 40 },
      ],
      faltas: [],
      conteos: { disparados: 1 },
    },
  },
  {
    id: 'no-dispara-reciente',
    descripcion: 'El ultimo apartado queda a 5 dias: no dispara.',
    metas: [
      { nombre: 'Viaje', objetivo: 1000, ahorrado: 200, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01', ultimoApartado: '2026-12-15' },
    ],
    opciones: { hoy: HOY, diasTramo: 30 },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'nunca-apartado-viejo',
    descripcion: 'Sin ningun apartado, el tramo se mide desde el inicio: 49 dias, dispara.',
    metas: [
      { nombre: 'Fondo', objetivo: 800, ahorrado: 0, fechaInicio: '2026-11-01', fechaLimite: '2027-02-01', ultimoApartado: null },
    ],
    opciones: { hoy: HOY, diasTramo: 30 },
    esperado: {
      consejos: [
        { tipo: 'meta_sin_movimiento', nombre: 'Fondo', objetivo: 800, ahorrado: 0, ultimoApartado: null, desde: '2026-11-01', diasSinMovimiento: 49 },
      ],
      faltas: [],
      conteos: { disparados: 1 },
    },
  },
  {
    id: 'nunca-apartado-reciente',
    descripcion: 'Sin apartados pero recien empezada: 10 dias desde el inicio, no dispara.',
    metas: [
      { nombre: 'Fondo', objetivo: 800, ahorrado: 0, fechaInicio: '2026-12-10', fechaLimite: '2027-02-01', ultimoApartado: null },
    ],
    opciones: { hoy: HOY, diasTramo: 30 },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'cumplida-calla',
    descripcion: 'La meta cumplida no es este consejo, aunque su ultimo apartado sea viejo.',
    metas: [
      { nombre: 'Viaje', objetivo: 1000, ahorrado: 1000, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01', ultimoApartado: '2026-10-01' },
    ],
    opciones: { hoy: HOY, diasTramo: 30 },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'vencida-calla',
    descripcion: 'La meta vencida sin cumplir es la atrasada de los cinco: este consejo no la repite.',
    metas: [
      { nombre: 'Viaje', objetivo: 1000, ahorrado: 200, fechaInicio: '2026-09-01', fechaLimite: '2026-12-01', ultimoApartado: '2026-10-01' },
    ],
    opciones: { hoy: HOY, diasTramo: 30 },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'tramo-variable',
    descripcion: 'Con el tramo declarado en 10 dias, un apartado de hace 15 dispara: el tramo es variable, no constante.',
    metas: [
      { nombre: 'Curso', objetivo: 600, ahorrado: 150, fechaInicio: '2026-10-01', fechaLimite: '2027-01-31', ultimoApartado: '2026-12-05' },
    ],
    opciones: { hoy: HOY, diasTramo: 10 },
    esperado: {
      consejos: [
        { tipo: 'meta_sin_movimiento', nombre: 'Curso', objetivo: 600, ahorrado: 150, ultimoApartado: '2026-12-05', desde: '2026-12-05', diasSinMovimiento: 15 },
      ],
      faltas: [],
      conteos: { disparados: 1 },
    },
  },
  {
    id: 'apartado-imposible',
    descripcion: 'La fecha del ultimo apartado que no es real sale por su falta y la meta no se juzga.',
    metas: [
      { nombre: 'Viaje', objetivo: 1000, ahorrado: 200, fechaInicio: '2026-09-01', fechaLimite: '2027-03-01', ultimoApartado: '2026-12-32' },
    ],
    opciones: { hoy: HOY, diasTramo: 30 },
    esperado: {
      consejos: [],
      faltas: [{ dato: 'ultimo_apartado', indice: 0, detalle: F }],
      conteos: { disparados: 0 },
    },
  },
];
