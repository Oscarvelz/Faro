import type { FraseBanco } from './tipos.ts';

/**
 * El banco de frases que usarian el destino del registro de
 * horas: las preguntas cuyo segundo numero el libro no guarda
 * hoy en ninguna parte. Cada frase trae el dato del lector que
 * consume y el caso del banco del lector que lo sostiene.
 * Fijadas a mano.
 */
export const FRASES: readonly FraseBanco[] = [
  {
    id: 'cuantas-horas-esta-semana',
    es: '¿Cuántas horas trabajé esta semana?',
    en: 'How many hours did I work this week?',
    dato: 'horas',
    casoId: 'basico-con-ingreso',
  },
  {
    id: 'a-como-sale-la-hora',
    es: '¿A cómo me sale la hora en este trabajo?',
    en: 'What does the hour come to on this job?',
    dato: 'porHora',
    casoId: 'basico-con-ingreso',
  },
  {
    id: 'cuantos-dias-trabaje',
    es: '¿Cuántos días trabajé esta semana?',
    en: 'How many days did I work this week?',
    dato: 'dias',
    casoId: 'basico-con-ingreso',
  },
];
