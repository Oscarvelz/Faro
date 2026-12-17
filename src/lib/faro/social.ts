/**
 * FARO — EL ESPACIO SOCIAL DEL TRATO VIVO (Escudriñio, Frentes C y
 * F, 2026-12-04). Los saludos, las despedidas y el plural inclusivo
 * no son preguntas de dinero: son trato, y el trato tiene su propio
 * espacio, con repertorio. Cada entrada frecuente tiene VARIAS
 * formas válidas y la elección se turna con el índice que la caja
 * enhebra (callIndex): la misma entrada no suena dos veces seguidas
 * con la misma forma, porque la caja avanza el índice tras cada
 * respuesta social. El dato no vive aquí — aquí vive solo la forma
 * de saludar, despedirse y acompañar.
 *
 * El plural inclusivo (anexo de Oscar, 2026-12-03): «¿cómo
 * estamos?», «¿cómo andamos?» — la referencia se resuelve a la
 * persona que pregunta, y el Asesor puede contestar en esa misma
 * forma: muy en confianza, no muy serio, pero también muy cálido.
 *
 * Las gracias a solas NO viven aquí: por fallo asentado (ola 479 y
 * el acuse de la 1.3.609) son el turno nulo del hilo — el motor
 * calla y la caja acusa con «Con gusto.» sin tocar el marco.
 */
import { foldQ } from "./lexicon.ts";

export type SocialKind =
  | "hola" | "dias" | "tardes" | "noches" | "buenas" | "quetal" | "estamos" | "despedida"
  /* OLA 831 (Integración 2, acta 728-B eje 14): las brechas
   * verdaderas del repertorio. La celebración, las fiestas con
   * nombre, la disculpa a solas y el «cuídate» caían en silencio:
   * trato entero sin casa. Las gracias siguen fuera por doctrina
   * (ola 479). Todo a solas y cerrado: una fiesta con cifras o un
   * «perdón, eran 300» no es trato, es el libro o la corrección. */
  | "celebracion" | "cumple" | "navidad" | "anonuevo" | "disculpa" | "cuidate";

/** Las palabras del libro que la onda de un edit nunca reclama
 * (ola 619): ver la nota en socialKindOf. */
const BOOK_WORDS_NO_FUZZY = new Set(["saldo", "saldos", "queda", "bolsa"]);

/** La clase de trato de un texto desnudo (sin puntuación, plegado),
 * o null si no es trato a solas. «¿Cómo estás?» y «how are you» ya
 * tienen su respuesta asentada en el espejo y no entran aquí. */
export function socialKindOf(bare: string, lang: "es" | "en"): SocialKind | null {
  const b = bare.trim().replace(/['’]/g, "");
  const exact = socialKindExact(b, lang);
  if (exact) return exact;
  /* LAS PALABRAS DEL LIBRO QUE LA ONDA NO TOCA (ola 619, la
   * re-verificación de la cacería contra la viva): la cerca de un
   * edit presume que ninguna pregunta de dinero cae dentro, y la
   * medición la desmiente en cuatro palabras — «saldo» y «saldos»
   * caen a un edit de «saludo», «queda» a dos sustituciones de
   * «buena» y «bolsa» a un edit de «hola». Dicha a solas, cada una
   * es una palabra del libro, nunca un saludo mal escrito: la onda
   * las deja pasar y decide el motor de dinero. Medido sobre 148
   * palabras del libro y 36 fragmentos en los dos idiomas: solo
   * estas cuatro caen. */
  if (BOOK_WORDS_NO_FUZZY.has(b)) return null;
  /* LA ONDA HOSTIL (la cerca de mutaciones): el saludo con una
   * letra caída o cambiada sigue siendo el saludo — la puerta
   * exacta lo dejaba en silencio y la campaña lo acusa. La
   * tolerancia es de palabra: mismo número de palabras y cada
   * palabra igual o a una edición de distancia (las cortas,
   * exactas); el vocabulario es cerrado, y las cuatro palabras
   * del libro que sí caen dentro quedan guardadas arriba (619). */
  for (const [form, kind] of SOCIAL_FORMS[lang]) {
    if (typoClose(b, form)) return kind;
  }
  /* OLA 635 — LA FORMA REAL DEL TRATO (clase de los silencios de
   * social en el examen sellado, medida con variantes nuevas de la
   * forma): la gente alarga las letras al saludar («holaaa»,
   * «heyyy»), le cuelga una partícula o el nombre de la app
   * («buenas tardes pues», «buenos dias faro», «good morning to
   * you», «como vamos hoy») y compone dos tratos en un turno
   * («bueno, me voy, hasta mañana», «ok, I'm off, see you
   * tomorrow», «¿qué tal, cómo estamos hoy?»). Tres lecturas más,
   * todas sobre vocabulario cerrado:
   * (1) EL ALARGUE: las letras repetidas se exprimen (3+ a una, y
   *     si no alcanza, 2+ a una: «heyy» = «hey») y el resultado
   *     pasa por la misma guarda de la 619, para que «saldoo» no
   *     se vuelva «saludo». El exprimido solo se intenta cuando
   *     la forma cruda ya falló: «hello» nunca llega aquí.
   * (2) LA PARTÍCULA FINAL: un solo token de la lista (y el «to
   *     you» inglés) se retira y se reintenta la cadena entera.
   *     En español la lista trae «puse» además de «pues»: la
   *     reparación de erratas del motor lee la partícula como el
   *     verbo («buenas tardes pues» llega «buenas tardes puse»),
   *     y es esa forma reparada la que aquí se encuentra.
   * (3) EL COMPUESTO: si el texto TERMINA en una forma social y
   *     lo de antes, quitadas las muletillas de la lista, es otra
   *     forma social o nada, manda la forma del final — el
   *     último trato es el que queda sonando. Una pregunta de
   *     dinero no descompone así: su cabeza no es forma ni
   *     muletilla, y queda fuera. */
  const matchAny = (t: string): SocialKind | null => {
    const e = socialKindExact(t, lang);
    if (e) return e;
    for (const [form, kind] of SOCIAL_FORMS[lang]) {
      if (typoClose(t, form)) return kind;
    }
    for (const sq of [t.replace(/([a-z])\1{2,}/g, "$1"), t.replace(/([a-z])\1+/g, "$1")]) {
      if (sq === t || BOOK_WORDS_NO_FUZZY.has(sq)) continue;
      const se = socialKindExact(sq, lang);
      if (se) return se;
      for (const [form, kind] of SOCIAL_FORMS[lang]) {
        if (typoClose(sq, form)) return kind;
      }
    }
    return null;
  };
  const m0 = matchAny(b);
  if (m0) return m0;
  const stripTail = (t: string): string | null => {
    if (lang === "en" && t.endsWith(" to you")) return t.slice(0, -7);
    const parts = t.split(/\s+/);
    const last = parts[parts.length - 1];
    const tails = lang === "es" ? ["pues", "puse", "faro", "hoy"] : ["faro", "today"];
    if (parts.length > 1 && tails.includes(last)) return parts.slice(0, -1).join(" ");
    return null;
  };
  const stripped = stripTail(b);
  if (stripped) {
    const m = matchAny(stripped);
    if (m) return m;
  }  const FILLER = new Set(["bueno", "ok", "oye", "hey", "so", "well", "pues", "puse", "y", "and"]);
  const formsByLen = [...SOCIAL_FORMS[lang]].sort((x, y) => y[0].length - x[0].length);
  for (const cand of [b, stripped]) {
    if (!cand) continue;
    for (const [form, kind] of formsByLen) {
      if (!cand.endsWith(" " + form)) continue;
      const head = cand.slice(0, cand.length - form.length - 1).split(/\s+/).filter((w) => !FILLER.has(w)).join(" ");
      if (head === "" || socialKindExact(head, lang)) return kind;
    }
  }
  return null;
}

const SOCIAL_FORMS: Record<"es" | "en", [string, SocialKind][]> = {
  es: [
    ["hola", "hola"], ["holaa", "hola"], ["ola", "hola"],
    ["buenos dias", "dias"], ["buen dia", "dias"],
    ["buenas tardes", "tardes"], ["buenas noches", "noches"],
    ["buenas", "buenas"], ["buena", "buenas"], ["muy buenas", "buenas"], ["buenas buenas", "buenas"],
    ["hola buenas", "hola"], ["saludos", "hola"], ["saludo", "hola"],
    ["quiubo", "quetal"],
    ["que tal", "quetal"], ["que tal todo", "quetal"], ["como va todo", "quetal"],
    ["como estamos", "estamos"], ["como andamos", "estamos"], ["que tal estamos", "estamos"], ["como vamos", "estamos"],
    ["adios", "despedida"], ["hasta luego", "despedida"], ["nos vemos", "despedida"], ["chao", "despedida"],
    ["chau", "despedida"], ["hasta manana", "despedida"], ["hasta pronto", "despedida"], ["me voy", "despedida"],
    ["felicitaciones", "celebracion"], ["felicidades", "celebracion"], ["enhorabuena", "celebracion"],
    ["feliz cumpleanos", "cumple"], ["feliz cumple", "cumple"],
    ["feliz navidad", "navidad"], ["felices fiestas", "navidad"],
    ["feliz ano nuevo", "anonuevo"], ["feliz ano", "anonuevo"],
    ["perdon", "disculpa"], ["disculpa", "disculpa"], ["disculpame", "disculpa"],
    ["lo siento", "disculpa"], ["perdoname", "disculpa"], ["con permiso", "disculpa"],
    ["cuidate", "cuidate"], ["cuidate mucho", "cuidate"], ["que estes bien", "cuidate"],
  ],
  en: [
    ["hello", "hola"], ["hi", "hola"], ["hey", "hola"], ["hello there", "hola"], ["hi there", "hola"], ["hey there", "hola"],
    ["good morning", "dias"], ["morning", "dias"], ["good afternoon", "tardes"], ["good evening", "noches"], ["good day", "dias"], ["greetings", "hola"],
    ["how are we", "estamos"], ["how are we doing", "estamos"], ["how is it going with us", "estamos"], ["how are we holding up", "estamos"],
    ["hows everything", "quetal"], ["how is everything", "quetal"], ["whats up", "quetal"], ["how is it all going", "quetal"],
    ["bye", "despedida"], ["goodbye", "despedida"], ["good bye", "despedida"], ["see you", "despedida"],
    ["see you later", "despedida"], ["see you soon", "despedida"], ["good night", "despedida"],
    ["see ya", "despedida"], ["see you tomorrow", "despedida"], ["im off", "despedida"],
    ["got to go", "despedida"], ["i have to go", "despedida"],
    ["congratulations", "celebracion"], ["congrats", "celebracion"], ["well done", "celebracion"],
    ["happy birthday", "cumple"],
    ["merry christmas", "navidad"], ["happy holidays", "navidad"],
    ["happy new year", "anonuevo"],
    ["sorry", "disculpa"], ["excuse me", "disculpa"], ["my bad", "disculpa"],
    ["im sorry", "disculpa"], ["pardon me", "disculpa"],
    ["take care", "cuidate"], ["take care of yourself", "cuidate"], ["stay safe", "cuidate"],
  ],
};

function typoClose(a: string, b: string): boolean {
  const aw = a.split(/\s+/), bw = b.split(/\s+/);
  if (aw.length !== bw.length) return false;
  for (let i = 0; i < aw.length; i++) {
    if (aw[i] === bw[i]) continue;
    if (bw[i].length < 4 || aw[i].length < 3) return false;
    if (!oneEdit(aw[i], bw[i])) return false;
  }
  return true;
}

function oneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    let d = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { d++; if (d > 2) return false; }
    return d >= 1 && d <= 2; // sustitución o transposición cuentan como la onda
  }
  const [s, l] = a.length < b.length ? [a, b] : [b, a];
  let i = 0, j = 0, skipped = false;
  while (i < s.length && j < l.length) {
    if (s[i] === l[j]) { i++; j++; }
    else if (!skipped) { skipped = true; j++; }
    else return false;
  }
  return true;
}

function socialKindExact(b: string, lang: "es" | "en"): SocialKind | null {
  if (lang === "es") {
    if (b === "hola" || b === "holaa" || b === "ola" || b === "saludos") return "hola";
    if (b === "buenos dias" || b === "buen dia") return "dias";
    if (b === "buenas tardes") return "tardes";
    if (b === "buenas noches") return "noches";
    if (b === "buenas" || b === "buena" || b === "muy buenas") return "buenas";
    if (b === "que tal" || b === "que tal todo" || b === "como va todo" || b === "quiubo") return "quetal";
    if (b === "como estamos" || b === "como andamos" || b === "que tal estamos" || b === "como vamos") return "estamos";
    if (b === "adios" || b === "hasta luego" || b === "nos vemos" || b === "chao" || b === "chau"
      || b === "hasta manana" || b === "hasta pronto" || b === "me voy" || b === "buenas noches gracias") return "despedida";
    return null;
  }
  if (b === "hello" || b === "hi" || b === "hey" || b === "hello there" || b === "hi there" || b === "hey there") return "hola";
  if (b === "good morning" || b === "morning" || b === "good day") return "dias";
  if (b === "good afternoon") return "tardes";
  if (b === "good evening") return "noches";
  if (b === "how are we" || b === "how are we doing" || b === "how is it going with us" || b === "how are we holding up") return "estamos";
  if (b === "hows everything" || b === "how is everything" || b === "whats up" || b === "how is it all going") return "quetal";
  if (b === "bye" || b === "goodbye" || b === "good bye" || b === "see you" || b === "see you later"
    || b === "see you soon" || b === "good night" || b === "got to go" || b === "i have to go"
    || b === "see ya" || b === "see you tomorrow" || b === "im off") return "despedida";
  return null;
}

const FORMS: Record<SocialKind, { es: string[]; en: string[] }> = {
  hola: {
    es: ["Hola. ¿En qué te ayudo?", "Hola, aquí estoy. ¿Qué necesitas?", "Hola. Dime, te escucho.", "Hola. Cuéntame, ¿qué necesitas?", "Hola, qué bueno que vienes. ¿En qué te ayudo?", "Hola. ¿Qué revisamos hoy?", "Hola. Aquí estoy para lo que necesites."],
    en: ["Hello. How can I help?", "Hello, I'm here. What do you need?", "Hello. Tell me, I'm listening.", "Hi there. What can I do for you?", "Hello, good to see you. How can I help?", "Hello. What shall we look at today?", "Hello. I'm here for whatever you need."],
  },
  dias: {
    es: ["Buenos días. ¿En qué te ayudo?", "Buenos días, aquí estoy. ¿Qué necesitas?", "Buenos días. Dime, te escucho.", "Buenos días. ¿Qué revisamos hoy?", "Buenos días, qué bueno verte. ¿En qué te ayudo?"],
    en: ["Good morning. How can I help?", "Good morning, I'm here. What do you need?", "Good morning. Tell me, I'm listening.", "Good morning. What shall we look at today?", "Good morning, good to see you. How can I help?"],
  },
  tardes: {
    es: ["Buenas tardes. ¿En qué te ayudo?", "Buenas tardes, aquí estoy. ¿Qué necesitas?", "Buenas tardes. Dime, te escucho.", "Buenas tardes. ¿Qué revisamos hoy?", "Buenas tardes, qué bueno verte. ¿En qué te ayudo?"],
    en: ["Good afternoon. How can I help?", "Good afternoon, I'm here. What do you need?", "Good afternoon. Tell me, I'm listening.", "Good afternoon. What shall we look at today?", "Good afternoon, good to see you. How can I help?"],
  },
  noches: {
    es: ["Buenas noches. ¿En qué te ayudo?", "Buenas noches, aquí estoy. ¿Qué necesitas?", "Buenas noches. Dime, te escucho.", "Buenas noches. ¿Qué revisamos antes de cerrar el día?", "Buenas noches, qué bueno verte. ¿En qué te ayudo?"],
    en: ["Good evening. How can I help?", "Good evening, I'm here. What do you need?", "Good evening. Tell me, I'm listening.", "Good evening. What shall we look at before the day ends?", "Good evening, good to see you. How can I help?"],
  },
  buenas: {
    es: ["Buenas. ¿En qué te ayudo?", "Buenas, aquí estoy. ¿Qué necesitas?", "Buenas. Dime, te escucho.", "Buenas. ¿Qué revisamos hoy?", "Buenas, qué bueno verte. ¿En qué te ayudo?"],
    en: ["Hi. How can I help?", "Hi, I'm here. What do you need?", "Hi. Tell me, I'm listening.", "Hi. What shall we look at today?", "Hi, good to see you. How can I help?"],
  },
  quetal: {
    es: ["Bien, aquí estoy. ¿En qué te ayudo?", "Todo en orden por aquí. ¿Qué necesitas?", "Muy bien. ¿En qué te ayudo?", "Bien, gracias. ¿Qué quieres saber?", "Todo bien por aquí. ¿Qué quieres revisar?"],
    en: ["Doing well, I'm here. How can I help?", "All good on this end. What do you need?", "Very well. How can I help?", "Well, thanks. What would you like to know?", "All good here. What would you like to look at?"],
  },
  estamos: {
    es: ["Aquí andamos, con tu libro abierto. ¿Qué quieres saber?", "Vamos bien: tu libro al día y yo listo. ¿En qué te ayudo?", "Aquí estamos, en confianza. Dime qué necesitas.", "Andamos bien. ¿Qué revisamos primero?", "Vamos bien, con el libro al día. ¿Qué quieres saber?"],
    en: ["We're doing fine — your book's open and I'm ready. What do you need?", "Here we are, nice and easy. What shall we look at?", "All good on this end. What's on your mind?", "We're in good shape. Where do we start?", "We're doing well, with the book up to date. What do you need?"],
  },
  despedida: {
    es: ["Hasta luego. Aquí sigo cuando vuelvas.", "Nos vemos. Tu libro queda tal como está, guardado.", "Adiós. Vuelve cuando quieras: aquí estoy.", "Hasta luego, cuídate.", "Hasta pronto. Aquí sigo.", "Nos vemos pronto. Cuídate."],
    en: ["See you later. I'll be here when you're back.", "Bye. Your book stays just as it is.", "Goodbye. Come back any time: I'm here.", "See you. Take care.", "See you soon. I'll be right here.", "Bye for now. Take care."],
  },
  celebracion: {
    es: ["Gracias. El mérito es de tu libro, que lo llevas tú. ¿En qué te ayudo?", "Gracias, de verdad. Aquí sigo, con tu libro abierto.", "Se agradece. Lo bueno de estos números lo pusiste tú.", "Gracias. Lo hacemos juntos, con tu libro. ¿En qué te ayudo?"],
    en: ["Thank you. The credit belongs to your book, and you keep it. How can I help?", "Thank you, truly. I'm right here, with your book open.", "Much appreciated. The good in these numbers is yours.", "Thank you. We do it together, with your book. How can I help?"],
  },
  cumple: {
    es: ["¡Feliz cumpleaños! Que sea un buen día. Tu libro puede esperar, o lo miramos juntos si quieres.", "¡Feliz cumpleaños! Aquí estoy para lo que necesites, hoy y siempre.", "¡Feliz cumpleaños! Que lo pases muy bien. Aquí estoy para lo que necesites."],
    en: ["Happy birthday! Have a good one. Your book can wait, or we can look at it together if you like.", "Happy birthday! I'm here for whatever you need, today and always.", "Happy birthday! Have a really good one. I'm here for whatever you need."],
  },
  navidad: {
    es: ["¡Feliz Navidad! Que pases unas buenas fiestas. Aquí sigo cuando me necesites.", "¡Feliz Navidad! Tu libro queda guardado y yo, listo.", "¡Feliz Navidad! Que la pases en calma, con los tuyos. Aquí sigo."],
    en: ["Merry Christmas! Have a good holiday. I'll be here when you need me.", "Merry Christmas! Your book is safe and I'm ready.", "Merry Christmas! May it be a calm one, with your people. I'm here."],
  },
  anonuevo: {
    es: ["¡Feliz año nuevo! Un año más de libro, y lo contamos juntos.", "¡Feliz año nuevo! Que el que viene te trate bien; yo llevo la cuenta contigo.", "¡Feliz año nuevo! Empezamos el año con tu libro en orden."],
    en: ["Happy New Year! One more year of book, and we'll count it together.", "Happy New Year! May the new one treat you well; I'll keep the count with you.", "Happy New Year! We start the year with your book in order."],
  },
  disculpa: {
    es: ["No hay nada que disculpar. Dime, te escucho.", "Tranquilo, aquí no se rompe nada. ¿Qué necesitas?", "Sin problema. Seguimos donde íbamos.", "Para nada. Dime, te escucho."],
    en: ["Nothing to apologize for. Tell me, I'm listening.", "No worries, nothing breaks here. What do you need?", "All good. Let's pick up where we were.", "Not at all. Tell me, I'm listening."],
  },
  cuidate: {
    es: ["Tú también. Aquí sigo cuando vuelvas.", "Igualmente. Tu libro queda guardado.", "Tú también, de verdad. Nos vemos.", "Cuídate tú también. Aquí estoy."],
    en: ["You too. I'll be here when you're back.", "Likewise. Your book stays safe.", "You too, truly. See you soon.", "You take care too. I'm here."],
  },
};

/** La forma del turno: el repertorio de la clase, turnado por el
 * índice de la caja. Todas las formas de una lista son distintas:
 * con el índice avanzando de uno en uno, la misma entrada jamás
 * suena dos veces seguidas con la misma forma (regla del Frente
 * F). */
export function socialLine(lang: "es" | "en", kind: SocialKind, variant: number): string {
  const list = FORMS[kind][lang];
  const i = ((variant % list.length) + list.length) % list.length;
  return list[i];
}

/* OLA 902 (fallo de Oscar, 2026-12-17): EL NOMBRE TEJIDO EN EL
 * TRATO. El primer saludo de la conversación y la primera despedida
 * llevan el nombre de la persona DENTRO del saludo, con la energía
 * de la admiración en el saludo: «¡Buenos días, Oscar! ¿En qué te
 * ayudo?», «Hasta luego, Oscar. Aquí sigo cuando vuelvas.». El
 * tejido lo hace la caja AL PRESENTAR (la lista cerrada de
 * personname.ts crece con estos dos asientos): el motor no conoce
 * el nombre y sus veredictos no cambian. Estas funciones reciben el
 * nombre ya leído y devuelven la línea tejida, o null si la línea
 * no abre con una cabeza de la lista cerrada o no hay nombre.
 * La cabeza manda en su forma: lo que sigue a la cabeza («, aquí
 * estoy», «, qué bueno que vienes») pasa a ser su propia frase tras
 * el nombre, con su mayúscula. */
const GREET_HEADS: Record<"es" | "en", string[]> = {
  es: ["Buenos días", "Buenas tardes", "Buenas noches", "Buenas", "Hola"],
  en: ["Good morning", "Good afternoon", "Good evening", "Hello", "Hi there", "Hi"],
};
const FAREWELL_HEADS: Record<"es" | "en", string[]> = {
  es: ["Hasta luego", "Hasta pronto", "Nos vemos pronto", "Nos vemos", "Adiós"],
  en: ["See you later", "See you soon", "Goodbye", "Bye for now", "See you", "Bye"],
};

function weaveHead(line: string, name: string | null, lang: "es" | "en", heads: string[], exclaim: boolean): string | null {
  if (!name) return null;
  const cut = line.indexOf(". ");
  const seg = cut < 0 ? line.replace(/\.$/, "") : line.slice(0, cut);
  const rest = cut < 0 ? "" : line.slice(cut + 2);
  for (const head of heads) {
    if (seg !== head && !seg.startsWith(head + ", ")) continue;
    const tail = seg === head ? "" : seg.slice(head.length + 2);
    const tailSentence = tail ? tail.charAt(0).toUpperCase() + tail.slice(1) + "." : "";
    const open = exclaim && lang === "es" ? "¡" : "";
    const close = exclaim ? "!" : ".";
    return open + head + ", " + name + close + (tailSentence ? " " + tailSentence : "") + (rest ? " " + rest : "");
  }
  return null;
}

/** El saludo con el nombre tejido y su admiración: sirve para la
 * respuesta social al saludo y para el prefijo de saludo que abre
 * la respuesta a una pregunta («Buenas noches.» + la respuesta). */
export function weaveGreetingName(line: string, name: string | null, lang: "es" | "en"): string | null {
  return weaveHead(line, name, lang, GREET_HEADS[lang], true);
}

/** La despedida con el nombre tejido, sin admiración: la despedida
 * se dice en voz baja. */
export function weaveFarewellName(line: string, name: string | null, lang: "es" | "en"): string | null {
  return weaveHead(line, name, lang, FAREWELL_HEADS[lang], false);
}

/** El saludo que ABRE una pregunta («Buenas noches, ¿cuánto me
 * queda?»): devuelve la media línea del saludo para anteponerla a
 * la respuesta, o null si el texto no abre con saludo o no sigue
 * una pregunta tras él. El saludo manda en su forma: quien dice
 * buenas noches recibe buenas noches. */
export function greetingPrefixOf(raw: string): string | null {
  const f = foldQ(raw);
  const m = f.match(/^\s*[¡¿]?\s*(buenas noches|buenos dias|buenas tardes|buenas|hola|good morning|good afternoon|good evening|hello|hi|hey)\b[,!.\s]+(.+)$/);
  if (!m) return null;
  const rest = m[2].trim();
  if (rest.length < 6) return null;
  const g = m[1];
  const line = g === "buenas noches" ? "Buenas noches."
    : g === "buenos dias" ? "Buenos días."
    : g === "buenas tardes" ? "Buenas tardes."
    : g === "buenas" ? "Buenas."
    : g === "good morning" ? "Good morning."
    : g === "good afternoon" ? "Good afternoon."
    : g === "good evening" ? "Good evening."
    : g === "hola" ? "Hola."
    : "Hello.";
  return line;
}
