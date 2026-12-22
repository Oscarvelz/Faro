import type { FraseBanco } from './tipos.ts';

/**
 * El banco de frases que usarian el destino del registro de
 * intereses: las preguntas que hoy no tienen cifra en el libro
 * aunque el banco la declara cada mes. Cada frase trae el dato
 * del lector que consume y el caso del banco que lo sostiene.
 * Fijadas a mano.
 */
export const FRASES: readonly FraseBanco[] = [
  {
    id: 'cuanto-interes-este-ano',
    es: '¿Cuánto interés pagué este año?',
    en: 'How much interest did I pay this year?',
    dato: 'totales',
    casoId: 'dos-deudas',
  },
  {
    id: 'cuanto-cobro-la-tarjeta',
    es: '¿Cuánto interés me cobró la tarjeta en su último estado?',
    en: 'How much interest did the card charge on its last statement?',
    dato: 'ultimoCargo',
    casoId: 'basico',
  },
  {
    id: 'cuanto-lleva-costado',
    es: '¿Cuánto interés lleva pagado del préstamo?',
    en: 'How much interest has the loan cost so far?',
    dato: 'totalPeriodo',
    casoId: 'dos-deudas',
  },
];
