import type { FraseBanco } from './tipos.ts';

/**
 * El banco de frases que usarian el destino de la frecuencia
 * declarada: las preguntas que hoy se responden con la foto de
 * un dia, o no se responden. Cada frase trae el dato del lector
 * que consume y el caso del banco del lector que lo sostiene.
 * Fijadas a mano.
 */
export const FRASES: readonly FraseBanco[] = [
  {
    id: 'cada-cuanto-cae',
    es: '¿Cada cuánto cae el gimnasio?',
    en: 'How often does the gym charge?',
    dato: 'cada',
    casoId: 'quincenal',
  },
  {
    id: 'cuando-es-la-proxima',
    es: '¿Cuándo es el próximo cobro?',
    en: 'When is the next charge?',
    dato: 'proxima',
    casoId: 'quincenal',
  },
  {
    id: 'cuantas-veces-este-mes',
    es: '¿Cuántas veces cae este mes?',
    en: 'How many times does it fall this month?',
    dato: 'veces',
    casoId: 'cada-diez-dias',
  },
];
