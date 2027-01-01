import { takeTurn } from "@/lib/faro/turns";
/**
 * ask-box.tsx — la caja de Preguntar al Asesor (Captura Inteligente,
 * mapa F8; Ola 5a, 1.3.345). Vive en la pantalla del Asesor, no en una
 * pestaña nueva: una caja de pregunta, los chips que enseñan lo que el
 * Asesor sí sabe, y la tarjeta de respuesta con la anatomía del mapa —
 * veredicto en el registro del usuario, el efecto en 2–3 piezas, qué se
 * rompería, y «Registrarlo», que deja el gasto preguntado en la BANDEJA
 * (guardar sigue pasando por la mesa de siempre; la respuesta nunca
 * guarda ni mueve dinero).
 *
 * 1.3.351 (Oscar): la caja vuelve DEBAJO de las Palabras claras — primero
 * el consejo general, después la pregunta — y su envoltorio sube al
 * material del héroe del Coach (el resplandor del acento, el medallón):
 * la capacidad no se toca; lo que sube es el marco.
 *
 * Lo que no sabe, lo dice: «Eso todavía no lo sé responder. Esto sí:»
 * con los chips. Y un gasto sin monto no se adivina: la tarjeta pide el
 * dato con chips de montos.
 *
 * 1.3.348 (Oscar): la caja CRECE con lo que se escribe — como en
 * Cadence — para ver la pregunta entera, y al preguntar se CONTRAE:
 * el texto se va y la pregunta queda viviendo en «asked» y en la
 * respuesta. Enter pregunta; Mayús+Enter parte la línea.
 *
 * 1.3.353 (Oscar): «asked» ahora también SE VE — la pregunta hecha vive
 * en su propia tarjeta sobre la respuesta, aunque la caja ya se haya
 * vaciado, para que la respuesta nunca quede sin su contexto; cada
 * pregunta nueva reemplaza la tarjeta, sin historia.
 *
 * 1.3.355 (LA FUSIÓN, decisión de Oscar): la caja pregunta al BANCO
 * (ask2.ts — la rama del banco del Asesor como columna, con el motor de
 * la 5a intacto dentro como delegado). Los chips son las preguntas
 * canónicas del banco. Dos injertos de la candidata viven aquí: la
 * PREGUNTA DE VUELTA rendida — cuando un escenario («si sacara $20…»)
 * se puede sacar de varias cuentas, la tarjeta pregunta de cuál, con
 * chips que traen la cuenta y su libre, y el toque recalcula clavado en
 * esa cuenta — y la PUERTA de «Faro mismo»: la respuesta que nombra una
 * función con tema enrutado (askmap.FUNCTION_TOPIC) lleva su «Ir allí»
 * por la vía del Manual.
 *
 * 1.3.369 (PREGUNTAS PREDETERMINADAS — el conflicto de Oscar): la fila
 * «A la mano» vive SIEMPRE en la caja, también tras una respuesta — la
 * fija del sistema («¿Qué puede hacer el asesor?», cuya respuesta se
 * genera del banco en el momento) y las preguntas que la persona guardó, EN SU
 * ORDEN. El engranaje de la cabecera (con su asiento, Ritmo) lleva al
 * pliegue de Ajustes donde la lista se administra.
 *
 * 1.3.373 (Oscar, 2026-11-21 19:42): dos correcciones sobre la .371 en
 * su teléfono — la descripción de la fija se presenta en GRUPOS con
 * renglón propio (la prosa cosida con punto y coma se leía como texto
 * suelto), y la tarjeta de la pregunta es un botón: tocarla CIERRA la
 * respuesta y las preguntas sugeridas del banco reaparecen.
 *
 * 1.3.456 · LA CAJA OBEDECE (cuatro fallos de Oscar en su teléfono):
 * (1) EL LAPICITO — la tarjeta de lo dicho lleva un lápiz en su
 * esquina inferior derecha que devuelve el texto a la caja para
 * reeditarlo sin reescribirlo. (2) LO DICHO QUEDA ARRIBA TAMBIÉN EN
 * LAS ÓRDENES — la tarjeta se presenta con la misma forma cuando lo
 * abierto es un relato, un programa, una orden o una creación, no
 * solo con una respuesta: la condición de la tarjeta nombra los
 * cuatro flujos (antes pedía result o caps, y lo dicho desaparecía).
 * (3) EL ECO CON SUS LÍNEAS — los ecos nacen con un renglón por cosa
 * (buildEcho une con «\n») y la presentación los aplanaba: el CSS de
 * la tarjeta conserva ahora los saltos con los que el texto nace
 * (white-space: pre-line en .ask-verdict y .ask-note). (4) LAS
 * ACCIONES PROMETIDAS SE VEN — las puertas que el banco emite y cuyo
 * tema no estaba en FUNCTION_TOPIC se descartaban en silencio; el
 * mapa las registra (askmap.ts) y captura456 cerca que todo target
 * emitido resuelva a un tema con ruta.
 */
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Compass, CreditCard, Flag, History, Hourglass, LogIn, LogOut, Mic, PiggyBank, Scale, Send, Settings, Shield, Sunrise, ThumbsDown, ThumbsUp, Wallet, X } from "lucide-react";
import { answerBankQuestion, preparaRespuesta, answerFollowUp, bankChips, classifyBankQuestion, convoAfterFollowUp, convoTurnoMuerto, type AskFrame, type BankResult, type ConvoFrame } from "@/lib/faro/ask2";
import { alPreguntar, aplicarTurno, esAfirmacion, esCancelacion, esNegacion, registrarActoDeTarjeta, sesionVacia, type SesionHilo } from "@/lib/faro/libreta";
import { pedirCabezas } from "@/lib/faro/cabezas-carga";
import { conOidos } from "@/lib/faro/oidos-limpios.js";
import { appendEntry, askRecordOf, entryDateLabel, entryFromResult, latestOfKey } from "@/lib/faro/askrecord";
import type { AskEntry } from "@/lib/faro/types";
import { AskRecordPage } from "./ask-record";
import { parsePrograma, parseRelato, parseRelatoRespuesta, programaCadenceText, type ProgramaDraft, type ProgramaResult, type RelatoDraft, type RelatoResult } from "@/lib/faro/relato";
import { esRefinamientoOrden, parseOrden, parseOrdenRespuesta, type OrdenDraft, type OrdenResult } from "@/lib/faro/orden";
import { applyOrdenDraft } from "@/lib/faro/orden-settle";
import { crearDesdeRelato, crearInicio, crearRespuesta, type CrearPropuesta, type CrearStep } from "@/lib/faro/crear";
import { applyCrearDraft, locatePendingLine, rawNameFor } from "@/lib/faro/crear-settle";
import { settleProgramaDrafts } from "@/lib/faro/programa-settle";
import { settleRelatoDrafts } from "@/lib/faro/relato-settle";
import { formatMoney } from "@/lib/faro/money";
import { BankFigureView } from "./bank-figure";
import { analizarEntrega, type AnalisisEntrega } from "@/lib/faro/expediente/mapa-entrega";
import { ajustarPlan, planExpediente, type PlanExpediente } from "@/lib/faro/expediente/canon";
import type { ExportScope } from "@/lib/faro/export-docs";
import { ExpedienteCard } from "./expediente-card";
import { aliasIn, askPatternsOf, forgetAlias, learnAlias, touchAlias } from "@/lib/faro/asklearn";
import { foldQ } from "@/lib/faro/lexicon";
import { askPresetsOf, addAskPreset, capabilitiesText, FIXED_PRESET_Q, nextAskEntry, suggestionTrio } from "@/lib/faro/askpresets";
import { FUNCTION_TOPIC, FARO_FUNCTION_MAP } from "@/lib/faro/askmap";
import { MANUAL_TOPICS } from "@/lib/manual/topics";
import { addDrafts, findDup, validateDraft } from "@/lib/faro/drafts";
import type { Draft } from "@/lib/faro/types";
import { uid } from "@/lib/faro/money";
import type { ParseCtx } from "@/lib/faro/textparse";
import { findTopic } from "@/lib/manual/topics";
import { Hint } from "./hint";
import { acuseLine, acuseSolo } from "@/lib/faro/acuse";
import { importToast } from "./bank-dock";
import { useFaro } from "./provider";
import { useFaroUser } from "@/spa/gates";
import { addressHeadline, chosenNameOf, whoamiLine } from "@/lib/faro/personname";
import { applyPersonSave, personSaveDone, type PersonSave } from "@/lib/faro/person-registry";
import { dayPartOf, greetingLine, markGreeted, shouldGreet } from "@/lib/faro/greeting";
import { componerResumenDia, resumenDeFecha, resumenDiaAjustesDe, resumenPrevio, resumenTocaHoy } from "@/lib/faro/resumen-dia";
import { weaveFarewellName, weaveGreetingName } from "@/lib/faro/social";
import { advisorNameOf, askTitle, cleanAdvisorName, greetCallLine, houseQuestion, renameAskBack, renameQuestion, selfIntro, summonLine } from "@/lib/faro/advisorname";
import { saveAdvisorName } from "@/spa/cloud";
import { textoDictado, vozDisponible, vozFallo, vozIdioma } from "@/lib/faro/voz";

/** LA PALABRA DEL USUARIO PARA SU CUENTA (Ola 11, integración
 * 1.3.383): de la pregunta que trajo la vuelta («¿cuánto me queda en
 * mi chequera?»), la frase con que la persona nombró a su cuenta tras
 * el posesivo o el artículo. Solo se aprende si la frase NO es
 * vocabulario genérico (cuenta, ahorros, banco…), NO contiene el
 * nombre oficial de la tarjeta tocada y NO trae dígitos — cualquier
 * otra cosa sería adivinar, y adivinar no es aprender. */
const ACCOUNT_GENERIC = new Set(["cuenta", "cuentas", "ahorro", "ahorros", "account", "accounts", "saving", "savings", "banco", "bank", "dinero", "money", "saldo", "balance", "fondo", "fondos", "fund", "corriente", "debito", "credito", "checking", "debit", "credit"]);
function accountWordOf(q: string, officialLabel: string): string | null {
  const f = foldQ(q);
  const m = /(?:^|\s)(?:de\s+|en\s+|from\s+|in\s+)?(?:mi|mis|my)\s+([a-z ]{2,24}?)(?=\s+(?:de|del|en|para|con|por)\b|[?.,]|$)/.exec(f)
    ?? /(?:^|\s)(?:la|el|los|las|the)\s+([a-z ]{2,24}?)(?=\s+(?:de|del|en|para|con|por)\b|[?.,]|$)/.exec(f);
  if (!m) return null;
  const w = m[1].trim().replace(/\s+/g, " ");
  if (!w || /\d/.test(w)) return null;
  if (w.split(" ").every((x) => ACCOUNT_GENERIC.has(x))) return null;
  const off = foldQ(officialLabel);
  if (off.includes(w) || w.includes(off)) return null;
  return w;
}

/** EL DESTINO DE UNA ACCIÓN (Olas 5/10/12): el target es un id del
 * mapa de funciones; su puerta es el tema del Manual que lo declara —
 * por FUNCTION_TOPIC o por las llaves del propio tema. Una acción sin
 * tema con ruta no se pinta: un botón que no lleva a ningún lado es
 * peor que ningún botón. */
function topicForAction(target: string) {
  const tid = FUNCTION_TOPIC[target];
  const byMap = tid ? findTopic(tid) : null;
  if (byMap?.go) return byMap;
  return MANUAL_TOPICS.find((t) => t.go && (t.keys ?? []).includes(target)) ?? null;
}

/** EL «SÍ» ESCRITO DE LA TARJETA (cura del Chequeo A del libro 1):
 * la afirmación que vale ante una tarjeta viva de confirmación. Es la
 * lista de la libreta (esAfirmacion) crecida con las formas que la
 * persona escribe al confirmar un borrador: la i repetida, el «anotalo»
 * pegado, el «dale» junto al «sí» en los dos órdenes y la cortesía
 * «porfa» o «por favor». Solo casa el turno entero: un «sí» dentro de
 * una frase mayor no confirma nada. La lista de la libreta no se toca:
 * sirve al flujo del hilo, no a esta puerta. */
function esAfirmacionTarjeta(raw: string): boolean {
  if (esAfirmacion(raw)) return true;
  const f = foldQ(raw).replace(/[.!¡¿?]+$/g, "").trim();
  return /^(si{2,}|si anotalo|si anotarlo|dale si|si dale|si porfa|si por favor)$/.test(f);
}

/** LA CORRECCIÓN DE LA TARJETA (pieza del libro de conversaciones,
 * Chequeo B): con una tarjeta viva de un solo borrador, el turno que
 * trae un valor nuevo para un campo del borrador lo corrige y la
 * tarjeta sigue viva: esta lectura nunca asienta, nunca suelta y
 * nunca confirma por la otra pieza de la puerta. Corre antes que la
 * afirmación y la negación, y sus cercas se leen en su orden:
 * - Una pregunta nunca es corrección (signos, o «cuánto», «qué»,
 *   «cuál» entre sus palabras).
 * - Lo que la cerca del «sí» ya lee entero (la afirmación de
 *   esAfirmacionTarjeta o la negación de esNegacion) nunca es
 *   corrección: «no» a secas es negación y no llega aquí. «No,
 *   fueron 25» no es negación porque esNegacion es de turno entero
 *   y esta lectura, que corre primero, sí halla su valor nuevo.
 * - Solo casa un turno que empieza por una cabecera de corrección:
 *   «fueron», «fue», «era», «eran», «son», con o sin «no» delante;
 *   «perdón» o «perrdón» más una de esas formas; «espera» con o sin
 *   «no»; «mejor» o «mejor dicho». Un dictado nuevo completo, con
 *   su verbo de dinero y su cifra, no empieza por esas cabeceras y
 *   no se lee como corrección.
 * - Tras la cabecera solo vale una cosa: una cifra (el monto), un
 *   día («ayer», «anteayer», «antier», «hoy») o un nombre corto de
 *   una a tres palabras (el concepto). Las colas de cortesía del
 *   banco («pues», «xfa», «eso», «seguro», «de verdad» y sus
 *   hermanas) se retiran antes de leer el valor.
 * - La cifra puede nombrar su moneda («dólares», «usd»,
 *   «córdobas»): si nombra otra moneda que la del borrador, la
 *   corrección no se aplica y el turno sigue su camino. Sin moneda
 *   nombrada, el monto nuevo queda en la moneda del borrador. */
type CorreccionTarjeta =
  | { campo: "monto"; minor: number }
  | { campo: "fecha"; dias: number }
  | { campo: "concepto"; concepto: string };

const COLAS_CORRECCION = ["por favor", "de verdad", "nada mas", "porfa", "porfis", "xfa", "pls", "please", "eso", "seguro", "urgente", "ayuda", "lol", "jaja", "ahi", "pues", "bro", "mijo"];
const RELLENO_CONCEPTO = new Set(["en", "de", "del", "el", "la", "los", "las", "un", "una", "al", "a"]);
const NO_CONCEPTO = new Set(["cuanto", "cuanta", "cuantos", "cuantas", "que", "cual", "cuales", "ayer", "anteayer", "antier", "hoy", "manana", "dolares", "dollar", "dollars", "usd", "cordobas", "pesos", "gaste", "pague", "compre", "eche", "recibi", "cobre", "si", "no"]);

function correccionDeTarjeta(raw: string, monedaBorrador: string): CorreccionTarjeta | null {
  // Cerca 1: una pregunta nunca es corrección.
  if (/[?¿]/.test(raw)) return null;
  const f0 = foldQ(raw).trim();
  if (/\b(cuanto|cuanta|cuantos|cuantas|cual|cuales)\b/.test(f0)) return null;
  // Cerca 2: la afirmación y la negación enteras son de la cerca del
  // «sí», que corre después; esta lectura no las toca.
  if (esAfirmacionTarjeta(raw) || esNegacion(raw)) return null;
  // La coma decimal se protege, las demás comas son corte de frase.
  let f = f0.replace(/(\d),(\d)/g, "$1§$2").replace(/,/g, " ").replace(/\s+/g, " ").replace(/[.!¡]+$/g, "").trim();
  // Las colas de cortesía se retiran, una tras otra.
  for (;;) {
    const cola = COLAS_CORRECCION.find((c) => f === c || f.endsWith(` ${c}`));
    if (!cola || f === cola) break;
    f = f.slice(0, f.length - cola.length).trim();
  }
  // Cerca 3: la cabecera de corrección, y lo que queda tras ella.
  const m = f.match(/^(?:(no)\s+)?(fueron|fue|era|eran|son|es|espera)\s+(.+)$/)
    ?? f.match(/^(perdon|perrdon)\s+(?:fueron|fue|era|eran|son|es)\s+(.+)$/)
    ?? f.match(/^mejor\s+(?:dicho\s+)?(.+)$/)
    ?? f.match(/^espera\s+(.+)$/);
  if (!m) return null;
  const resto = (m[3] ?? m[2] ?? m[1]).replace(/§/g, ",").trim();
  if (!resto) return null;
  // El día: la fecha se mueve y el monto no se toca.
  const dias = resto === "ayer" ? -1 : resto === "anteayer" || resto === "antier" ? -2 : resto === "hoy" ? 0 : null;
  if (dias !== null) return { campo: "fecha", dias };
  // La cifra: el monto nuevo, en la moneda del borrador salvo que la
  // forma nombre otra moneda, caso en el que no se corrige.
  const cifra = resto.match(/^\$?\s*(\d+(?:[.,]\d{1,2})?)\s*(dolares|dollar|dollars|usd|cordobas|pesos)?$/);
  if (cifra) {
    const monedaNombrada = cifra[2] === "cordobas" ? "NIO" : cifra[2] ? "USD" : null;
    if (monedaNombrada && monedaNombrada !== monedaBorrador) return null;
    return { campo: "monto", minor: Math.round(parseFloat(cifra[1].replace(",", ".")) * 100) };
  }
  if (/\d/.test(resto)) return null;
  // El nombre corto: el concepto, leído del turno tal como se
  // escribió (con sus acentos), sin las palabras de relleno del
  // principio ni las colas de cortesía del final.
  const cabezaTokens = f.slice(0, f.length - resto.replace(/,/g, "§").length).trim().split(/\s+/).filter(Boolean).length;
  const crudos = raw.replace(/[.!¡¿?,]+/g, " ").split(/\s+/).filter(Boolean);
  let palabras = crudos.slice(cabezaTokens);
  while (palabras.length && RELLENO_CONCEPTO.has(foldQ(palabras[0]))) palabras = palabras.slice(1);
  while (palabras.length && COLAS_CORRECCION.includes(foldQ(palabras[palabras.length - 1]))) palabras = palabras.slice(0, -1);
  if (palabras.length < 1 || palabras.length > 3) return null;
  if (palabras.some((p) => NO_CONCEPTO.has(foldQ(p)) || /\d/.test(p))) return null;
  const nombre = palabras.join(" ");
  return { campo: "concepto", concepto: nombre.charAt(0).toUpperCase() + nombre.slice(1) };
}

/** La fecha corrida unos días desde una fecha YYYY-MM-DD. */
function fechaCorrida(iso: string, dias: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* LAS PUERTAS DEL ACUSE (pieza conv-acuses, acta de la casa del
 * libro de conversaciones, familias 6 y 7): con la tarjeta viva,
 * «olvídalo» soltaba el borrador en silencio y «¿ya quedó
 * anotado?» no tenía ninguna puerta que lo contestara desde el
 * estado. Las dos formas son de turno entero: se plegan, se les
 * quitan las muletillas de cola del banco y el resto tiene que
 * casar entero — una pregunta que solo las roza («¿cuánto llevo,
 * olvídalo de una vez?») sigue su camino. La cancelación crece
 * desde esCancelacion de la libreta con las formas del banco
 * («no lo anotes», «mejor no», «ya no, déjalo»). */
const ACUSE_COLA = new Set(["pues", "eso", "ahi", "jaja", "lol", "pls", "ayuda", "urgente", "mijo", "seguro", "verdad", "de", "nada", "mas", "para", "saber", "porfa", "porfis", "favor", "por"]);
function acuseLimpio(q: string): string {
  const toks = foldQ(q).replace(/[¿?¡!.,;:]+/g, " ").split(" ").filter(Boolean);
  while (toks.length && ACUSE_COLA.has(toks[toks.length - 1])) toks.pop();
  return toks.join(" ");
}
function esCancelacionTarjeta(q: string): boolean {
  if (esCancelacion(q)) {
    const f = acuseLimpio(q);
    if (/^(olvidalo|olvida eso|cancela eso|cancela|dejalo|forget it|cancel it|never mind|stop)$/.test(f)) return true;
  }
  const f = acuseLimpio(q);
  return /^(no lo anotes|no mejor no lo anotes|mejor no|cancela eso|ya no dejalo|lla no dejalo|descartalo|descarta eso)$/.test(f);
}
function esVerificacionTarjeta(q: string): boolean {
  const f = acuseLimpio(q);
  return /^((ya|lla) )?(quedo|queedo) (bien |bein )?anotado$/.test(f)
    || /^lo anota(ste|sre|te)$/.test(f)
    || /^se (guardo|gyardo)$/.test(f)
    || /^did it (post|save)$/.test(f)
    || /^is it posted$/.test(f);
}

export function AskBox() {
  const { session, lang, names, key, commit, commitGuarded, chooseMode, has, mode, fmt, goTopic, confirm } = useFaro();
  // 1.3.535 · EL SALUDO (fallo de Oscar): al abrir la caja, el Asesor
  // saluda según la hora — y por el nombre elegido, si lo hay — una vez
  // por tramo del día, no a cada pregunta. La marca vive en el aparato
  // (greeting.ts); sin nombre, saluda igual, sin nombre.
  const faroUser = useFaroUser();
  const personName = chosenNameOf(faroUser);
  // 1.3.537 · EL NOMBRE DEL ASESOR: vive en la misma cuenta
  // (advisorname.ts); la caja lo lee al presentar — el título, la
  // pregunta de la casa y la firma de su presentación lo gastan, y
  // el motor lo recibe enhebrado para oír su renombre y su llamado.
  const advisorName = advisorNameOf(faroUser);
  const houseQ = houseQuestion(lang, advisorName);
  const [pendingRename, setPendingRename] = useState<{ name: string } | null>(null);
  const [pendingNameAsk, setPendingNameAsk] = useState(false);
  // 1.3.544 · LA PROPUESTA DEL REGISTRO: lo que la persona cuenta de
  // sí misma o de su gente espera su sí aquí, como el renombre.
  const [pendingPersonSave, setPendingPersonSave] = useState<PersonSave | null>(null);
  const nameCallCount = useRef(0);
  // ESCUDRIÑIO · FRENTE F: el contador del trato vivo — cada
  // respuesta social (saludo, despedida, plural inclusivo) lo
  // avanza, para que el repertorio de social.ts se turne y la
  // misma entrada no suene dos veces seguidas con la misma forma.
  const tratoCount = useRef(0);
  const greetSpentRef = useRef(false);
  // LA LIBRETA DE LA SESIÓN (1.3.1036, Fase 4 de la ruta del estado
  // dictado): la caja guarda la SesionHilo de la conversación, la pasa
  // como último argumento de la cascada y registra cada turno con
  // aplicarTurno tras la respuesta. Sin este cableado la pieza es
  // inerte; la ley de edad de la libreta gobierna la frontera.
  const hiloRef = useRef<SesionHilo>(sesionVacia());
  /* LAS PUERTAS DEL ACUSE (pieza conv-acuses): lo último que el
   * toque asentó, con su resumen, para que «¿ya quedó anotado?»
   * se conteste desde el estado verdadero. Nace en los confirm*
   * y se apaga cuando una tarjeta nueva se presenta. */
  const acuseRef = useRef<string | null>(null);
  // OLA 902: el nombre tejido en el trato — el primer saludo de la
  // conversación y la primera despedida lo llevan, una vez cada
  // uno; la conversación que sigue no lo repite (no muletilla).
  const namedGreetRef = useRef(false);
  const namedFarewellRef = useRef(false);
  const [greet, setGreet] = useState<string | null>(() => {
    const now = new Date();
    const lg = lang === "en" ? "en" : "es";
    if (!shouldGreet(now, lg)) return null;
    markGreeted(now, lg);
    return greetingLine(lg, personName, dayPartOf(now));
  });
  // LA PREGUNTA DE LA CAJA (Oscar, 2026-12-24): «No más preguntas
  // genéricas.» La rueda de muestras de la 1.3.538 se retira entera
  // (el módulo samples.ts y su cerca con ella); el campo trae una
  // sola pregunta, la del Asesor: «¿Cómo puedo ayudarte?».
  const [text, setText] = useState("");
  // EL MICRÓFONO (Oscar, 2026-12-24; el motor es el dictado del
  // sistema por su palabra del 2026-12-22): la puerta vive en la
  // fila de la caja; lo dictado cae en la caja, provisional en vivo
  // y editable antes de enviar, y entra por el camino de siempre.
  // Sin dictado en la vista, la puerta no se pinta (voz.ts).
  const [escucha, setEscucha] = useState(false);
  const [vozAviso, setVozAviso] = useState<string | null>(null);
  const recRef = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const vozBaseRef = useRef("");
  const vozCerradoRef = useRef("");
  useEffect(() => () => { recRef.current?.abort(); }, []);
  const alternarVoz = () => {
    if (escucha) { recRef.current?.stop(); return; }
    const w = window as unknown as Record<string, unknown>;
    const Ctor = (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]) as (new () => { start: () => void; stop: () => void; abort: () => void }) | undefined;
    if (!Ctor) return;
    const rec = new Ctor() as { start: () => void; stop: () => void; abort: () => void } & Record<string, unknown>;
    recRef.current = rec;
    vozBaseRef.current = text;
    vozCerradoRef.current = "";
    rec["lang"] = vozIdioma(lang);
    rec["interimResults"] = true;
    rec["continuous"] = false;
    rec["maxAlternatives"] = 1;
    rec["onresult"] = (e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => {
      let provisional = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]!;
        if (r.isFinal) vozCerradoRef.current = textoDictado(vozCerradoRef.current, r[0].transcript, "");
        else provisional = textoDictado(provisional, r[0].transcript, "");
      }
      setText(textoDictado(vozBaseRef.current, vozCerradoRef.current, provisional));
    };
    rec["onerror"] = (e: { error: string }) => {
      const aviso = vozFallo(e.error, lang);
      if (aviso) setVozAviso(aviso);
      setEscucha(false);
    };
    rec["onend"] = () => setEscucha(false);
    setVozAviso(null);
    try { rec.start(); setEscucha(true); } catch { setVozAviso(vozFallo("start", lang)); }
  };
  const [result, setResult] = useState<BankResult | null>(null);
  const [asked, setAsked] = useState("");
  // TUS PREGUNTAS (1.3.923): la página del registro vive como vista de
  // la propia caja — abrirla no toca el estado de la conversación, y
  // volver la deja tal como estaba, por construcción. El eco es la
  // respuesta anterior de la misma lectura, citada bajo la fresca.
  const [recOpen, setRecOpen] = useState(false);
  const [recFocus, setRecFocus] = useState<string | null>(null);
  const [echo, setEcho] = useState<AskEntry | null>(null);
  const [taught, setTaught] = useState(false);
  const pendingEchoRef = useRef<AskEntry | null>(null);
  // 1.3.1063 · LA SALIDA DE LA CABEZA GRANDE DEL OÍDO (decisión de
  // Oscar, 2026-12-25; diagnóstico en traslado/DIAGNOSTICO-SALIDA-
  // OIDO.md): el paquete descargable del oído sale del circuito; lo
  // que la cascada no sabe vuelve a decirse en su forma honesta, con
  // las chips del banco. El paquete y su cerca viven en custodia
  // (~/workspace/oido-grande/). La cabeza OÍDO del motor
  // (cabeza-oido.ts) no es este paquete y no se toca.
  // LAS CABEZAS DEL TRASLADO (OÍDO 1.3.925, CIUDADANO, FORMA y la
  // SEGUNDA OPINIÓN de familia, en sombra): sus pesos viven en activos
  // perezosos fuera del precache; la caja los pide una vez al abrir y
  // las cabezas votan en memoria desde ahí. Se leen fuera del hilo de
  // la pantalla (cabezas-carga.ts). Sin red o sin activo, la cabeza no
  // vota y nada cambia.
  useEffect(() => { if (session) pedirCabezas(); }, [session]);
  const [caps, setCaps] = useState(false);
  // 1.3.412: el acordeón de la descripción — qué grupo está abierto
  // (-1 = ninguno: la descripción llega con todas sus tarjetas cerradas).
  const [capsOpen, setCapsOpen] = useState(-1);
  // §20 (1.3.380): EL MARCO del seguimiento — estado de diálogo de la
  // caja: lo que la última respuesta dejó para que la siguiente
  // pregunta viva de ella. Vive solo aquí, en la sesión de la caja:
  // jamás entra al libro ni viaja con él, y muere al cerrar la
  // respuesta o cuando una respuesta nueva abre el suyo.
  const [frame, setFrame] = useState<AskFrame | null>(null);
  // OLA 19 (banco, Plan de Avance II): el marco conversacional viaja
  // junto al marco §20 — la caja lo guarda tras cada respuesta del
  // banco y lo devuelve como undécimo argumento en la próxima
  // pregunta de la misma conversación. Es dato puro serializable.
  const [convo, setConvo] = useState<ConvoFrame | null>(null);
  // Ola 17 (1.3.383): la propuesta de predeterminada que la respuesta
  // trae («esta palabra la usas mucho: ¿te dejo su pregunta a la
  // mano?») se descarta con «Ahora no» — y la caja lo recuerda solo
  // para ESTA respuesta: la próxima propuesta vuelve a ofrecerse.
  const [proposalOff, setProposalOff] = useState(false);
  // OLA 833: el borrador que una respuesta trae también se puede
  // rechazar en cerrado; descartado, no vuelve en esta respuesta.
  const [draftOff, setDraftOff] = useState(false);
  // 1.3.839 · EL EXPEDIENTE: la cuarta salida del Asesor, entregar.
  // La tarjeta viva, o el análisis que espera su corte con botones.
  const [expediente, setExpediente] = useState<PlanExpediente | null>(null);
  const [expCorte, setExpCorte] = useState<AnalisisEntrega | null>(null);
  const [expQue, setExpQue] = useState(false);
  // 1.3.445 (puerto de la Rama Agente, E1+E2): EL RELATO — cuando lo
  // escrito no es pregunta sino el cuento de un movimiento ya hecho
  // («pagué la luz 45»), la caja lo oye como relato: parseRelato
  // devuelve borradores con su eco, o la pregunta por el dato que
  // falta. La tarjeta propone y el toque dispone: «Asentarlo»
  // asienta por relato-settle; «Ahora no» no toca el libro.
  const [relato, setRelato] = useState<RelatoResult | null>(null);
  // 1.3.446 · E3: el mismo oído, mirando adelante — si lo escrito no
  // es pregunta ni relato de lo ya hecho, puede ser la orden de
  // programar lo que viene («programa la luz 45 cada mes»): parsePrograma
  // devuelve borradores con su eco, o la pregunta por el dato que
  // falta. «Programarlo» programa por programa-settle.
  const [programa, setPrograma] = useState<ProgramaResult | null>(null);
  // 1.3.447 · E4: los verbos de orden — archivar, corregir, buscar,
  // cambiar un ajuste. parseOrden devuelve la orden como borrador
  // con su eco (o lo encontrado, que no toca nada); «Hacerlo»
  // ejecuta por orden-settle — y el ajuste de modo, por la mano del
  // proveedor (chooseMode), porque el modo tiene cerca de escritores.
  const [orden, setOrden] = useState<OrdenResult | null>(null);
  // 1.3.448 · E5: CREAR PREGUNTANDO — cuando el relato nombra algo
  // que el libro no conoce, la caja ofrece crearlo y pregunta solo
  // lo que falta (la cerca de conflictos va primero). El diálogo es
  // sin estado en el motor (crear.ts): la propuesta viaja aquí, en
  // la caja, y mientras una pregunta del diálogo espera, el turno
  // siguiente ES su respuesta. La creación nace por crear-settle al
  // «Crearla»; el movimiento que la abrió queda ubicado.
  const [crear, setCrear] = useState<{ step: CrearStep; propuesta: CrearPropuesta | null; pending: RelatoDraft | null } | null>(null);
  // El texto crudo del relato vigente: de él sale el nombre nuevo
  // tal como el usuario lo escribió (rawNameFor), con su acento.
  const [relatoRaw, setRelatoRaw] = useState("");
  // C5 (2026-12-22): el texto del programa que preguntó, para su continuación.
  const [programaRaw, setProgramaRaw] = useState("");
  // LA CONTINUACIÓN DEL OBJETIVO (tanda del traslado, 2026-12-13):
  // el texto de la orden que preguntó «¿Cuál?», guardado como el
  // del relato para que su respuesta vuelva contra él.
  const [ordenRaw, setOrdenRaw] = useState("");
  // 1.3.376: cada montaje de la caja es una entrada al Asesor; el
  // número de entrada elige el trío de sugerencias del banco.
  const [entry] = useState(() => nextAskEntry());
  const taRef = useRef<HTMLTextAreaElement | null>(null);
  // Quien toca el campo va a preguntar: mientras sube el teclado, la caja adelanta por pasos lo que toda pregunta le pide al
  // libro. Quien solo lee o desliza el Asesor no paga nada.
  const openLedger = session?.ledger;
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!openLedger || !near) return;
    const turns = preparaRespuesta(openLedger, key, todayLocal(), names, lang).map((step) =>
      takeTurn(() => { try { step(); } catch { /* al preguntar se intenta de nuevo */ } }, () => true));
    return () => turns.forEach((turn) => turn.leave());
  }, [openLedger, near, key, names, lang]);
  // §21 (1.3.382): LA REFERENCIA — la búsqueda despacha la pregunta del
  // usuario (verbatim) por «faro-ask-seed» y la caja la instala y la
  // envía como si la hubiera escrito aquí: el hilo del Seguimiento
  // nace de ese turno como de cualquier otro. La referencia vive en un
  // ref porque ask() se redefine en cada pintada.
  const seedRef = useRef<(q: string) => void>(() => {});
  useEffect(() => {
    const onSeed = (e: Event) => {
      const q = (e as CustomEvent<string>).detail;
      if (typeof q === "string" && q.trim()) seedRef.current(q);
    };
    window.addEventListener("faro-ask-seed", onSeed);
    return () => window.removeEventListener("faro-ask-seed", onSeed);
  }, []);

  // La caja respira: su alto sigue al texto (tope de cinco líneas) y
  // vuelve a una línea cuando el texto se va.
  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [text]);
  if (!has("advisor.ask") || !session) return null;
  const L = (es: string, en: string) => (lang === "en" ? en : es);
  const chips = bankChips(lang);

  function ctx(): ParseCtx {
    return {
      ledger: session!.ledger,
      lang,
      today: todayLocal(),
      display: session!.ledger.settings.display ?? "USD",
      makeId: uid,
      now: new Date().toISOString(),
    };
  }

  function ask(q: string, pin?: { accountId: string }) {
    const clean = q.trim();
    if (!clean || !session) return;
    // 1.3.448 · E5: EL DIÁLOGO DE CREAR MANDA EN SU TURNO — si una
    // pregunta de crear preguntando espera respuesta, lo escrito ES
    // esa respuesta (crearRespuesta la lee; lo que no contesta la
    // pregunta la repite, no avanza a ciegas). «Olvídalo» lo cierra
    // sin crear nada. El diálogo vive tras su propio asiento.
    if (!pin && crear?.propuesta && has("advisor.crear")) {
      setCaps(false);
      setAsked(clean);
      setProposalOff(false);
      setDraftOff(false);
      if (/^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i.test(clean)) {
        setCrear(null);
        setText("");
        importToast({ text: L("Dejado así: no creo nada.", "Left as is: I won't create anything.") });
        return;
      }
      const step = crearRespuesta(session.ledger, lang, names, crear.propuesta, clean);
      if (step.kind === "usar" && crear.pending) {
        // «Esa misma»: el movimiento que esperaba queda ubicado en
        // la pieza existente — en el borrador abierto si sigue en
        // pantalla, o en su línea ya asentada.
        const pd = crear.pending;
        const catId = step.categoryId || session.ledger.structure.categories.find((c) => c.subs.some((s) => s.id === step.subId))?.id || "";
        if (relato?.kind === "drafts" && relato.drafts.includes(pd)) {
          setRelato({ ...relato, drafts: relato.drafts.map((d) => (d === pd ? { ...d, categoryId: catId, subId: step.subId } : d)) });
        } else {
          commit((s) => locatePendingLine(s, pd, catId, step.subId), L("Ubicar el movimiento", "Place the movement"));
        }
      }
      setCrear({ step, propuesta: step.kind === "pregunta" ? step.propuesta : null, pending: crear.pending });
      setText("");
      return;
    }
    // OLA 702 · EL TURNO DE LA RESPUESTA DEL RELATO: si el Asesor
    // acaba de preguntar «¿De qué fue?» o «¿De cuánto fue?», lo
    // escrito ES esa respuesta y vuelve a la orden que la pidió
    // (parseRelatoRespuesta la lee contra el texto guardado),
    // como el diálogo de crear guarda su pregunta. Una pregunta
    // nueva, una orden completa con su verbo y su monto, o un
    // «olvídalo» sueltan el turno y corren por su camino de
    // siempre. Las casillas de lugar (origen, destino, tarjeta)
    // aún no tienen continuación: declarado en la ola.
    // LA TANDA DEL TRASLADO (2026-12-13): el turno gana la
    // pregunta de la acción y los lados del mover (origen,
    // destino), que la puerta de parseRelatoRespuesta ya oye; la
    // tarjeta queda fuera, por decisión asentada de la tanda.
    if (!pin && relato?.kind === "ask" && (relato.missing === "concepto" || relato.missing === "monto" || relato.missing === "accion" || relato.missing === "origen" || relato.missing === "destino") && has("advisor.relato")) {
      const esPregunta = classifyBankQuestion(clean).isQuestion;
      const solo = parseRelato(session.ledger, key, lang, names, clean, todayLocal());
      if (!esPregunta && solo.kind === "unknown" && !/^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i.test(clean)) {
        const rr = parseRelatoRespuesta(session.ledger, key, lang, names, relatoRaw, relato.missing, clean, todayLocal());
        if (rr.kind !== "unknown") {
          setRelato(rr);
          setText("");
          return;
        }
      }
    }
    /* LAS CURAS DEL ASESOR · C5 (2026-12-22): LA CONTINUACIÓN DEL
     * PROGRAMA, gemela de la del relato. Si el programa acaba de
     * preguntar («¿Cada cuánto se repite?», «¿Qué es lo que
     * programo?»), lo escrito completa la orden guardada y el
     * programa vuelve a correr sobre la frase entera. Una pregunta
     * nueva, una orden completa o un «olvídalo» sueltan el turno. */
    if (!pin && programa?.kind === "ask" && has("advisor.relato")) {
      const esPregunta = classifyBankQuestion(clean).isQuestion;
      const solo = parsePrograma(session.ledger, key, lang, names, clean, todayLocal());
      if (!esPregunta && (solo.kind === "unknown" || solo.kind === "ask") && !/^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i.test(clean)) {
        const pr2 = parsePrograma(session.ledger, key, lang, names, `${programaRaw} ${clean}`, todayLocal());
        if (pr2.kind !== "unknown") {
          setPrograma(pr2);
          setProgramaRaw(`${programaRaw} ${clean}`);
          setText("");
          return;
        }
      }
    }
    // LA CONTINUACIÓN DEL OBJETIVO (tanda del traslado,
    // 2026-12-13): si la orden acaba de preguntar «¿Cuál?», lo
    // escrito ES el objetivo y vuelve a la orden que lo pidió
    // (parseOrdenRespuesta la reconstruye con ese objetivo),
    // con el mismo soltar del turno del relato: una pregunta
    // nueva, una orden completa parseable o un «olvídalo»
    // sueltan el turno y corren por su camino de siempre.
    /* LAS CURAS DEL ASESOR (2026-12-22): la continuación también
     * afina un borrador de orden ya presentado («borra el café» →
     * «el de este mes»), y acepta una pregunta nueva de la orden
     * cuando pregunta OTRA cosa (la moneda contestada, ahora la
     * categoría): el texto guardado crece con cada respuesta. */
    if (!pin && (orden?.kind === "ask" || (orden?.kind === "order" && esRefinamientoOrden(clean))) && has("advisor.orden")) {
      const esPregunta = classifyBankQuestion(clean).isQuestion;
      const solo = parseOrden(session.ledger, key, lang, names, clean, todayLocal());
      if (!esPregunta && solo.kind === "unknown" && !/^(olv[ií]dalo|cancel|cancela|d[eé]jalo|forget it|cancel it|stop)$/i.test(clean)) {
        const or2 = parseOrdenRespuesta(session.ledger, key, lang, names, ordenRaw, clean, todayLocal());
        if (or2.kind !== "unknown" && (or2.kind !== "ask" || (orden.kind === "ask" && or2.missing !== orden.missing))) {
          if (or2.kind === "ask") setOrdenRaw(`${ordenRaw} ${clean}`);
          setOrden(or2);
          setText("");
          return;
        }
      }
    }
    // 1.3.537 · EL TURNO DEL NOMBRE: si el Asesor acaba de preguntar
    // «¿Cómo quieres llamarme?», lo escrito ES el nombre propuesto y
    // pasa por la confirmación en primera persona. Si lo escrito es
    // otra pregunta, el turno se suelta y la pregunta corre normal.
    if (!pin && pendingNameAsk) {
      setPendingNameAsk(false);
      if (!/[?]/.test(clean) && clean.split(/\s+/).length <= 3) {
        setCaps(false);
        setAsked(clean);
        const cand = cleanAdvisorName(clean);
        if (cand) {
          setResult({ kind: "answer", family: "meta", verdict: renameQuestion(lang, cand), pieces: [], note: null, source: [], lines: 0, rename: { name: cand } });
          setPendingRename({ name: cand });
        } else {
          setResult({ kind: "answer", family: "meta", verdict: renameAskBack(lang), pieces: [], note: null, source: [], lines: 0, rename: { name: null } });
          setPendingNameAsk(true);
        }
        setText("");
        return;
      }
    }
    /* EL «SÍ» ESCRITO DE LA TARJETA (cura del Chequeo A del libro 1):
     * con una tarjeta viva (un relato en borradores, un programa en
     * horarios o una orden), el turno afirmativo llama la misma
     * confirmación que el botón de la tarjeta, y el turno negativo
     * suelta la tarjeta sin asentar. Esta cerca va antes de soltar el
     * estado pendiente: sin ella, lo escrito caía a la cascada como un
     * turno nuevo y el borrador se perdía sin asentar. Las
     * continuaciones de arriba no secuestran estas formas: la del
     * relato y la del programa solo corren con su tarjeta en «ask», y
     * la de la orden solo afina con «el de», «la de» o «the one». */
    if (!pin && (relato?.kind === "drafts" || programa?.kind === "schedules" || orden?.kind === "order")) {
      /* LA CORRECCIÓN DE LA TARJETA (pieza del libro de
       * conversaciones, Chequeo B): la primera lectura de esta
       * puerta. Solo con tarjeta de relato o de programa y un solo
       * borrador: el valor nuevo entra en el borrador, la tarjeta
       * sigue viva y nada se asienta. La tarjeta de orden no entra
       * en esta lectura. Con más de un borrador, la corrección no
       * se aplica y el turno sigue por la afirmación, la negación o
       * el camino de hoy. La línea de lo proyectado se suelta al
       * corregir: nació de la cifra vieja y no se recalcula aquí. */
      if (relato?.kind === "drafts" && relato.drafts.length === 1) {
        const cor = correccionDeTarjeta(clean, relato.drafts[0].currency);
        if (cor) {
          const d = { ...relato.drafts[0] };
          if (cor.campo === "monto") d.amountMinor = cor.minor;
          else if (cor.campo === "fecha") d.date = fechaCorrida(todayLocal(), cor.dias);
          else d.concept = cor.concepto;
          setRelato({ ...relato, drafts: [d], projected: null });
          setAsked(clean);
          setText("");
          return;
        }
      }
      if (programa?.kind === "schedules" && programa.drafts.length === 1) {
        const cor = correccionDeTarjeta(clean, programa.drafts[0].currency);
        if (cor) {
          const d = { ...programa.drafts[0] };
          if (cor.campo === "monto") d.amountMinor = cor.minor;
          else if (cor.campo === "fecha") d.firstDate = fechaCorrida(todayLocal(), cor.dias);
          else d.concept = cor.concepto;
          setPrograma({ ...programa, drafts: [d] });
          setAsked(clean);
          setText("");
          return;
        }
      }
      if (esAfirmacionTarjeta(clean)) {
        setAsked(clean);
        if (relato?.kind === "drafts") confirmRelato();
        else if (programa?.kind === "schedules") confirmPrograma();
        else confirmOrden();
        setText("");
        return;
      }
      if (esNegacion(clean)) {
        setRelato(null);
        setPrograma(null);
        setOrden(null);
        setAsked(clean);
        setText("");
        return;
      }
    }
    /* LAS PUERTAS DEL ACUSE (pieza conv-acuses, familias 6 y 7
     * del libro de conversaciones): antes de que el turno nuevo
     * apague el estado pendiente, el turno se atiende contra la
     * tarjeta viva. La cancelación la suelta y lo dice; la
     * verificación se contesta desde el estado verdadero: la
     * tarjeta que sigue viva (no, sigue en borrador), lo último
     * que el toque asentó (sí, con su resumen) o la nada (no hay
     * nada pendiente ni recién asentado). La tarjeta de la
     * verificación queda viva: contestar no dispone de ella. */
    if (!pin) {
      const viva = resumenTarjetaViva();
      if (viva !== null && esCancelacionTarjeta(clean)) {
        setRelato(null);
        setPrograma(null);
        setOrden(null);
        acuseRef.current = null;
        setCaps(false);
        setAsked(clean);
        setResult({ kind: "answer", family: "meta", verdict: L(`Listo, lo descarté: no quedó anotado. Era ${viva}.`, `Done, I dropped it: nothing was posted. It was ${viva}.`), pieces: [], note: null, source: [], lines: 0 });
        setText("");
        return;
      }
      if (esVerificacionTarjeta(clean)) {
        setCaps(false);
        setAsked(clean);
        if (viva !== null) {
          setResult({ kind: "answer", family: "meta", verdict: L(`No, todavía no: sigue en borrador, sin asentar: ${viva}.`, `No, not yet: it's still a draft, not posted: ${viva}.`), pieces: [], note: null, source: [], lines: 0 });
        } else if (acuseRef.current) {
          setResult({ kind: "answer", family: "meta", verdict: L(`Sí, quedó anotado: ${acuseRef.current}.`, `Yes, it's posted: ${acuseRef.current}.`), pieces: [], note: null, source: [], lines: 0 });
        } else {
          setResult({ kind: "answer", family: "meta", verdict: L("No quedó nada anotado: no hay ningún borrador pendiente ni nada recién asentado.", "Nothing was posted: there's no draft pending and nothing just posted."), pieces: [], note: null, source: [], lines: 0 });
        }
        setText("");
        return;
      }
    }
    setCaps(false);
    setPendingRename(null);
    setPendingPersonSave(null);
    setRelato(null);
    setPrograma(null);
    setOrden(null);
    // 1.3.448: un borrador de creación ya cerrado el diálogo (sin
    // pregunta pendiente) se va con la pregunta nueva; con pregunta
    // pendiente, el turno era del diálogo y nunca se llega aquí.
    if (!crear?.propuesta) setCrear(null);
    setAsked(clean);
    setProposalOff(false);
    setDraftOff(false);
    /* OLA 853: con la tarjeta viva, el ajuste de alcance es
     * suyo antes de que la pregunta nueva la apague; una cifra
     * o un fragmento sin eje sigue su camino de siempre. */
    if (!pin && expediente) {
      const ajustado = ajustarPlan(expediente, clean, todayLocal());
      if (ajustado) { setExpediente(ajustado); setResult(null); setText(""); return; }
    }
    setExpediente(null);
    setExpCorte(null);
    setExpQue(false);
    setExpQue(false);
    // 1.3.839 · LA COSTURA DEL EXPEDIENTE (acta 2026-12-04): la orden
    // de entregar se oye antes que el relato, medida contra los 5,920
    // especímenes de los bancos sin secuestrar una pregunta viva. La
    // prohibición bloquea con efecto cero y se dice. El corte que el
    // motor de exportación no corta se pregunta con botones cerrados,
    // jamás se promete. Sin la puerta de exportar del modo, la frase
    // sigue su camino y el Asesor nombra el modo como siempre.
    if (!pin && has("export.panel")) {
      const ent = analizarEntrega(clean);
      if (ent.salida === "bloqueado") {
        setResult({ kind: "answer", family: "meta", verdict: L("Entendido: no exporto nada. Tu libro se queda en tu teléfono.", "Understood: I export nothing. Your book stays on your phone."), pieces: [], note: null, source: [], lines: 0 });
        setFrame(null); setConvo(null); setText("");
        return;
      }
      if (ent.salida === "tarjeta") {
        const plan = planExpediente(ent, todayLocal());
        setResult(null); setFrame(null); setConvo(null); setText("");
        if (plan.ok) setExpediente(plan.plan);
        else if (plan.falta === "corte") setExpCorte(ent);
        else setResult({ kind: "answer", family: "meta", verdict: L("Eso no lo lleva la hoja de exportación como territorio propio. Puedo preparar tus ingresos, tus gastos, lo apartado y tus deudas: dime cuál y te lo dejo listo.", "The export sheet does not carry that as its own territory. I can prepare your income, your spending, what you set aside and your debts: name one and I will have it ready."), pieces: [], note: null, source: [], lines: 0 });
        return;
      }
      /* OLA 854 · LA SALIDA DE PREGUNTAR, solo su cara fuerte:
       * «exporta eso», «descarga» a secas — el verbo de entrega
       * sin objeto concreto pregunta qué, con botones cerrados.
       * La cara débil (una pista y un territorio) sigue sin
       * montar: secuestraría frases del Asesor. */
      if (ent.salida === "preguntar" && ent.puntaje.entrega >= 4) {
        setResult(null); setFrame(null); setConvo(null); setText(""); setExpQue(true);
        return;
      }
    }
    // 1.3.445 · LA COSTURA DEL RELATO: lo que no es pregunta puede ser
    // un relato — el cuento de lo ya hecho en el banco real (la idea
    // de Alvin). La puerta es la del propio clasificador de la casa:
    // si el texto es pregunta (aunque le falten los signos), va a la
    // cascada de siempre, intacta; si no lo es, el relato se intenta
    // primero y solo un «unknown» cae a la cascada. Un relato jamás
    // roba una pregunta, y una pregunta jamás se asienta.
    /* LA CURA V2 · LA PUERTA DESNUDA CEDE EL TURNO (2026-12-13):
     * un resultado de relato cuyos borradores vienen solo de la
     * puerta desnuda (bareOnly) no se presenta todavía: se guarda
     * y la cascada responde primero; solo si la cascada no tiene
     * respuesta, el borrador desnudo se presenta. La v1 tomaba el
     * turno y las preguntas sin signo perdían su respuesta. */
    let relatoDesnudo: RelatoResult | null = null;
    /* LA CUARTA PIEZA (2026-12-13): la pregunta de la acción
     * (ask:accion) cede el turno igual que el borrador desnudo: se
     * guarda, la cascada responde primero, y solo se presenta si
     * la cascada se abstiene. */
    let relatoAccion: RelatoResult | null = null;
    if (!pin && (has("advisor.relato") || has("advisor.orden"))) {
      const cls = classifyBankQuestion(clean);
      if (!cls.isQuestion) {
        if (has("advisor.relato")) {
          const rr = parseRelato(session.ledger, key, lang, names, clean, todayLocal());
          if (rr.kind !== "unknown") {
            if (rr.kind === "drafts" && rr.bareOnly) {
              relatoDesnudo = rr;
            } else if (rr.kind === "ask" && rr.bareAsk) {
              relatoAccion = rr;
            } else {
              /* TERCER CORTE SUCESOR, CLASE 6: el dictado
               * que la tarjeta toma entra TAMBIÉN en la
               * sesión de la libreta antes de salir — sin
               * este registro el seguimiento («¿cuánto
               * fue eso?») quedaba sin respuesta, porque
               * la salida temprana saltaba el registro del
               * turno. La confirmación queda de la
               * tarjeta: el registro no arma espera. */
              if (rr.kind === "drafts") {
                hiloRef.current = registrarActoDeTarjeta(hiloRef.current, clean, new Date().toISOString());
              }
              acuseRef.current = null;
              setRelato(rr);
              setRelatoRaw(clean);
              setResult(null);
              setFrame(null);
              setConvo(null);
              setText("");
              return;
            }
          }
          // 1.3.446 · E3: ni pregunta ni relato — ¿la orden de
          // programar? El mismo criterio: solo un «unknown» cae a la
          // cascada, y programar jamás roba una pregunta ni un relato.
          const pr: ProgramaResult = (relatoDesnudo || relatoAccion) ? { kind: "unknown" } : parsePrograma(session.ledger, key, lang, names, clean, todayLocal());
          if (pr.kind !== "unknown") {
            acuseRef.current = null;
            setPrograma(pr);
            setProgramaRaw(clean);
            setResult(null);
            setFrame(null);
            setConvo(null);
            setText("");
            return;
          }
        }
        // 1.3.447 · E4: ni relato ni programa — ¿una orden sobre lo
        // que ya existe (archivar, corregir, cambiar un ajuste)? El
        // verbo buscar tiene forma de pregunta y llega por la puerta
        // de reserva, tras la cascada (solo si el banco se abstiene).
        if (has("advisor.orden") && !relatoDesnudo && !relatoAccion) {
          const orr = parseOrden(session.ledger, key, lang, names, clean, todayLocal());
          if (orr.kind !== "unknown") {
            acuseRef.current = null;
            setOrden(orr);
            setOrdenRaw(clean);
            setResult(null);
            setFrame(null);
            setConvo(null);
            setText("");
            return;
          }
        }
        // 1.3.448 · E5, la puerta directa: «crea una categoría
        // jardinería» — ni relato ni programa ni orden lo conocen;
        // el nombre que sigue al verbo abre el diálogo de crear
        // (que pregunta conflicto, tipo y dónde, en ese orden).
        if (has("advisor.crear") && !relatoDesnudo && !relatoAccion) {
          const cm = clean.match(/^(?:crea|crear|create)\s+(?:una?\s+|la\s+|the\s+)?(?:categor[ií]a|subcategor[ií]a|category|subcategory)?\s*(?:llamada\s+|named\s+|called\s+)?["«"]?(.+?)["»"]?$/i);
          const nombre = cm?.[1]?.trim() ?? "";
          if (cm && nombre && !/\d/.test(nombre)) {
            const step = crearInicio(session.ledger, lang, names, nombre);
            setCrear({ step, propuesta: step.kind === "pregunta" ? step.propuesta : null, pending: null });
            setResult(null);
            setFrame(null);
            setConvo(null);
            setText("");
            return;
          }
        }
      }
    }
    // Ola 23 (A23-1/2/3/5): la caja enhebra el modo vigente al motor —
    // el Asesor responde en el piso de la persona, no en el de la app.
    // §20 (1.3.380): con marco vivo, el seguimiento se intenta ANTES
    // de la cascada — el hilo manda (L-S1). Si ningún verbo lo
    // resuelve, la cascada sirve la pregunta como fresca y su
    // respuesta abre el marco nuevo (L-S4): cada respuesta con marco
    // lo reemplaza; una respuesta sin marco cierra el hilo.
    // EL APRENDIZAJE (Olas 11/17 del banco, integrado en 1.3.383): la
    // caja enhebra los patrones confirmados del libro al motor, y
    // aplica sus dos señales — «olvida…» (forgetWord: la orden del
    // usuario, que el banco puro no ejecuta) y el conteo de usos
    // (touchAlias: el patrón disparó y la respuesta salió por él).
    const patterns = askPatternsOf(session.ledger);
    // OLA 27 (Familia 9, F27-2): el seguimiento recibe LOS MISMOS
    // patrones que la cascada — su ctx ya no nace con learned vacío.
    // LA FRONTERA DE LA SESIÓN SE APLICA A LA ENTRADA (fallo de la
    // casa tras la verificación del Juez ❄️, asentado en 1.3.1037):
    // la sesión cruza su frontera cuando el turno llega con su marca,
    // no después de responder — con el orden contrario, la primera
    // pregunta tras un silencio mayor de 30 minutos se serviría una
    // vez de un acto ya muerto, y esa herencia es la que la ruta
    // existe para matar. La puerta es de la libreta misma
    // (alPreguntar); la comprobación a mano de la 1036 quedó
    // sustituida por ella.
    hiloRef.current = alPreguntar(hiloRef.current, new Date().toISOString());
    const fu = pin ? null : answerFollowUp(session.ledger, key, lang, names, clean, ctx(), todayLocal(), frame, mode, patterns);
    // OLA 32 (Familia 4, Q32-4): la caja enhebra también su marco §20
    // vivo a la cascada — el turno del «¿por qué?» lo devuelve intacto
    // (porqueResult lo conserva), en vez de cerrarlo con r.frame ?? null.
    // LOS DOS OÍDOS LIMPIOS: si no hay seguimiento ni ficha elegida, el primero lee la frase antes que el banco (cuatro familias) y el
    // segundo solo si el banco calla. Ninguno calcula: dicen qué pregunta llana hacerle al banco. Sin sus pesos, nada cambia.
    const banco = (frase: string) => answerBankQuestion(session.ledger, key, lang, names, frase, ctx(), todayLocal(), pin, mode, patterns, convo, frame, { advisorName, greetPending: greet != null && !greetSpentRef.current, callIndex: nameCallCount.current + tratoCount.current, cierreCordial: namedFarewellRef.current }, hiloRef.current);
    let r = fu ?? (pin ? banco(clean) : conOidos(clean, lang, todayLocal(), session.ledger, banco));
    // LA LIBRETA (1.3.1036): el turno queda registrado con su respuesta
    // antes de cualquier salida temprana — el acto dictado entra en la
    // pila aunque el turno siga por la puerta del relato o de la orden.
    hiloRef.current = aplicarTurno(hiloRef.current, clean, new Date().toISOString(), { respondido: r.kind === "answer" });
    if (!fu && r.kind === "answer" && r.family === "social") tratoCount.current += 1;
    /* LA CURA V2: la cascada no tuvo respuesta; el borrador de la
     * puerta desnuda, guardado arriba, se presenta ahora. */
    if (relatoDesnudo && r.kind === "unknown") {
      acuseRef.current = null;
      setRelato(relatoDesnudo);
      setRelatoRaw(clean);
      setResult(null);
      setFrame(null);
      setConvo(null);
      setText("");
      return;
    }
    /* LA CUARTA PIEZA: la cascada no tuvo respuesta; la pregunta
     * de la acción, guardada arriba, se presenta ahora. */
    if (relatoAccion && r.kind === "unknown") {
      acuseRef.current = null;
      setRelato(relatoAccion);
      setRelatoRaw(clean);
      setResult(null);
      setFrame(null);
      setConvo(null);
      setText("");
      return;
    }
    // 1.3.537 · EL LLAMADO Y EL RENOMBRE, al presentar: el motor oye
    // el nombre a solas y el renombre; la línea que la persona lee
    // la compone la caja — con SU nombre, por la lista cerrada — y
    // el renombre espera su sí en las fichas de abajo.
    if (!fu && r.kind === "answer" && r.nameCall) {
      nameCallCount.current += 1;
      const composed = r.nameCall.form === "greet"
        ? greetCallLine(lang, personName, dayPartOf(new Date()))
        : summonLine(lang, personName, r.nameCall.variant);
      if (r.nameCall.form === "greet") setGreet(null);
      r = { ...r, verdict: composed };
    }
    // 1.3.544 · LA CARA DEL QUE PREGUNTA, al presentar: «¿quién soy
    // yo?» se compone con el nombre de la cuenta, por la lista
    // cerrada de personname.ts (whoamiLine). Sin nombre elegido, el
    // veredicto del motor queda: trae su razón y su invitación.
    if (!fu && r.kind === "answer" && r.whoami) {
      // ESCUDRIÑIO · FRENTE F: la línea del nombre rota su forma —
      // el índice es el de la sesión y el contador avanza al
      // presentarla, para no repetir la misma forma seguida.
      const composed = whoamiLine(lang, personName, nameCallCount.current + tratoCount.current);
      nameCallCount.current += 1;
      if (composed) r = { ...r, verdict: composed };
    }
    // OLA 902 · EL NOMBRE TEJIDO EN EL TRATO, al presentar: el
    // primer saludo de la conversación (la respuesta social al
    // saludo, o el saludo que abre la respuesta a una pregunta) y
    // la primera despedida llevan el nombre de la persona dentro
    // del saludo — «¡Buenos días, Oscar! ¿En qué te ayudo?» — por
    // la lista cerrada de personname.ts. El motor no conoce el
    // nombre: la caja teje su veredicto ya dado, y cada clase gasta
    // su nombre una sola vez por conversación.
    if (!fu && r.kind === "answer" && personName) {
      if (!namedGreetRef.current) {
        const woven = weaveGreetingName(r.verdict, personName, lang);
        if (woven) { r = { ...r, verdict: woven }; namedGreetRef.current = true; }
      }
      if (r.family === "social" && !namedFarewellRef.current) {
        const woven = weaveFarewellName(r.verdict, personName, lang);
        if (woven) { r = { ...r, verdict: woven }; namedFarewellRef.current = true; }
      }
    }
    if (r.kind === "answer") {
      greetSpentRef.current = true;
      if (r.rename) {
        if (r.rename.name) setPendingRename({ name: r.rename.name });
        else setPendingNameAsk(true);
      }
      if (r.personSave) setPendingPersonSave(r.personSave);
    }
    // 1.3.447 · E4, la puerta de reserva del verbo buscar: «¿dónde
    // está…?» tiene forma de pregunta y el banco no la conoce — solo
    // si la cascada se abstiene (unknown) se oye como orden de
    // búsqueda (y, en general, como orden: «¿puedes cambiar el modo
    // a ritmo?» también llega por aquí). El banco tuvo su turno
    // primero; nada se le roba.
    // 1.3.609 · EL ACUSE SIN ACCIÓN: «ok», «gracias», «chale» a solas
    // no son preguntas. Si el banco no los contestó, no van al oído ni
    // a las órdenes: un acuse breve y el hilo queda intacto.
    if (!pin && r.kind === "unknown") {
      const ac = acuseSolo(clean);
      if (ac) {
        setResult(null);
        setText("");
        // ESCUDRIÑIO · FRENTE F: la línea del acuse rota su forma
        // con el índice de trato de la sesión.
        const line = acuseLine(ac, lang, tratoCount.current);
        if (line) { tratoCount.current += 1; importToast({ text: line }); }
        return;
      }
    }
    if (!pin && r.kind === "unknown" && has("advisor.orden")) {
      const orr = parseOrden(session.ledger, key, lang, names, clean, todayLocal());
      if (orr.kind !== "unknown") {
        setOrden(orr);
        setOrdenRaw(clean);
        setResult(null);
        setText("");
        return;
      }
    }
    setResult(r);
    // EL TURNO MUERTO (paso cero de HILO): un turno sin respuesta ya
    // no deja el hilo como estaba — la caja guarda el turno muerto
    // como el convo vivo, con su texto y su familia clasificada, y
    // el marco §20 muere con él (el turno muerto no tiene marco:
    // conservar el del turno contestado anterior mezclaría dos
    // madres). La hija hereda de su madre verdadera.
    if (r.kind === "unknown" && !pin) {
      const muerto = convoTurnoMuerto(clean);
      if (muerto) {
        setFrame(null);
        setConvo(muerto);
      }
    }
    if (r.kind === "answer") {
      setFrame(r.frame ?? null);
      // El marco conversacional describe SIEMPRE la respuesta de la
      // pantalla: la del banco trae el suyo; la del seguimiento §20
      // lo renueva por la costura (convoAfterFollowUp) — si no, el
      // «¿por qué?» siguiente desplegaría la cuenta anterior.
      if (fu) setConvo(convoAfterFollowUp(session.ledger, key, names, convo, clean, todayLocal(), r));
      else setConvo(r.convo ?? null);
      if (r.forgetWord) {
        // OLA 27 (Familia 8, Q27-C1 de Cambios): el olvido RE-LEE el
        // almacén DENTRO de su commit, como sus hermanas (el toque del
        // alias aquí abajo y el pliegue de Ajustes) — la receta vieja
        // calculaba la lista desde la FOTO del render (`patterns`) y
        // la instalaba entera: todo patrón que el estado vivo hubiera
        // ganado después de la foto moría en ese commit. Y va por la
        // puerta guardada: si el estado vivo ya no trae la palabra, no
        // hay cambio y no se deja marco por un no-acto.
        commitGuarded((s) => {
          const live = askPatternsOf(s);
          const next = forgetAlias(live, r.forgetWord!);
          return next.length !== live.length ? { ...s, askPatterns: next } : null;
        }, L("Pregunta al Asesor", "Asked the Advisor"));
      } else {
        const hit = aliasIn(patterns, foldQ(clean));
        if (hit) commit((s) => ({ ...s, askPatterns: touchAlias(askPatternsOf(s), hit.word) }), L("Pregunta al Asesor", "Asked the Advisor"));
      }
      // TUS PREGUNTAS (1.3.923): el intercambio completado se escribe
      // en el registro, desde el resultado FINAL ya tejido (el
      // veredicto tal como se presenta), por la puerta guardada: la
      // entrada se construye dentro del commit contra el estado vivo.
      // Y si la misma lectura ya se preguntó antes, la respuesta
      // fresca lleva su eco: la anterior, con su fecha y su puerta.
      const recEntry = entryFromResult(clean, r, new Date());
      if (recEntry) {
        const before = askRecordOf(session.ledger);
        const prev = pendingEchoRef.current ?? latestOfKey(before, recEntry.key, recEntry.at);
        pendingEchoRef.current = null;
        setEcho(prev);
        if (before.length === 0 && !localStorage.getItem("faro.askrec.taught")) {
          localStorage.setItem("faro.askrec.taught", "1");
          setTaught(true);
        } else setTaught(false);
        commitGuarded((s) => {
          const live = askRecordOf(s);
          return live.some((e) => e.id === recEntry.id) ? null : appendEntry(s, recEntry);
        }, L("Pregunta al Asesor", "Asked the Advisor"));
      } else {
        setEcho(null);
        setTaught(false);
      }
    }
    setText(""); // al preguntar, la caja se contrae (348)
  }
  seedRef.current = ask;

  // La vuelta de la pregunta: la tarjeta preguntó de qué cuenta sale y
  // la persona tocó una — la MISMA pregunta se recalcula con la cuenta
  // clavada; la tarjeta de la pregunta no cambia (sigue siendo la suya).
  // EL APRENDIZAJE (Ola 11, integrado en 1.3.383): ese toque ES el
  // evento confirmado del que el Asesor aprende — si la pregunta trae
  // una palabra SUYA para la cuenta («mi chequera»), distinta del
  // nombre oficial y sin dígitos, la palabra queda aprendida para esa
  // cuenta. Sin palabra propia no se aprende nada: el toque confirma
  // la cuenta, no una palabra inventada.
  function askBack(o: { id: string; label: string }) {
    if (!asked || !session) return;
    const word = accountWordOf(asked, o.label);
    if (word) {
      // OLA 27 (Familia 8, Q27-C1 de Cambios): el aprendizaje de la
      // vuelta RE-LEE el almacén DENTRO de su commit, como sus
      // hermanas — la receta vieja calculaba desde la foto del render
      // y la instalaba entera, perdiendo todo patrón ganado después
      // de la foto. Por la puerta guardada: learnAlias devuelve la
      // misma referencia cuando rehúsa (dígitos, palabra corta) y una
      // lista nueva cuando aprende o re-confirma — sin cambio no hay
      // marco.
      commitGuarded((s) => {
        const live = askPatternsOf(s);
        const next = learnAlias(live, word, o.id, "account", "card-tap");
        return next !== live ? { ...s, askPatterns: next } : null;
      }, L("Pregunta al Asesor", "Asked the Advisor"));
    }
    ask(asked, { accountId: o.id });
  }

  // La propuesta aceptada (Ola 17): la pregunta propuesta entra en
  // las predeterminadas de la persona, en su lista y su orden — la
  // misma escritura que el pliegue de Ajustes usa (addAskPreset).
  function acceptProposal() {
    if (!session || result?.kind !== "answer" || !result.proposal) return;
    const q = result.proposal.question;
    commit((s) => addAskPreset(s, q), L("Pregunta al Asesor", "Asked the Advisor"));
    importToast({ text: L("Quedó entre tus preguntas a la mano.", "It's among your questions at hand.") });
    setProposalOff(true);
  }

  function register() {
    if (!session || result?.kind !== "answer" || !result.draft) return;
    const d = result.draft;
    const draft: Draft = {
      id: uid(), source: "text", kind: "line", raw: asked, createdAt: new Date().toISOString(),
      day: todayLocal(), sign: "out", amountMinor: d.amountMinor, currency: d.currency,
      concept: d.concept, note: "", book: "expense-variable", unsure: [], missing: [],
    };
    const dup = findDup(draft, session.ledger);
    if (dup) draft.dupOf = dup.id;
    draft.missing = validateDraft(draft).missing;
    commit((s) => addDrafts(s, [draft]), L("Pregunta al Asesor", "Asked the Advisor"));
    importToast({ text: L("Quedó en la bandeja, para revisar.", "It's in the tray, ready to review.") });
    setResult(null);
    setFrame(null);
    setCaps(false);
    setText("");
  }

  /* LAS PUERTAS DEL ACUSE (pieza conv-acuses): el resumen de una
   * tarjeta, en una línea: concepto y monto de cada borrador. Lo
   * usan el acuse del descarte y el de la verificación, para
   * nombrar lo que se soltó o lo que quedó. */
  function resumenRelato(drafts: RelatoDraft[]): string {
    return drafts.map((d) => (d.amountMinor ? `${d.concept} ${formatMoney(d.amountMinor, d.currency, lang)}` : d.concept)).join(" · ");
  }
  function resumenPrograma(drafts: ProgramaDraft[]): string {
    return drafts.map((d) => (d.amountMinor ? `${d.concept} ${formatMoney(d.amountMinor, d.currency, lang)}` : d.concept)).join(" · ");
  }
  function resumenOrden(o: OrdenDraft): string {
    if (o.op === "archivar" || o.op === "corregir-monto" || o.op === "corregir-fecha") return o.concept;
    if (o.op === "tope") return o.categoryName;
    return o.setting;
  }
  function resumenTarjetaViva(): string | null {
    if (relato?.kind === "drafts") return resumenRelato(relato.drafts);
    if (programa?.kind === "schedules") return resumenPrograma(programa.drafts);
    if (orden?.kind === "order") return resumenOrden(orden.order);
    return null;
  }

  // 1.3.445: el toque que dispone del relato — el eco ya dijo lo que
  // se oyó; este toque lo asienta en el libro por la costura de
  // relato-settle (que jamás asienta un duplicado dos veces).
  function confirmRelato() {
    if (!session || relato?.kind !== "drafts") return;
    const drafts = relato.drafts;
    acuseRef.current = resumenRelato(drafts);
    commit((s) => settleRelatoDrafts(s, drafts, lang), L("Asentar el relato", "Post the story"));
    importToast({ text: L("Quedó asentado en tu libro.", "It's posted in your book.") });
    setRelato(null);
  }

  // 1.3.446: el toque que dispone de la programación — el eco ya
  // dijo lo que se oyó; este toque lo deja programado en el libro
  // por la costura de programa-settle (que jamás programa un
  // duplicado dos veces).
  function confirmPrograma() {
    if (!session || programa?.kind !== "schedules") return;
    const drafts = programa.drafts;
    acuseRef.current = resumenPrograma(drafts);
    commit((s) => settleProgramaDrafts(s, drafts), L("Dejar programado", "Schedule it"));
    importToast({ text: L("Quedó programado en tu libro.", "It's scheduled in your book.") });
    setPrograma(null);
  }

  // 1.3.447 · E4: el SÍ de la orden. Archivar y corregir se ejecutan
  // por orden-settle dentro de su commit; el ajuste igual — salvo el
  // modo, que va por la mano del proveedor (chooseMode): su cerca de
  // escritores (modos293) no se toca.
  function confirmOrden() {
    if (!session || orden?.kind !== "order") return;
    const o = orden.order;
    acuseRef.current = resumenOrden(o);
    if (o.op === "ajuste" && o.setting === "mode") {
      chooseMode(o.value as "esencial" | "ritmo" | "completo");
      importToast({ text: L("Quedó cambiado.", "It's changed.") });
    } else if (o.op === "archivar") {
      commit((s) => applyOrdenDraft(s, o), L("Archivar la línea", "Archive the line"));
      importToast({ text: L("Quedó en el Archivo.", "It's in the Archive now.") });
    } else if (o.op === "ajuste") {
      commit((s) => applyOrdenDraft(s, o), L("Cambiar el ajuste", "Change the setting"));
      importToast({ text: L("Quedó cambiado.", "It's changed.") });
    } else if (o.op === "tope") {
      // C6 (2026-12-22): el tope mensual de la categoría, por orden-settle.
      commit((s) => applyOrdenDraft(s, o), L("Fijar el presupuesto", "Set the budget"));
      importToast({ text: L("Quedó fijado el presupuesto.", "The budget is set.") });
    } else {
      commit((s) => applyOrdenDraft(s, o), L("Corregir la línea", "Correct the line"));
      importToast({ text: L("Quedó corregido en tu libro.", "It's corrected in your book.") });
    }
    setOrden(null);
  }

  // 1.3.448 · E5: la oferta de crear nace del relato — el primer
  // borrador fresco sin ubicar cuyo concepto no existe en la
  // estructura. crearDesdeRelato decide (null = nada que crear: el
  // concepto existe, o es un mover); el nombre sale del texto crudo
  // del usuario, con su ortografía.
  const crearOffer = (() => {
    if (!session || !relato || relato.kind !== "drafts" || crear) return null;
    const cand = relato.drafts.find((d) => !d.duplicate && !d.categoryId && d.op !== "mover" && d.op !== "abono" && d.op !== "prestamo" && !d.lentId && !d.loanId);
    if (!cand) return null;
    const step = crearDesdeRelato(session.ledger, lang, names, cand, rawNameFor(relatoRaw, cand.concept) ?? undefined);
    return step ? { step, draft: cand } : null;
  })();

  function startCrear(step: CrearStep, pending: RelatoDraft | null) {
    setCrear({ step, propuesta: step.kind === "pregunta" ? step.propuesta : null, pending });
  }

  // 1.3.448 · E5: el SÍ de la creación — la pieza nace por
  // crear-settle (que repite la cerca de conflictos al nacer y ubica
  // el movimiento que esperaba si ya se asentó); si su relato sigue
  // en pantalla, el borrador queda ubicado para su propio asiento.
  function confirmCrear() {
    if (!session || crear?.step.kind !== "draft") return;
    const { draft } = crear.step;
    const pending = crear.pending;
    // El id de nacimiento se fija AQUÍ (la forma de la casa: c-/s-)
    // para que el borrador abierto quede ubicado con el mismo id
    // que nace dentro del commit; si la cerca repetida encuentra el
    // nombre ya creado, la costura devuelve el existente y el
    // borrador se ubica en él por la misma vía del commit.
    const fixedId = `${draft.esSub ? "s" : "c"}-${uid().slice(0, 8)}`;
    commit((s) => applyCrearDraft(s, names, draft, pending, fixedId).state, L("Crear en tu estructura", "Create in your structure"));
    if (pending && relato?.kind === "drafts" && relato.drafts.includes(pending)) {
      const out = applyCrearDraft(session.ledger, names, draft, null, fixedId);
      if (out.categoryId) {
        setRelato({ ...relato, drafts: relato.drafts.map((d) => (d === pending ? { ...d, categoryId: out.categoryId, subId: out.subId } : d)) });
      }
    }
    importToast({ text: L(`«${draft.nombre}» ya está en tu estructura.`, `"${draft.nombre}" is in your structure now.`) });
    setCrear(null);
  }

  // La fija del sistema: «¿Qué puede hacer el asesor?» — su respuesta no pasa por
  // el motor de preguntas: es la descripción honesta generada del banco
  // en el momento (askpresets.capabilitiesText), rendida como tarjeta de
  // prosa. Corrección de Oscar (2026-11-21 18:46): nada de un folio de
  // preguntas — la honestidad misma es la respuesta.
  function showCaps() {
    setResult(null);
    setFrame(null);
    setAsked(houseQ);
    setCaps(true);
    setCapsOpen(-1);
    setText("");
  }

  // 1.3.456 (Oscar): lo dicho vuelve a la caja tal como se escribió,
  // para corregirlo sin reescribirlo, con el cursor al final; la
  // respuesta vigente se queda en pantalla hasta que la versión
  // editada se envíe. 1.3.536 (fallo de Oscar): el lápiz que lo pedía
  // se va — desde hoy lo pide la tarjeta misma al tocarla, que es lo
  // natural; el cierre se muda a la X de su esquina.
  function editAsked() {
    if (!asked) return;
    setText(asked);
    requestAnimationFrame(() => {
      const el = taRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
      el.scrollIntoView({ block: "nearest" });
    });
  }

  // OLA 833 · LOS BOTONES CERRADOS (orden de Oscar, 2026-12-09/10):
  // ninguna propuesta se escribe con un sí de texto libre. En la app
  // viva ya escribían solo los botones, pero faltaba la tercera
  // salida con nombre: Cambiar. Cambiar cierra la propuesta sin
  // tocar el libro y devuelve las palabras de la persona a la caja,
  // con el cursor puesto; al enviarlas, el motor las oye de nuevo y
  // propone otra vez con sus datos en claro. Así una propuesta mal
  // oída tiene salida sin aceptar nada y sin reescribirlo todo.
  function cambiarPropuesta(cerrar: () => void) {
    cerrar();
    editAsked();
  }

  // 1.3.373 (Oscar, 2026-11-21 19:42): cerrar la respuesta — la tarjeta
  // se va, la respuesta se va, y las preguntas sugeridas del banco
  // reaparecen (viven solo sin respuesta). 1.3.536 (fallo de Oscar):
  // el cierre lo pide la X de la esquina de la tarjeta, sin
  // confirmación; tocar la tarjeta ya no cierra — reedita (editAsked).
  // Así se resuelve el conflicto: dos gestos peleaban por una tarjeta.
  function closeAnswer() {
    setResult(null);
    setRelato(null);
    setPrograma(null);
    setOrden(null);
    setCrear(null);
    setFrame(null);
    setCaps(false);
    setAsked("");
    setCapsOpen(-1);
    setPendingRename(null);
    setPendingNameAsk(false);
    setPendingPersonSave(null);
    setExpediente(null);
    setExpCorte(null);
  }

  // 1.3.537 · EL SÍ DEL RENOMBRE: guardar es escribir en la cuenta
  // (saveAdvisorName) — la nube confirma o no se finge; el nombre
  // nuevo se lee al momento en el título, la casa y Ajustes, porque
  // todos leen el mismo hogar. Sin cuenta (modo local) se dice tal
  // cual: el nombre vive en la cuenta y aquí no hay dónde guardarlo.
  const confirmRename = async () => {
    if (!pendingRename) return;
    const name = pendingRename.name;
    setPendingRename(null);
    const u = await saveAdvisorName(name);
    if (u) {
      setResult({ kind: "answer", family: "meta", verdict: L(`Hecho: desde ahora me llamo ${name}. Pregúntame lo que quieras.`, `Done: from now on my name is ${name}. Ask me anything.`), pieces: [], note: null, source: [], lines: 0 });
    } else {
      setResult({ kind: "answer", family: "meta", verdict: faroUser
        ? L("No pude guardar mi nombre nuevo. Revisa tu conexión e inténtalo de nuevo.", "I couldn't save my new name. Check your connection and try again.")
        : L("No pude guardar mi nombre nuevo: vive en tu cuenta, y este aparato está en modo local. Con tu cuenta puesta, dime «quiero llamarte…» y lo guardo.", "I couldn't save my new name: it lives in your account, and this device is in local mode. Once your account is on, say “I want to call you…” and I'll save it."), pieces: [], note: null, source: [], lines: 0 });
    }
  };

  // 1.3.544 · EL SÍ DEL REGISTRO: guardar es escribir en el LIBRO
  // (applyPersonSave por commit) — el registro viaja con el libro a
  // Supabase por la misma sincronización, y se ve en Ajustes al
  // momento, junto a los dos nombres. «Ahora no» no toca nada.
  const confirmPersonSave = () => {
    if (!pendingPersonSave || !session) return;
    const save = pendingPersonSave;
    setPendingPersonSave(null);
    commit((s) => applyPersonSave(s, save, uid, todayLocal(), lang), L("Registro de la persona", "Your record"));
    setResult({ kind: "answer", family: "meta", verdict: personSaveDone(save, lang), pieces: [], note: null, source: [], lines: 0 });
  };

  const presets = askPresetsOf(session.ledger);
  const presetsTopic = findTopic("preguntas-a-la-mano");

  // TU DÍA EN BREVE (1.3.984): el resumen diario nace en la primera
  // apertura del Asesor del día, a la hora elegida o después, y se
  // congela en esa primera presentación: se compone una vez, se
  // guarda en el libro (resumenesDia) y se escribe en Tus preguntas
  // como una entrada más del registro. El saludo y la cordialidad
  // no se mueven: el resumen es la primera pieza de contenido, bajo
  // el saludo, y se ofrece cerrado — se despliega al tocarlo. En
  // las visitas siguientes la caja es la de siempre y el resumen
  // espera en su icono de la cabecera, que es su camino de vuelta.
  const ajustesDia = session ? resumenDiaAjustesDe(session.ledger) : null;
  const hoyDia = todayLocal();
  const guardadoDia = session ? resumenDeFecha(session.ledger, hoyDia) : null;
  const [resumenShown, setResumenShown] = useState(false);
  const [resumenOpen, setResumenOpen] = useState(false);
  const resumenFrozenRef = useRef(false);
  useEffect(() => {
    if (!session || guardadoDia || resumenFrozenRef.current || !ajustesDia) return;
    if (!resumenTocaHoy(ajustesDia, new Date())) return;
    resumenFrozenRef.current = true;
    const previo = resumenPrevio(session.ledger, hoyDia);
    const nuevo = componerResumenDia(session.ledger, { fecha: hoyDia, lang, fmt, previo });
    const fuentes = [...new Set(nuevo.lineas.flatMap((ln) => ln.fuente))];
    const entry: AskEntry = {
      id: uid(),
      at: new Date().toISOString(),
      day: hoyDia,
      q: L("Tu día en breve", "Your day in brief"),
      verdict: nuevo.lineas.map((ln) => ln.texto).join("\n"),
      note: null,
      key: { family: "resumen-dia", source: fuentes },
      figures: [],
      currency: null,
    };
    commitGuarded((s) => {
      if (resumenDeFecha(s, hoyDia)) return null;
      const conResumen = { ...s, resumenesDia: [...(s.resumenesDia ?? []), nuevo].slice(-62) };
      return appendEntry(conResumen, entry);
    }, L("Tu día en breve", "Your day in brief"));
    // La pieza NO se presenta sola (Oscar, 2026-12-21): el resumen
    // nace y se guarda a su hora, pero su presencia en la caja la
    // decide el icono del amanecer — aparece y desaparece con él,
    // nunca permanente.
  }, [session, guardadoDia, ajustesDia, hoyDia, lang, fmt, commitGuarded]);

  // La puerta de «Faro mismo»: la función nombrada, si su tema del mapa
  // trae ruta, se abre por la vía del Manual (atrás vuelve a la caja).
  const doorTopic = result?.kind === "answer" && result.family === "faro-mismo"
    ? (() => { const tid = FUNCTION_TOPIC[result.source[0] ?? ""]; const tp = tid ? findTopic(tid) : null; return tp?.go ? tp : null; })()
    : null;

  return (
    <section className="ask-box" data-anchor="advisor-ask">
      <div className="ask-head">
        <span className="ask-ico" aria-hidden><Compass size={16} /></span>
        <strong>{askTitle(lang, advisorName)}</strong>
        <Hint topic="preguntar-asesor" />
        {guardadoDia ? (
          <button type="button" className={resumenShown ? "ask-gear is-on" : "ask-gear"} data-anchor="resumen-dia-open" aria-label={L("Tu día en breve", "Your day in brief")} aria-pressed={resumenShown} onClick={() => { if (!resumenShown) setResumenOpen(true); setResumenShown((v) => !v); }}>
            <Sunrise size={15} />
          </button>
        ) : null}
        <button type="button" className="ask-gear" data-anchor="ask-record-open" aria-label={L("Tus preguntas", "Your questions")} onClick={() => { setRecFocus(null); setRecOpen(true); }}>
          <History size={15} />
        </button>
        {has("settings.ask-presets") && presetsTopic?.go ? (
          <button type="button" className="ask-gear" data-anchor="ask-presets-gear" aria-label={L("Ajustar las preguntas a la mano", "Adjust the questions at hand")} onClick={() => goTopic(presetsTopic.id, presetsTopic.go!, "preguntar-asesor")}>
            <Settings size={15} />
          </button>
        ) : null}
      </div>
      <div className="ask-row">
        <div className={`ask-field${escucha ? " is-on" : ""}`}>
          <textarea
            ref={taRef}
            className="ask-input"
            data-anchor="ask-input"
            rows={1}
            value={text}
            placeholder={L("¿Cómo puedo ayudarte?", "How can I help you?")}
            onFocus={() => setNear(true)}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(text); } }}
          />
          {vozDisponible() ? (
            <button type="button" className="ask-mic" data-anchor="ask-mic" onClick={alternarVoz} aria-label={L("Dictar por voz", "Dictate by voice")} aria-pressed={escucha}>
              <Mic size={16} />
            </button>
          ) : null}
        </div>
        <button type="button" className="ask-go" data-anchor="ask-go" onClick={() => ask(text)} aria-label={L("Preguntar", "Ask")}>
          <Send size={15} />
        </button>
      </div>
      {vozAviso ? <div className="ask-voz-aviso" role="status">{vozAviso}</div> : null}
      {(result || caps || relato || programa || orden || crear || expediente || expCorte || expQue) && asked ? (
        <div className="ask-q-wrap">
          <button type="button" className="ask-q" data-anchor="ask-q" onClick={editAsked} aria-label={L("Reeditar tu pregunta", "Re-edit your question")}>
            <span className="ask-q-label">{L("Tu pregunta", "Your question")}</span>
            <span className="ask-q-text">{asked}</span>
          </button>
          <button type="button" className="ask-q-close" data-anchor="ask-q-close" onClick={closeAnswer} aria-label={L("Cerrar la respuesta", "Close the answer")}>
            <X size={13} />
          </button>
        </div>
      ) : null}
      {expediente ? <ExpedienteCard plan={expediente} today={todayLocal()} /> : null}
      {expQue ? (
        <div className="ask-card" data-anchor="ask-expediente-que">
          <p className="ask-verdict">{L("¿Qué te preparo? Puedo dejarte listo todo lo anotado, o solo una parte.", "What shall I prepare? I can get everything recorded ready, or just one part.")}</p>
          <div className="ask-chips">
            {([[null, L("Todo lo anotado", "Everything recorded")], ["gastos", L("Mis gastos", "My spending")], ["ingresos", L("Mis ingresos", "My income")], ["deudas", L("Mis deudas", "My debts")]] as [string | null, string][]).map(([t, label]) => (
              <button key={label} type="button" className="ask-chip" data-anchor={`exp-que-${t ?? "todo"}`} onClick={() => { setExpQue(false); setExpediente({ scope: "all", key: todayLocal().slice(0, 7), territorios: t ? [t as PlanExpediente["territorios"][number]] : ["ingresos", "gastos", "ahorros", "deudas"], fuera: [], formaPedida: null, sinNombres: false }); }}>{label}</button>
            ))}
            <button type="button" className="ask-chip" data-anchor="exp-que-no" onClick={() => setExpQue(false)}>{L("Ahora no", "Not now")}</button>
          </div>
        </div>
      ) : null}
      {expCorte ? (
        <div className="ask-card" data-anchor="ask-expediente-corte">
          <p className="ask-verdict">{L("Ese corte no lo hace el archivo: la exportación corta por mes, por año o todo lo anotado. ¿Cuál te preparo?", "The file does not make that cut: the export cuts by month, by year, or everything recorded. Which one shall I prepare?")}</p>
          <div className="ask-chips">
            {([["month", L("Este mes", "This month")], ["year", L("Este año", "This year")], ["all", L("Todo lo anotado", "Everything recorded")]] as [ExportScope, string][]).map(([scope, label]) => (
              <button key={scope} type="button" className="ask-chip" data-anchor={`exp-corte-${scope}`} onClick={() => { const r = planExpediente(expCorte, todayLocal(), scope); setExpCorte(null); if (r.ok) setExpediente(r.plan); }}>{label}</button>
            ))}
            <button type="button" className="ask-chip" data-anchor="exp-corte-no" onClick={() => setExpCorte(null)}>{L("Ahora no", "Not now")}</button>
          </div>
        </div>
      ) : null}
      {caps ? (
        <div className="ask-card" data-anchor="ask-card">
          {(() => { const c = capabilitiesText(lang); return (<>
            <p className="ask-verdict">{addressHeadline(selfIntro(lang, advisorName) + c.intro, personName)}</p>
            {/* 1.3.412 (Oscar): la descripción deja la lista interminable —
                cada grupo es una tarjeta desplegable, una abierta a la vez,
                todas cerradas al llegar. El texto no cambia: sale del banco. */}
            <div className="ask-caps">
              {c.groups.map((g, i) => (
                <div key={g.title} className="ask-caps-group">
                  <button type="button" className="ask-caps-head" aria-expanded={capsOpen === i} onClick={() => setCapsOpen((v) => (v === i ? -1 : i))}>
                    <span className="ask-caps-kicker">{g.title}</span>
                    <ChevronDown size={15} className="ask-caps-chev" aria-hidden />
                  </button>
                  {capsOpen === i ? (
                    <ul className="ask-caps-list">
                      {g.items.map((it) => (<li key={it}>{it}</li>))}
                    </ul>
                  ) : null}
                </div>
              ))}
              <div className="ask-caps-group">
                <button type="button" className="ask-caps-head" aria-expanded={capsOpen === c.groups.length} onClick={() => setCapsOpen((v) => (v === c.groups.length ? -1 : c.groups.length))}>
                  <span className="ask-caps-kicker">{c.notYetTitle}</span>
                  <ChevronDown size={15} className="ask-caps-chev" aria-hidden />
                </button>
                {capsOpen === c.groups.length ? (<>
                  <ul className="ask-caps-list">
                    {c.notYet.map((it) => (<li key={it}>{it}</li>))}
                  </ul>
                  <p className="ask-caps-note">{c.notYetNote}</p>
                </>) : null}
              </div>
            </div>
            <p className="ask-note">{c.limits}</p>
          </>); })()}
        </div>
      ) : null}
      {relato?.kind === "drafts" ? (
        <div className="ask-card" data-anchor="ask-relato">
          <p className="ask-verdict">{relato.echo.split("\n\n")[0]}</p>
          <div className="ask-relato-rows">
            {relato.drafts.map((d, i) => {
              // 1.3.463 · SIN REPETIR: cada tarjetita lleva arribita
              // su palabra (Gasto, Ingreso, Mover) y adentro, como
              // detalle, lo que no es repetición: la fecha cuando
              // no es hoy y la cuenta de origen o destino.
              const det: string[] = [];
              if (d.date !== todayLocal()) det.push(d.date);
              if (d.op === "gasto" && d.from) det.push(`${L("desde", "from")} ${d.from.label}`);
              if (d.op === "ingreso" && d.to) det.push(`${L("a", "to")} ${d.to.label}`);
              if (d.op === "abono" && d.from && d.srcMinor == null) det.push(`${L("desde", "from")} ${d.from.label}`);
              // 1.3.486 · EL SEGUNDO MONTO SE DECLARA EN LA TARJETITA:
              // el abono oído en otra moneda dice lo que salió de la
              // cuenta en su moneda (y ocupa el lugar del «desde»:
              // trae la cuenta consigo). El aviso del estimado NO va
              // en esta línea: es una instrucción de actuar y se
              // pinta en su propia superficie (.ask-relato-est), por
              // la ley de envoltorio — nada de texto suelto.
              if (d.op === "abono" && d.srcMinor != null) det.push(L(`salieron ${formatMoney(d.srcMinor, d.srcCurrency ?? d.currency, lang)}${d.from ? ` de ${d.from.label}` : ""}`, `${formatMoney(d.srcMinor, d.srcCurrency ?? d.currency, lang)} left${d.from ? ` ${d.from.label}` : ""}`));
              // 1.3.484 · EL PAGO DE VUELTA SE DECLARA EN LA TARJETITA:
              // el abono a un préstamo vivo dice lo que queda (o que
              // con esto queda saldado), para que el usuario lo vea
              // y lo frene en la confirmación si era otra cosa.
              if (d.lentId) det.push((d.debtLeftMinor ?? 0) <= 0
                ? L("abono a su préstamo: con esto queda saldado", "payment toward their loan: this settles it in full")
                : L(`abono a su préstamo: quedan ${formatMoney(d.debtLeftMinor ?? 0, d.debtCurrency ?? d.currency, lang)} pendientes`, `payment toward their loan: ${formatMoney(d.debtLeftMinor ?? 0, d.debtCurrency ?? d.currency, lang)} left`));
              if (d.loanId) det.push((d.debtLeftMinor ?? 0) <= 0
                ? L("abono a tu deuda: con esto queda saldada", "payment toward your debt: this settles it in full")
                : L(`abono a tu deuda: quedan ${formatMoney(d.debtLeftMinor ?? 0, d.debtCurrency ?? d.currency, lang)} pendientes`, `payment toward your debt: ${formatMoney(d.debtLeftMinor ?? 0, d.debtCurrency ?? d.currency, lang)} left`));
              return (
                <div key={i} className="ask-relato-item">
                  <span className="ask-relato-kind">{d.op === "mover" ? L("Mover", "Move") : d.op === "gasto" ? L("Gasto", "Expense") : d.op === "abono" ? L("Abono", "Payment") : d.op === "prestamo" ? (d.debtSide === "debo" ? L("Debo", "I owe") : L("Me deben", "Owed to me")) : L("Ingreso", "Income")}</span>
                  <div className={`ask-relato-row${d.duplicate ? " is-dup" : ""}`}>
                    <span className="ask-relato-main">
                      <span className="ask-relato-concept">{d.op === "abono" ? <CreditCard size={15} aria-hidden /> : null}<span>{d.op === "mover"
                        ? `${d.from?.label ?? ""} → ${d.to?.label ?? ""}`
                        : d.concept}</span></span>
                      <strong className="num">{formatMoney(d.amountMinor, d.currency, lang)}</strong>
                      {d.duplicate ? <span className="ask-relato-dup">{L("ya estaba asentado", "already posted")}</span> : null}
                    </span>
                    {det.length ? <span className="ask-relato-det">{det.join(" · ")}</span> : null}
                    {/* 1.3.486 · EL AVISO DEL ESTIMADO, EN SU SUPERFICIE
                        (Oscar, sobre la foto del banco: «Texto suelto» —
                        la ley de envoltorio manda que ningún texto vaya
                        suelto): el aviso de que el monto es estimado no
                        es un detalle más de la fila, es una instrucción
                        de actuar, y viaja en su propia superficie dentro
                        de la tarjetita, no fundido en la línea del
                        detalle. */}
                    {d.op === "abono" && d.estimated ? <span className="ask-relato-est">{L("El monto de la tarjeta es estimado con la tasa de tu libro: corrígelo si tu banco aplicó otra.", "The card amount is estimated at your book's rate: correct it if your bank applied a different one.")}</span> : null}
                  </div>
                </div>
              );
            })}
          </div>
          {relato.projected ? <p className="ask-note">{relato.projected}</p> : null}
          {/* 1.3.463 (segunda enmienda de Oscar, sobre su foto): la
              pregunta cierra en su propia línea, ABAJO de las
              tarjetitas y antes de los botones — como estaba. */}
          <p className="ask-verdict">{relato.echo.split("\n\n")[1] ?? ""}</p>
          {crearOffer ? (
            <div className="ask-offer">
              <button type="button" className="ask-create-btn" data-anchor="ask-crear-start" onClick={() => startCrear(crearOffer.step, crearOffer.draft)}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                {L(`Crear «${crearOffer.draft.concept}» en tu estructura`, `Create "${crearOffer.draft.concept}" in your structure`)}
              </button>
            </div>
          ) : null}
          <div className="ask-chips">
            {relato.drafts.some((d) => !d.duplicate) ? (
              <>
                <button type="button" className="ask-chip is-fixed" data-anchor="ask-relato-yes" onClick={confirmRelato}>{L("Asentarlo", "Post it")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-relato-change" onClick={() => cambiarPropuesta(() => setRelato(null))}>{L("Cambiar", "Change")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-relato-no" onClick={() => setRelato(null)}>{L("Ahora no", "Not now")}</button>
              </>
            ) : (
              <button type="button" className="ask-chip is-fixed" data-anchor="ask-relato-ok" onClick={() => setRelato(null)}>{L("Entendido", "Got it")}</button>
            )}
          </div>
        </div>
      ) : null}
      {relato?.kind === "ask" ? (
        <div className="ask-card" data-anchor="ask-relato-ask">
          <p className="ask-verdict">{relato.question}</p>
        </div>
      ) : null}
      {programa?.kind === "schedules" ? (
        <div className="ask-card" data-anchor="ask-programa">
          <p className="ask-verdict">{programa.echo.split("\n\n")[0]}</p>
          <div className="ask-relato-rows">
            {programa.drafts.map((d, i) => (
              <div key={i} className="ask-relato-item">
                <span className="ask-relato-kind">{d.op === "gasto" ? L("Gasto", "Expense") : d.op === "abono" ? L("Abono", "Payment") : L("Ingreso", "Income")}</span>
                <div className={`ask-relato-row${d.duplicate ? " is-dup" : ""}`}>
                  <span className="ask-relato-main">
                    <span className="ask-relato-concept">{d.op === "abono" ? <CreditCard size={15} aria-hidden /> : null}<span>{d.concept}</span></span>
                    {d.clase === "fijo" && d.amountMinor !== null
                      ? <strong className="num">{formatMoney(d.amountMinor, d.currency, lang)}</strong>
                      : <span className="ask-relato-dup">{L("solo recordatorio", "reminder only")}</span>}
                    {d.duplicate ? <span className="ask-relato-dup">{L("ya estaba programado", "already scheduled")}</span> : null}
                  </span>
                  <span className="ask-relato-det">{programaCadenceText(lang, d)}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="ask-verdict">{programa.echo.split("\n\n")[1] ?? ""}</p>
          <div className="ask-chips">
            {programa.drafts.some((d) => !d.duplicate) ? (
              <>
                <button type="button" className="ask-chip is-fixed" data-anchor="ask-programa-yes" onClick={confirmPrograma}>{L("Programarlo", "Schedule it")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-programa-change" onClick={() => cambiarPropuesta(() => setPrograma(null))}>{L("Cambiar", "Change")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-programa-no" onClick={() => setPrograma(null)}>{L("Ahora no", "Not now")}</button>
              </>
            ) : (
              <button type="button" className="ask-chip is-fixed" data-anchor="ask-programa-ok" onClick={() => setPrograma(null)}>{L("Entendido", "Got it")}</button>
            )}
          </div>
        </div>
      ) : null}
      {programa?.kind === "ask" ? (
        <div className="ask-card" data-anchor="ask-programa-ask">
          <p className="ask-verdict">{programa.question}</p>
        </div>
      ) : null}
      {orden?.kind === "order" ? (
        <div className="ask-card" data-anchor="ask-orden">
          <p className="ask-verdict">{orden.echo}</p>
          <div className="ask-chips">
            {"alreadyArchived" in orden.order && orden.order.alreadyArchived ? (
              <button type="button" className="ask-chip is-fixed" data-anchor="ask-orden-ok" onClick={() => setOrden(null)}>{L("Entendido", "Got it")}</button>
            ) : (
              <>
                <button type="button" className="ask-chip is-fixed" data-anchor="ask-orden-yes" onClick={confirmOrden}>{L("Hacerlo", "Do it")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-orden-change" onClick={() => cambiarPropuesta(() => setOrden(null))}>{L("Cambiar", "Change")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-orden-no" onClick={() => setOrden(null)}>{L("Ahora no", "Not now")}</button>
              </>
            )}
          </div>
        </div>
      ) : null}
      {orden?.kind === "found" ? (
        <div className="ask-card" data-anchor="ask-orden-found">
          <p className="ask-verdict">{orden.text}</p>
        </div>
      ) : null}
      {orden?.kind === "note" ? (
        <div className="ask-card" data-anchor="ask-orden-note">
          <p className="ask-verdict">{orden.text}</p>
        </div>
      ) : null}
      {orden?.kind === "ask" ? (
        <div className="ask-card" data-anchor="ask-orden-ask">
          <p className="ask-verdict">{orden.question}</p>
        </div>
      ) : null}
      {crear?.step.kind === "pregunta" ? (
        <div className="ask-card" data-anchor="ask-crear">
          <p className="ask-verdict">{crear.step.question}</p>
          <div className="ask-chips">
            <button type="button" className="ask-chip" data-anchor="ask-crear-no" onClick={() => setCrear(null)}>{L("Ahora no", "Not now")}</button>
          </div>
        </div>
      ) : null}
      {crear?.step.kind === "draft" ? (
        <div className="ask-card" data-anchor="ask-crear">
          <p className="ask-verdict">{crear.step.echo}</p>
          <div className="ask-chips">
            <button type="button" className="ask-chip is-fixed" data-anchor="ask-crear-yes" onClick={confirmCrear}>{L("Crearla", "Create it")}</button>
            <button type="button" className="ask-chip" data-anchor="ask-crear-change" onClick={() => cambiarPropuesta(() => setCrear(null))}>{L("Cambiar", "Change")}</button>
            <button type="button" className="ask-chip" data-anchor="ask-crear-no" onClick={() => setCrear(null)}>{L("Ahora no", "Not now")}</button>
          </div>
        </div>
      ) : null}
      {crear?.step.kind === "usar" ? (
        <div className="ask-card" data-anchor="ask-crear-usar">
          <p className="ask-verdict">{crear.step.text}</p>
          <div className="ask-chips">
            <button type="button" className="ask-chip is-fixed" data-anchor="ask-crear-ok" onClick={() => setCrear(null)}>{L("Entendido", "Got it")}</button>
          </div>
        </div>
      ) : null}
      {result?.kind === "unknown" ? (
        <div className="ask-card" data-anchor="ask-card">
          <p className="ask-verdict">{L("Eso todavía no lo sé responder. Esto sí:", "That I can't answer yet. This I can:")}</p>
          <div className="ask-chips">
            {chips.map((c) => (
              <button key={c} type="button" className="ask-chip" data-anchor="ask-chip" onClick={() => { setText(c); ask(c); }}>{c}</button>
            ))}
          </div>
        </div>
      ) : null}
      {result?.kind === "need-amount" ? (
        <div className="ask-card" data-anchor="ask-card">
          <p className="ask-verdict">{L("¿De cuánto sería el gasto? Sin el monto no adivino.", "How much would the spend be? Without the amount I won't guess.")}</p>
          <div className="ask-chips">
            {[50, 100, 200, 500].map((n) => (
              <button key={n} type="button" className="ask-chip" data-anchor="ask-amt-chip" onClick={() => ask(`${asked} $${n}`)}>${n}</button>
            ))}
          </div>
        </div>
      ) : null}
      {result?.kind === "ask-back" ? (
        <div className="ask-card" data-anchor="ask-card">
          <p className="ask-verdict">{result.verdict}</p>
          <div className="ask-chips">
            {result.options.map((o) => (
              <button key={o.id} type="button" className="ask-chip" data-anchor="ask-back-chip" onClick={() => askBack(o)}>
                {o.label} · {fmt(o.minor)}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {result?.kind === "answer" ? (
        <div className="ask-card" data-anchor="ask-card">
          <p className="ask-verdict">{result.verdict}</p>
          <div className="ask-pieces">
            {result.pieces.map((p, i) => {
              /* LO QUE YA TENEMOS (Oscar, 2026-12-10): la pieza del
                 Asesor se viste como el hecho del panel, misma placa,
                 mismo color y mismo icono, un poco mas chico. La clase
                 nace de la palabra que el motor ya escribio; lo que no
                 se reconoce queda neutro, sin inventar direccion. */
              const w = p.label.toLowerCase();
              /* CADA CATEGORÍA CON EL ICONO DE SU FAMILIA (Oscar,
                 2026-12-18, sobre su foto de la resta de gustos:
                 «Apartado del saldo» y «Colchón por cubrir» salían
                 con el mismo cerdito): el mismo icono solo viste a
                 una familia. El colchón es Emergencia (Shield),
                 el retiro es Retiro (Hourglass) y la meta es Meta
                 (Flag) — los mismos emparejamientos que los
                 segmentos de Ahorros ya usan en shell.tsx; el
                 cerdito queda para lo apartado y lo ahorrado. */
              const kind = /^(entró|entra|ingreso|in\b|income|received)/.test(w) ? "in"
                : /^(salió|sale|gasto|gast|out\b|spent|expense)/.test(w) ? "out"
                : /(colchón|cushion)/.test(w) ? "cushion"
                : /(retiro|retirement)/.test(w) ? "retire"
                : /\b(meta|goal)\b/.test(w) ? "goal"
                : /(ahorr|apart|sav)/.test(w) ? "save"
                : /(queda|quedó|libre|left|free|saldo|balance)/.test(w) ? "left" : "plain";
              const PIcon = kind === "in" ? LogIn : kind === "out" ? LogOut : kind === "cushion" ? Shield : kind === "retire" ? Hourglass : kind === "goal" ? Flag : kind === "save" ? PiggyBank : kind === "left" ? Scale : Wallet;
              return (
              <div key={i} className={`ask-piece panel-fact is-${kind}`}>
                <span className="panel-fact-ic"><PIcon aria-hidden /></span>
                <span className="panel-fact-label">{p.label}</span>
                <strong className="panel-fact-val num">{fmt(p.minor)}</strong>
              </div>
              );
            })}
          </div>
          {/* LA FIGURA DE LA RESPUESTA (censo de figuras, 1.3.450):
              cuando el banco declara la figura de esta respuesta
              (1.3.449), la tarjeta la DIBUJA bajo sus piezas, con
              los números reales del libro — la brecha ya la nombra
              el veredicto; la figura enseña la forma. Sin asiento
              de modo: la respuesta no se castiga. */}
          {result.figure ? <BankFigureView figure={result.figure} fmt={fmt} /> : null}
          {result.note ? <p className="ask-note">{result.note}</p> : null}
          {/* LAS ACCIONES DE LA RESPUESTA (Olas 5/10/12, integración
              1.3.383): la respuesta PROPONE — la puerta a donde su
              cifra vive (El Puente) y los verbos que implica — y el
              toque DISPONE: cada acción abre el flujo de la app por
              la vía del Manual, con su vuelta atrás, y nada se
              ejecuta solo. En el orden que el motor declara (VER ·
              HACER · SEGUIR), tope tres. */}
          {result.actions?.length ? (
            <div className="ask-actions" data-anchor="ask-actions">
              {result.actions.slice(0, 3).map((a) => {
                const tp = topicForAction(a.target);
                if (!tp) return null;
                return (
                  <button key={`${a.id}-${a.target}`} type="button" className={`ask-action${a.id === "goto" ? " is-door" : ""}`} data-anchor="ask-action" onClick={() => goTopic(tp.id, tp.go!, "preguntar-asesor")}>
                    {a.label} <ArrowRight size={13} />
                  </button>
                );
              })}
            </div>
          ) : null}
          {/* LA PROPUESTA (Ola 17): la frecuencia propone una
              predeterminada; la tarjeta la ofrece y la persona
              dispone — Guardar la deja entre sus preguntas a la
              mano; «Ahora no» la descarta para esta respuesta. */}
          {result.proposal && !proposalOff ? (
            <div className="ask-proposal" data-anchor="ask-proposal">
              <p className="ask-note">{L(`«${result.proposal.word}» es una palabra que usas mucho. ¿Te dejo su pregunta entre tus preguntas a la mano, lista para tocarla?`, `"${result.proposal.word}" is a word you use a lot. Shall I leave its question among your questions at hand, ready to tap?`)}</p>
              <p className="ask-proposal-q">{result.proposal.question}</p>
              <div className="ask-chips">
                <button type="button" className="ask-chip is-fixed" data-anchor="ask-proposal-yes" onClick={acceptProposal}>{L("Guardarla", "Save it")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-proposal-no" onClick={() => setProposalOff(true)}>{L("Ahora no", "Not now")}</button>
              </div>
            </div>
          ) : null}
          {/* 1.3.537 · EL SÍ DEL RENOMBRE: la pregunta ya la hizo el
              veredicto, en primera persona («¿Quieres llamarme
              “Lumi” desde ahora?»); aquí solo van las dos fichas. */}
          {pendingRename ? (
            <div className="ask-proposal" data-anchor="ask-rename">
              <div className="ask-chips">
                <button type="button" className="ask-chip is-fixed" data-anchor="ask-rename-yes" onClick={() => void confirmRename()}>{L("Sí", "Yes")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-rename-change" onClick={() => cambiarPropuesta(() => { setPendingRename(null); setResult(null); })}>{L("Cambiar", "Change")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-rename-no" onClick={() => { setPendingRename(null); closeAnswer(); }}>{L("Ahora no", "Not now")}</button>
              </div>
            </div>
          ) : null}
          {/* 1.3.544 · EL SÍ DEL REGISTRO: la pregunta ya la hizo el
              veredicto («¿Guardo que tu mamá se llama Rosa?»); aquí
              solo van las dos fichas, como en el renombre. */}
          {pendingPersonSave ? (
            <div className="ask-proposal" data-anchor="ask-person">
              <div className="ask-chips">
                <button type="button" className="ask-chip is-fixed" data-anchor="ask-person-yes" onClick={() => confirmPersonSave()}>{L("Guardarlo", "Save it")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-person-change" onClick={() => cambiarPropuesta(() => { setPendingPersonSave(null); setResult(null); })}>{L("Cambiar", "Change")}</button>
                <button type="button" className="ask-chip" data-anchor="ask-person-no" onClick={() => { setPendingPersonSave(null); closeAnswer(); }}>{L("Ahora no", "Not now")}</button>
              </div>
            </div>
          ) : null}
          {doorTopic ? (
            <div className="ask-door-row">
              <button type="button" className="ask-door" data-anchor="ask-door" onClick={() => goTopic(doorTopic.id, doorTopic.go!, "preguntar-asesor")}>
                {L("Ir allí", "Go there")} <ArrowRight size={13} />
              </button>
              <span className="ask-door-where">{doorTopic.go!.where[lang === "en" ? 1 : 0]}</span>
            </div>
          ) : null}
          {result.draft && !draftOff ? (
            <div className="ask-chips">
              <button type="button" className="ask-chip is-fixed" data-anchor="ask-register" onClick={register}>{L("Registrarlo", "Record it")}</button>
              <button type="button" className="ask-chip" data-anchor="ask-register-change" onClick={() => cambiarPropuesta(() => setDraftOff(true))}>{L("Cambiar", "Change")}</button>
              <button type="button" className="ask-chip" data-anchor="ask-register-no" onClick={() => setDraftOff(true)}>{L("Ahora no", "Not now")}</button>
            </div>
          ) : null}
          {/* DE DÓNDE SALE ESTA CIFRA (cosecha del chat de Inspiración,
              en su forma verdadera): la respuesta declara su procedencia
              en `source` — las CLAVES del mapa de funciones, no ids de
              líneas (la forma que la rama trajo resolvía source como ids
              y no habría pintado nunca: corrección del Canon al integrar,
              asentada en el acta de la ola). Cada clave se resuelve contra
              el mapa y se nombra; la que no resuelve, no se pinta. Las
              piezas de la cifra ya viven arriba, en ask-pieces. */}
          {result.source.length ? (
            <SourceRows ids={result.source} lang={lang} onDoor={(topic) => goTopic(topic.id, topic.go!, "preguntar-asesor")} />
          ) : null}
          {/* LOS PULGARES (cosecha): señal de campo, no examen — el voto
              se guarda en el aparato con la pregunta y la familia, y no
              toca el libro ni sale del teléfono. */}
          <AnswerVote q={asked} family={result.family} lang={lang} />
        </div>
      ) : null}
      {/* TUS PREGUNTAS (1.3.923): el eco de la misma lectura — la
          respuesta anterior, con su fecha, bajo la fresca, y su puerta
          a la entrada exacta del registro. Y la línea de enseñanza de
          una sola vez, bajo la primera respuesta guardada. */}
      {result?.kind === "answer" && echo ? (
        <button type="button" className="ask-echo" data-anchor="ask-echo" onClick={() => { setRecFocus(echo.id); setRecOpen(true); }}>
          {/* 1.3.1058: la forma asentada por Oscar en el banco del
              principal: la tableta de 48 con el icono de 24 centrado
              y estirada al alto del texto, el texto a 13 con
              interlineado 1.35, y la cita en pasado con su
              introducción («La respuesta fue:»). */}
          <span className="ask-echo-tab" aria-hidden><History size={24} /></span>
          <span className="ask-echo-text">{L(`Preguntaste esto el ${entryDateLabel(echo, lang)}. La respuesta fue: ${echo.verdict}`, `You asked this on ${entryDateLabel(echo, lang)}. The answer was: ${echo.verdict}`)}</span>
        </button>
      ) : null}
      {result?.kind === "answer" && taught ? (
        <button type="button" className="ask-taught" data-anchor="ask-taught" onClick={() => { setTaught(false); setRecFocus(null); setRecOpen(true); }}>
          {L("Quedó guardada en Tus preguntas.", "Saved in Your questions.")}
        </button>
      ) : null}
      {recOpen && session ? (
        <AskRecordPage
          focusId={recFocus}
          onClose={() => setRecOpen(false)}
          onReask={(e) => { pendingEchoRef.current = e; setRecOpen(false); ask(e.q); }}
          reAskEntry={(e) => {
            const r = answerBankQuestion(session.ledger, key, lang, names, e.q, ctx(), todayLocal());
            return entryFromResult(e.q, r, new Date());
          }}
        />
      ) : null}
      {greet && !result && !caps && !relato && !programa && !orden && !crear ? (
        <p className="ask-greet" data-anchor="ask-greet">{greet}</p>
      ) : null}
      {/* TU DÍA EN BREVE (1.3.984): la pieza cerrada bajo el saludo,
          en la primera visita del día (o al volver por su icono de
          la cabecera). Se ofrece, no se impone: una línea con su
          puerta; al tocarla se despliega con sus líneas y la
          procedencia de sus cifras, y su ajuste vive en Ajustes. */}
      {guardadoDia && resumenShown && !result && !caps && !relato && !programa && !orden && !crear ? (
        <div className="ask-resumen" data-anchor="resumen-dia">
          <button type="button" className="ask-resumen-head" data-anchor="resumen-dia-toggle" aria-expanded={resumenOpen} onClick={() => setResumenOpen((v) => !v)}>
            <Sunrise size={14} aria-hidden />
            <span>{L("Tu día en breve", "Your day in brief")}</span>
            <span className="ask-resumen-count">{L(`${guardadoDia.lineas.length} ${guardadoDia.lineas.length === 1 ? "línea" : "líneas"}`, `${guardadoDia.lineas.length} ${guardadoDia.lineas.length === 1 ? "line" : "lines"}`)}</span>
            <ChevronDown size={14} className={resumenOpen ? "is-up" : ""} aria-hidden />
          </button>
          {resumenOpen ? (
            <div className="ask-resumen-body">
              {guardadoDia.lineas.map((ln, i) => (
                <p key={i} className="ask-resumen-line">{ln.texto}</p>
              ))}
              <SourceRows ids={[...new Set(guardadoDia.lineas.flatMap((ln) => ln.fuente))]} lang={lang} onDoor={(topic) => goTopic(topic.id, topic.go!, "preguntar-asesor")} />
            </div>
          ) : null}
        </div>
      ) : null}
      {/* LA FILA «A LA MANO» (1.3.369; sitio corregido en la 1.3.371;
          orden fallado en la 1.3.376): vive SIEMPRE — también tras una
          respuesta, que era el conflicto: no había vuelta a verlas —
          pero DEBAJO de la respuesta, como falló Oscar en su teléfono
          (2026-11-21 18:46): primero la pregunta y su respuesta; las
          predeterminadas, después. Y entre las preguntas ofrecidas, las
          de la persona son LAS PRIMERAS (1.3.376, su captura de las
          21:07: Ajustes lo promete — «tus preguntas, primeras en la
          caja» — y la caja lo cumple): en reposo la fila abre las
          preguntas, y las sugerencias del banco van debajo de ella.
          La fija del sistema va primera; después, las de la persona EN
          SU ORDEN. Un toque pregunta al instante. */}
      {/* 1.3.1059 (Oscar, desde su teléfono): sin preguntas suyas a
          la mano, el rótulo «A la mano» no se pinta — la sección se
          defiende sola cuando haya preguntas — y la fija de la casa
          baja a «Sugerencias» como primera (ver el bloque de abajo).
          Con preguntas a la mano, este bloque queda como estaba. */}
      {presets.length > 0 ? (
      <div className="ask-presets" data-anchor="ask-presets">
        <span className="ask-presets-label">{L("A la mano", "At hand")}</span>
        <div className="ask-chips">
          <button type="button" className="ask-chip is-house" data-anchor="ask-preset-fixed" onClick={showCaps}><Compass size={13} aria-hidden /> {houseQ}</button>
          {presets.map((p) => (
            <button key={p.id} type="button" className="ask-chip" data-anchor="ask-preset" onClick={() => ask(p.text)}>{p.text}</button>
          ))}
        </div>
      </div>
      ) : null}
      {/* LAS SUGERENCIAS DEL BANCO (1.3.376): solo en reposo, solo
          TRES, con su propio rótulo — como «A la mano» lleva el suyo —
          y DEBAJO de las preguntas de la persona. El trío rota en cada
          entrada a la caja (askpresets.suggestionTrio). */}
      {!result && !caps && !relato && !programa && !orden && !crear ? (
        <div className="ask-presets" data-anchor="ask-suggest">
          <span className="ask-presets-label">{L("Sugerencias", "Suggestions")}</span>
          <div className="ask-chips">
            {/* 1.3.1059: sin preguntas a la mano, la fija va
                primera aquí, sin signos (pregunta indirecta);
                las sugerencias conservan los suyos. */}
            {presets.length === 0 ? (
              <button type="button" className="ask-chip is-house" data-anchor="ask-preset-fixed" onClick={showCaps}><Compass size={13} aria-hidden /> {houseQ.replace(/^¿/, "").replace(/\?$/, "")}</button>
            ) : null}
            {suggestionTrio(chips, entry).map((c) => (
              <button key={c} type="button" className="ask-chip" data-anchor="ask-chip" onClick={() => { setText(c); ask(c); }}>{c}</button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

/** De dónde sale esta cifra: resuelve las claves de procedencia de la
 * respuesta contra el mapa de funciones y nombra cada fuente, hasta
 * cuatro. Una clave que el mapa no conoce no se pinta: la tarjeta nunca
 * inventa una procedencia. (La forma de la cosecha resolvía `source`
 * como ids de líneas del libro; en el motor, `source` trae las claves
 * del mapa — corrección del Canon al integrar.)
 * LOS PUNTEADOS QUE VIAJAN (1.3.983, pieza de Oscar relayada por
 * Inspiration): el nombre de una fuente cuya función tiene puerta
 * única — la misma resolución que las acciones de la respuesta,
 * topicForAction — viste el punteado de la casa (.term-link, la forma
 * de los términos del Manual) y su toque viaja a esa puerta por la
 * misma vía (goTopic con el tema y su ruta, desde «preguntar-asesor»).
 * El nombre sin puerta única queda en texto plano, sin punteado: un
 * enlace que no viaja es promesa falsa (regla 6 de la ley de
 * envoltorio) y la fila no lo finge. */
function SourceRows({ ids, lang, onDoor }: { ids: string[]; lang: string; onDoor: (topic: NonNullable<ReturnType<typeof topicForAction>>) => void }) {
  const en = lang === "en";
  const seen = new Set<string>();
  const rows: { name: string; topic: ReturnType<typeof topicForAction> }[] = [];
  for (const id of ids) {
    const fn = FARO_FUNCTION_MAP.find((f) => f.id === id);
    if (!fn || seen.has(fn.id)) continue;
    seen.add(fn.id);
    rows.push({ name: en ? fn.name.en : fn.name.es, topic: topicForAction(fn.id) });
    if (rows.length >= 4) break;
  }
  if (!rows.length) return null;
  return (
    <div className="ask-source" data-anchor="ask-source">
      <span className="ask-source-label">{en ? "Where this figure comes from" : "De dónde sale esta cifra"}</span>
      {rows.map(({ name, topic }) => (
        <div key={name} className="ask-source-row">
          {topic ? (
            <button type="button" className="term-link" data-anchor="ask-source-door" onClick={() => onDoor(topic)}>
              {name}
            </button>
          ) : (
            <span>{name}</span>
          )}
        </div>
      ))}
    </div>
  );
}

/** El voto de la respuesta: dos pulgares tranquilos al pie de la tarjeta.
 * Se guarda en el aparato (faro-answer-votes, tope 200) con la pregunta,
 * la familia y la fecha. Es señal de campo para mejorar el Asesor, no
 * una calificación pública, y no sale del teléfono. */
function AnswerVote({ q, family, lang }: { q: string; family: string; lang: string }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const cast = (v: "up" | "down") => {
    setVote(v);
    try {
      const raw = localStorage.getItem("faro-answer-votes");
      const list = raw ? (JSON.parse(raw) as unknown[]) : [];
      list.push({ q, family, vote: v, at: new Date().toISOString() });
      localStorage.setItem("faro-answer-votes", JSON.stringify(list.slice(-200)));
    } catch { /* ignore */ }
  };
  return (
    <div className="ask-vote" data-anchor="ask-vote">
      {/* Ola 675 · al votar, las gracias toman el asiento de la pregunta:
          la fila queda en una línea siempre, con el texto entero. */}
      {vote ? <span className="ask-vote-thanks">{lang === "en" ? "Noted. Thank you." : "Anotado. Gracias."}</span> : <span className="ask-vote-q">{lang === "en" ? "Did this answer help?" : "¿Te sirvió esta respuesta?"}</span>}
      <button type="button" className={`ask-vote-btn${vote === "up" ? " is-on" : ""}`} aria-label={lang === "en" ? "Yes" : "Sí"} aria-pressed={vote === "up"} onClick={() => cast("up")}>
        <ThumbsUp size={14} />
      </button>
      <button type="button" className={`ask-vote-btn${vote === "down" ? " is-on" : ""}`} aria-label={lang === "en" ? "No" : "No"} aria-pressed={vote === "down"} onClick={() => cast("down")}>
        <ThumbsDown size={14} />
      </button>
    </div>
  );
}
