import type { Familia, Idioma } from './tipos.ts';

/**
 * Repertorios cerrados. Cada lista tiene al menos dos líneas
 * distintas, de modo que índices consecutivos nunca repiten.
 * Ninguna línea lleva dígitos ni afirma datos del libro.
 * El nombre se teje con `{nombre}` solo en las listas de primer
 * saludo y primera despedida.
 */
export interface RepertorioFamilia {
  readonly sinNombre: readonly string[];
  readonly conNombre?: readonly string[];
}

const SALUDO_ES: RepertorioFamilia = {
  sinNombre: [
    'Hola. Qué gusto saludarte.',
    'Hola, aquí estoy. Dime.',
    'Hola. Te escucho.',
    'Hola, qué bueno que llegas.',
    'Hola. Aquí me tienes.',
    'Hola. Cuando quieras, conversamos.',
  ],
  conNombre: [
    '¡Hola, {nombre}! Qué gusto saludarte.',
    'Hola, {nombre}. Aquí estoy. Dime.',
    '¡Hola, {nombre}! Te escucho.',
    'Hola, {nombre}. Qué bueno que llegas.',
    '¡Hola, {nombre}! Aquí me tienes.',
    'Hola, {nombre}. Cuando quieras, conversamos.',
  ],
};

const SALUDO_EN: RepertorioFamilia = {
  sinNombre: [
    'Hi. Good to hear from you.',
    'Hello. I am here.',
    'Hey. I am listening.',
    'Hello there. Good to see you.',
    'Hi. Glad you stopped by.',
    'Hello. Whenever you are ready.',
  ],
  conNombre: [
    'Hi, {nombre}. Good to hear from you.',
    'Hello, {nombre}. I am here.',
    'Hey, {nombre}. I am listening.',
    'Hello, {nombre}. Good to see you.',
    'Hi, {nombre}. Glad you stopped by.',
    'Hello, {nombre}. Whenever you are ready.',
  ],
};

const DESPEDIDA_ES: RepertorioFamilia = {
  sinNombre: [
    'Hasta luego. Que te vaya bien.',
    'Nos vemos. Cuídate.',
    'Adiós. Aquí sigo cuando vuelvas.',
    'Hasta pronto.',
    'Nos vemos luego. Que estés bien.',
    'Hasta luego. Fue un gusto.',
  ],
  conNombre: [
    'Hasta luego, {nombre}. Que te vaya bien.',
    'Nos vemos, {nombre}. Cuídate.',
    'Adiós, {nombre}. Aquí sigo cuando vuelvas.',
    'Hasta pronto, {nombre}.',
    'Nos vemos luego, {nombre}. Que estés bien.',
    'Hasta luego, {nombre}. Fue un gusto.',
  ],
};

const DESPEDIDA_EN: RepertorioFamilia = {
  sinNombre: [
    'See you later. Take care.',
    'Bye. I will be here when you return.',
    'Goodbye. It was good talking with you.',
    'See you soon.',
    'Take care. Come back whenever you like.',
    'Bye for now. Be well.',
  ],
  conNombre: [
    'See you later, {nombre}. Take care.',
    'Bye, {nombre}. I will be here when you return.',
    'Goodbye, {nombre}. It was good talking with you.',
    'See you soon, {nombre}.',
    'Take care, {nombre}. Come back whenever you like.',
    'Bye for now, {nombre}. Be well.',
  ],
};

const GRACIAS_ES: RepertorioFamilia = {
  sinNombre: [
    'Con gusto.',
    'De nada.',
    'Para eso estoy.',
    'Encantado de ayudar.',
    'No hay de qué.',
    'Cuando quieras.',
  ],
};

const GRACIAS_EN: RepertorioFamilia = {
  sinNombre: [
    'You are welcome.',
    'Happy to help.',
    'Anytime.',
    'Glad to help.',
    'Of course.',
    'My pleasure.',
  ],
};

const APERTURA_ES: RepertorioFamilia = {
  sinNombre: [
    'Bien, gracias. ¿Y tú?',
    'Muy bien, aquí estoy.',
    'Todo en orden. ¿Cómo estás tú?',
    'Bien, gracias por preguntar.',
    'Aquí, con gusto de conversar.',
    'Muy bien. Me alegra que preguntes.',
  ],
};

const APERTURA_EN: RepertorioFamilia = {
  sinNombre: [
    'Doing well, thank you. And you?',
    'Very well. I am here.',
    'All good. How are you?',
    'Well, thanks for asking.',
    'Here, glad to talk.',
    'Doing fine. Nice of you to ask.',
  ],
};

const TABLA: Record<Familia, Record<Idioma, RepertorioFamilia>> = {
  saludo: { es: SALUDO_ES, en: SALUDO_EN },
  despedida: { es: DESPEDIDA_ES, en: DESPEDIDA_EN },
  agradecimiento: { es: GRACIAS_ES, en: GRACIAS_EN },
  apertura: { es: APERTURA_ES, en: APERTURA_EN },
};

export function repertorioDe(familia: Familia, idioma: Idioma): RepertorioFamilia {
  return TABLA[familia][idioma];
}

export function elegirLinea(lista: readonly string[], indice: number): string {
  const n = lista.length;
  const i = ((indice % n) + n) % n;
  return lista[i];
}

export function tejerNombre(plantilla: string, nombre: string): string {
  return plantilla.split('{nombre}').join(nombre);
}

/** Todas las plantillas, para la cerca de dígitos y fugas. */
export function todasLasPlantillas(): string[] {
  const out: string[] = [];
  for (const familia of Object.keys(TABLA) as Familia[]) {
    for (const idioma of ['es', 'en'] as Idioma[]) {
      const r = TABLA[familia][idioma];
      out.push(...r.sinNombre);
      if (r.conNombre) out.push(...r.conNombre);
    }
  }
  return out;
}
