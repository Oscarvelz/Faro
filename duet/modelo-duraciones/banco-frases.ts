import type { FraseBanco } from './tipos.ts';

/**
 * El banco de frases que usarian el destino del tramo declarado:
 * las preguntas cuyo segundo dia el libro no guarda hoy en
 * ninguna parte. Cada frase trae el dato del lector que consume
 * y el caso del banco del lector que lo sostiene. Fijadas a mano.
 */
export const FRASES: readonly FraseBanco[] = [
  {
    id: 'cuando-se-acaba',
    es: '¿Cuándo se acaba el préstamo?',
    en: 'When does the loan end?',
    dato: 'fin',
    casoId: 'en-curso',
  },
  {
    id: 'cuanto-tiempo-llevo',
    es: '¿Cuánto tiempo llevo pagando esto?',
    en: 'How long have I been paying this?',
    dato: 'diasTranscurridos',
    casoId: 'en-curso',
  },
  {
    id: 'cuanto-le-falta',
    es: '¿Cuánto le falta a la suscripción?',
    en: 'How much is left on the subscription?',
    dato: 'diasRestantes',
    casoId: 'en-curso',
  },
];
