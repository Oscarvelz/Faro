import type { CasoBanco } from './tipos.ts';

/**
 * El banco del lector del modelo de la meta con plazo: 9 casos
 * con la salida esperada fijada a mano, contra la
 * ESPECIFICACION.md de esta carpeta. Todos los nombres son
 * inventados y todas las cifras son de juguete. Hoy de los
 * casos: 2026-12-20. El caso en curso usa el mismo ancla que el
 * banco sellado de los consejos: 181 dias de tramo, 71 restantes.
 */

const HOY = '2026-12-20';
const F = 'Fijada por el banco: el dato y la linea; el texto lo pone el lector.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'en-curso',
    descripcion: 'La meta en curso: su apartado, lo que le falta, los dias que quedan y el ritmo diario que necesita.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', monto: 1200, moneda: 'USD', tipo: 'meta', meta: 'Viaje Zulu', plazo: '2027-03-01' },
      { fecha: '2026-10-05', monto: 500, moneda: 'USD', tipo: 'ahorro', hacia: 'Viaje Zulu' },
      { fecha: '2026-11-20', monto: 270.72, moneda: 'USD', tipo: 'ahorro', hacia: 'Viaje Zulu' },
    ],
    esperado: {
      metas: [
        { nombre: 'Viaje Zulu', moneda: 'USD', blanco: 1200, apartado: 770.72, restante: 429.28, inicio: '2026-09-01', plazo: '2027-03-01', diasRestantes: 71, ritmoDiarioNecesario: 6.05, estado: 'en_curso' },
      ],
      faltas: [],
      conteos: { lineasLibro: 3, metas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'cumplida',
    descripcion: 'La meta que llego a su blanco antes del plazo: cumplida, con restante y ritmo en cero.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', monto: 1200, moneda: 'USD', tipo: 'meta', meta: 'Viaje Zulu', plazo: '2027-03-01' },
      { fecha: '2026-11-01', monto: 1200, moneda: 'USD', tipo: 'ahorro', hacia: 'Viaje Zulu' },
    ],
    esperado: {
      metas: [
        { nombre: 'Viaje Zulu', moneda: 'USD', blanco: 1200, apartado: 1200, restante: 0, inicio: '2026-09-01', plazo: '2027-03-01', diasRestantes: 71, ritmoDiarioNecesario: 0, estado: 'cumplida' },
      ],
      faltas: [],
      conteos: { lineasLibro: 2, metas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'vencida',
    descripcion: 'La meta vencida sin cumplir: su ritmo sale en nulo, porque de ella se lee el estado, no un ritmo.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', monto: 1200, moneda: 'USD', tipo: 'meta', meta: 'Viaje Zulu', plazo: '2026-12-01' },
      { fecha: '2026-10-05', monto: 500, moneda: 'USD', tipo: 'ahorro', hacia: 'Viaje Zulu' },
    ],
    esperado: {
      metas: [
        { nombre: 'Viaje Zulu', moneda: 'USD', blanco: 1200, apartado: 500, restante: 700, inicio: '2026-09-01', plazo: '2026-12-01', diasRestantes: 0, ritmoDiarioNecesario: null, estado: 'vencida' },
      ],
      faltas: [],
      conteos: { lineasLibro: 2, metas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'sin-plazo',
    descripcion: 'La meta sin plazo no aparece en esta lectura: su ritmo sigue sin existir, declarado.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', monto: 1200, moneda: 'USD', tipo: 'meta', meta: 'Viaje Zulu' },
      { fecha: '2026-10-05', monto: 500, moneda: 'USD', tipo: 'ahorro', hacia: 'Viaje Zulu' },
    ],
    esperado: {
      metas: [],
      faltas: [],
      conteos: { lineasLibro: 2, metas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'plazo-no-posterior',
    descripcion: 'El plazo que no es posterior al inicio detiene la meta por su falta plazo, la ley de la cadena del lector de metas.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', monto: 1200, moneda: 'USD', tipo: 'meta', meta: 'Viaje Zulu', plazo: '2026-09-01' },
    ],
    esperado: {
      metas: [],
      faltas: [{ dato: 'plazo', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, metas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'fecha-imposible',
    descripcion: 'El plazo que no es un dia real sale por su falta fecha.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', monto: 1200, moneda: 'USD', tipo: 'meta', meta: 'Viaje Zulu', plazo: '2027-02-30' },
    ],
    esperado: {
      metas: [],
      faltas: [{ dato: 'fecha', linea: 0, detalle: F }],
      conteos: { lineasLibro: 1, metas: 0, declaracionesAplicadas: 0 },
    },
  },
  {
    id: 'duplicada',
    descripcion: 'Dos declaraciones de la misma meta: vale la primera y la segunda se nombra.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', monto: 1200, moneda: 'USD', tipo: 'meta', meta: 'Viaje Zulu', plazo: '2027-03-01' },
      { fecha: '2026-09-02', monto: 1500, moneda: 'USD', tipo: 'meta', meta: 'Viaje Zulu', plazo: '2027-04-01' },
    ],
    esperado: {
      metas: [
        { nombre: 'Viaje Zulu', moneda: 'USD', blanco: 1200, apartado: 0, restante: 1200, inicio: '2026-09-01', plazo: '2027-03-01', diasRestantes: 71, ritmoDiarioNecesario: 16.9, estado: 'en_curso' },
      ],
      faltas: [{ dato: 'meta_duplicada', linea: 1, detalle: F }],
      conteos: { lineasLibro: 2, metas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'apartado-fecha-imposible',
    descripcion: 'El apartado con fecha que no es un dia real no entra y sale por su falta fecha, la cadena cerrada del lector de metas.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', monto: 1200, moneda: 'USD', tipo: 'meta', meta: 'Viaje Zulu', plazo: '2027-03-01' },
      { fecha: '2026-02-30', monto: 500, moneda: 'USD', tipo: 'ahorro', hacia: 'Viaje Zulu' },
    ],
    esperado: {
      metas: [
        { nombre: 'Viaje Zulu', moneda: 'USD', blanco: 1200, apartado: 0, restante: 1200, inicio: '2026-09-01', plazo: '2027-03-01', diasRestantes: 71, ritmoDiarioNecesario: 16.9, estado: 'en_curso' },
      ],
      faltas: [{ dato: 'fecha', linea: 1, detalle: F }],
      conteos: { lineasLibro: 2, metas: 1, declaracionesAplicadas: 1 },
    },
  },
  {
    id: 'apartado-huerfano',
    descripcion: 'El apartado que nombra una meta no declarada no entra en silencio: el apartado de la declarada queda en cero.',
    hoy: HOY,
    libro: [
      { fecha: '2026-09-01', monto: 1200, moneda: 'USD', tipo: 'meta', meta: 'Viaje Zulu', plazo: '2027-03-01' },
      { fecha: '2026-10-05', monto: 300, moneda: 'USD', tipo: 'ahorro', hacia: 'Otra Zulu' },
    ],
    esperado: {
      metas: [
        { nombre: 'Viaje Zulu', moneda: 'USD', blanco: 1200, apartado: 0, restante: 1200, inicio: '2026-09-01', plazo: '2027-03-01', diasRestantes: 71, ritmoDiarioNecesario: 16.9, estado: 'en_curso' },
      ],
      faltas: [],
      conteos: { lineasLibro: 2, metas: 1, declaracionesAplicadas: 1 },
    },
  },
];
