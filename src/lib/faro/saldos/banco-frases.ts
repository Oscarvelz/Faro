import type { FraseBanco } from './tipos.ts';

/**
 * El banco de frases que usarian el destino del saldo declarado:
 * las preguntas que hoy caen en silencio o se responden solo con
 * la suma de movimientos, que no es lo que la pregunta pide. Cada
 * frase trae el dato del lector que consume y el caso del banco
 * del lector que lo sostiene. Fijadas a mano.
 */
export const FRASES: readonly FraseBanco[] = [
  {
    id: 'cuanto-dice-el-banco',
    es: '¿Cuánto dice el banco que tengo?',
    en: 'How much does the bank say I have?',
    dato: 'declarado',
    casoId: 'ancla-basica',
  },
  {
    id: 'cuadra-con-el-banco',
    es: '¿Mi saldo cuadra con el banco?',
    en: 'Does my balance match the bank?',
    dato: 'diferenciaEnLectura',
    casoId: 'ancla-basica',
  },
  {
    id: 'cuanto-hay-hoy-desde-el-banco',
    es: '¿Cuánto hay hoy en el banco, contando desde lo que el banco dijo?',
    en: 'How much is in the bank today, counting from what the bank said?',
    dato: 'saldo',
    casoId: 'antes-no-suma-tras-ancla',
  },
];
