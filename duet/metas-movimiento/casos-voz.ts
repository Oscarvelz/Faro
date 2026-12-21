import type { CasoVoz } from './tipos.ts';

/**
 * Los casos de la voz de la meta sin movimiento: cada consejo
 * distinto que el banco produce, con su frase exacta en espanol y en
 * ingles, fijada a mano.
 */
export const CASOS_VOZ: readonly CasoVoz[] = [
  {
    id: 'voz-con-apartado',
    consejo: { tipo: 'meta_sin_movimiento', nombre: 'Viaje', objetivo: 1000, ahorrado: 200, ultimoApartado: '2026-11-10', desde: '2026-11-10', diasSinMovimiento: 40 },
    es: 'Viaje lleva 40 días sin movimiento: tu último apartado fue el 10 de noviembre de 2026 y llevas 200 de 1,000.',
    en: 'Viaje has gone 40 days without a movement: your last set-aside was on November 10, 2026 and you have 200 of 1,000.',
  },
  {
    id: 'voz-sin-apartado',
    consejo: { tipo: 'meta_sin_movimiento', nombre: 'Fondo', objetivo: 800, ahorrado: 0, ultimoApartado: null, desde: '2026-11-01', diasSinMovimiento: 49 },
    es: 'Fondo todavía no tiene apartados: empezó el 1 de noviembre de 2026, hace 49 días, y llevas 0 de 800.',
    en: 'Fondo has no set-asides yet: it began on November 1, 2026, 49 days ago, and you have 0 of 800.',
  },
  {
    id: 'voz-tramo-corto',
    consejo: { tipo: 'meta_sin_movimiento', nombre: 'Curso', objetivo: 600, ahorrado: 150, ultimoApartado: '2026-12-05', desde: '2026-12-05', diasSinMovimiento: 15 },
    es: 'Curso lleva 15 días sin movimiento: tu último apartado fue el 5 de diciembre de 2026 y llevas 150 de 600.',
    en: 'Curso has gone 15 days without a movement: your last set-aside was on December 5, 2026 and you have 150 of 600.',
  },
];
