import type { FraseBanco } from './tipos.ts';

/**
 * El banco de frases que usarian el destino del plazo de la
 * meta: las preguntas que hoy el libro no puede responder desde
 * lo guardado, porque el segundo dia de la meta no esta en
 * ninguna parte. Cada frase trae el dato del lector que consume
 * y el caso del banco del lector que lo sostiene. Fijadas a mano.
 */
export const FRASES: readonly FraseBanco[] = [
  {
    id: 'cuanto-falta-para-la-meta',
    es: '¿Cuánto me falta para la meta del viaje?',
    en: 'How much do I still need for the trip goal?',
    dato: 'restante',
    casoId: 'en-curso',
  },
  {
    id: 'cuanto-apartar-al-dia',
    es: '¿Cuánto tengo que apartar al día para llegar?',
    en: 'How much do I need to set aside per day to make it?',
    dato: 'ritmoDiarioNecesario',
    casoId: 'en-curso',
  },
  {
    id: 'voy-a-llegar-a-tiempo',
    es: '¿Voy a llegar a la meta a tiempo?',
    en: 'Will I reach the goal in time?',
    dato: 'estado',
    casoId: 'en-curso',
  },
];
