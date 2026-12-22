import type { FraseBanco } from './tipos.ts';

/**
 * El banco de frases que usarian el destino del estado de
 * sesion: las preguntas que se apoyan en la sesion y hoy caen
 * con ella al recargar. Cada frase trae el dato del lector que
 * consume y el caso del banco del lector que lo sostiene.
 * Fijadas a mano.
 */
export const FRASES: readonly FraseBanco[] = [
  {
    id: 'que-estabamos-viendo',
    es: '¿Qué estábamos viendo?',
    en: 'What were we looking at?',
    dato: 'foco',
    casoId: 'sesion-de-hoy',
  },
  {
    id: 'de-que-hablabamos',
    es: '¿De qué hablábamos la vez pasada?',
    en: 'What were we talking about last time?',
    dato: 'temas',
    casoId: 'sesion-vieja-nombrada',
  },
  {
    id: 'cual-era-la-cuenta',
    es: '¿Cuál era la cuenta de ahorita?',
    en: 'Which was the account from just now?',
    dato: 'cosas',
    casoId: 'sesion-de-hoy',
  },
];
