import type { CasoVoz } from './tipos.ts';

/**
 * Los casos de la voz del ritmo: cada consejo distinto que el banco
 * produce, con su frase exacta en espanol y en ingles, fijada a
 * mano. El umbral de cada frase es el del consejo, declarado con su
 * numero.
 */
export const CASOS_VOZ: readonly CasoVoz[] = [
  {
    id: 'voz-sobre-ritmo',
    consejo: { tipo: 'categoria_sobre_ritmo', categoria: 'Mercado', tope: 300, gastado: 250, esperado: 190, exceso: 60, umbral: 0.1 },
    es: 'Mercado va por encima del ritmo de su presupuesto: el ritmo de hoy pide 190 y llevas 250, 60 por encima; el umbral declarado es el 10 por ciento del tope.',
    en: 'Mercado is running above its budget pace: today\'s pace calls for 190 and you are at 250, 60 above the pace; the declared threshold is 10 percent of the cap.',
  },
  {
    id: 'voz-umbral-cero',
    consejo: { tipo: 'categoria_sobre_ritmo', categoria: 'Mercado', tope: 300, gastado: 195, esperado: 190, exceso: 5, umbral: 0 },
    es: 'Mercado va por encima del ritmo de su presupuesto: el ritmo de hoy pide 190 y llevas 195, 5 por encima; el umbral declarado es el 0 por ciento del tope.',
    en: 'Mercado is running above its budget pace: today\'s pace calls for 190 and you are at 195, 5 above the pace; the declared threshold is 0 percent of the cap.',
  },
];
