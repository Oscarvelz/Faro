/**
 * 1.3.609 · EL ACUSE SIN ACCIÓN (idea de Oscar, 2026-12-04).
 * «ok», «dale», «gracias», «chale», «me lleva»… no son preguntas:
 * son acuses. Una lista cerrada los atrapa ANTES del oído, para que
 * el oído nunca adivine una familia sobre una muletilla. El «dale»
 * que confirma una propuesta (con acción) no pasa por aquí: lo
 * contestan antes los diálogos que esperan respuesta.
 * Y las muletillas pegadas al borde de una pregunta («ok, ¿cuánto
 * gasté…?», «…gracias») se recortan antes de dársela al oído.
 */
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const GRACIAS = ["gracias", "muchas gracias", "mil gracias", "grax", "graciass", "thanks", "thank you", "thx", "ty", "thank u", "thanks a lot"];
const FRUSTRA = ["chale", "me lleva", "me lleva la", "ni modo", "ufff", "uff", "ugh", "chin", "rayos", "dang", "damn", "ay no", "que mal"];
const OK = ["ok", "okay", "oki", "okis", "okey", "okk", "k", "dale", "va", "vale", "bueno", "bien", "listo", "perfecto", "genial", "excelente", "entendido", "ya", "ah ok", "ah", "aja", "si", "sip", "good", "great", "awesome", "cool", "nice", "got it", "alright", "all right", "sounds good", "perfect", "fine", "sure", "yes", "yep", "yeah"];
const TODAS = [...GRACIAS, ...FRUSTRA, ...OK].sort((a, b) => b.length - a.length);
const alt = TODAS.map((w) => w.replace(/ /g, "\\s+")).join("|");
const SOLO = new RegExp(`^(?:(?:${alt})(?:[\\s,.;!¡]+|$))+$`);
const ORILLA_I = new RegExp(`^(?:(?:${alt})[\\s]*[,.;!¡]+\\s*)+`);
const ORILLA_F = new RegExp(`([,.;!?])\\s*((?:(?:${alt})[\\s,.!]*)+)$`);

function limpio(t: string) {
  return fold(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ").replace(/\s+/g, " ").trim();
}

export type Acuse = "gracias" | "frustracion" | "ok";

/* ESCUDRIÑIO · FRENTE F (2026-12-04): el acuse también es trato —
 * su línea gana repertorio: tres formas por clase e idioma,
 * turnadas por la caja con el índice de la sesión, para que un
 * «gracias» no reciba siempre la misma palabra. La clase «ok»
 * sigue en silencio: no lleva línea. */
const ACUSE_LINES: Record<Exclude<Acuse, "ok">, { es: string[]; en: string[] }> = {
  gracias: {
    es: ["Con gusto.", "De nada.", "A la orden."],
    en: ["You're welcome.", "Any time.", "Glad to help."],
  },
  frustracion: {
    es: ["Aquí sigo, cuando quieras lo revisamos.", "Te oigo. Cuando quieras, lo revisamos juntos.", "Aquí estoy — lo retomamos cuando quieras."],
    en: ["I'm here whenever you want to go over it.", "I hear you. Whenever you're ready, we'll go over it together.", "I'm right here — we'll pick it up whenever you want."],
  },
};

export function acuseLine(kind: Acuse, lang: "es" | "en", variant = 0): string | null {
  if (kind === "ok") return null;
  const forms = ACUSE_LINES[kind][lang];
  return forms[Math.abs(variant) % forms.length];
}

/** El mensaje entero es un acuse (sin pregunta dentro). */
export function acuseSolo(texto: string): Acuse | null {
  const t = limpio(texto).replace(/[!.¡]+$/g, "").trim();
  if (!t || /\?|¿|\d/.test(t)) return null;
  if (!SOLO.test(t + " ")) return null;
  if (GRACIAS.some((w) => new RegExp(`(^|\\s)${w.replace(/ /g, "\\s+")}($|[\\s,.!])`).test(t))) return "gracias";
  if (FRUSTRA.some((w) => new RegExp(`(^|\\s)${w.replace(/ /g, "\\s+")}($|[\\s,.!])`).test(t))) return "frustracion";
  return "ok";
}

/** Recorta las muletillas del borde (separadas por coma o punto); la pregunta queda intacta. */
export function sinMuletillas(texto: string): string {
  const raw = texto.trim();
  const f = fold(raw);
  let ini = 0, fin = raw.length;
  const mi = f.match(ORILLA_I);
  if (mi) ini = mi[0].length;
  const mf = f.slice(ini).match(ORILLA_F);
  if (mf && mf.index !== undefined) fin = ini + mf.index + (mf[1] === "?" ? 1 : 0);
  const out = raw.slice(ini, fin).trim();
  return out.length >= 3 ? out : raw;
}
