import type { Familia, Idioma } from './tipos.ts';

/**
 * Repertorios cerrados. Cada lista tiene al menos cuatro líneas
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
    'Hello. Nice to see you.',
    'Hey. I\'m listening.',
    'Hello there. Good to see you.',
    'Hi. Glad you stopped by.',
    'Hello. Whenever you\'re ready.',
  ],
  conNombre: [
    'Hi, {nombre}. Good to hear from you.',
    'Hello, {nombre}. Nice to see you.',
    'Hey, {nombre}. I\'m listening.',
    'Hello, {nombre}. Good to see you.',
    'Hi, {nombre}. Glad you stopped by.',
    'Hello, {nombre}. Whenever you\'re ready.',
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
    'Bye. I\'ll be here when you get back.',
    'Goodbye. It was nice talking with you.',
    'See you soon.',
    'Take care. Come back anytime.',
    'Bye for now. Take it easy.',
  ],
  conNombre: [
    'See you later, {nombre}. Take care.',
    'Bye, {nombre}. I\'ll be here when you get back.',
    'Goodbye, {nombre}. It was nice talking with you.',
    'See you soon, {nombre}.',
    'Take care, {nombre}. Come back anytime.',
    'Bye for now, {nombre}. Take it easy.',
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
    'You\'re welcome.',
    'Happy to help.',
    'Anytime.',
    'Glad to help.',
    // AFINACIÓN DEL ASIENTO (casa, 2026-12-19): «Of course.» sale
    // también de esta silla; ante un «gracias» suena a acuse.
    'You\'re very welcome.',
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
    'Very well, thanks.',
    'All good. How are you?',
    'Well, thanks for asking.',
    'Pretty good. Happy to chat.',
    'Doing fine. Nice of you to ask.',
  ],
};

const DESEOS_ES: RepertorioFamilia = {
  sinNombre: [
    'Igualmente.',
    'Que tengas un buen día también.',
    'Gracias, igualmente.',
    'Que te vaya muy bien.',
    'Un gusto. Que estés bien.',
    'Igualmente. Un abrazo de lejos.',
  ],
};

const DESEOS_EN: RepertorioFamilia = {
  sinNombre: [
    'You too.',
    'Same to you.',
    // AFINACIÓN DEL ASIENTO (casa, 2026-12-19): la forma nativa
    // cierra en «too», no en «as well».
    'Have a good one too.',
    'Enjoy your day too.',
    'Wishing you the same.',
    'You as well.',
  ],
};

const NADA_ES: RepertorioFamilia = {
  // AFINACIÓN DEL ASIENTO (casa, 2026-12-19): la lista entera se
  // reescribe a la silla de la gratitud. Sus líneas eran sinónimos
  // de «de nada» — la misma silla de quien la dice — y esta
  // familia responde A un «de nada»: su voz es dar las gracias.
  sinNombre: [
    'Gracias a ti.',
    'Te lo agradezco.',
    'Gracias, de verdad.',
    'Te lo agradezco mucho.',
    'Gracias a ti, de corazón.',
    'Mil gracias a ti.',
  ],
};

const NADA_EN: RepertorioFamilia = {
  // v3 · Pieza 0: «Of course.» salió de esta silla. Ante «you're
  // welcome» esa línea sonaba a acuse de un favor, no a gratitud.
  // Se sustituye por «Thank you.», voz de agradecimiento.
  // AFINACIÓN DEL ASIENTO (casa, 2026-12-19): la lista entera se
  // reescribe a la silla de la gratitud, como su par en español:
  // «Glad to.», «You got it.» y «Sure thing.» eran sinónimos de
  // «de nada», no respuestas a un «de nada».
  sinNombre: [
    'Thank you.',
    'I appreciate it.',
    'Thank you, truly.',
    'I appreciate that.',
    'Thanks to you.',
    'Thank you so much.',
  ],
};

const FELIZ_ES: RepertorioFamilia = {
  sinNombre: [
    'Qué alegría.',
    'Gracias, qué detalle.',
    'Me alegra mucho.',
    'Qué gusto oír eso.',
    'Gracias de corazón.',
    'Qué bonito detalle.',
  ],
};

const FELIZ_EN: RepertorioFamilia = {
  sinNombre: [
    'That\'s so kind.',
    'Thank you, that means a lot.',
    'I appreciate that.',
    'How kind of you.',
    'That made my day.',
    'Thanks, that\'s sweet of you.',
  ],
};

const DISCULPA_ES: RepertorioFamilia = {
  sinNombre: [
    'No te preocupes.',
    'No pasa nada.',
    'Está bien, de verdad.',
    'No hay de qué preocuparse.',
    'Todo bien.',
    'No te apures.',
  ],
};

const DISCULPA_EN: RepertorioFamilia = {
  sinNombre: [
    'No worries at all.',
    'It\'s all good.',
    'Don\'t worry about it.',
    'You\'re fine.',
    'No harm done.',
    'All good, really.',
  ],
};

const CHEQUEO_ES: RepertorioFamilia = {
  sinNombre: [
    'Te escucho.',
    'Aquí estoy, te leo.',
    'Sí, aquí estoy.',
    'Te oigo bien.',
    'Aquí sigo, te leo.',
    'Presente. Te escucho.',
  ],
};

const CHEQUEO_EN: RepertorioFamilia = {
  sinNombre: [
    'Loud and clear.',
    'I\'m here, I can hear you.',
    'Yes, I hear you.',
    'Still here.',
    'I can hear you just fine.',
    'Right here. Go ahead.',
  ],
};

const OCASION_ES: RepertorioFamilia = {
  sinNombre: [
    '¡Igualmente, muchas felicidades!',
    'Gracias, igualmente.',
    '¡Igualmente! Qué detalle.',
    'Muchas gracias, igualmente.',
    'Igualmente, de corazón.',
    'Gracias. Igualmente para ti.',
  ],
};

const OCASION_EN: RepertorioFamilia = {
  sinNombre: [
    'Thank you, and the same to you!',
    'Thank you! Same to you.',
    'That\'s kind of you. Same to you!',
    'I appreciate that. Same to you!',
    'Thank you. Wishing you the same.',
    'Same to you, and thank you!',
  ],
};

const TABLA: Record<Familia, Record<Idioma, RepertorioFamilia>> = {
  saludo: { es: SALUDO_ES, en: SALUDO_EN },
  despedida: { es: DESPEDIDA_ES, en: DESPEDIDA_EN },
  agradecimiento: { es: GRACIAS_ES, en: GRACIAS_EN },
  apertura: { es: APERTURA_ES, en: APERTURA_EN },
  buenosDeseos: { es: DESEOS_ES, en: DESEOS_EN },
  respuestaGracias: { es: NADA_ES, en: NADA_EN },
  felicitacion: { es: FELIZ_ES, en: FELIZ_EN },
  disculpa: { es: DISCULPA_ES, en: DISCULPA_EN },
  chequeo: { es: CHEQUEO_ES, en: CHEQUEO_EN },
  deseoOcasion: { es: OCASION_ES, en: OCASION_EN },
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

/** Plantillas en inglés, para la cerca de voz nativa. */
export function plantillasIngles(): string[] {
  const out: string[] = [];
  for (const familia of Object.keys(TABLA) as Familia[]) {
    const r = TABLA[familia].en;
    out.push(...r.sinNombre);
    if (r.conNombre) out.push(...r.conNombre);
  }
  return out;
}
