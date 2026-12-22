import type { CasoBanco, EntradaRitmo } from './tipos.ts';

/**
 * El banco del ritmo de gasto por categoria: 9 casos con la salida
 * esperada fijada a mano, contra la ESPECIFICACION.md de esta
 * carpeta. Todos los nombres son inventados y todas las cifras son
 * de juguete. El periodo del banco es diciembre de 2026 (del 1 al
 * 31: 30 dias), el dia de la pregunta es el 20 (19 transcurridos) y
 * el umbral del banco es 0,1, el numero con el que la pieza se mide,
 * no la ley de la casa.
 */

const BASE = {
  hoy: '2026-12-20',
  periodoInicio: '2026-12-01',
  periodoFin: '2026-12-31',
  umbral: 0.1,
} as const;

const F = 'Fijada por el banco: el dato; el texto lo pone la pieza.';

export const CASOS: readonly CasoBanco[] = [
  {
    id: 'dispara-sobre-ritmo',
    descripcion: 'El ritmo pide 190, el gasto va en 250 y el exceso de 60 pasa al margen de 30: dispara.',
    entrada: {
      ...BASE,
      categorias: [{ categoria: 'Mercado', tope: 300, gastado: 250, porcentaje: 83.33, estado: 'en_rango' }],
    },
    esperado: {
      consejos: [
        { tipo: 'categoria_sobre_ritmo', categoria: 'Mercado', tope: 300, gastado: 250, esperado: 190, exceso: 60, umbral: 0.1 },
      ],
      faltas: [],
      conteos: { disparados: 1 },
    },
  },
  {
    id: 'dentro-del-margen',
    descripcion: 'El exceso de 20 no pasa al margen de 30: no dispara.',
    entrada: {
      ...BASE,
      categorias: [{ categoria: 'Mercado', tope: 300, gastado: 210, porcentaje: 70, estado: 'en_rango' }],
    },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'bajo-el-ritmo',
    descripcion: 'El gasto va bajo el ritmo: no dispara.',
    entrada: {
      ...BASE,
      categorias: [{ categoria: 'Mercado', tope: 300, gastado: 100, porcentaje: 33.33, estado: 'en_rango' }],
    },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'pasada-calla',
    descripcion: 'La categoria pasada es la disparada de los cinco: este consejo no la repite.',
    entrada: {
      ...BASE,
      categorias: [{ categoria: 'Mercado', tope: 300, gastado: 400, porcentaje: 133.33, estado: 'pasado' }],
    },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'borde-del-margen',
    descripcion: 'El exceso igual al margen, 30 contra 30, no dispara: el margen es lo permitido.',
    entrada: {
      ...BASE,
      categorias: [{ categoria: 'Mercado', tope: 300, gastado: 220, porcentaje: 73.33, estado: 'en_rango' }],
    },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
  {
    id: 'umbral-cero',
    descripcion: 'Con el umbral declarado en cero, cualquier exceso sobre el ritmo dispara.',
    entrada: {
      ...BASE, umbral: 0,
      categorias: [{ categoria: 'Mercado', tope: 300, gastado: 195, porcentaje: 65, estado: 'en_rango' }],
    },
    esperado: {
      consejos: [
        { tipo: 'categoria_sobre_ritmo', categoria: 'Mercado', tope: 300, gastado: 195, esperado: 190, exceso: 5, umbral: 0 },
      ],
      faltas: [],
      conteos: { disparados: 1 },
    },
  },
  {
    id: 'sin-umbral',
    descripcion: 'Sin umbral valido la pieza no dispara nada y lo nombra por su falta: es la firma que falta.',
    entrada: {
      hoy: BASE.hoy, periodoInicio: BASE.periodoInicio, periodoFin: BASE.periodoFin,
      categorias: [{ categoria: 'Mercado', tope: 300, gastado: 250, porcentaje: 83.33, estado: 'en_rango' }],
    } as unknown as EntradaRitmo,
    esperado: {
      consejos: [],
      faltas: [{ dato: 'umbral', detalle: F }],
      conteos: { disparados: 0 },
    },
  },
  {
    id: 'periodo-invalido',
    descripcion: 'El periodo con el fin igual al inicio sale por su falta y nada se mide.',
    entrada: {
      ...BASE, periodoFin: '2026-12-01',
      categorias: [{ categoria: 'Mercado', tope: 300, gastado: 250, porcentaje: 83.33, estado: 'en_rango' }],
    },
    esperado: {
      consejos: [],
      faltas: [{ dato: 'periodo', detalle: F }],
      conteos: { disparados: 0 },
    },
  },
  {
    id: 'hoy-fuera-del-periodo',
    descripcion: 'Hoy despues del fin del periodo: el ritmo no juzga fuera de su periodo, sin falta.',
    entrada: {
      ...BASE, hoy: '2027-01-05',
      categorias: [{ categoria: 'Mercado', tope: 300, gastado: 250, porcentaje: 83.33, estado: 'en_rango' }],
    },
    esperado: { consejos: [], faltas: [], conteos: { disparados: 0 } },
  },
];
