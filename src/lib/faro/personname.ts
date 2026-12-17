/**
 * Pieza 0 — El nombre propio (1.3.363; mapa §19.5, brief
 * BRIEF-PIEZA-0-NOMBRE.md). El nombre que la persona escribió para sí
 * misma en su cuenta, y los ÚNICOS modos de gastarlo.
 *
 * El lector: un solo sitio decide qué cuenta como nombre elegido.
 * - Lo que la persona escribió (el `name`/`full_name` de la cuenta, aquí
 *   `given`) es el nombre.
 * - El correo NUNCA es un nombre: el registro de la cuenta cae al correo
 *   cuando el nombre se deja vacío (signUp manda `name || email`), así
 *   que un «nombre» idéntico al correo es el repuesto, no una elección —
 *   se lee como «sin nombre». El correo sigue valiendo como identificador
 *   en el pliegue Cuenta, que es otra cosa.
 * - Sin nombre, Faro habla exactamente como siempre: cada ayudante de
 *   abajo devuelve el texto intacto cuando el nombre es null.
 *
 * Los umbrales (lista cerrada, P4): el nombre entra SOLO por las
 * funciones de este módulo, y este módulo solo lo gastan la apertura del
 * Asesor (addressHeadline) y la pregunta de la lista de espera
 * (waitQuestion). Ni una respuesta de Preguntar, ni una cifra, ni un
 * aviso de vencimiento lo interpolan jamás: el Reading mismo no conoce
 * el nombre — se antepone al presentarlo, no al componerlo.
 *
 * AMPLIACIÓN DE LA LISTA (1.3.535, fallo de Oscar del 2026-11-29): la
 * lista crece con dos asientos, y solo dos: el saludo al abrir Preguntar
 * (greeting.ts lo compone con el nombre ya leído, una vez por tramo del
 * día) y la presentación de «¿Qué puede hacer el asesor?» (su intro,
 * antepuesta al presentarla en ask-box, por la misma addressHeadline).
 * La regla que manda, en su palabra: la persona debe querer leer su
 * nombre, no odiar leerlo — el nombre se gasta donde una persona lo
 * diría, jamás como muletilla. Las respuestas de Preguntar, las cifras
 * y los avisos siguen fuera de la lista.
 *
 * AMPLIACIÓN 1.3.537 (fallo de Oscar del 2026-11-29): un asiento más —
 * la respuesta al llamado: cuando la persona escribe solo el nombre
 * del Asesor y lo envía, la caja compone la respuesta con el nombre de
 * la persona («¿Sí, María?»; o el saludo del tramo con su oferta,
 * cuando el saludo está pendiente). Es trato directo, como la
 * apertura y la espera; el motor solo oye el llamado, no compone el
 * nombre. (El nombre DEL ASESOR es otro nombre, con su propio módulo:
 * advisorname.ts.)
 *
 * AMPLIACIÓN 1.3.902 (fallo de Oscar del 2026-12-17): dos asientos
 * más, y la forma se precisa. El PRIMER saludo de la conversación —
 * la respuesta al saludo de la persona, o el saludo que abre la
 * respuesta a su primera pregunta con saludo — lleva el nombre
 * tejido DENTRO del saludo, con la admiración que le da energía:
 * «¡Buenos días, Oscar! ¿En qué te ayudo?». Y la PRIMERA despedida
 * de la conversación lo lleva tejido en voz baja: «Hasta luego,
 * Oscar.». Una vez por conversación y por clase: el nombre se gasta
 * donde una persona lo diría, jamás como muletilla — el segundo
 * saludo de la misma conversación ya no lo lleva. El tejido lo hace
 * la caja al presentar, con las funciones cerradas de social.ts
 * (weaveGreetingName / weaveFarewellName), que reciben el nombre ya
 * leído por chosenNameOf: el motor sigue sin conocer el nombre y
 * ningún veredicto suyo cambia. La misma forma manda en el saludo
 * de apertura (greeting.ts) y en el llamado con saludo pendiente
 * (greetCallLine): nombre dentro del saludo, con admiración.
 *
 * El nombre vive en la cuenta, nunca en el libro (cerca 5): este módulo
 * no lee ni escribe ningún LedgerState, y renombrar no reescribe nada
 * ya guardado (cerca 4) porque nada guardado lo contiene.
 */

/** La marca de «ya se preguntó», por cuenta y aparato (precedente: la
 *  oferta de huella de 1.3.257 — el hecho de haber preguntado sobrevive
 *  a cerrar sesión en este aparato, para no preguntar dos veces). */
export const NAME_ASK_KEY = (uid: string): string => `faro-name-asked.${uid}`;

export type NameCarrier = {
  /** El nombre tal como quedó en la cuenta, sin el repuesto del correo. */
  given?: string | null;
  /** El nombre del registro recordado (puede ser el correo-repuesto). */
  name?: string | null;
  email?: string | null;
};

/** El nombre elegido por la persona, o null si nunca escribió uno. */
export function chosenNameOf(u: NameCarrier | null | undefined): string | null {
  if (!u) return null;
  const email = (u.email ?? "").trim().toLowerCase();
  const clean = (v: string | null | undefined): string | null => {
    const s = (v ?? "").trim();
    if (!s) return null;
    if (email && s.toLowerCase() === email) return null; // el repuesto no es una elección
    return s;
  };
  return clean(u.given) ?? clean(u.name);
}

/**
 * La apertura del Asesor, cuando se dirige a la persona: el nombre va
 * delante, una vez, y la frase sigue en minúscula como continuación
 * («María, este mes cerraste debiendo menos.»). Sin nombre, la frase
 * vuelve intacta, palabra por palabra.
 */
export function addressHeadline(headline: string, name: string | null): string {
  if (!name || !headline) return headline;
  // El «I» inglés es pronombre, no mayúscula de apertura: no se baja
  // («Oscar, I read your book», nunca «Oscar, i read…») — 1.3.535.
  if (/^I[\s']/.test(headline)) return `${name}, ${headline}`;
  const first = headline.charAt(0);
  const lowered = /[A-ZÁÉÍÓÚÑ]/.test(first) ? first.toLowerCase() + headline.slice(1) : headline;
  return `${name}, ${lowered}`;
}

/**
 * La pregunta única de la lista de espera al vencer el plazo, cuando la
 * superficie se dirige a la persona: «María, ¿todavía lo quieres?».
 * Sin nombre, la pregunta de siempre, intacta.
 */
export function waitQuestion(lang: "es" | "en", name: string | null): string {
  if (!name) return lang === "en" ? "Do you still want it?" : "¿Todavía lo quieres?";
  return lang === "en" ? `${name}, do you still want it?` : `${name}, ¿todavía lo quieres?`;
}

/**
 * AMPLIACIÓN 1.3.544 (fallo de Oscar, 2026-12-01): un asiento más de
 * la lista cerrada — la cara del que pregunta en el territorio del
 * espejo. Cuando la persona pregunta «¿quién soy yo?» o «¿cómo me
 * llamo?», la respuesta se compone desde su cuenta: el motor marca
 * la pregunta (whoami) sin tocar el nombre, y la caja la presenta
 * con esta línea. Las dos caras del espejo no se mezclan: la del
 * Asesor se contesta desde su identidad (advisorname.ts y el bloque
 * del espejo de ask2); esta, desde la cuenta y el registro. Sin
 * nombre elegido, la caja deja el veredicto del motor, que trae su
 * razón y la invitación a darlo.
 */
export function whoamiLine(lang: "es" | "en", name: string | null, variant = 0): string | null {
  if (!name) return null;
  /* ESCUDRIÑIO · FRENTE F (2026-12-04): el dato es fijo (el nombre
   * de la cuenta), la forma de decirlo gana repertorio — tres
   * formas por idioma, turnadas por la caja; las tres nombran el
   * nombre y su fuente (la cuenta y el registro). */
  const forms = lang === "en"
    ? [
        `You're ${name} — that's the name on your account, and it's how I know you: by your name and by your record, the things you've told me about yourself and your people.`,
        `Your name is ${name}: it's the one on your account, and the one your record carries — what you've told me about yourself and your people.`,
        `I know you as ${name} — the name on your account. Your record, what you've shared about yourself and your people, is how I place you.`,
      ]
    : [
        `Eres ${name}: es el nombre de tu cuenta, y así te reconozco — por tu nombre y por tu registro, lo que me has contado de ti y de tu gente.`,
        `Te llamas ${name}: es el nombre de tu cuenta, y el que trae tu registro — lo que me has contado de ti y de tu gente.`,
        `Te reconozco como ${name} — el nombre de tu cuenta. Tu registro, lo que me has compartido de ti y de tu gente, es como te ubico.`,
      ];
  return forms[Math.abs(variant) % forms.length];
}
