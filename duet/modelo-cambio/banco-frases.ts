import type { FraseBanco } from './tipos.ts';

/**
 * El banco de frases que usarian el destino del registro de
 * tasas: las preguntas cuya respuesta hoy se pierde el dia que la
 * tasa se mueve. Cada frase trae el dato del lector que consume y
 * el caso del banco del lector que lo sostiene. Fijadas a mano.
 */
export const FRASES: readonly FraseBanco[] = [
  {
    id: 'a-como-esta-hoy',
    es: '¿A cómo está el dólar hoy?',
    en: 'What is the dollar at today?',
    dato: 'vigente',
    casoId: 'vigente-basica',
  },
  {
    id: 'a-como-estaba',
    es: '¿A cómo estaba el dólar el día 10?',
    en: 'What was the dollar at on the 10th?',
    dato: 'serie',
    casoId: 'en-fecha-pasada',
  },
  {
    id: 'cuanto-se-movio',
    es: '¿Cuánto se movió la tasa este mes?',
    en: 'How much did the rate move this month?',
    dato: 'variacion',
    casoId: 'vigente-basica',
  },
];
