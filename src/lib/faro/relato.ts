/**
 * relato — la capa que ASIENTA lo contado (rama agente, Escalón 1).
 *
 * La idea de Alvin: el usuario hace sus movimientos una vez, en su banco
 * real, y después solo le dice a la app «mirá, hice esto, esto y esto».
 * Esta capa oye ese relato y lo vuelve BORRADORES en datos — operaciones
 * de un esquema cerrado (asentar-gasto, asentar-ingreso, mover) — con su
 * eco en palabras llanas. NO escribe en el libro: la respuesta propone y
 * el toque dispone; el asiento confirmado es la costura de la caja que
 * integra (como hoy viajan `draft` y `proposal` del banco).
 *
 * El patrón heredado de la investigación (Rekodi, HelloBooks): el relato
 * se corta por cláusulas, un borrador por cláusula, eco que repite lo
 * entendido, y la regla de oro — SI NO ESTÁ SEGURO, PREGUNTA: NUNCA
 * ADIVINA. Asentar en la cuenta equivocada es la clase de error crítico
 * de esta capacidad; por eso una cláusula con una casilla obligatoria
 * vacía (monto, concepto, origen, destino) devuelve una pregunta, jamás
 * un borrador adivinado.
 *
 * Fronteras declaradas: la deduplicación cubre gasto e ingreso
 * (mover se deduplica en la costura del asiento); las fechas oídas son
 * hoy/ayer/anteayer y «el N»; el monto con coma decimal mezclado con
 * comas de cláusula es ambiguo y no se fuerza.
 *
 * E2 (encima de E1): el lenguaje figurado y el modismo viven en las
 * tablas FIGURADO_SEED / MODISMO_SEED — la figura se retira de la
 * cláusula antes de parsear (se escucha, no se asienta ni se pide ni
 * se desmiente), el modismo ubica el concepto, los verbos de precio
 * («vale 150») completan la cosa nombrada en la cláusula anterior, y
 * si el relato trajo una figura de estado, el eco responde con el
 * número: lo que quedaría del mes con esto asentado.
 */
import { readAdvisor } from "./advisor.ts";
import { sombraLectoresDe, valorCifraEs, deudaServidaDe, cadenciaServidaDe, type SombraLectores } from "./adaptador-lectores.ts";
import { sombraComposicionDe, type SombraComposicion } from "./adaptador-componedor.ts";
import { cardsOf, cardsOwned } from "./cards.ts";
import { lentOf, lentState, personKey } from "./debts.ts";
import { loansOf, loanState } from "./loans.ts";
import { duesWindow } from "./dues.ts";
import { answerBankQuestion, lineDate, normalizeEs, parseWordNumber, repairAgentText, repairGateTypos } from "./ask2.ts";
import { actoDelDictado } from "./libreta.ts";
import { partirEmisionMixta } from "./mixta.ts";
import { marcaConfigurar, marcaEditar } from "./orden.ts";
import { displayName, makeNamer } from "./defaults.ts";
import { foldQ } from "./lexicon.ts";
import { convertMinor, formatMoney } from "./money.ts";
import type { CreditCard, Currency, Lang, LedgerState, Line, Loan } from "./types.ts"; /* ENMIENDA DE CANON (1.3.1161): la pieza de dictados importa el tipo Loan desde loans.ts, que en su linaje lo reexporta; en este árbol Loan vive en types.ts y loans.ts no lo reexporta. El tipo se toma de su casa; ningún comportamiento cambia. */
import { colorForLine } from "./colors.ts";
import { subIconFor } from "./faces.ts";

type Namer = ReturnType<typeof makeNamer>;

export type RelatoOp = "gasto" | "ingreso" | "mover" | "abono" | "prestamo";
export type RelatoPlace = { id: string; kind: "acct" | "bolsillo"; label: string };
export type RelatoDraft = {
  op: RelatoOp;
  amountMinor: number;
  currency: Currency;
  /** El concepto tal como quedará en la línea (el del libro si se ubicó). */
  concept: string;
  categoryId: string;
  subId: string;
  /** gasto: de qué cuenta salió (si se dijo); ingreso: a cuál entró. */
  from: RelatoPlace | null;
  to: RelatoPlace | null;
  date: string; // YYYY-MM-DD
  clause: string; // la cláusula oída, ya plegada
  /** La línea ya asentada que este borrador repetiría, si la hay. */
  duplicate: string | null;
  /** abono: la tarjeta que se liquida (su id en cardsOf); la costura
   *  la asienta con payCard, nunca como gasto. */
  cardId?: string;
  /** abono en otra moneda (paso 4): lo que SALIÓ de la cuenta
   *  origen, en su moneda, cuando difiere de la de la tarjeta. El
   *  amountMinor del borrador es lo que llega a la tarjeta, en su
   *  moneda; la costura pasa este extremo a payCard, que lo guarda
   *  en el campo opcional de la línea. */
  srcMinor?: number;
  srcCurrency?: Currency;
  /** abono: el monto de la tarjeta se ESTIMÓ desde el monto oído
   *  en la otra moneda, con la tasa del libro (la tarjetita lo
   *  declara: el usuario lo corrige en la confirmación si su banco
   *  aplicó otra tasa, y quedan los dos montos verdaderos). */
  estimated?: boolean;
  /** prestamo: el lado de la deuda — «debo» (me prestaron: la
   *  costura llama addLoan) o «me-deben» (yo presté: addLent). El
   *  concepto del borrador es la persona. */
  debtSide?: "debo" | "me-deben";
  /** El pago de vuelta: el préstamo vivo que este ingreso abona
   *  (la costura lo asienta con payLent: línea de ingreso con
   *  lentId, que es como el motor baja el registro). */
  lentId?: string;
  /** El espejo: la deuda viva que este gasto abona (la costura
   *  lo asienta con payLoan: línea con loanId). */
  loanId?: string;
  /** Lo que queda del préstamo tras este abono, en la moneda
   *  del préstamo (debtCurrency): la tarjetita lo declara. */
  debtLeftMinor?: number;
  debtCurrency?: Currency;
};
export type FiguraKind = "estado-bajo" | "cantidad-grande";
export type RelatoResult =
  | { kind: "drafts"; drafts: RelatoDraft[]; echo: string; figures: FiguraKind[]; projected: string | null; bareOnly?: boolean; sombraLectores?: SombraLectores | null; sombraComposicion?: SombraComposicion | null }
  | { kind: "ask"; question: string; missing: "monto" | "origen" | "destino" | "concepto" | "tarjeta" | "exceso" | "prestamo" | "accion"; bareAsk?: boolean; sombraLectores?: SombraLectores | null; sombraComposicion?: SombraComposicion | null }
  | { kind: "unknown"; figures: FiguraKind[]; sombraLectores?: SombraLectores | null; sombraComposicion?: SombraComposicion | null };

const L = (lang: Lang, es: string, en: string) => (lang === "es" ? es : en);

/* ---------------- los verbos del relato (formas plegadas) ---------------- */

const GASTO = new Set(["pague", "gaste", "compre", "abone", "cancele", "paid", "spent", "bought",
  /* EL TRASLADO · LOS VERBOS QUE LA CLAVE MIDIÓ EN SILENCIO
   * (2026-12-12): «le eché 45 de diésel» (echar es gastar en el
   * tanque), «le giré 150 a mi tía» y «sent 80 to my brother»
   * (girar y enviar son el gasto con persona de la remesa). Las
   * formas son las plegadas: «eché» llega como «eche», «giré»
   * como «gire». */
  "eche", "gire", "sent"] );
const INGRESO = new Set(["entro", "recibi", "cobre", "pagaron", "llego", "ingreso", "received", "earned", "obtuve", "obtuvo",
  /* AÑADIR ES DINERO QUE ENTRA (ola del punto y el temporizador,
   * puerto 1.3.459): «añadí 300 a mi banco» salía como GASTO con
   * concepto «Anadi»; añadir/agregar/depositar son ingreso con su
   * destino, en los dos idiomas. */
  "anadi", "agregue", "deposite", "added", "deposited",
  /* LA CAZA DEL IMPERATIVO (Oscar, 2026-11-25; puerto 1.3.460):
   * el oído nació en pasado (el relato de lo ya hecho) y la orden
   * en imperativo no existía: «ingresa 500 a mi cuenta de Meta»
   * caía en silencio. El imperativo se oye con la misma forma: el
   * borrador se propone y la confirmación dispone. */
  "ingresa", "ingrese", "ingresar", "deposita", "deposite", "depositar", "deposit", "deposits",
  /* «deposa»: la forma que el normalizador deja de «deposita»
   * (su regla del diminutivo le come el «it»); los conjuntos de
   * verbos viven DESPUÉS del plegado, así que la forma que se oye
   * es la plegada. Medido en la caza: «deposita 300 en mi cuenta»
   * era silencio con «deposita» a secas en el conjunto. */
  "deposa",
  /* EL TRASLADO · LOS VERBOS QUE LA CLAVE MIDIÓ EN SILENCIO
   * (2026-12-12): «vendí mi bici» y «sold my old bike» (vender es
   * dinero que entra), «cayó el salario» y «me cayeron 300» (caer
   * es el ingreso que llega). Formas plegadas. */
  "vendi", "vendio", "sold", "cayo", "cayeron",
  /* LA QUINTA PIEZA (2026-12-13): «me dieron 200 por el carro»
   * es dinero que entra dicho por quien recibe: «dieron» entra
   * como verbo de ingreso. En la v4 la frase caía a la rama
   * desnuda y salía como gasto. El «dio» a secas no entra: sin
   * clítico su dirección es ambigua y el bigrama «me dio» ya lo
   * oye verbOf. */
  "dieron"]);
const MOVER = new Set(["movi", "pase", "transferi", "traslade", "meti", "moved", "transferred",
  /* LA CAZA DEL IMPERATIVO (puerto 1.3.460): «mueve 200 pesos de
   * meta a emergencia» fallaba entero — ni relato ni orden lo
   * oían (la orden lo leía como corrección de una línea). El
   * paradigma imperativo del mover entra aquí, con su contrato
   * intacto: origen y destino se resuelven contra el libro o se
   * preguntan. */
  "mueve", "mueva", "mover", "pasa", "transfiere", "traslada", "mete", "move", "moves", "transfer", "transfers"]);
const ALL_VERBS = new Set([...GASTO, ...INGRESO, ...MOVER]);
/* EL MARCO DE LA ORDEN (caza de Oscar, 2026-11-25; puerto
 * 1.3.460): «compré un pollo por 20 pesos y una licuadora por
 * 300, añádelos a mi cuenta» — el «añádelos a mi cuenta» es el
 * MARCO del relato (la orden de asentarlo todo), no una cosa
 * más: el motor lo trataba como cláusula y paría un concepto
 * fantasma («anadelos cuenta») que pedía su monto. Las formas
 * del marco no son verbos de dinero (no fijan gasto ni ingreso:
 * el contenido trae los suyos) y jamás entran en un concepto. */
const FRAME = new Set(["anade", "anadelos", "anadelo", "anadela", "agrega", "agregalos", "agregalo", "apunta", "apuntalos", "apuntalo", "anota", "anotalos", "anotalo", "suma", "sumalos", "ponlos", "ponlo", "add", "adds",
  /* FRENTE DE LAS REGLAS (2026-12-16): el paradigma entero
   * del marco de anotación que la puerta de la anotación
   * oye (todas las personas y registros de anotar, apuntar,
   * registrar, agregar, poner, guardar, meter; log, jot,
   * record, note, enter, save): una palabra del marco jamás
   * es concepto, en ninguna persona — sin esto, «registra
   * un pago de 145» asentaba el concepto «Registra». */
  "anote", "anotas", "anotar", "apunte", "apuntame", "apuntas", "apuntar", "registra", "registre", "registrar", "registrame", "agregue", "agregar", "agregame", "pon", "pone", "ponga", "poner", "ponelo", "ponela", "ponelos", "ponelas", "guarda", "guarde", "guardar", "mete", "meter", "log", "logs", "jot", "record", "records", "note", "notes", "enter", "enters", "save", "saves"]);
/** La cola genérica del destino: «a mi cuenta», «to my account» —
 *  nombra el libro entero, no una cuenta del libro. */
const FRAME_TAIL = new Set(["cuenta", "cuentas", "libro", "account", "book",
  /* OLA 702 (campo, Oscar 2026-12-07): «agrégalo a mis ingresos»
   * es el mismo marco que «añádelos a mi cuenta» — nombra el lado
   * entero del libro al que el dinero va, no una cuenta ni una
   * cosa: sin estas palabras la cláusula sobrevivía como cosa
   * pendiente y pedía el monto de «ingresos». */
  "ingresos", "ingreso", "gastos", "gasto", "income", "expenses"]);
const STOP = new Set(["de", "del", "la", "el", "los", "las", "un", "una", "unos", "unas", "en", "por", "para", "a", "al", "me", "mi", "mis", "the", "an", "of", "my", "con", "sin", "i", "for", "on", "at",
  /* Enmienda de canon al puerto 1.3.459, cazada en el banco vivo:
   * con el corte por oraciones, una cláusula puede NACER con la
   * conjunción al frente («. Y añadí 300 a mi banco.») — el corte
   * de conjunción no la consume porque va en la posición cero, y
   * sin esto la «y» se asentaba como CONCEPTO del ingreso
   * («Ingreso: Y: $300.00»). La conjunción es palabra de función,
   * jamás contenido. */
  "y", "and",
  /* OLA 74 (DIR-A3): los clíticos «le» y «les» jamás son concepto:
   * «le pagué 50 a Juan» asentaba un gasto con concepto «Le», la
   * misma clase de basura que la caza del «añádelos» de Oscar. */
  "le", "les"]);
const CUR_WORDS = new Set(["dolares", "dollars", "pesos", "peso", "cordobas", "usd", "nio", "dolar", "reales",
  /* EL TRASLADO (2026-12-12): «bucks» es palabra de moneda, jamás
   * concepto («18 bucks at the car wash» asentaba «Bucks…»). */
  "bucks",
  /* CORTE 4 DEL FRENTE DE LOS LIBROS (2026-12-24): «verdes»
   * (fallo 35) y «cords»/«cprds» (fallo 36) también son
   * palabras de moneda, jamás concepto. */
  "verdes", "cords", "cprds"]);
/* LA ESPECIE «250 PESOS» (dirimida el 2026-12-25): «pesos» — y su
 * singular «peso» — se lee en córdobas al dictar, por la ley de
 * captura de Oscar del 2026-11-20; la lectura del adversario no
 * gobierna. El singular entra en CUR_NIO, en CUR_WORDS y en las
 * familias de la conversión con la misma palabra. */
/* CORTE 4: las palabras que NOMBRAN moneda junto a un monto —
 * el singular, los códigos y las palabras del resto que el
 * lector no oía («25 dólar», «USD 5», «300 NIO», «20 verdes»,
 * «500 cords» asentaban en la moneda corriente del libro). */
const CUR_USD = new Set(["dolares", "dollars", "usd", "dolar", "verdes", "bucks"]);
const CUR_NIO = new Set(["pesos", "peso", "cordobas", "nio", "cords", "cprds"]);
function monedaDePalabra(w: string): Currency | null {
  if (CUR_USD.has(w)) return "USD";
  if (CUR_NIO.has(w)) return "NIO";
  return null;
}
/* POD 3 · OLEADA DE ENTRADA (2026-11-29): el aproximador («gasté
 * COMO 25 en el uber», «roughly ninety») nombra la vaguedad del
 * monto, jamás la cosa: sin esta cerca se asentaba un gasto con
 * concepto «Como». El aproximador sale del concepto como salen
 * las palabras de función. */
const APPROX = new Set(["como", "casi", "about", "around", "roughly", "like", "aprox", "aproximadamente",
  /* EL TRASLADO (2026-12-12): «netos», «brutos» y sus gemelos
   * califican el monto, no nombran la cosa («1500 netos» dejaba
   * un concepto «Netos»). */
  "netos", "neto", "brutos", "bruto", "net", "gross"]);
/** Los verbos de precio: la cláusula no dice «pagué» — dice lo que la
 *  cosa VALE («vale 150», «costó 40», «salió en 200»): es un gasto cuyo
 *  concepto suele venir de la cláusula anterior. */
const PRECIO = new Set(["vale", "costo", "salio"]);
/** Los verbos de comer: nombran la cosa y la ubican en alimentos aunque
 *  el precio venga en otra cláusula («me comí un pollo…, vale 150»). */
const FOOD = new Set(["comi", "desayune", "almorce", "cene", "comiste", "comio"]);

/* E2 · EL LENGUAJE FIGURADO Y EL MODISMO — la semilla. Son DATOS, no
   ley del motor: el vocabulario local vive como palabra aprendida
   (visible y borrable, la maquinaria de las Olas 11/17); esta tabla es
   la semilla regional con la que el oído arranca. La figura se escucha
   y se retira de la cláusula: jamás se asienta como estado, jamás se
   pide como monto, jamás se desmiente en la respuesta. */
export const FIGURADO_SEED: Array<{ phrase: string; kind: FiguraKind }> = [
  { phrase: "quede sin un real", kind: "estado-bajo" },
  { phrase: "me dejo en la calle", kind: "estado-bajo" },
  { phrase: "quede palmado", kind: "estado-bajo" },
  { phrase: "estoy palmado", kind: "estado-bajo" },
  { phrase: "quede pelado", kind: "estado-bajo" },
  { phrase: "estoy pelado", kind: "estado-bajo" },
  { phrase: "quede quebrado", kind: "estado-bajo" },
  { phrase: "sin un real", kind: "estado-bajo" },
  { phrase: "en la calle", kind: "estado-bajo" },
  { phrase: "palmado", kind: "estado-bajo" },
  { phrase: "pelado", kind: "estado-bajo" },
  { phrase: "un ojo de la cara", kind: "cantidad-grande" },
  { phrase: "una millonada", kind: "cantidad-grande" },
  { phrase: "una fortuna", kind: "cantidad-grande" },
  { phrase: "un dineral", kind: "cantidad-grande" },
  { phrase: "a fortune", kind: "cantidad-grande" },
];
export const MODISMO_SEED: Array<{ phrase: string; concept: string; categoryId: string }> = [
  { phrase: "pollo con tajadas", concept: "Pollo con tajadas", categoryId: "f-alimentos" },
  { phrase: "tajadas", concept: "Tajadas", categoryId: "f-alimentos" },
  /* C1 · D1 (2026-12-22): las comidas del día se ubican en Alimentos;
   * sin categoría, el gasto asentado no aparecía después en «¿cuánto
   * en comida?». El concepto se escribe limpio (también el desliz
   * «almuezo»). */
  { phrase: "lunch", concept: "Almuerzo", categoryId: "f-alimentos" },
  { phrase: "almuerzo", concept: "Almuerzo", categoryId: "f-alimentos" },
  { phrase: "almuezo", concept: "Almuerzo", categoryId: "f-alimentos" },
  { phrase: "desayuno", concept: "Desayuno", categoryId: "f-alimentos" },
  { phrase: "breakfast", concept: "Desayuno", categoryId: "f-alimentos" },
  { phrase: "cena", concept: "Cena", categoryId: "f-alimentos" },
  { phrase: "dinner", concept: "Cena", categoryId: "f-alimentos" },
  { phrase: "groceries", concept: "Súper", categoryId: "f-alimentos" },
];
const TENS = new Set(["veinte", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]);
const UNITS = new Set(["uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]);

type Verb = "gasto" | "ingreso" | "mover";
function verbOf(toks: string[]): Verb | null {
  /* OLA 74 (DIR-A3) · EL PAGO QUE ENTRA SE OYE POR SU BIGRAMA:
   * «Juan me pagó 50» caía en silencio y su gemela «le pagué 50 a
   * Juan» sí asentaba: el par de dirección quedaba cojo. «pagó» en
   * tercera persona se pliega a «pago», que a secas es ambiguo
   * (yo pago / el cheque pago) y NO puede entrar al conjunto del
   * gasto: «me pagó» entero es la señal, el clítico manda la
   * dirección. Lo mismo «me abonó», «me depositó», «me dio». El
   * préstamo («me prestó») NO entra: es otra operación (una deuda,
   * no un ingreso), y su silencio simétrico es el resultado
   * honesto del par DIR-A1. */
  for (let i = 0; i + 1 < toks.length; i++) {
    if (toks[i] === "me" && (toks[i + 1] === "pago" || toks[i + 1] === "abono" || toks[i + 1] === "deposito" || toks[i + 1] === "ingreso" || toks[i + 1] === "dio" || toks[i + 1] === "transfirio")) return "ingreso";
    /* El espejo inglés del mismo bigrama: «Alvin paid me 50»
     * lleva el clítico DESPUÉS del verbo; sin esta línea, el
     * «paid» del conjunto de gasto lo asentaba como gasto y el
     * pago de vuelta nunca abonaba el préstamo (medido por la
     * cerca de liquidación, 2026-11-26). Los demás espejos
     * (gave me, sent me) esperan su espécimen. */
    if ((toks[i] === "paid" || toks[i] === "pays") && toks[i + 1] === "me") return "ingreso";
    /* C1 (2026-12-22): «got paid 750» es la paga que entró, no un
     * gasto llamado «Got». */
    if ((toks[i] === "got" || toks[i] === "get" || toks[i] === "gets") && toks[i + 1] === "paid") return "ingreso";
  }
  for (const t of toks) {
    if (MOVER.has(t)) return "mover";
    if (GASTO.has(t)) return "gasto";
    if (INGRESO.has(t)) return "ingreso";
  }
  return null;
}

/* Las formas del bigrama «me + verbo» también son verbo a todos
 * los efectos (no entran en conceptos ni quedan sueltas): sin
 * esto, «Juan me pagó 50» asentaba el ingreso con concepto «Juan
 * pago», el verbo pegado al nombre. */
const ME_PAGO = new Set(["pago", "abono", "deposito", "ingreso", "dio", "transfirio"]);
function isVerbToken(toks: string[], i: number): boolean {
  return ALL_VERBS.has(toks[i]) || (i > 0 && toks[i - 1] === "me" && ME_PAGO.has(toks[i]))
    || ((toks[i] === "got" || toks[i] === "get" || toks[i] === "gets") && toks[i + 1] === "paid");
}

/* ---------------- tokens y montos con posición ---------------- */

function tokenize(folded: string): string[] {
  return folded.match(/\$?\d+(?:[.,]\d{3})*(?:[.,]\d{1,2})?|[a-z]+/g) ?? [];
}

type Span = { minor: number; currency: Currency; start: number; end: number; explicit: boolean };

function digitValue(tok: string, lang?: Lang): number | null {
  const t = tok.replace("$", "");
  if (!/^\d/.test(t)) return null;
  /* EL TOQUE DE LA TABLA ESPAÑOLA (❄️, alza del
   * 2026-12-20): en español, el token de dígitos lo lee
   * la tabla del lector de cifras, la que la sombra
   * fresca midió cerrada: coma de miles en grupos
   * estrictos, punto decimal de 1 o 2, la forma mixta
   * entera y — por la ENMIENDA DE CANON 1.3.964 (fallo
   * del comandante: gana la cerca de la ola 702) — el
   * punto en grupos estrictos de tres también lee
   * miles. Si el lector se abstiene,
   * el token no es cifra en español. El camino inglés y
   * los conteos de fechas (numAt) quedan con la tabla
   * de la casa, como el toque firmado manda. */
  if (lang === "es") return valorCifraEs(t);
  let v: number;
  if (/^\d{1,3}([.,]\d{3})+$/.test(t)) v = Number(t.replace(/[.,]/g, ""));
  else v = Number(t.replace(",", "."));
  return Number.isFinite(v) && v > 0 ? v : null;
}

/** Los montos de la cláusula, en orden, con su corrida de tokens. Una
 *  palabra-número solo cuenta si está certificada (moneda al lado, un
 *  verbo de movimiento en la cláusula, u otro monto en dígitos) — la
 *  misma disciplina de certificación del lector del banco. */
function amountSpans(toks: string[], dayTok: number | ReadonlySet<number>, def: Currency = "USD", lang?: Lang): Span[] {
  // La cerca: un índice suelto (el día de «el 15») o el conjunto de
  // tokens del ancla de tiempo (dateOf): lo cercado jamás es dinero
  // (ola del punto y el temporizador, puerto 1.3.459 — el 2 de
  // «hace 2 días» no es un gasto de $2).
  const fenced: ReadonlySet<number> = typeof dayTok === "number" ? (dayTok < 0 ? new Set<number>() : new Set([dayTok])) : dayTok;
  const hasVerb = toks.some((t, i) => isVerbToken(toks, i));
  const hasDigit = toks.some((t, i) => !fenced.has(i) && digitValue(t, lang) !== null);
  const spans: Span[] = [];
  // LA MONEDA DE LA FRASE (caza de Oscar, 2026-11-25; puerto
  // 1.3.460): «compré un pollo por 20 pesos y una licuadora por
  // 300» — el 300 sin nombre salía en la moneda del libro
  // (dólares) y la compra era en pesos. La moneda que la frase
  // NOMBRA manda sobre los montos que la frase no nombra, dentro
  // de la misma llamada: el default corriente (running) arranca
  // en la del libro y lo reemplaza la primera moneda nombrada.
  let running = def;
  let i = 0;
  while (i < toks.length) {
    if (fenced.has(i)) { i++; continue; }
    const dv = digitValue(toks[i], lang);
    if (dv !== null) {
      let v = dv;
      let end = i + 1;
      const scale = toks[end] ?? "";
      /* LA «k» DE LA CALLE (lector de montos, 2026-12-26): el
       * tokenizador la separa de su cifra («16.5k» → «16.5» +
       * «k») y cae en este puesto de escala, con «mil»: sin
       * ella el dictado asentaba $16.50 por $16,500. */
      if (scale === "mil" || scale === "thousand" || scale === "k") { v *= 1_000; end++; }
      else if (scale === "millon" || scale === "millones" || scale === "million" || scale === "millions") { v *= 1_000_000; end++; }
      /* LA ESPECIE 17 DEL LIBRO NUEVO (2026-12-27): EL
       * NÚMERO HABLADO A TROZOS, EN CIFRAS — «2 mil 300»,
       * «1 500», «200 30»: el resto pegado, sin token de
       * por medio, es parte del mismo monto y se suma a
       * su escala («2 mil» + 300; el millar suelto de
       * «1 500»; las decenas de «200 30»). Y el trozo que
       * sigue a un «mil» en palabras («mil 200») se pliega
       * en el tramo de la palabra. Dos montos vecinos de
       * verdad traen su verbo o su conector entre ellos:
       * sin token de por medio no hay dos montos. */
      {
        const dv2 = end < toks.length && !fenced.has(end) ? digitValue(toks[end], lang) : null;
        const conEscala = scale === "mil" || scale === "thousand" || scale === "k" || scale === "millon" || scale === "millones" || scale === "million" || scale === "millions";
        if (dv2 !== null) {
          if ((scale === "mil" || scale === "thousand") && dv2 < 1000) { v += dv2; end++; }
          else if (!conEscala && v < 10 && dv2 >= 100 && dv2 < 1000) { v = v * 1000 + dv2; end++; }
          else if (!conEscala && v >= 100 && dv2 < 100) { v += dv2; end++; }
        }
        const prev = spans[spans.length - 1];
        if (prev && prev.end === i && (toks[i - 1] === "mil" || toks[i - 1] === "thousand") && dv < 1000) {
          prev.minor += Math.round(dv * 100);
          prev.end = i + 1;
          i = i + 1;
          continue;
        }
      }
      // LA MONEDA SE OYE: el monto sin palabra de moneda es de la
      // moneda del libro (def), no del dólar por defecto — salvo
      // que la frase ya haya nombrado la suya (running).
      const wEnd = toks[end] ?? "";
      /* EL SIGNO TAMBIÉN NOMBRA (frente de los libros sellados,
       * corte de la moneda, 2026-12-24): el token de dígitos
       * guarda su signo («$15», y «c$200» llega como «c» +
       * «$200») y digitValue lo borra para leer la cifra — la
       * moneda del signo se tiraba con él, y «gasté $15» en un
       * libro en córdobas se asentaba C$15. El signo es nombre
       * de moneda como la palabra: manda y corre. */
      const signed: Currency | null = toks[i].startsWith("$")
        ? (toks[i - 1] === "c" ? "NIO" : "USD")
        : toks[i].endsWith("$") && toks[i].length > 1
          ? "USD"
          : null;
      /* CORTE 4: la moneda se nombra también DESPUÉS con el
       * singular, el código o las palabras del resto, y ANTES
       * con el código o el signo suelto («USD 5», «NIO 300»,
       * «$ 75»): la palabra vecina manda como la pegada. */
      const wPrev = toks[i - 1] ?? "";
      const named: Currency | null = signed
        ?? monedaDePalabra(wEnd)
        ?? monedaDePalabra(wPrev)
        ?? (wPrev === "$" ? "USD" : wPrev === "c$" ? "NIO" : null);
      const cur: Currency = named ?? running;
      if (named) running = named;
      spans.push({ minor: Math.round(v * 100), currency: cur, start: i, end, explicit: named !== null });
      i = end;
      continue;
    }
    let p = parseWordNumber(toks, i);
    /* LA ESPECIE 17: «veinticinco con cincuenta» — el
     * «con» entre un entero corto y su decena redonda es
     * el punto de los centavos (25.50), no la preposición:
     * sin el pliegue nacían dos montos, 25 y 50. */
    if (p && p.value >= 1 && p.value < 100 && toks[p.end] === "con") {
      const pc = parseWordNumber(toks, p.end + 1);
      if (pc && pc.value >= 10 && pc.value < 100 && pc.value % 10 === 0) p = { value: p.value + pc.value / 100, end: pc.end };
    }
    // «un» suelto es artículo, no dinero («compré un pollo»): el 1 en
    // palabra solo cuenta con escala («un mil») o moneda pegada.
    if (p && p.value === 1 && p.end === i + 1 && !CUR_WORDS.has(toks[p.end] ?? "")) { i++; continue; }
    if (p && p.value >= 1) {
      const near = [toks[p.end] ?? "", toks[p.end + 1] ?? ""];
      /* LA PALABRA-NÚMERO QUE NO ES PRECIO (textos sucios
       * al asentar, cerca 1, 2026-12-20): la cantidad
       * dicha en palabras se asentaba como monto —
       * «compre tres quintales a 920» paría un borrador
       * de $3 junto al bueno, «con dos amigos» sin precio
       * paría solo el de $2. La gramática separa: la
       * palabra-número seguida de la COSA es su cantidad
       * («tres quintales», «dos bolsas», «cuatro vacas»,
       * «dos amigos»), no el precio; y la que convive con
       * una cifra en dígitos sin moneda propia es el
       * número de la cosa o su turno («el cuarto dos debe
       * 1200», «salimos los dos»), no un segundo monto.
       * El precio en palabras queda intacto: el que se
       * compone («dos mil», «ciento cuatro», ya consumido
       * por parseWordNumber), el que trae su moneda
       * («tres dolares») y el que cierra su cláusula
       * («me pagaron cien», «gaste veinte en el mercado»:
       * tras él va preposición, verbo o el fin). */
      const despues = toks[p.end] ?? "";
      const esCantidad = despues !== ""
        && !CUR_WORDS.has(despues)
        && !isVerbToken(toks, p.end)
        && digitValue(despues, lang) === null
        && !/^(de|en|a|por|para|con|y|and|el|la|los|las|un|una|cada|del|al|for|of|to|the|an|per|each|on)$/.test(despues);
      /* El nombre compuesto con cifra («7-eleven») no es
       * la cosa ni un segundo monto: su palabra-número va
       * pegada a la cifra y guarda su lectura de siempre
       * (la primera pareja del campo lo cazó: al matarla,
       * el 7 quedaba solo y paría un borrador de $7). */
      const pegadaACifra = i > 0 && digitValue(toks[i - 1], lang) !== null;
      /* LA ESPECIE 17: la palabra-número que TERMINA en la
       * escala («mil 200», «dos mil 300») no es el número
       * de la cosa: es el millar del resto que sigue en
       * cifras, y la exclusión de la convivencia con cifra
       * no la mata — el tramo de la cifra se pliega en
       * este en la rama de dígitos. */
      const terminaEnEscala = toks[p.end - 1] === "mil" || toks[p.end - 1] === "thousand";
      const esNumeroConCifra = hasDigit && !pegadaACifra && !terminaEnEscala && !near.some((x) => CUR_WORDS.has(x));
      const certified = !esCantidad && !esNumeroConCifra && (near.some((x) => CUR_WORDS.has(x)) || hasVerb || hasDigit);
      if (certified) {
        const named: Currency | null = monedaDePalabra(near[0]) ?? monedaDePalabra(near[1]);
        const cur: Currency = named ?? running;
        if (named) running = named;
        spans.push({ minor: Math.round(p.value * 100), currency: cur, start: i, end: p.end, explicit: named !== null });
        i = p.end;
        continue;
      }
    }
    i++;
  }
  return spans;
}

/* ---------------- fechas oídas ---------------- */

function shiftDay(today: string, days: number): string {
  const d = new Date(`${today}T12:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function shiftMonth(today: string, months: number): string {
  const [y, m, d] = today.split("-").map(Number);
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

function numAt(toks: string[], i: number): { v: number; end: number } | null {
  if (i >= toks.length) return null;
  const dv = digitValue(toks[i]);
  if (dv !== null && Number.isInteger(dv)) return { v: dv, end: i + 1 };
  const p = parseWordNumber(toks, i);
  return p ? { v: p.value, end: p.end } : null;
}

/** EL TEMPORIZADOR DE LA CLÁUSULA (ola del punto y el temporizador,
 *  caza de Oscar en su teléfono, 2026-11-25, puerto 1.3.459, en
 *  español y en inglés): cada cláusula trae su propio ancla de
 *  tiempo y el ancla manda sobre SU cláusula, en pasado y en
 *  futuro: ayer, antier, anoche, hace N días/semanas/meses, la
 *  semana pasada, el mes pasado, mañana, en N días, la próxima
 *  semana, el próximo mes (yesterday, day before yesterday, last
 *  night, N days/weeks/months ago, last week/month/year, tomorrow,
 *  day after tomorrow, in N days, next week/month/year). Devuelve
 *  la fecha, los tokens que el ancla consume (timeToks: cercados
 *  para el lector de montos, así el 2 de «hace 2 días» jamás se
 *  lee como $2, y fuera del concepto) y si el ancla es de futuro.
 *  Sin ancla: hoy, sin consumo. El «el N» de siempre sigue: su
 *  token es dayTok. */
function dateOf(toks: string[], today: string): { date: string; dayTok: number; timeToks: Set<number>; future: boolean } {
  const hit = (date: string, used: number[], future = false): { date: string; dayTok: number; timeToks: Set<number>; future: boolean } =>
    ({ date, dayTok: -1, timeToks: new Set(used), future });
  const range = (a: number, b: number): number[] => { const out: number[] = []; for (let j = a; j < b; j++) out.push(j); return out; };
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    const n1 = toks[i + 1] ?? "";
    const n2 = toks[i + 2] ?? "";
    /* POD 3 · OLEADA DE ENTRADA (2026-11-29): el día de la semana
     * nombrado («el viernes») no se leía: el hecho caía HOY y el
     * nombre del día se pegaba a la persona («Coworker viernes»).
     * El día nombrado es su ocurrencia pasada más reciente (hoy,
     * si hoy es ese día), y el token queda marcado como tiempo. */
    if (t in WEEKDAY) {
      const dow = new Date(`${today}T12:00:00`).getDay();
      const delta = (dow - WEEKDAY[t] + 7) % 7;
      return hit(shiftDay(today, -delta), [i]);
    }
    if (t === "ayer" || t === "yesterday" || t === "anoche") return hit(shiftDay(today, -1), [i]);
    if (t === "anteayer" || t === "antier") return hit(shiftDay(today, -2), [i]);
    if (t === "day" && n1 === "before" && n2 === "yesterday") return hit(shiftDay(today, -2), [i, i + 1, i + 2]);
    if (t === "pasado" && n1 === "manana") return hit(shiftDay(today, 2), [i, i + 1], true);
    if (t === "day" && n1 === "after" && n2 === "tomorrow") return hit(shiftDay(today, 2), [i, i + 1, i + 2], true);
    if (t === "manana" || t === "tomorrow") return hit(shiftDay(today, 1), [i], true);
    if (t === "hoy" || t === "today") return hit(today, [i]);
    if (t === "hace" || t === "en" || t === "in") {
      const num = numAt(toks, i + 1);
      if (num) {
        const unit = toks[num.end] ?? "";
        const sgn = t === "hace" ? -1 : 1;
        const used = [i, ...range(i + 1, num.end + 1)];
        if (unit === "dias" || unit === "dia" || unit === "days" || unit === "day") return hit(shiftDay(today, sgn * num.v), used, sgn > 0);
        if (unit === "semanas" || unit === "semana" || unit === "weeks" || unit === "week") return hit(shiftDay(today, sgn * 7 * num.v), used, sgn > 0);
        if (unit === "meses" || unit === "mes" || unit === "months" || unit === "month") return hit(shiftMonth(today, sgn * num.v), used, sgn > 0);
        if (unit === "anos" || unit === "ano" || unit === "years" || unit === "year") return hit(shiftMonth(today, sgn * 12 * num.v), used, sgn > 0);
      }
    }
    {
      const num = numAt(toks, i);
      if (num && (toks[num.end + 1] ?? "") === "ago") {
        const unit = toks[num.end] ?? "";
        const used = range(i, num.end + 2);
        if (unit === "days" || unit === "day") return hit(shiftDay(today, -num.v), used);
        if (unit === "weeks" || unit === "week") return hit(shiftDay(today, -7 * num.v), used);
        if (unit === "months" || unit === "month") return hit(shiftMonth(today, -num.v), used);
        if (unit === "years" || unit === "year") return hit(shiftMonth(today, -12 * num.v), used);
      }
    }
    if ((t === "semana" || t === "week") && (n1 === "pasada" || n1 === "pasado")) return hit(shiftDay(today, -7), [i, i + 1]);
    if ((t === "mes" || t === "month") && (n1 === "pasado" || n1 === "pasada")) return hit(shiftMonth(today, -1), [i, i + 1]);
    if ((t === "ano" || t === "year") && (n1 === "pasado" || n1 === "pasada")) return hit(shiftMonth(today, -12), [i, i + 1]);
    if ((t === "semana" || t === "week") && n1 === "proxima") return hit(shiftDay(today, 7), [i, i + 1], true);
    if ((t === "mes" || t === "month") && n1 === "proximo") return hit(shiftMonth(today, 1), [i, i + 1], true);
    if ((t === "semana" || t === "week" || t === "mes" || t === "month") && n1 === "que" && n2 === "viene") {
      return (t === "semana" || t === "week") ? hit(shiftDay(today, 7), [i, i + 1, i + 2], true) : hit(shiftMonth(today, 1), [i, i + 1, i + 2], true);
    }
    if (t === "last") {
      if (n1 === "week") return hit(shiftDay(today, -7), [i, i + 1]);
      if (n1 === "month") return hit(shiftMonth(today, -1), [i, i + 1]);
      if (n1 === "year") return hit(shiftMonth(today, -12), [i, i + 1]);
      if (n1 === "night") return hit(shiftDay(today, -1), [i, i + 1]);
    }
    if (t === "proxima" || t === "proximo" || t === "next") {
      if (n1 === "semana" || n1 === "week") return hit(shiftDay(today, 7), [i, i + 1], true);
      if (n1 === "mes" || n1 === "month") return hit(shiftMonth(today, 1), [i, i + 1], true);
      if (n1 === "ano" || n1 === "year") return hit(shiftMonth(today, 12), [i, i + 1], true);
    }
  }
  for (let i = 0; i + 1 < toks.length; i++) {
    if ((toks[i] === "el" || toks[i] === "the") && /^\d{1,2}$/.test(toks[i + 1])) {
      const day = Number(toks[i + 1]);
      const next = toks[i + 2] ?? "";
      if (day >= 1 && day <= 31 && !CUR_WORDS.has(next) && next !== "mil") {
        const [y, m] = today.split("-").map(Number);
        let date = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        if (date > today) {
          const prev = new Date(Date.UTC(y, m - 2, day, 12));
          date = prev.toISOString().slice(0, 10);
        }
        return { date, dayTok: i + 1, timeToks: new Set([i, i + 1]), future: date > today };
      }
    }
  }
  return { date: today, dayTok: -1, timeToks: new Set(), future: false };
}

/* ---------------- los lugares (cuentas y bolsillos) ---------------- */

function placesOf(state: LedgerState, names: Namer): RelatoPlace[] {
  const out: RelatoPlace[] = [];
  for (const item of state.structure.catalog) {
    if (item.kind === "acct" && !item.hidden) out.push({ id: item.id, kind: "acct", label: names.catalog(item.id) });
  }
  for (const cat of state.structure.categories) {
    if (cat.id !== "f-ahorro") continue;
    for (const sub of cat.subs) {
      if (!sub.hidden) out.push({ id: sub.id, kind: "bolsillo", label: names.sub(sub.id) });
    }
  }
  return out;
}

const GENERIC: Array<{ re: RegExp; kind: "acct" | "bolsillo" }> = [
  { re: /\b(colchon|mattress)\b/, kind: "bolsillo" },
  { re: /\b(ahorros?|savings)\b/, kind: "bolsillo" },
  { re: /\b(banco|bank|cuenta|account|checking)\b/, kind: "acct" },
];

/** Resuelve la frase de un lugar: el nombre propio manda; el genérico
 *  («el banco», «el colchón») solo resuelve si hay UN candidato —
 *  con dos o ninguno, la respuesta es "amb": se pregunta, no se adivina. */
function resolvePlace(phrase: string, places: RelatoPlace[]): RelatoPlace | "amb" | null {
  /* LAS CURAS DEL ASESOR · C4 (2026-12-22): la etiqueta se
   * limpia con las mismas palabras vacías que la frase («la
   * cuenta del banco» contra «Cuenta del banco» no casaba), y el
   * Spanglish del bolsillo de emergencia (emergency fund) se lee
   * como el bolsillo de emergencia. El genérico sigue igual: con
   * dos candidatos pregunta. */
  const vacias = /\b(el|la|los|las|mi|mis|my|the|de|del|desde|a|al|hacia|para|from|to|into|toward|towards|en|in)\b/g;
  const clean = phrase.replace(vacias, " ").replace(/\bemergency\b/g, "emergencia").replace(/\bemergencias\b/g, "emergencia").replace(/\s+/g, " ").trim();
  if (!clean) return null;
  const named = places.filter((p) => {
    const lab = foldQ(p.label).replace(vacias, " ").replace(/\s+/g, " ").trim();
    return lab === clean || ` ${clean} `.includes(` ${lab} `) || ` ${lab} `.includes(` ${clean} `);
  });
  if (named.length === 1) return named[0];
  if (named.length > 1) return "amb";
  for (const g of GENERIC) {
    if (g.re.test(clean)) {
      const cands = places.filter((p) => p.kind === g.kind);
      if (cands.length === 1) return cands[0];
      return cands.length > 1 ? "amb" : null;
    }
  }
  return null;
}

/* ---------------- ubicar el concepto en el libro ---------------- */

type Filing = { concept: string; categoryId: string; subId: string };

function filingIndex(state: LedgerState, key: string, names: Namer): Map<string, Filing> {
  const idx = new Map<string, Filing>();
  const keys = [key];
  const [y, m] = key.split("-").map(Number);
  const prev = new Date(Date.UTC(y, m - 2, 1, 12));
  keys.push(prev.toISOString().slice(0, 7));
  for (const k of keys) {
    for (const l of state.months[k]?.lines ?? []) {
      const f = foldQ(l.concept);
      if (f && !idx.has(f)) idx.set(f, { concept: l.concept, categoryId: l.categoryId, subId: l.subId });
    }
  }
  for (const cat of state.structure.categories) {
    for (const sub of cat.subs) {
      const label = names.sub(sub.id);
      const f = foldQ(label);
      if (f && !idx.has(f)) idx.set(f, { concept: label, categoryId: cat.id, subId: sub.id });
    }
    const cl = names.cat(cat.id);
    const cf = foldQ(cl);
    if (cf && !idx.has(cf)) idx.set(cf, { concept: cl, categoryId: cat.id, subId: "" });
  }
  return idx;
}

/** La ubicación de un concepto contado: primero el modismo — la frase
 *  tal cual se dijo, con sus palabras de relleno («pollo con tajadas»)
 *  — y después el índice del libro. foodCat es la categoría de
 *  alimentos SOLO si la estructura la tiene ("" si no: no se inventa). */
function filingFor(residual: string, clauseText: string, idx: Map<string, Filing>, foodCat: string): Filing {
  for (const m of MODISMO_SEED) {
    if (new RegExp(`\\b${m.phrase}\\b`).test(clauseText)) {
      return { concept: m.concept, categoryId: m.categoryId === "f-alimentos" ? foodCat : m.categoryId, subId: "" };
    }
  }
  return fileConcept(residual, idx);
}

/** La cláusula sin verbo que nombra LA COSA («me comí un pollo con
 *  tajadas», «el arreglo del carro»): su ubicación queda pendiente
 *  para que una cláusula de precio («vale 150») la complete. */
function pendingFiling(toks: string[], clauseText: string, idx: Map<string, Filing>, foodCat: string): Filing | null {
  const words = toks.filter((t, i) => !STOP.has(t) && !isVerbToken(toks, i) && !PRECIO.has(t) && !FOOD.has(t) && !CUR_WORDS.has(t));
  const residual = words.join(" ").trim();
  if (!residual) return null;
  const filed = filingFor(residual, clauseText, idx, foodCat);
  if (toks.some((t) => FOOD.has(t)) && !filed.categoryId && foodCat) return { ...filed, categoryId: foodCat };
  return filed;
}

/* EL TRASLADO · LA FRASE DESNUDA (2026-12-12): la cláusula sin
 * verbo que trae cosa y monto. La cosa se busca con los tokens del
 * monto y de la moneda fuera; si no hay cosa, no hay borrador (la
 * cláusula sigue su camino). El verbo se infiere: las marcas de
 * ingreso («venta», «salario»…) mandan; sin marca, es gasto, que
 * es lo que la frase desnuda de la calle asienta. El borrador lo
 * construye simpleClause con su maquinaria de siempre. */
const INGRESO_MARCA = new Set(["venta", "salario", "sueldo", "nomina", "paga", "reembolso", "sale", "salary", "paycheck", "refund", "bono", "bonus", "comision", "commission", "aguinaldo", "decimo", "propina", "propinas", "tip", "tips", "devolucion",
  /* LA NOVENA PIEZA (2026-12-13): los nombres de ingreso por
   * naturaleza que faltaban en la marca (pensión, jubilación,
   * quincena, mesada, wages, payroll, income): sin la marca, la
   * cláusula desnuda de ese ingreso se asentaba como gasto por
   * la forma blanca cuando su palabra archivaba como gasto (la
   * lectura falsa nueva del examen 8). Salario, sueldo, nómina,
   * salary y paycheck ya vivían en la marca. */
  "pension", "jubilacion", "quincena", "mesada", "wages", "payroll", "income",
  /* LA DECIMOTERCERA PIEZA (2026-12-13): los mismos nombres
   * también en plural: la marca solo traía el singular y la
   * cláusula de «ventas» perdía el camino de ingreso y caía a
   * la forma blanca como gasto. */
  "ventas", "salarios", "sueldos", "pensiones", "nominas", "quincenas", "mesadas"]);
/* LA CUARTA PIEZA (2026-12-13): las palabras de pregunta y las de
 * tipo ambiguo (un tipo de dos lados: la «renta» puede ser pago o
 * cobro; el «préstamo» puede ser dado o recibido). La forma blanca
 * de la rama desnuda no las admite, y ante ellas la cura pregunta
 * la acción en vez de suponer «gasto». */
const PREGUNTA_PALABRA = new Set(["cuanto", "cuanta", "cuantos", "cuantas", "como", "donde", "cual", "cuales", "cuando", "quien", "quienes", "why", "how", "what", "where", "when", "which", "who"]);
const TIPO_AMBIGUO = new Set(["renta", "alquiler", "rent", "prestamo", "prestamos", "loan", "loans", "deposito", "depositos",
  /* LA QUINTA PIEZA (2026-12-13): «fiado» es un préstamo de la
   * tienda dicho en una palabra (se lleva hoy y se paga después):
   * su tipo es de dos lados y la forma blanca no lo admite. */
  "fiado", "fiada"]);
/* LA CERCA DE LA CORRECCIÓN: «lo del veterinario era 32» y «fix
 * the bagel one, it was 6» son órdenes sobre un movimiento que ya
 * existe (la casa de orden.ts), no movimientos nuevos: la frase
 * desnuda jamás se construye sobre una marca de corrección. */
const CORRECCION_MARCA = new Set(["era", "fue", "was", "corregi", "corregilo", "corregir", "corrige", "fix", "fixes"]);
function bareClause(
  toks: string[], clause: string, date: string, dayTok: ReadonlySet<number>,
  places: RelatoPlace[], idx: Map<string, Filing>, lang: Lang, foodCat: string,
  def: Currency, spans: Span[],
): ClauseOut {
  if (toks.some((t) => CORRECCION_MARCA.has(t))) return null;
  const spanToks = new Set<number>();
  spans.forEach((s) => { for (let i = s.start; i < s.end; i++) spanToks.add(i); });
  const rest = toks.filter((t, i) => !spanToks.has(i) && !CUR_WORDS.has(t));
  if (!rest.length) return null;
  const filed = pendingFiling(rest, clause, idx, foodCat);
  if (!filed || !filed.concept) return null;
  /* LA TERCERA PIEZA (2026-12-13): el monto escrito con el signo
   * «+» delante («+150 por el trabajo») es dinero que entra: la
   * frase desnuda lo asienta como ingreso, no como gasto. */
  const verb: Verb = toks.some((t) => INGRESO_MARCA.has(t)) || /\+ ?\d/.test(clause) ? "ingreso" : "gasto";
  return simpleClause(toks, clause, verb, date, dayTok, places, idx, lang, null, foodCat, def);
}

/* EL TRASLADO · LA REMESA POR SU VERBO (2026-12-12): «le giré
 * 150 a mi tía», «sent 80 to my brother» — el relato oía el verbo
 * como gasto genérico y el borrador salía con el concepto que el
 * archivo encontraba («Home», por «back home»): la persona se
 * perdía. Con verbo de envío, monto y una persona tras «a»/«to»
 * (una persona del registro de remesas o una palabra de parentesco),
 * el borrador es la remesa del libro: categoría de remesas, la sub
 * de envíos y el concepto es la persona tal como la frase la nombra.
 * Sin monto no es esta puerta: manda la cláusula simple, que
 * pregunta el monto como siempre. */
const SEND_VERBS = new Set(["gire", "giro", "girar", "mande", "mando", "mandar", "envie", "envio", "enviar", "sent", "send", "sends"]);
const KIN_WORDS = new Set(["tia", "tio", "mama", "papa", "madre", "padre", "hermano", "hermana", "primo", "prima", "hijo", "hija", "esposo", "esposa", "abuelo", "abuela", "brother", "sister", "mom", "dad", "mother", "father", "son", "daughter", "wife", "husband", "uncle", "aunt", "cousin"]);
function remesaClause(
  state: LedgerState, toks: string[], clause: string, date: string, dayTok: ReadonlySet<number>,
  lang: Lang, def: Currency = "USD",
): ClauseOut | undefined {
  if (!toks.some((t) => SEND_VERBS.has(t))) return undefined;
  const spans = amountSpans(toks, dayTok, def, lang);
  // La persona: tras «a» o «to», una palabra de parentesco o el
  // nombre de una persona del registro de remesas.
  let person: string | null = null;
  for (let i = 1; i < toks.length; i++) {
    const prev = toks[i - 1];
    const prev2 = toks[i - 2] ?? "";
    const trasA = prev === "a" || prev === "to"
      || ((prev === "mi" || prev === "my" || prev === "su" || prev === "his" || prev === "her") && (prev2 === "a" || prev2 === "to"));
    if (!trasA) continue;
    const t = toks[i];
    if (KIN_WORDS.has(t)) { person = t; break; }
  }
  if (!person) {
    for (const p of state.remitPeople ?? []) {
      const words = foldQ(p.name).split(/[^a-zñ]+/).filter((w) => w.length >= 3);
      const hit = words.find((w) => toks.includes(w));
      if (hit) { person = hit; break; }
    }
  }
  /* LA CURA V2 (2026-12-13): con persona y sin monto, la puerta
   * pregunta el monto en vez de ceder la cláusula a la cláusula
   * simple (que la asentaba como gasto sin persona). Con monto y
   * SIN persona, la puerta se abstiene y consume la cláusula: una
   * remesa sin persona no se disfraza de gasto (la v1 cayó en esa
   * lectura falsa dos veces en el examen). Sin persona y sin
   * monto, no es esta puerta. */
  if (!person) return spans.length ? null : undefined;
  if (!spans.length) return { ask: askResult(lang, "monto") };
  // La categoría y la sub de las remesas, como las usa el libro:
  // las de una línea de remesa existente; si no hay, la categoría
  // cuyo nombre las trae.
  let categoryId = "";
  let subId = "";
  outer: for (const m of Object.values(state.months)) {
    for (const l of m.lines) {
      if ((l.categoryId ?? "").includes("remesa")) { categoryId = l.categoryId; subId = l.subId ?? ""; break outer; }
    }
  }
  if (!categoryId) {
    const cat = state.structure.categories.find((c) => c.id.includes("remesa"));
    if (cat) {
      categoryId = cat.id;
      subId = cat.subs.find((s) => s.id.includes("envio"))?.id ?? cat.subs[0]?.id ?? "";
    }
  }
  const s = spans[0];
  return { drafts: [{
    op: "gasto", amountMinor: s.minor, currency: s.currency,
    concept: person.charAt(0).toUpperCase() + person.slice(1),
    categoryId, subId, from: null, to: null, date, clause, duplicate: null,
  }] };
}

/* LA QUINTA PIEZA · LA REMESA QUE LLEGA (2026-12-13): «llegaron
 * los 200 de mi hermano», «vino el dinero de mi tía» — la remesa
 * también se cuenta al revés, con el verbo de llegada y la
 * persona que envía. En la v4 el «llegó» suelto la asentaba como
 * ingreso sin archivo y la persona se perdía. Con verbo de
 * llegada y persona (parentesco o registro de remesas), el
 * borrador es la remesa recibida: ingreso archivado en la
 * categoría de remesas, con la persona por concepto. Sin monto,
 * pregunta el monto como la remesa de ida. Sin persona no es
 * esta puerta: «llegó el salario» sigue su camino de ingreso. */
const ARRIVAL_VERBS = new Set(["llego", "llegaron", "vino", "vinieron", "arrived"]);
function remesaLlegadaClause(
  state: LedgerState, toks: string[], clause: string, date: string, dayTok: ReadonlySet<number>,
  lang: Lang, def: Currency = "USD",
): ClauseOut | undefined {
  if (!toks.some((t) => ARRIVAL_VERBS.has(t))) return undefined;
  let person: string | null = null;
  for (const t of toks) if (KIN_WORDS.has(t)) { person = t; break; }
  if (!person) {
    for (const p of state.remitPeople ?? []) {
      const words = foldQ(p.name).split(/[^a-zñ]+/).filter((w) => w.length >= 3);
      const hit = words.find((w) => toks.includes(w));
      if (hit) { person = hit; break; }
    }
  }
  if (!person) return undefined;
  const spans = amountSpans(toks, dayTok, def, lang);
  if (!spans.length) return { ask: askResult(lang, "monto") };
  let categoryId = "";
  let subId = "";
  outer: for (const m of Object.values(state.months)) {
    for (const l of m.lines) {
      if ((l.categoryId ?? "").includes("remesa")) { categoryId = l.categoryId; subId = l.subId ?? ""; break outer; }
    }
  }
  if (!categoryId) {
    const cat = state.structure.categories.find((c) => c.id.includes("remesa"));
    if (cat) {
      categoryId = cat.id;
      subId = cat.subs.find((s) => s.id.includes("envio"))?.id ?? cat.subs[0]?.id ?? "";
    }
  }
  const s = spans[0];
  return { drafts: [{
    op: "ingreso", amountMinor: s.minor, currency: s.currency,
    concept: person.charAt(0).toUpperCase() + person.slice(1),
    categoryId, subId, from: null, to: null, date, clause, duplicate: null,
  }] };
}

/* PUENTE DE LENGUA · LIBROS 2, 4 Y 7 (2026-12-30): EL
 * DICTADO ARCHIVA EN LA LENGUA DEL LIBRO — «eché 40 de
 * gasolina» sobre un libro que guarda «Gas» asentaba un
 * concepto nuevo «Gasolina» junto al del libro, y la
 * pregunta que seguía sumaba solo lo nuevo ($40 contra los
 * $319.50 del libro). Los pares medidos, en las dos
 * direcciones, y la forma sin separadores de un nombre con
 * guiones («heb» por «H-E-B»): solo archivan al ciudadano
 * del puente cuando ese ciudadano vive en el índice; el
 * nombre exacto del libro, arriba, siempre manda primero. */
const FILE_BRIDGE: [string, string][] = [
  ["gasolina", "gas"], ["gas", "gasolina"],
  ["cafe", "coffee"], ["coffee", "cafe"],
  ["diseno", "freelance design"], ["trabajos de diseno", "freelance design"], ["trabajo de diseno", "freelance design"],
  ["lavar el carro", "car wash"], ["lavar carro", "car wash"], ["lavado del carro", "car wash"],
];
function fileConcept(residual: string, idx: Map<string, Filing>): Filing {
  const f = foldQ(residual);
  const direct = idx.get(f);
  if (direct) return direct;
  for (const [de, a] of FILE_BRIDGE) {
    if (f.trim() === de) { const hit = idx.get(a); if (hit) return hit; }
  }
  for (const [k, v] of idx) {
    const junto = k.replace(/[^a-z0-9]+/g, "");
    if (junto.length >= 3 && junto !== k && f.trim() === junto) return v;
  }
  let best: Filing | null = null;
  let bestLen = 0;
  for (const [k, v] of idx) {
    if (k.length >= 3 && (` ${f} `.includes(` ${k} `) || ` ${k} `.includes(` ${f} `)) && k.length > bestLen) {
      best = v;
      bestLen = k.length;
    }
  }
  if (best) return best;
  return { concept: residual.charAt(0).toUpperCase() + residual.slice(1), categoryId: "", subId: "" };
}

/* ---------------- el corte por cláusulas ---------------- */

function splitClauses(foldedIn: string, today: string, lang?: Lang): Array<{ text: string; fresh: boolean }> {
  /* EL PUNTO CORTA (ola del punto y el temporizador, puerto
   * 1.3.459): el punto es frontera de ORACIÓN, y la oración nueva
   * empieza fresca: el verbo heredado no cruza el punto (un
   * fragmento suelto tras el punto, «The chase.», no hereda el
   * verbo de la oración anterior ni sale a pedir un monto que
   * nadie le dio). El punto entre dígitos (45.50, 1.200) no es
   * frontera: se protege, se corta por oraciones, y se devuelve. */
  const noDec = foldedIn.replace(/(\d)\.(\d)/g, "$1$2");
  const sentences = noDec.split(".").map((s) => s.replace(//g, "."));
  const out: Array<{ text: string; fresh: boolean }> = [];
  let first = true;
  for (const s of sentences) {
    const parts = splitSentence(s, today, lang);
    parts.forEach((text, j) => out.push({ text, fresh: !first && j === 0 }));
    if (parts.length) first = false;
  }
  return out;
}

/** Corta UNA oración en cláusulas: por coma y punto y coma (protegiendo el
 *  separador de miles) y por «y»/`and` cuando lo que sigue trae su propio
 *  verbo o monto — sin partir los números en palabras («treinta y cinco»)
 *  ni las enumeraciones sin verbo («luz y agua» queda en su cláusula y la
 *  reparte el lector de montos). */
function splitSentence(folded: string, today: string, lang?: Lang): string[] {
  /* El separador protegido vuelve como el que era (coma
   * o punto): la restauración antigua lo volvía siempre
   * coma, y con eso la forma europea «2.400» llegaba al
   * lector ya reescrita como «2,400» — la tabla española
   * del lector de cifras, alzada el 2026-12-20, decide
   * sobre la forma que la persona dictó, no sobre la
   * reescrita. En inglés el valor no cambia: su tabla
   * lee los dos separadores como miles. */
  const protectedText = folded.replace(/(\d)([.,])(\d{3})\b/g, (_m, a: string, sep: string, b: string) => a + (sep === "." ? "" : "") + b);
  const rawParts = protectedText.split(/[,;]+/).map((s) => s.replace(//g, ",").replace(//g, ".").trim()).filter(Boolean);
  const out: string[] = [];
  for (const part of rawParts) {
    const toks = tokenize(part);
    const cuts: number[] = [];
    for (let i = 1; i < toks.length; i++) {
      if (toks[i] !== "y" && toks[i] !== "and" && toks[i] !== "then" && toks[i] !== "luego" && toks[i] !== "despues") continue;
      if (toks[i] === "y" || toks[i] === "and") {
        const prev = toks[i - 1];
        const next = toks[i + 1] ?? "";
        if (TENS.has(prev) && UNITS.has(next)) continue; // «treinta y cinco»
      }
      const before = toks.slice(0, i);
      const after = toks.slice(i + 1);
      // 1.3.446 (enmienda de canon al puerto): un lado también trae
      // contenido si trae un verbo de programar (E3) — «programa el
      // internet 50 cada mes y recuérdame pagar la luz» es UN relato
      // de dos cláusulas para el mismo oído que corta los relatos de
      // lo hecho; sin esto, la segunda cláusula se perdía en silencio
      // dentro de la primera.
      const afterHas = verbOf(after) !== null || amountSpans(after, dateOf(after, today).timeToks, "USD", lang).length > 0 || after.some((t) => PROG_VERBS.has(t));
      const beforeHas = verbOf(before) !== null || amountSpans(before, dateOf(before, today).timeToks, "USD", lang).length > 0 || before.some((t) => PROG_VERBS.has(t));
      if (afterHas && beforeHas) cuts.push(i);
    }
    /* LA COMA QUE FALTA (campaña de mutaciones de la Rama, puerto
     * 1.3.457): «moví 200 del banco al colchón pagué la luz 45» —
     * dos cláusulas pegadas sin coma ni «y»: la segunda empezaba
     * con su verbo y la primera ya traía verbo y monto (una
     * cláusula completa). Ahí también se corta: un verbo que
     * aparece tras una cláusula completa abre otra, y el verbo se
     * QUEDA (abre la pieza nueva, no se cae como la conjunción).
     * Sin monto antes no se corta, y un verbo pegado a un corte de
     * conjunción tampoco («…y me entró…» lo corta la «y»: el corte
     * de verbo exige tres tokens de pieza antes, para no partir el
     * «me entró» en dos). */
    const conjSet = new Set(cuts);
    const verbCuts: number[] = [];
    for (let i = 2; i < toks.length; i++) {
      if (!isVerbToken(toks, i) || conjSet.has(i)) continue;
      if ([...conjSet].some((j) => i - j >= 0 && i - j < 3)) continue;
      const before = toks.slice(0, i);
      if (verbOf(before) !== null && amountSpans(before, dateOf(before, today).timeToks, "USD", lang).length > 0) verbCuts.push(i);
    }
    if (!cuts.length && !verbCuts.length) { out.push(part); continue; }
    const verbSet = new Set(verbCuts);
    const pieces: string[] = [];
    let cur: string[] = [];
    toks.forEach((t, i) => {
      if (conjSet.has(i)) { pieces.push(cur.join(" ")); cur = []; }
      else if (verbSet.has(i)) { pieces.push(cur.join(" ")); cur = [t]; }
      else cur.push(t);
    });
    if (cur.length) pieces.push(cur.join(" "));
    out.push(...pieces.filter(Boolean));
  }
  return out;
}

/* ---------------- una cláusula ---------------- */

type ClauseOut = { drafts: RelatoDraft[]; usedPending?: boolean } | { ask: RelatoResult } | null;

function askResult(lang: Lang, missing: "monto" | "origen" | "destino" | "concepto" | "tarjeta" | "accion"): RelatoResult {
  const question =
    missing === "accion" ? L(lang, "Trae un monto pero no sé qué fue. ¿Fue un gasto, un ingreso, un movimiento o un préstamo? Sin saberlo no lo asiento.", "It has an amount but I can't tell what it was. Was it an expense, income, a move, or a loan? Without knowing, I won't post it.")
    : missing === "monto" ? L(lang, "¿De cuánto fue? Sin el monto no lo asiento.", "How much was it? Without the amount I won't post it.")
    : missing === "origen" ? L(lang, "¿De dónde salió? No quiero adivinar la cuenta.", "Where did it come from? I don't want to guess the account.")
    : missing === "destino" ? L(lang, "¿A dónde fue? No quiero adivinar la cuenta.", "Where did it go? I don't want to guess the account.")
    : missing === "tarjeta" ? L(lang, "¿Cuál tarjeta? Sin saber cuál no lo asiento.", "Which card? Without knowing which, I won't post it.")
    : L(lang, "¿De qué fue? Sin el concepto no lo asiento.", "What was it for? Without the concept I won't post it.");
  return { kind: "ask", question, missing };
}

function moverClause(toks: string[], clause: string, date: string, dayTok: ReadonlySet<number>, places: RelatoPlace[], lang: Lang, def: Currency = "USD", forcedBox?: RelatoForced | null): ClauseOut {
  const spans = amountSpans(toks, dayTok, def, lang);
  if (!spans.length) return { ask: askResult(lang, "monto") };
  const text = toks.join(" ");
  const both = text.match(/(?:de|del|desde|from)\s+(.+?)\s+(?:a|al|hacia|para|to|into)\s+(.+)$/);
  /* C4 (2026-12-22): «toward», «en» y «in» también nombran el
   * destino del mover («put 150 toward my emergency fund», «puse
   * 60 en el emergency fund»). */
  const onlyTo = !both ? text.match(/(?:\ba|\bal|hacia|para|\bto|into|towards?|\ben|\bin)\s+(.+)$/) : null;
  const onlyFrom = !both && !onlyTo ? text.match(/(?:de|del|desde|from)\s+(.+)$/) : null;
  /* LA CONTINUACIÓN DE LUGAR (tanda del traslado, 2026-12-13):
   * el lado forzado es el que la respuesta nombró cuando esta
   * puerta preguntó el otro. Se resuelve contra el libro con el
   * mismo resolvePlace de las capturas, y solo en el punto
   * donde la pregunta saldría: si no resuelve, la pregunta sale
   * como siempre y ningún lugar se adivina. Sin forzado, esta
   * puerta corre como siempre. */
  const ladoForzado = (txt?: string): RelatoPlace | null => {
    if (!txt) return null;
    const r = resolvePlace(txt, places);
    return r === "amb" || r === null ? null : r;
  };
  let from: RelatoPlace | null = null;
  let to: RelatoPlace | null = null;
  if (both) {
    const f = resolvePlace(both[1], places);
    if (f === "amb" || f === null) {
      const ff = ladoForzado(forcedBox?.fromText);
      if (!ff) return { ask: askResult(lang, "origen") };
      from = ff;
    } else from = f;
    const t = resolvePlace(both[2], places);
    if (t === "amb" || t === null) {
      const ft = ladoForzado(forcedBox?.toText);
      if (!ft) return { ask: askResult(lang, "destino") };
      to = ft;
    } else to = t;
  } else if (onlyTo) {
    const t = resolvePlace(onlyTo[1], places);
    if (t === "amb" || t === null) {
      const ft = ladoForzado(forcedBox?.toText);
      if (!ft) return { ask: askResult(lang, "destino") };
      to = ft;
    } else to = t;
    const ff = ladoForzado(forcedBox?.fromText);
    /* (Revisado el mismo día: la casa guarda «mover sin origen:
     * pregunta el origen, no lo adivina» — relato E1 y la caza del
     * imperativo. Asumir el saldo sería un valor por defecto que la
     * ley no da; el origen se sigue preguntando. Quedan las otras
     * dos curas de C4: la etiqueta limpia y «toward/en/in».) */
    if (!ff) return { ask: askResult(lang, "origen") };
    from = ff;
  } else if (onlyFrom) {
    const f = resolvePlace(onlyFrom[1], places);
    if (f === "amb" || f === null) {
      const ff = ladoForzado(forcedBox?.fromText);
      if (!ff) return { ask: askResult(lang, "origen") };
      from = ff;
    } else from = f;
    const ft = ladoForzado(forcedBox?.toText);
    if (!ft) return { ask: askResult(lang, "destino") };
    to = ft;
  } else {
    const ff = ladoForzado(forcedBox?.fromText);
    const ft = ladoForzado(forcedBox?.toText);
    if (!ff) return { ask: askResult(lang, "origen") };
    from = ff;
    if (!ft) return { ask: askResult(lang, "destino") };
    to = ft;
  }
  const s = spans[0];
  return { drafts: [{ op: "mover", amountMinor: s.minor, currency: s.currency, concept: "", categoryId: "", subId: "", from, to, date, clause, duplicate: null }] };
}

/* EL PAGO DE LA TARJETA (prioridad de la casa, 2026-11-26): pagar la
 * tarjeta NO es un gasto — el gasto ya contó al comprar; el pago
 * liquida la deuda (en el motor: payCard, una transferencia xfer
 * inactiva que no cuenta en ninguna lectura). El relato lo asentaba
 * como gasto con concepto «Tarjeta» y el mes contaba dos veces la
 * misma compra: un error vivo en lo publicado, no un hueco. Esta
 * puerta corre antes que la cláusula simple cuando el verbo es de
 * gasto y la cláusula trae un verbo de pagar: si nombra la tarjeta
 * como OBJETO del pago (no como instrumento: «con la tarjeta»
 * sigue siendo gasto), el borrador es un abono contra la tarjeta
 * nombrada o la única del libro. Devuelve undefined cuando no es
 * un pago de tarjeta (manda la cláusula simple), null cuando lo
 * es pero el libro no tiene tarjetas (pasa en silencio: asentar
 * un gasto falso sería peor, y crear la tarjeta es otra puerta). */
const PAY_TOK = new Set(["pague", "pago", "pagar", "abone", "abono", "abonar", "paid", "pay", "pays"]);
const CARD_TOK = new Set(["tarjeta", "tarjetas", "card", "cards"]);
/* LA SEXTA PIEZA (2026-12-13) · EL ABONO POR EL VERBO DE ENTRADA:
 * los verbos de dinero que entra (depositar, ingresar, añadir,
 * agregar) con una tarjeta por destino son un ABONO, no un
 * ingreso: el dinero va a la tarjeta, no entra al libro. Hasta
 * la quinta pieza esta puerta solo corría con verbo de pago y
 * «deposité 200 a la tarjeta Visa» salía como ingreso suelto
 * (la lectura falsa heredada que el examen 5 midió en los dos
 * árboles). Estos verbos abren la puerta SOLO cuando la cláusula
 * nombra una tarjeta (las guardas de abajo mandan: nombre, red,
 * últimos 4 o la palabra tarjeta, y el «con la tarjeta» como
 * medio sigue fuera). Sin tarjeta, el ingreso de canon sigue:
 * «añadí 300 a mi banco» no pasa por aquí. */
const ENTER_CARD_TOK = new Set(["deposite", "deposa", "deposito", "deposit", "deposits", "deposited", "depositar", "ingrese", "ingresa", "ingreso", "ingresar", "anadi", "agregue", "added"]);

function cardClause(
  state: LedgerState, toks: string[], clause: string, date: string, dayTok: ReadonlySet<number>,
  places: RelatoPlace[], idx: Map<string, Filing>, lang: Lang, def: Currency = "USD",
): ClauseOut | undefined {
  if (!toks.some((t) => PAY_TOK.has(t) || ENTER_CARD_TOK.has(t))) return undefined;
  /* LIBRO 1 · LAS TARJETAS DE LA PERSONA (2026-12-30): la cláusula
   * resuelve contra las tarjetas PROPIAS (cardsOwned), no contra la
   * lista de pantalla (cardsOf), que trae los presets virtuales del
   * catálogo: con una sola tarjeta guardada, la desambiguación
   * preguntaba «¿cuál?» nombrando Chase, Wells Fargo y PayPal, que
   * el libro no tiene como suyas. El catálogo sigue en cardsOf para
   * la pantalla y el alta; aquí solo manda lo guardado. */
  const cards = cardsOwned(state);
  const text = toks.join(" ");
  // La tarjeta nombrada por su nombre, su red o sus últimos 4.
  // ADJUDICACIÓN DE CANON (puerto 1.3.482): el nombre manda sobre
  // la red — si exactamente una tarjeta casa por su NOMBRE, es
  // esa, aunque otras compartan su red (un libro real trae varias
  // tarjetas de la red Visa: «pagué la Visa» nombra a la que se
  // llama Visa). La red y los últimos 4 nombran solo cuando
  // ningún nombre casa. En la copia el empate no existía (sus
  // tarjetas traían redes distintas) y la regla plana bastaba.
  let named: CreditCard | null = null;
  let namedAmb = false;
  const byName = cards.filter((c) => {
    const nameWords = foldQ(c.name).split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    return nameWords.length > 0 && nameWords.every((w) => toks.includes(w));
  });
  if (byName.length === 1) named = byName[0];
  else if (byName.length > 1) namedAmb = true;
  else {
    for (const c of cards) {
      const hit = (c.network != null && c.network !== "" && toks.includes(c.network))
        || (c.last4 !== "" && toks.includes(c.last4));
      if (hit) { if (named && named.id !== c.id) namedAmb = true; else named = c; }
    }
  }
  const ti = toks.findIndex((t) => CARD_TOK.has(t));
  if (ti < 0 && !named) return undefined;
  // «con la tarjeta» / «with the card»: la tarjeta es el medio con
  // que se pagó otra cosa, no lo pagado — manda la cláusula simple.
  /* LA RONDA DEL MEDIO (2026-12-26, sobre la cerca de la 1041):
   * la cerca miraba solo «con»/«with» a una o dos palabras, y la
   * familia del espécimen seguía cayendo en abono por dos
   * rendijas medidas con sonda: el medio en gerundio («pagué 40
   * de uber usando la visa», «paid 40 for uber using my visa»)
   * y el modificador que aleja la marca a tres palabras («con
   * mi nueva visa», «with my new visa»). La regla ahora escanea
   * hacia atrás desde el token de la tarjeta saltando el relleno
   * (artículos, posesivos y el modificador) hasta tres pasos: si
   * la primera palabra con peso es la marca del medio, la
   * tarjeta es el medio. Las contraformas quedan fuera por su
   * primera palabra con peso: «de la visa» (de), «a la visa»
   * (a), «a la tarjeta visa» (tarjeta). */
  const MEDIO_MARCA = new Set(["con", "with", "usando", "using"]);
  const MEDIO_RELLENO = new Set(["la", "el", "mi", "mis", "my", "the", "una", "un", "nueva", "nuevo", "new"]);
  const esMedio = (pos: number): boolean => {
    for (let p = pos - 1, pasos = 0; p >= 0 && pasos < 3; p--, pasos++) {
      if (MEDIO_RELLENO.has(toks[p])) continue;
      return MEDIO_MARCA.has(toks[p]);
    }
    return false;
  };
  if (ti >= 0 && esMedio(ti)) return undefined;
  /* ENMIENDA DE CANON (1.3.1041): la misma cerca del medio vale
   * para la tarjeta NOMBRADA. La cerca de arriba solo mira la
   * palabra genérica («tarjeta», «card»), así que «pagué 40 de
   * uber con la visa» resolvía la Visa por su nombre y la puerta
   * asentaba un abono a la tarjeta: el gasto se perdía y el pago
   * nunca ocurrió. Si el token que nombra la tarjeta resuelta
   * (su nombre, su red o sus últimos 4) viene precedido de
   * «con»/«with» a una o dos palabras, la tarjeta es el medio
   * con que se pagó otra cosa: manda la cláusula simple. El
   * objeto sigue intacto: «le pagué 40 a la visa» y «pagué 40
   * de la visa» no traen el medio antes del nombre. */
  if (named) {
    const namePos = new Set<number>();
    const nameWords = new Set(foldQ(named.name).split(/[^a-z0-9]+/).filter((w) => w.length >= 3));
    toks.forEach((t, i) => {
      if (nameWords.has(t)) namePos.add(i);
      if (named.network != null && named.network !== "" && t === named.network) namePos.add(i);
      if (named.last4 !== "" && t === named.last4) namePos.add(i);
    });
    for (const p of namePos) {
      if (esMedio(p)) return undefined;
    }
  }
  const spans = amountSpans(toks, dayTok, def, lang);
  const used = new Set<number>();
  spans.forEach((s) => { for (let i = s.start; i < s.end; i++) used.add(i); });
  toks.forEach((t, i) => { if (isVerbToken(toks, i) || FRAME.has(t) || PRECIO.has(t) || CUR_WORDS.has(t) || dayTok.has(i)) used.add(i); });
  if (ti >= 0) {
    used.add(ti);
    if (["la", "el", "mi", "mis", "my", "the", "on"].includes(toks[ti - 1] ?? "")) used.add(ti - 1);
    if (toks[ti + 1] === "de" && (toks[ti + 2] === "credito" || toks[ti + 2] === "credit")) { used.add(ti + 1); used.add(ti + 2); }
    // ADJUDICACIÓN DE CANON (puerto 1.3.482): «credit card» es un
    // compuesto fijo — el «credit» de antes se consume como el
    // «de crédito» de después. En la copia este espécimen llegaba
    // por un efecto lateral de su reparación (credit→credito, y
    // «credito» no archiva en un libro en inglés); en canon
    // «credit» es palabra de puerta protegida y el residuo
    // archivaba a la categoría «Credit», robando el abono. La
    // regla, no el accidente, es lo que se porta.
    if (toks[ti - 1] === "credit" || toks[ti - 1] === "credito") used.add(ti - 1);
  }
  if (named) for (const w of foldQ(named.name).split(/[^a-z0-9]+/)) toks.forEach((t, i) => { if (t === w) used.add(i); });
  // El origen nombrado («desde el banco», «from my bank») se
  // resuelve como lugar y sale del concepto.
  const fromM = text.match(/(?:desde|from)\s+(.+)$/);
  let from: RelatoPlace | null = null;
  let fromAmb = false;
  if (fromM) {
    const phraseToks = tokenize(fromM[0]);
    for (let i = toks.length - phraseToks.length; i < toks.length; i++) if (i >= 0) used.add(i);
    const r = resolvePlace(fromM[1], places);
    if (r === "amb") fromAmb = true; else if (r) from = r;
  }
  // Lo demás que la cláusula nombra: si archiva a un concepto real
  // del libro («pagué la luz…»), no es un abono: cláusula simple.
  const residual = toks.filter((t, i) => !used.has(i) && !STOP.has(t)).join(" ").trim();
  if (residual) {
    const f = foldQ(residual);
    for (const k of idx.keys()) {
      if (k.length >= 3 && (` ${f} `.includes(` ${k} `) || ` ${k} `.includes(` ${f} `))) return undefined;
    }
  }
  if (!cards.length) return null;
  const card = namedAmb ? null : (named ?? (cards.length === 1 ? cards[0] : null));
  if (!card) {
    return { ask: { kind: "ask", missing: "tarjeta", question: L(lang, `¿Cuál tarjeta? Tienes ${cards.map((c) => c.name).join(" y ")}. Sin saber cuál no lo asiento.`, `Which card? You have ${cards.map((c) => c.name).join(" and ")}. Without knowing which, I won't post it.`) } };
  }
  if (fromAmb) return { ask: askResult(lang, "origen") };
  if (!spans.length) {
    return { ask: { kind: "ask", missing: "monto", question: L(lang, `Me falta el monto del abono a ${card.name}. ¿De cuánto fue? Sin el monto no lo asiento.`, `I'm missing the amount of the payment to ${card.name}. How much was it? Without the amount I won't post it.`) } };
  }
  /* PASO 4 (acuerdo de los tres, 2026-11-26): el abono puede oírse
   * en otra moneda, la de la cuenta de donde sale. El borrador
   * guarda los dos extremos: lo que llega a la tarjeta en su
   * moneda (amountMinor, el que la costura asienta con payCard) y
   * lo que salió de la cuenta en la suya (srcMinor/srcCurrency).
   * Si solo se oyó el monto de fuera, el de la tarjeta se estima
   * con la tasa del libro y la tarjetita lo declara estimado: en la
   * confirmación el usuario lo corrige y quedan asentados los
   * dos montos verdaderos, sin línea fantasma de diferencia. */
  const inCard = spans.find((x) => x.currency === card.currency);
  const foreign = spans.find((x) => x.currency !== card.currency);
  const base = { op: "abono" as const, concept: card.name, categoryId: "", subId: "", from, to: null, date, clause, duplicate: null, cardId: card.id };
  if (inCard) {
    return { drafts: [{ ...base, amountMinor: inCard.minor, currency: card.currency,
      ...(foreign ? { srcMinor: foreign.minor, srcCurrency: foreign.currency } : {}) }] };
  }
  const f = foreign ?? spans[0];
  const est = convertMinor(f.minor, f.currency, card.currency, state.settings.rateE4);
  return { drafts: [{ ...base, amountMinor: est, currency: card.currency, srcMinor: f.minor, srcCurrency: f.currency, estimated: true }] };
}

/* EL PRÉSTAMO EN LAS DOS DIRECCIONES (prioridad de la casa,
 * 2026-11-26): «le presté 50 a Alvin» y «Alvin me prestó 50»
 * caían en silencio simétrico (la cerca DIR-A1 de la Ola 74 lo
 * fijaba como diseño: el relato no tenía casa para préstamos).
 * El servicio falta justo en Debo y Me deben, y un error de
 * dirección pone la deuda del lado equivocado, así que la casa
 * se construye con el lado declarado en el borrador: «debo»
 * cuando me prestaron (la costura llama addLoan) y «me-deben»
 * cuando yo presté (addLent). El sustantivo «préstamo» NO entra:
 * «pagué el préstamo» es pagar una deuda existente, otro acto
 * que esta puerta no toca. Sin monto o sin persona se pregunta
 * nombrando el préstamo; nunca se asienta a medias. */
const PREST_TOK = new Set(["preste", "presto", "prestar", "prestaron", "prestaste", "lent", "loaned", "borrowed"]);
/* LA SÉPTIMA PIEZA (2026-12-13) · EL TIPO PRÉSTAMO RECLAMA SU
 * CLÁUSULA: la puerta del préstamo oía solo sus verbos, y el
 * préstamo nombrado por su nombre («recibí un préstamo de 200»,
 * «un préstamo de 200 para mi hermano») caía a las puertas de
 * dinero y se asentaba con el tipo cambiado: ingreso o gasto.
 * El nombre del tipo abre la misma puerta, con la dirección por
 * los marcadores de siempre, y la cláusula queda reclamada:
 * ninguna otra puerta la asienta con otro tipo (en el bucle,
 * si esta puerta se abstiene, la cláusula pasa en silencio). */
const PREST_NOUN = new Set(["prestamo", "prestamos", "loan", "loans"]);
const PERSON_DROP = new Set(["le", "les", "mi", "mis", "my", "from", "de", "del"]);
/* PIEZA LIBRO1-DICTADOS (familias 13 y 14 del acta de la casa):
 * los saludos y las muletillas de cabecera y de cola no son una
 * persona ni un concepto: «ey me prestaron 2000» nacía como un
 * préstamo de «Ey» y «buenas abone…» asentaba un gasto con
 * concepto «Buenas». La lista es cerrada y vive aquí, junto a
 * las listas de parada de la cláusula de préstamo. */
const SALUDO_DROP = new Set(["ey", "oye", "hola", "buenas", "buenos", "buen", "jaja", "jeje", "jajaja", "digame", "decime", "mijo", "mija", "porfa", "porfavor", "bro", "pues", "hello", "hi", "hey",
  /* EXTENSIÓN DEL LIBRO 3 (familia 5): las colas y cabeceras de
   * su banco: «seguro» de cola («Abone 1250 a la cooperativa
   * seguro»), el «ok» y el «pls» de cabecera y el demostrativo
   * «este» que abría «este le pague 500 a lupe nada mas» y se
   * quedaba por concepto. Ninguna es nombre de persona ni de
   * prestamista en el registro. */
  "seguro", "ok", "pls", "este", "esta", "esto",
  /* LIBRO DE CONVERSACIONES (familia 8) y LIBRO 2 (familia 9):
   * «mira» y «disculpe» de cabecera en los dictados de gasto, y
   * las cabeceras de las formas de préstamo del libro 2
   * («disculpe me prestaron 200», «fijate me prestaron 200»,
   * «una pregunta me prestaron 200 seguro», «necesito saber me
   * prestaron 200 ayuda»): ninguna es nombre de persona. */
  "mira", "disculpe", "disculpa", "perdon", "fijate", "pregunta", "necesito", "saber", "ayuda", "una", "verdad",
  /* LIBRO 4 (la misma familia, 5 filas del informe de Claude):
   * la cortesía de cola «gracias», el «ahi» de cola y el «lol»
   * («hola me prestaron 500 gracias», «fijate me prestaron 500
   * ahi», «ok me prestaron 500 lol») quedaban por persona. */
  "gracias", "ahi", "lol"]);

function prestClause(
  toks: string[], clause: string, date: string, dayTok: ReadonlySet<number>,
  lang: Lang, def: Currency = "USD",
): ClauseOut | undefined {
  const viV = toks.findIndex((t) => PREST_TOK.has(t));
  let viN = toks.findIndex((t) => PREST_NOUN.has(t));
  /* EL FRENTE DE LOS LIBROS (2026-12-24): «pedí prestado» nombra
   * el préstamo recibido sin el sustantivo, por su frase entera:
   * la puerta lo oye con el índice en «prestado». «He prestado»
   * sin «pedí» delante no es esta forma y no entra. */
  if (viV < 0 && viN < 0) {
    const pediI = toks.indexOf("pedi");
    const prestadoI = toks.indexOf("prestado");
    if (pediI >= 0 && prestadoI > pediI) viN = prestadoI;
    else return undefined;
  }
  /* LA SÉPTIMA PIEZA: la forma del nombre no reclama la cláusula
   * con verbo de pago: «pagué el préstamo» es el gasto de canon
   * que salda la deuda (su guarda asentada lo dice: el
   * sustantivo no es el verbo), no un préstamo nuevo. */
  if (viV < 0 && toks.some((t) => PAY_TOK.has(t))) return undefined;
  const vi = viV >= 0 ? viV : viN;
  const vt = toks[vi];
  /* LA SÉPTIMA PIEZA: en la forma del nombre, la dirección la
   * dicen el «me» antes del nombre o un verbo de ingreso de la
   * cláusula (recibí, cobré): el préstamo es recibido y el lado
   * es debo. Sin esos marcadores y con persona, es dado. */
  /* EL FRENTE DE LOS LIBROS (2026-12-24): «got a loan» y «pedí
   * un préstamo» son el préstamo RECIBIDO: «got» y «pedí» no
   * viven en ningún conjunto de esta puerta y la forma caía al
   * residuo — el lado salía «me-deben» y «Got»/«Pedi» quedaba por
   * persona. Con «got/get/pedí» antes del nombre del préstamo,
   * el lado es debo, y sin prestamista nombrado la puerta
   * pregunta quién prestó (la consulta del fallo 6 del frente),
   * sin inventar la persona ni descartar el movimiento. */
  const gotLoan = viV < 0 && (PREST_NOUN.has(vt) || vt === "prestado") && toks.slice(0, vi).some((t) => t === "got" || t === "get" || t === "pedi");
  /* LA CONTINUACIÓN DE LA ESCRITURA (2026-12-24): los verbos
   * de TOMAR con el nombre del préstamo («saqué / agarré /
   * tomé / hice un préstamo de 300») asentaban ME-DEBEN con el
   * verbo por persona — el lado entero al revés: tomar un
   * préstamo es deberlo. Con un verbo de tomar antes del
   * nombre, el lado es debo, el verbo no es la persona, y el
   * prestamista sale del residuo («en el banco» → «Banco») o
   * se pregunta (el fallo 6). */
  const TOMA_PREST = new Set(["saque", "agarre", "tome", "cogi", "hice", "took", "take"]);
  const tomaLoan = viV < 0 && PREST_NOUN.has(vt) && toks.slice(0, vi).some((t) => TOMA_PREST.has(t));
  const debo = (vi > 0 && toks[vi - 1] === "me") || vt === "borrowed" || ((vt === "lent" || vt === "loaned") && toks[vi + 1] === "me")
    || (viV < 0 && (toks.slice(0, vi).includes("me") || toks.some((t) => INGRESO.has(t)))) || gotLoan || tomaLoan;
  const spans = amountSpans(toks, dayTok, def, lang);
  /* LA PREGUNTA POR LOS INTERESES NO ES UN PRÉSTAMO NUEVO (la
   * pieza del libro mezclado, 2026-12-30): «qué tasa de interés
   * tiene el préstamo del carro», «el préstamo del carro cobra
   * intereses» y «cuánto llevo en intereses del préstamo» traen
   * el sustantivo y esta cláusula las nacía como préstamo nuevo
   * al que le falta el monto (28 de 51 y 1 de 37 en el banco).
   * Sin monto en la cláusula, con la palabra de interés y una
   * forma de pregunta (la tasa, el cobro, el cuánto o el llevo),
   * la cláusula CEDE: la pregunta es del banco, que la contesta
   * del préstamo guardado con su tasa y su cuenta de intereses.
   * El dictado de verdad no se toca: con monto («pedí un
   * préstamo de 500 al 12 %») la cláusula sigue su camino, y
   * sin palabra de interés también. */
  if (!spans.length
    && toks.some((t) => /^(interes|inetres)/.test(t))
    && (toks.some((t) => t === "tasa" || t === "tsa" || /^(cobr|cibr)/.test(t))
      || toks.some((t) => /^(cuanto|cuato|cuantto|quantto|cuanyo|cuatto|cnt)$/.test(t) || t === "llevo" || t === "llevas"))) {
    return undefined;
  }
  const used = new Set<number>();
  spans.forEach((s) => { for (let i = s.start; i < s.end; i++) used.add(i); });
  used.add(vi);
  if (toks[vi - 1] === "me") used.add(vi - 1);
  if ((vt === "lent" || vt === "loaned") && toks[vi + 1] === "me") used.add(vi + 1);
  /* LA SÉPTIMA PIEZA: en la forma del nombre, el verbo de dinero
   * de la cláusula (recibí, cobré) no es la persona: se marca
   * usado para que no caiga en el residuo como nombre. */
  if (viV < 0) toks.forEach((t, i) => { if (isVerbToken(toks, i)) used.add(i); });
  /* EL FRENTE DE LOS LIBROS: el «got/get/pedí» y su artículo
   * tampoco son la persona: se marcan usados y la persona sale
   * del residuo de verdad («from the bank» → «bank»). */
  if (gotLoan) toks.forEach((t, i) => { if (i < vi && (t === "got" || t === "get" || t === "pedi" || t === "a" || t === "an" || t === "the" || t === "un" || t === "una")) used.add(i); });
  if (tomaLoan) toks.forEach((t, i) => { if (i < vi && (TOMA_PREST.has(t) || t === "un" || t === "una" || t === "a" || t === "an" || t === "the")) used.add(i); });
  toks.forEach((t, i) => { if (FRAME.has(t) || CUR_WORDS.has(t) || dayTok.has(i)) used.add(i); });
  // La persona: en «yo presté» manda lo que sigue a «a/to»; en
  // «me prestaron» es el sujeto que queda en el residuo.
  let person = "";
  if (!debo) {
    const ai = toks.findIndex((t, i) => i > vi && (t === "a" || t === "to"));
    if (ai >= 0) {
      const words: string[] = [];
      for (let i = ai + 1; i < toks.length && !used.has(i); i++) if (!STOP.has(toks[i]) && !PERSON_DROP.has(toks[i]) && !SALUDO_DROP.has(toks[i])) words.push(toks[i]);
      person = words.join(" ");
      for (let i = ai; i < toks.length; i++) used.add(i);
    }
  }
  if (!person) {
    /* PIEZA LIBRO1-DICTADOS (familia 13): el residuo se limpia
     * de saludos y muletillas antes de tomar la persona, con la
     * misma mano con que se marcan usados los verbos de dinero:
     * sin persona que quede, la cláusula pregunta quién prestó,
     * como manda su propia pregunta. */
    person = toks.filter((t, i) => !used.has(i) && !STOP.has(t) && !PERSON_DROP.has(t) && !SALUDO_DROP.has(t)).join(" ");
  }
  person = person.trim();
  /* LA CONTINUACIÓN DE LA ESCRITURA (el fallo 27): «alguien
   * del trabajo» no basta como persona — identifica un papel,
   * no a alguien: se pregunta el nombre. Si la persona asienta
   * el dictado con ese decir, el libro lo guarda con ese decir
   * por la vía de la respuesta, como con cualquier pregunta. */
  if (/^(alguien|someone|una persona)(\s+(del|de|from|at))?\s+(trabajo|mi trabajo|work)$/.test(person)) {
    return { ask: { kind: "ask", missing: "concepto", question: L(lang, "¿Cómo se llama la persona del trabajo? Sin su nombre no lo asiento.", "What's the name of the person from work? Without a name I won't post it.") } };
  }
  const personName = person ? person.charAt(0).toUpperCase() + person.slice(1) : "";
  if (!personName) {
    return { ask: { kind: "ask", missing: "concepto", question: debo
      ? L(lang, "¿Quién te prestó? Sin el nombre no lo asiento.", "Who lent you the money? Without the name I won't post it.")
      : L(lang, "¿A quién le prestaste? Sin el nombre no lo asiento.", "Who did you lend it to? Without the name I won't post it.") } };
  }
  if (!spans.length) {
    return { ask: { kind: "ask", missing: "monto", question: debo
      ? L(lang, `Me falta el monto del préstamo de ${personName}. ¿De cuánto fue? Sin el monto no lo asiento.`, `I'm missing the amount of the loan from ${personName}. How much was it? Without the amount I won't post it.`)
      : L(lang, `Me falta el monto del préstamo a ${personName}. ¿De cuánto fue? Sin el monto no lo asiento.`, `I'm missing the amount of the loan to ${personName}. How much was it? Without the amount I won't post it.`) } };
  }
  const s = spans[0];
  return { drafts: [{ op: "prestamo", debtSide: debo ? "debo" : "me-deben", amountMinor: s.minor, currency: s.currency, concept: personName, categoryId: "", subId: "", from: null, to: null, date, clause, duplicate: null }] };
}

/* EL MEDIO DENTRO DE LA CLÁUSULA SIMPLE (la pieza de los restos
 * de la ronda del medio, 2026-12-26): cuando la puerta de la
 * tarjeta cede porque la tarjeta es el medio, la cláusula simple
 * no sabía nada de la frase del medio y sus palabras ensuciaban
 * el archivo: el medio al frente («con la visa pagué 40 de
 * uber») archivaba el gasto bajo el concepto «Pago Visa» y la
 * categoría de tarjetas, y el medio por últimos 4 («pagué 40 de
 * uber con la 1234») dejaba que la cifra se leyera como monto y
 * la cláusula preguntaba el concepto que ya traía. La frase del
 * medio — la marca (con/with/usando/using), el relleno y la
 * referencia a la tarjeta (su palabra genérica, el nombre o la
 * red de una tarjeta del libro, o sus últimos 4) — se localiza
 * aquí y sus posiciones viajan a la cláusula simple en el mismo
 * conjunto que aparta los números del día: ni son monto ni son
 * concepto. Sin marca o sin referencia, no se toca nada. */
const MEDIO_MARCA_CL = new Set(["con", "with", "usando", "using"]);
const MEDIO_RELLENO_CL = new Set(["la", "el", "mi", "mis", "my", "the", "una", "un", "nueva", "nuevo", "new"]);
function medioEnClausula(state: LedgerState, toks: string[]): Set<number> {
  const refs = new Set<string>(["tarjeta", "tarjetas", "card", "cards"]);
  for (const c of cardsOf(state)) {
    for (const w of foldQ(c.name).split(/[^a-z0-9]+/)) if (w.length >= 3) refs.add(w);
    if (c.network) refs.add(c.network);
    if (c.last4) refs.add(c.last4);
  }
  const out = new Set<number>();
  for (let i = 0; i < toks.length; i++) {
    if (!MEDIO_MARCA_CL.has(toks[i])) continue;
    for (let j = i + 1, pasos = 0; j < toks.length && pasos < 4; j++, pasos++) {
      if (MEDIO_RELLENO_CL.has(toks[j])) continue;
      if (!refs.has(toks[j])) break;
      for (let k = i; k <= j; k++) out.add(k);
      if ((toks[j + 1] === "de" && (toks[j + 2] === "credito" || toks[j + 2] === "credit")) || toks[j + 1] === "credit" || toks[j + 1] === "credito") {
        out.add(j + 1);
        if (toks[j + 1] === "de") out.add(j + 2);
      }
      return out;
    }
  }
  return out;
}

function simpleClause(
  toks: string[], clause: string, verb: Verb, date: string, dayTok: ReadonlySet<number>,
  places: RelatoPlace[], idx: Map<string, Filing>, lang: Lang,
  pending: Filing | null, foodCat: string, def: Currency = "USD",
  forcedBox?: RelatoForced | null,
): ClauseOut {
  /* POD 3 · OLEADA DE ENTRADA (2026-11-29): el ingreso de un
   * TERCERO («a mi hijo le pagaron 150 de su trabajo») se asentaba
   * como ingreso PROPIO con concepto «Hijo» — basura que entra,
   * basura que el Asesor procesa después. El dinero de otro,
   * nombrado como de otro (un pariente u otro cercano + el verbo
   * de pago en tercera persona), no se asienta: la cláusula pasa
   * sin borrador. «Me pagaron» — el usuario como destino — sigue
   * entrando por su bigrama de siempre. */
  if (verb === "ingreso") {
    const KIN3 = new Set(["hijo", "hija", "hijos", "hijas", "esposo", "esposa", "marido", "mujer", "mama", "papa", "madre", "padre", "hermano", "hermana", "sobrino", "sobrina", "nieto", "nieta", "primo", "prima", "tio", "tia", "amigo", "amiga", "novio", "novia", "jefe", "vecino", "vecina", "son", "daughter", "wife", "husband", "mom", "dad", "mother", "father", "brother", "sister", "friend", "boss"]);
    const thirdVerb = toks.some((t) => ["pagaron", "depositaron", "dieron", "paid", "gave", "deposited"].includes(t));
    if (thirdVerb && toks.some((t) => KIN3.has(t))) return { drafts: [] };
  }
  let spans = amountSpans(toks, dayTok, def, lang);
  /* OLA 702: el monto forzado por la respuesta («¿De cuánto fue?»
   * → «setecientos») entra como un tramo al final de la cláusula:
   * la ventana del concepto lee las palabras de antes, que son
   * las de la cosa, y la cláusula se asienta entera. */
  if (!spans.length && forcedBox?.amountMinor != null) {
    spans = [{ minor: forcedBox.amountMinor, currency: forcedBox.currency ?? def, start: toks.length, end: toks.length, explicit: false }];
    delete forcedBox.amountMinor;
  }
  /* LA PUERTA DE LA ACCIÓN (tanda del traslado, 2026-12-13):
   * cuando la respuesta nombró la acción Y otro monto («fue un
   * gasto, eran 200»), el monto de la respuesta manda sobre el
   * de la cláusula: la persona está corrigiendo las dos cosas
   * en la misma respuesta. Solo corre con la acción forzada
   * puesta, que solo una respuesta trae: las demás puertas de
   * la OLA 702 no se tocan. */
  if (forcedBox?.accion && forcedBox?.amountMinor != null && spans.length) {
    spans = [{ ...spans[0], minor: forcedBox.amountMinor, currency: forcedBox.currency ?? spans[0].currency }];
    delete forcedBox.amountMinor;
  }
  if (!spans.length) {
    // Sin monto, pero con la cosa nombrada y ubicada, la pregunta la
    // nombra: «¿de cuánto fue lo de la luz?» clarifica más que un
    // «¿de cuánto fue?» a secas.
    const words = toks.filter((t, i) => !STOP.has(t) && !APPROX.has(t) && !isVerbToken(toks, i) && !FRAME.has(t) && !PRECIO.has(t) && !FOOD.has(t) && !CUR_WORDS.has(t));
    const residual = words.join(" ").trim();
    const filed = residual ? filingFor(residual, clause, idx, foodCat) : null;
    if (filed && filed.concept) {
      return { ask: { kind: "ask", missing: "monto", question: L(lang, `Me falta el monto de ${filed.concept.toLowerCase()}. ¿De cuánto fue? Sin el monto no lo asiento.`, `I'm missing the amount for ${filed.concept.toLowerCase()}. How much was it? Without the amount I won't post it.`) } };
    }
    return { ask: askResult(lang, "monto") };
  }
  // La cuenta nombrada («del banco», «al banco») se resuelve y sale del concepto.
  const used = new Set<number>();
  spans.forEach((s) => { for (let i = s.start; i < s.end; i++) used.add(i); });
  toks.forEach((t, i) => { if (isVerbToken(toks, i) || FRAME.has(t) || PRECIO.has(t) || FOOD.has(t) || CUR_WORDS.has(t) || dayTok.has(i)) used.add(i); });
  let place: RelatoPlace | null = null;
  let placeAmb = false;
  const text = toks.join(" ");
  // LA CUENTA DE NOMBRE («a mi cuenta de Meta», «ingresa 500 a mi
  // cuenta de Meta»; caza del imperativo, puerto 1.3.460): el
  // nombre tras «cuenta de» es el lugar; la frase genérica de
  // abajo lo perdía y el destino se evaporaba.
  const cdm = text.match(/(?:cuenta|account)\s+de\s+([a-z]+(?:\s+[a-z]+)?)$/);
  if (cdm) {
    const r = resolvePlace(cdm[1], places);
    if (r === "amb") placeAmb = true;
    if (r && r !== "amb") {
      place = r;
      const ci = Math.max(toks.lastIndexOf("cuenta"), toks.lastIndexOf("account"));
      for (let i = Math.max(0, ci - 2); i < toks.length; i++) used.add(i);
    }
  }
  const pm = !place ? text.match(/(?:del|de la|desde el|desde la|al|a la|a mi|a mis|en mi|en la|from the|from|to the|to my|in my|a)\s+([a-z]+(?:\s+[a-z]+)?)$/) : null;
  if (pm) {
    const r = resolvePlace(pm[1], places);
    if (r === "amb") placeAmb = true;
    const phraseToks = tokenize(pm[0]);
    const startAt = toks.length - phraseToks.length;
    if (r && r !== "amb") {
      place = r;
      for (let i = Math.max(0, startAt); i < toks.length; i++) used.add(i);
    } else if (FRAME_TAIL.has((pm[1] ?? "").split(" ")[0])) {
      // La cola genérica («a mi cuenta») no resuelve a ninguna
      // cuenta del libro porque nombra el libro entero: sale del
      // concepto igual, sin destino.
      for (let i = Math.max(0, startAt); i < toks.length; i++) used.add(i);
    }
  }
  // El concepto de cada monto: las palabras ANTES de su monto (desde
  // el monto anterior) — la ventana vieja llegaba hasta el monto
  // SIGUIENTE y arrastraba el concepto del vecino: sin comas, la
  // lista «luz 45 agua 30 internet 50» asentaba Agua por la luz
  // (campaña de mutaciones de la Rama, puerto 1.3.457). Si antes no
  // hay palabras («45 de luz»), valen las de después, y quedan
  // RECLAMADAS: el monto siguiente no las vuelve a tomar como suyas.
  const drafts: RelatoDraft[] = [];
  let usedPending = false;
  const foodHint = toks.some((t) => FOOD.has(t));
  const claimed = new Set<number>();
  for (let k = 0; k < spans.length; k++) {
    const s = spans[k];
    const lo = k === 0 ? 0 : spans[k - 1].end;
    const words: string[] = [];
    const take = (i: number) => {
      if (used.has(i) || claimed.has(i) || (i >= s.start && i < s.end)) return;
      const t = toks[i];
      if (STOP.has(t) || APPROX.has(t) || ALL_VERBS.has(t) || ME_PAGO.has(t) || FRAME.has(t)) return;
      words.push(t);
      claimed.add(i);
    };
    for (let i = lo; i < s.start; i++) take(i);
    if (!words.length) {
      const hi = k === spans.length - 1 ? toks.length : spans[k + 1].start;
      for (let i = s.end; i < hi; i++) take(i);
    }
    const residual = words.join(" ").trim();
    // Sin concepto propio, la cláusula hereda LA COSA pendiente («vale
    // 150» tras «me comí un pollo…»); sin cosa pendiente, se pregunta.
    let filed = residual ? filingFor(residual, clause, idx, foodCat) : pending;
    // El ingreso que nombra su destino y nada más («añadí 300 a mi
    // banco») se archiva con el nombre del destino: el destino ES
    // su contenido; preguntar «¿de qué fue?» no clarifica nada
    // (ola del punto y el temporizador, puerto 1.3.459).
    if (!filed && verb === "ingreso" && place) filed = { concept: place.label, categoryId: "", subId: "" };
    /* OLA 702: el concepto forzado por la respuesta («¿De qué
     * fue?» → «mi pago mensual») se archiva como se archiva el
     * oído en la cláusula: filingFor lo ubica si el libro lo
     * conoce y lo deja con su nombre si es nuevo. Solo la primera
     * casilla vacía lo consume. */
    if (!filed && forcedBox?.concept) {
      filed = filingFor(forcedBox.concept, clause, idx, foodCat);
      delete forcedBox.concept;
    }
    // LA CASILLA QUE FALTA SE NOMBRA BIEN (caza del imperativo,
    // puerto 1.3.460): «deposita 300 en mi cuenta» con DOS cuentas
    // en el libro no carece de concepto: carece de destino. La
    // pregunta nombra la casilla que de verdad está vacía.
    if (!filed && placeAmb) return { ask: askResult(lang, verb === "gasto" ? "origen" : "destino") };
    if (!filed) return { ask: askResult(lang, "concepto") };
    if (!residual) usedPending = true;
    if (foodHint && !filed.categoryId && foodCat) filed = { ...filed, categoryId: foodCat };
    drafts.push({
      op: verb, amountMinor: s.minor, currency: s.currency,
      concept: filed.concept, categoryId: filed.categoryId, subId: filed.subId,
      from: verb === "gasto" ? place : null,
      to: verb === "ingreso" ? place : null,
      date, clause, duplicate: null,
    });
  }
  return { drafts, usedPending };
}

/* ---------------- deduplicación y eco ---------------- */

function findDuplicate(state: LedgerState, d: RelatoDraft): string | null {
  if (d.op === "mover" || d.op === "abono" || d.op === "prestamo") return null; // frontera E1: mover, el abono y el préstamo se deduplican en la costura del asiento (no son líneas de flujo del mes)
  if (d.lentId || d.loanId) return null; // el abono a un préstamo vivo también se deduplica en la costura (su línea lleva lentId/loanId, no el concepto de la persona)
  const monthKey = d.date.slice(0, 7);
  for (const l of state.months[monthKey]?.lines ?? []) {
    if (!l.active) continue;
    if (lineDate(l) !== d.date) continue;
    if (Math.abs(l.amountMinor) !== d.amountMinor || l.currency !== d.currency) continue;
    const isIncome = l.kind.startsWith("income");
    if ((d.op === "ingreso") !== isIncome) continue;
    if (foldQ(l.concept) === foldQ(d.concept) || (d.subId && l.subId === d.subId)) {
      return `${l.concept}: ${formatMoney(Math.abs(l.amountMinor), l.currency, "es")}`;
    }
  }
  return null;
}

/* EL FORMATO DEL ECO (fallo de Oscar, 2026-11-25, desde su
 * teléfono; puerto 1.3.459): cada cosa en su línea propia, como
 * las tarjetas de borrador de abajo, y SIN guiones largos cosiendo
 * el texto. Un eco corrido en un solo párrafo se lee confuso
 * aunque cada cifra esté bien. Esta ley cubre todos los ecos de
 * los escalones (relato, programa, órdenes, crear).
 * ENMIENDA (fallo de Oscar, 2026-11-26, desde su teléfono; ola
 * 1.3.462): el monto NO se separa con un segundo dos puntos
 * («Gasto: Chocolate: $6» se lee mal) — se separa con un guion
 * CORTO («Gasto: Chocolate - $6»), que no es el guion largo
 * retirado en la 459. Y el eco respira con su orden y su
 * proporción (la ley de envoltorio): una línea en blanco entre
 * la cabecera y lo entendido, y otra antes de la pregunta de
 * confirmación.
 * SEGUNDA ENMIENDA (fallo de Oscar, 2026-11-26, sobre la foto
 * del banco de la 462; ola 1.3.463): las líneas del eco
 * REPETÍAN lo que las tarjetitas de borrador de abajo ya
 * muestran — redundancia, contra el principio 10 de la misma
 * ley. El eco queda con la cabecera y la pregunta solamente;
 * cada tarjetita lleva arribita su palabra (Gasto, Ingreso,
 * Mover) y adentro, como detalle, lo que solo la línea traía
 * y no es repetición: la fecha cuando no es hoy y la cuenta
 * de origen o destino. La línea proyectada de E2 viaja ahora
 * en su propio campo (projected) y se lee bajo las tarjetas. */
export function buildEcho(lang: Lang, drafts: RelatoDraft[]): string {
  const fresh = drafts.some((d) => !d.duplicate);
  const head = L(lang, "Esto es lo que entendí:", "Here's what I understood:");
  const foot = fresh
    ? L(lang, "¿Lo asiento así?", "Shall I post it like this?")
    : L(lang, "No hay nada nuevo que asentar.", "There's nothing new to post.");
  return [head, "", foot].join("\n");
}

/* LA CAMPAÑA DE MUTACIONES DE LA RAMA (puerto 1.3.457) · LA
 * ENTRADA QUE OYE LA ESCRITURA IMPERFECTA: los escalones reparan
 * las erratas contra su vocabulario antes de parsear (la cura de
 * la Ola 65, traída a la rama) y retiran la cortesía («por favor»,
 * «please»): la forma no es el contenido — un «, por favor» al
 * final del relato se volvía una cláusula fantasma que pedía su
 * propio monto y dejaba el relato entero en una pregunta. Los
 * nombres del libro se protegen: jamás son erratas. La reparación
 * es la de DOS pasadas (repairAgentText): el diccionario manda
 * primero y el libro caza lo que el diccionario no conoce. */
function agentProtect(state: LedgerState, names: Namer): Set<string> {
  const out = new Set<string>();
  const add = (s: string) => { for (const w of foldQ(s).split(/[^a-zñ]+/)) if (w.length >= 3) out.add(w); };
  for (const m of Object.values(state.months)) for (const l of m.lines) add(l.concept);
  for (const cat of state.structure.categories) {
    add(names.cat(cat.id));
    for (const s of cat.subs) { add(names.sub(s.id)); if (s.customName) add(s.customName); }
  }
  for (const it of state.structure.catalog) { add(names.catalog(it.id)); if (it.customName) add(it.customName); }
  for (const p of state.remitPeople ?? []) add(p.name);
  /* C7 (2026-12-22): el habla de la calle para nombrar a una persona
   * no se «repara» a otra palabra («compa» salía «compra» y el
   * préstamo quedaba con concepto «Compra renta»). */
  for (const w of ["compa", "compas", "pana", "panas", "bro", "brother", "cuate", "cuates", "mae", "chero", "chera", "broder", "carnal"]) out.add(w);
  return out;
}
function agentFold(state: LedgerState, lang: Lang, names: Namer, raw: string): string {
  const repaired = repairAgentText(foldQ(raw), agentProtect(state, names), lang);
  const folded = lang === "es" ? normalizeEs(repaired) : repaired;
  return folded.replace(/\b(por favor|please)\b/g, " ");
}

/* EL PAGO DE VUELTA Y SU ESPEJO (acuerdo de los tres
 * revisores, 2026-11-26; el espejo medido por sonda el mismo
 * día). El relato no consultaba el registro de deudas en
 * ninguna dirección: «me pagó Alvin los 50» salía como
 * ingreso genérico aunque Alvin tuviera un préstamo vivo, y
 * «le pagué 30 a Alvin» como gasto genérico aunque hubiera
 * una deuda viva con él — el libro quedaba con la deuda
 * viva y el mes sin su vínculo. La doctrina del motor: el
 * abono ES una línea normal (ingreso con lentId, gasto con
 * loanId); lo que faltaba era la etiqueta que baja el
 * registro. La regla acordada: se consulta primero el
 * registro; con UN préstamo vivo de esa persona y monto que
 * no pasa del saldo, el borrador lleva la etiqueta y la
 * tarjetita declara el abono con lo que queda (si era otra
 * cosa, el usuario lo frena en la confirmación); si el monto
 * se pasa del saldo, o hay DOS préstamos vivos con la
 * persona, se pregunta y no se asienta nada. Solo corre
 * sobre borradores sin archivar (categoryId vacío): un
 * concepto ubicado en la estructura no es una persona del
 * registro. */
/* PIEZA LIBRO1-DICTADOS · EXTENSIÓN DEL LIBRO 3 (familia 5,
 * «Abono sin atar», 9 filas): el prestamista de un borrador de
 * gasto se resuelve por NOMBRE CONTENIDO, no por la igualdad
 * del concepto entero. Los borradores del libro 3 llegan como
 * «Cooperativa porfa», «Cooperativa seguro» o «Cuota
 * cooperativa · Cooperativa San José», y el registro nombra a
 * la «Cooperativa San José» y a Lupe: la igualdad de personKey
 * no casaba nunca. Las formas de casar, en orden: el concepto
 * limpio de saludos y cortesías ES el nombre del registro; el
 * nombre del registro vive dentro del concepto; el concepto es
 * la cabeza del nombre del registro («cooperativa» por
 * «Cooperativa San José»); o un segmento del concepto partido
 * por «·» trae el nombre (el segmento tras «·» es la persona
 * en los conceptos compuestos de la casa). La consulta corre
 * también para borradores CON categoría: la «Cuota
 * cooperativa» trae la suya y por eso la puerta la saltaba. */
function prestamistasEnConcepto(state: LedgerState, concept: string, today: string): Array<{ l: Loan; left: number }> {
  const limpio = foldQ(concept).split(/[^a-z0-9·]+/).filter((w) => w && !SALUDO_DROP.has(w)).join(" ");
  const segmentos = limpio.split("·").map((s) => s.trim()).filter(Boolean);
  const candidatos = [...new Set([limpio, ...segmentos])].filter(Boolean);
  const casaCon = (lender: string): boolean => {
    const lf = foldQ(lender).trim();
    if (!lf) return false;
    return candidatos.some((cand) =>
      cand === lf
      || ` ${cand} `.includes(` ${lf} `)
      || (cand.length >= 4 && lf.startsWith(`${cand} `)));
  };
  return loansOf(state).filter((l) => !l.archived && casaCon(l.lender))
    .map((l) => ({ l, left: loanState(state, l, today).left })).filter((x) => x.left > 0);
}

/* EXTENSIÓN DEL LIBRO 3, la vuelta de la cláusula: cuando el
 * concepto entero es saludo o muletilla («Ok», «Este», «Oye»)
 * el prestamista solo vive en la cláusula del borrador. Se
 * resuelve si el nombre completo del registro aparece en la
 * cláusula, o si la primera palabra del nombre aparece como
 * palabra entera y es el ÚNICO prestamista vivo que casa así;
 * con dos candidatos no se adivina y no se ata. */
function prestamistaEnClausula(state: LedgerState, d: RelatoDraft, today: string): Array<{ l: Loan; left: number }> {
  const limpio = foldQ(d.concept).split(/[^a-z0-9]+/).filter((w) => w && !SALUDO_DROP.has(w)).join(" ");
  if (limpio) return [];
  const clausula = ` ${foldQ(d.clause).replace(/[^a-z0-9]+/g, " ")} `;
  const vivos = loansOf(state).filter((l) => !l.archived)
    .map((l) => ({ l, left: loanState(state, l, today).left })).filter((x) => x.left > 0);
  const completos = vivos.filter((x) => clausula.includes(` ${foldQ(x.l.lender).trim()} `));
  if (completos.length) return completos;
  const porCabeza = vivos.filter((x) => {
    const cabeza = foldQ(x.l.lender).trim().split(" ")[0];
    return cabeza.length >= 4 && clausula.includes(` ${cabeza} `);
  });
  return porCabeza.length === 1 ? porCabeza : [];
}

/* LA PERSONA DEL COBRO Y DEL ABONO, RESUELTA ENTERA (libros
 * 2, 3 y 4 del relevo, 2026-12-31): la consulta de arriba
 * comparaba el concepto ENTERO contra el registro, y el
 * dictado real casi nunca trae el nombre pelado: trae el
 * concepto compuesto del libro («Kevin me devolvió · Kevin»),
 * el saludo pegado («Oye kevin», «Buenas», «Ver kevin»), la
 * palabra de parentesco sola («mi tio», contra el préstamo
 * de «Tío Ernesto») o el nombre con un desliz («kwvin»).
 * La persona se resuelve, en este orden, desde el segmento
 * tras «·», desde el concepto y desde la cláusula oída:
 * nombre exacto, la secuencia de palabras del nombre, la
 * última palabra del nombre (su nombre propio), el
 * parentesco (la primera palabra del nombre cuando es
 * parentesco, o el parentesco que el registro de personas
 * guarda para esa persona) y el desliz de una letra sobre
 * una palabra del nombre. Solo ata si UNA sola persona viva
 * del lado que toca resuelve; con dos, la consulta calla y
 * el borrador sigue su curso de hoy. */
const PARENTESCO_ATADO = new Set(["hijo", "hija", "esposo", "esposa", "marido", "mujer", "mama", "papa", "madre", "padre", "hermano", "hermana", "sobrino", "sobrina", "nieto", "nieta", "primo", "prima", "tio", "tia", "abuelo", "abuela", "novio", "novia", "cunado", "cunada", "suegro", "suegra", "yerno", "nuera", "uncle", "aunt", "nephew", "niece", "cousin", "brother", "sister", "son", "daughter", "wife", "husband", "mom", "dad", "mother", "father", "grandpa", "grandma"]);
function distUnaLetra(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  if (la === lb) { let n = 0; for (let i = 0; i < la; i++) if (a[i] !== b[i]) n++; return n <= 1; }
  const [corta, larga] = la < lb ? [a, b] : [b, a];
  let i = 0, j = 0, saltos = 0;
  while (i < corta.length && j < larga.length) { if (corta[i] === larga[j]) { i++; j++; } else { j++; saltos++; if (saltos > 1) return false; } }
  return true;
}
function resolverPersonaAtado(state: LedgerState, d: RelatoDraft): string | null {
  const nombres = d.op === "ingreso"
    ? lentOf(state).filter((l) => !l.archived).map((l) => l.person)
    : loansOf(state).filter((l) => !l.archived).map((l) => l.lender);
  if (!nombres.length) return null;
  const registro = ((state as { people?: { name: string; relation?: string }[] }).people ?? []);
  const parentescoDe = (nombre: string) => {
    const fila = registro.find((p) => personKey(p.name) === personKey(nombre));
    return fila?.relation ? personKey(fila.relation) : "";
  };
  const fuentes = [d.concept.split("·").pop() ?? "", d.concept, d.clause ?? ""];
  const halladas = new Set<string>();
  for (const fuente of fuentes) {
    const fk = personKey(fuente);
    const toks = fk.split(/[^a-z0-9]+/).filter(Boolean);
    if (!toks.length) continue;
    for (const nombre of nombres) {
      const pk = personKey(nombre);
      const ptoks = pk.split(/[^a-z0-9]+/).filter(Boolean);
      if (!ptoks.length) continue;
      if (fk === pk) { halladas.add(nombre); continue; }
      if (ptoks.length > 1 && ` ${toks.join(" ")} `.includes(` ${ptoks.join(" ")} `)) { halladas.add(nombre); continue; }
      const propio = ptoks[ptoks.length - 1];
      if (propio.length >= 3 && toks.includes(propio)) { halladas.add(nombre); continue; }
      if (toks.some((t) => PARENTESCO_ATADO.has(t) && (ptoks[0] === t || parentescoDe(nombre) === t))) { halladas.add(nombre); continue; }
      if (toks.some((t) => t.length >= 4 && ptoks.some((pt) => pt.length >= 4 && distUnaLetra(t, pt)))) { halladas.add(nombre); continue; }
    }
  }
  return halladas.size === 1 ? [...halladas][0] : null;
}

function settleDrafts(state: LedgerState, drafts: RelatoDraft[], lang: Lang, today: string): { ask: RelatoResult } | null {
  const rate = state.settings.rateE4;
  for (const d of drafts) {
    if (d.op !== "ingreso" && d.op !== "gasto") continue;
    if (!d.amountMinor) continue;
    /* Composición de Canon (1.3.1176): la guarda estrecha de los
     * dictados del libro 1 (la 1161) dejaba la familia del cobro
     * con concepto decorado a esta pieza; su resolver entra aquí
     * entero, en los dos lados, y la guarda anterior queda
     * subsumida: con categoría y sin resolución se sigue de largo,
     * como antes. */
    let key = personKey(d.concept);
    let resuelta: string | null = null;
    const exactaViva = key !== "" && (d.op === "ingreso"
      ? lentOf(state).some((l) => !l.archived && personKey(l.person) === key)
      : loansOf(state).some((l) => !l.archived && personKey(l.lender) === key));
    if (d.categoryId || !exactaViva) {
      resuelta = resolverPersonaAtado(state, d);
      if (resuelta) key = personKey(resuelta);
      else if (d.categoryId) continue;
    }
    if (!key) continue;
    const name = resuelta ?? d.concept;
    if (d.op === "ingreso") {
      const live = lentOf(state).filter((l) => !l.archived && personKey(l.person) === key)
        .map((l) => ({ l, left: lentState(state, l, today).left })).filter((x) => x.left > 0);
      if (!live.length) continue;
      if (live.length > 1) {
        const lista = live.map((x) => `${formatMoney(x.l.amountMinor, x.l.currency, lang)} ${L(lang, "desde el", "since")} ${x.l.startedOn}`).join(" y ");
        return { ask: { kind: "ask", missing: "prestamo", question: L(lang, `Tienes dos préstamos vivos con ${name}: ${lista}. ¿A cuál va este abono? Sin saberlo no lo asiento.`, `You have two live loans with ${name}: ${lista}. Which one is this payment for? Without knowing, I won't post it.`) } };
      }
      const { l, left } = live[0];
      const amt = convertMinor(d.amountMinor, d.currency, l.currency, rate);
      if (amt > left) {
        const resto = d.amountMinor - convertMinor(left, l.currency, d.currency, rate);
        return { ask: { kind: "ask", missing: "exceso", question: L(lang, `${name} te debe ${formatMoney(left, l.currency, lang)} y me dices que te pagó ${formatMoney(d.amountMinor, d.currency, lang)}. No lo asiento sin saber: ¿abono ${formatMoney(left, l.currency, lang)} al préstamo y los ${formatMoney(resto, d.currency, lang)} restantes entran como ingreso, o era otro pago?`, `${name} owes you ${formatMoney(left, l.currency, lang)} and you say they paid you ${formatMoney(d.amountMinor, d.currency, lang)}. I won't post it without knowing: shall I put ${formatMoney(left, l.currency, lang)} toward the loan and the remaining ${formatMoney(resto, d.currency, lang)} as income, or was it a different payment?`) } };
      }
      d.lentId = l.id; d.debtLeftMinor = left - amt; d.debtCurrency = l.currency;
    } else {
      /* PIEZA LIBRO1-DICTADOS · EXTENSIÓN DEL LIBRO 3: del lado
       * del gasto la consulta resuelve por nombre contenido y
       * corre también con categoría (prestamistasEnConcepto);
       * con el concepto pelado de siempre, su resultado es el
       * mismo de la igualdad de personKey. */
      let live = prestamistasEnConcepto(state, d.concept, today);
      if (!live.length) live = prestamistaEnClausula(state, d, today);
      if (!live.length) continue;
      if (live.length > 1) {
        const lista = live.map((x) => `${formatMoney(x.l.amountMinor, x.l.currency, lang)} ${L(lang, "desde el", "since")} ${x.l.takenOn}`).join(" y ");
        return { ask: { kind: "ask", missing: "prestamo", question: L(lang, `Tienes dos deudas vivas con ${name}: ${lista}. ¿A cuál va este pago? Sin saberlo no lo asiento.`, `You have two live debts with ${name}: ${lista}. Which one is this payment for? Without knowing, I won't post it.`) } };
      }
      const { l, left } = live[0];
      const amt = convertMinor(d.amountMinor, d.currency, l.currency, rate);
      if (amt > left) {
        const resto = d.amountMinor - convertMinor(left, l.currency, d.currency, rate);
        return { ask: { kind: "ask", missing: "exceso", question: L(lang, `Le debes ${formatMoney(left, l.currency, lang)} a ${name} y me dices que le pagaste ${formatMoney(d.amountMinor, d.currency, lang)}. No lo asiento sin saber: ¿abono ${formatMoney(left, l.currency, lang)} a tu deuda y los ${formatMoney(resto, d.currency, lang)} restantes son un gasto aparte, o era otro pago?`, `You owe ${name} ${formatMoney(left, l.currency, lang)} and you say you paid them ${formatMoney(d.amountMinor, d.currency, lang)}. I won't post it without knowing: shall I put ${formatMoney(left, l.currency, lang)} toward your debt and the remaining ${formatMoney(resto, d.currency, lang)} as a separate expense, or was it a different payment?`) } };
      }
      d.loanId = l.id; d.debtLeftMinor = left - amt; d.debtCurrency = l.currency;
    }
  }
  return null;
}

/* ---------------- la entrada ---------------- */

/** Oye un relato de movimientos ya hechos y lo vuelve borradores con su
 *  eco. Pura: no toca el estado. Si alguna cláusula obligatoria no se
 *  puede llenar sin adivinar, devuelve la pregunta (kind "ask") y ningún
 *  borrador — el relato se asienta entero o se pregunta, nunca a medias
 *  con una adivinanza adentro. */
/* OLA 702 (campo, Oscar 2026-12-07): LA RESPUESTA A LA PREGUNTA
 * DEL RELATO. La pregunta («¿De qué fue?», «¿De cuánto fue?») no
 * guardaba NADA de la orden: la respuesta del usuario entraba
 * como turno fresco, la orden se perdía entera y la respuesta
 * podía caer en otra puerta (el programa contestaba «¿Qué es lo
 * que programo?» a quien solo daba el concepto que se le pidió).
 * La caja guarda el texto original y la casilla que falta, y la
 * respuesta entra por esta puerta: se vuelve a leer la orden con
 * la casilla FORZADA a lo que la persona contestó. La ola oyó
 * dos casillas — el concepto y el monto; la tanda del traslado
 * (2026-12-13) añade la acción y los lados del mover (origen,
 * destino). La tarjeta sigue sin continuación, por decisión
 * asentada de la tanda. */
export type RelatoForced = {
  concept?: string; amountMinor?: number; currency?: Currency;
  /* LA PUERTA DE LA ACCIÓN Y LA CONTINUACIÓN DE LUGAR (tanda
   * del traslado, 2026-12-13): la acción forzada y los lados
   * forzados como texto. Solo actúan cuando una respuesta los
   * trae (parseRelatoRespuesta): parseRelato sin forzado queda
   * idéntico, y cada puerta los consulta solo en el punto donde
   * hoy devuelve su pregunta. */
  accion?: "gasto" | "ingreso" | "mover" | "prestamo";
  fromText?: string; toText?: string;
};

export function parseRelatoRespuesta(
  state: LedgerState, key: string, lang: Lang, names: Namer,
  rawOriginal: string, missing: "monto" | "concepto" | "accion" | "origen" | "destino", respuesta: string, today: string,
): RelatoResult {
  const resp = (respuesta ?? "").trim();
  if (!resp) return { kind: "unknown", figures: [] };
  if (missing === "concepto") {
    const concept = resp.replace(/^(es|fue|era|de|del)\s+/i, "").replace(/[.!?…]+$/, "").trim();
    if (!concept || /\d/.test(concept)) return { kind: "unknown", figures: [] };
    return parseRelato(state, key, lang, names, rawOriginal, today, { concept });
  }
  if (missing === "origen" || missing === "destino") {
    /* LA CONTINUACIÓN DE LUGAR: la respuesta nombra el lado que
     * faltaba; se oye sin su preposición inicial, como las
     * capturas de la cláusula, y la orden vuelve a correr con
     * ese lado forzado. Si el lado no resuelve contra el libro,
     * la puerta del mover devuelve su pregunta: ningún lugar se
     * adivina. */
    /* LA DECIMOQUINTA PIEZA (2026-12-13) · LA RESPUESTA DE
     * LUGAR SE OYE COMO FRAGMENTO DE MOVER: la tanda oía solo
     * el lado preguntado, y la respuesta que trae los dos
     * lados («de emergencia a viaje») no resolvía en ninguno
     * y la puerta volvía a preguntar el mismo lado (la forma
     * decisiva del lugar en el examen 14). La respuesta se lee
     * ahora con la gramática del propio mover, la misma de
     * moverClause: si trae los dos lados, fuerza los dos; si
     * trae uno, fuerza ese; si es un nombre solo, fuerza el
     * lado preguntado, como en la tanda. */
    const txt = agentFold(state, lang, names, resp)
      .replace(/^(fue|era|es|fueron|it was|was)\s+/, "").trim();
    if (!txt) return { kind: "unknown", figures: [] };
    const fb: RelatoForced = {};
    const both = txt.match(/(?:de|del|desde|from)\s+(.+?)\s+(?:a|al|hacia|para|to|into)\s+(.+)$/);
    const onlyFrom = txt.match(/^(?:de|del|desde|from)\s+(.+)$/);
    const onlyTo = txt.match(/^(?:a|al|hacia|para|to|into)\s+(.+)$/);
    if (both) { fb.fromText = both[1]; fb.toText = both[2]; }
    else if (onlyFrom) fb.fromText = onlyFrom[1];
    else if (onlyTo) fb.toText = onlyTo[1];
    else if (missing === "destino") fb.toText = txt;
    else fb.fromText = txt;
    return parseRelato(state, key, lang, names, rawOriginal, today, fb);
  }
  if (missing === "accion") {
    /* LA PUERTA DE LA ACCIÓN: la respuesta nombra qué fue. Se
     * vuelve a correr la orden con la acción forzada, y si la
     * respuesta trae además otro monto, ese monto manda. La
     * remesa es un gasto con persona en este motor y se oye
     * como gasto; el abono se oye por su propia puerta,
     * completando la frase con su nombre. Lo que no nombra
     * acción ni trae monto no es respuesta de esta pregunta:
     * la puerta no se traga nada y la caja oye la frase fresca. */
    const toksA = tokenize(agentFold(state, lang, names, resp));
    /* LA DECIMOQUINTA PIEZA (2026-12-13) · LA ACCIÓN CON SU
     * VOCABULARIO Y SU NEGACIÓN: al contestar qué fue, la
     * gente también dice cargo, pago, cobro y depósito
     * (payment, charge, purchase, deposit), y la tanda no
     * los oía (las caídas de la acción y del otro-monto del
     * examen 14 traían la acción dicha sin que la puerta la
     * oyera). Y una palabra de acción negada delante («no
     * fue un préstamo, fue un gasto») no cuenta: la negación
     * cercana la aparta antes de elegir. */
    const negada = (i: number) => toksA.slice(Math.max(0, i - 3), i).some((t) => t === "no" || t === "not" || t === "nunca" || t === "never");
    const tiene = (set: string[]) => toksA.some((t, i) => set.includes(t) && !negada(i));
    let accion: RelatoForced["accion"];
    if (tiene(["gasto", "gastos", "expense", "expenses", "spending", "remesa", "remittance", "cargo", "cargos", "pago", "pagos", "payment", "payments", "charge", "charges", "purchase", "purchases"])) accion = "gasto";
    else if (tiene(["ingreso", "ingresos", "income", "cobro", "cobros", "deposito", "depositos", "deposit", "deposits"])) accion = "ingreso";
    else if (tiene(["movimiento", "movimientos", "traspaso", "traspasos", "transferencia", "transferencias", "transfer", "transfers", "move", "moves"])) accion = "mover";
    else if (tiene(["prestamo", "prestamos", "loan", "loans"])) accion = "prestamo";
    if (!accion) {
      if (tiene(["abono", "abonos"])) return parseRelato(state, key, lang, names, `${rawOriginal}, abono`, today);
      return { kind: "unknown", figures: [] };
    }
    const fb: RelatoForced = { accion };
    const spansA = amountSpans(toksA, new Set<number>(), state.settings.display, lang);
    if (spansA.length) { fb.amountMinor = spansA[0].minor; fb.currency = spansA[0].currency; }
    return parseRelato(state, key, lang, names, rawOriginal, today, fb);
  }
  const toks = tokenize(agentFold(state, lang, names, resp));
  const spans = amountSpans(toks, new Set<number>(), state.settings.display, lang);
  if (spans.length) return parseRelato(state, key, lang, names, rawOriginal, today, { amountMinor: spans[0].minor, currency: spans[0].currency });
  for (let i = 0; i < toks.length; i++) {
    const p = parseWordNumber(toks, i);
    if (p && p.value > 0) return parseRelato(state, key, lang, names, rawOriginal, today, { amountMinor: Math.round(p.value * 100), currency: state.settings.display });
  }
  return { kind: "unknown", figures: [] };
}

/* LA GUARDA DE LOS 13 (2026-12-15, propuesta y
 * pedida; doctrina de etiquetas, desempate 3):
 * el dinero en reposo no es una orden, y la charla de
 * tarjeta sin pago no es un abono. En las reglas las dos
 * familias ya callan; esta guarda es preventiva, para que
 * el silencio se sostenga cuando las formas lleguen con
 * otra ropa (su monto puesto, su cola de día, su segundo
 * lugar). LA FORMA DEL REPOSO: monto, un verbo de estado
 * (dejé, quedaron, guardados, sigue, está, hay; left,
 * sitting, remains) y un ancla de reposo (un lugar del
 * libro, lo guardado, la cuenta, los ahorros), SIN verbo
 * de movimiento, de pago, de envío ni verbo propio de
 * dinero: el dinero no se mueve en la frase, y lo que no
 * se mueve no se escribe. LA FORMA DE LA CHARLA: una
 * tarjeta nombrada sin verbo de pago y sin ningún verbo
 * de dinero: se habla DE la tarjeta, no se hace nada con
 * ella. Todo lo que trae su verbo (el gasto con tarjeta,
 * el pago, el movimiento) queda fuera de la guarda. */
const ESTADO_TOK = new Set(["deje", "dejado", "dejados", "dejada", "dejadas", "queda", "quedan", "quedo", "quedaron", "guardado", "guardados", "guardada", "guardadas", "sigue", "siguen", "esta", "estan", "left", "sitting", "sits", "remains", "remain", "staying", "kept"]);
/* LA PREGUNTA SIN SIGNO (frente de reglas, 2026-12-17):
 * la cláusula cuya forma es pregunta no asienta. Las
 * cercas de «?» viven puerta por puerta y el dictado
 * pierde el signo: la consulta de gasto pasado asentaba
 * un gasto con un monto inventado, la pregunta de
 * alcance asentaba la meta como ingreso, y la pregunta
 * sobre una deuda asentaba un préstamo nuevo. La forma
 * es la de la cláusula: la palabra interrogativa
 * (cuánto y su familia, quién y cuál en su cabeza, el
 * «how» inglés), los marcos de consulta («quiero
 * saber», «dime», «me alcanza», «llego a») y el
 * condicional que abre la cláusula («si guardo...»,
 * «pero si ahorro...»): lo hipotético tampoco es un
 * hecho. La cláusula hermana que sí dice un hecho
 * sigue su camino: la cerca es por cláusula, no por
 * frase. */
const INTERROG_TOK = new Set(["cuanto", "cuanta", "cuantos", "cuantas"]);
/* EL PEDIDO DE CORTESÍA (la pregunta con signo, 2026-12-17):
 * la cláusula con signo que PIDE una anotación no es una
 * pregunta: es la orden en su forma cortés, y la cura de
 * la anotación la asienta por sus puertas. Sus marcos son
 * cerrados: el «¿me + verbo de anotación?» voseado o
 * tuteado, el verbo de anotación abriendo la cláusula, y
 * el inglés «can/could/will/would you + record/log/add»
 * y «can i have/get ... added». Pedir OTRA cosa con la
 * misma cortesía («¿me puedes prestar?», «can you compare
 * my spending?») no es un pedido de anotación: es la
 * pregunta o la petición, y la cerca la cubre. */
const PEDIDO_VERBO = new Set(["guardas", "anotas", "apuntas", "registras", "metes", "pones", "sumas", "agregas", "anades"]);
const INTERROG_CUALQUIERA = new Set(["cuanto", "cuanta", "cuantos", "cuantas", "donde", "quien", "quienes", "cual", "cuales", "como"]);
function esPedidoDeAnotacion(toks: string[]): boolean {
  /* Un pedido de anotación jamás pregunta cuánto, dónde
   * ni cuándo: la cláusula que trae una palabra
   * interrogativa es una pregunta aunque abra con el
   * verbo de anotar en pasado («¿Anoté en alguna parte
   * cuánto le presté a don Ramiro?» pregunta por su
   * propio apunte, no ordena otro). */
  if (toks.some((t) => INTERROG_CUALQUIERA.has(t))) return false;
  if (toks.length && FRAME.has(toks[0])) return true;
  for (let i = 0; i < toks.length; i++) {
    const a = toks[i], b = toks[i + 1], c = toks[i + 2];
    if (a === "me" && PEDIDO_VERBO.has(b)) return true;
    if ((a === "can" || a === "could" || a === "will" || a === "would") && b === "you" && (c === "record" || c === "log" || c === "add" || c === "note" || c === "put" || c === "write")) return true;
    if ((a === "can" || a === "could") && b === "i" && (c === "have" || c === "get") && toks.some((t) => t === "added" || t === "logged" || t === "recorded")) return true;
    if ((a === "can" || a === "could" || a === "will" || a === "would") && toks.some((t) => t === "get") && toks.some((t) => t === "added" || t === "logged" || t === "recorded")) return true;
  }
  return false;
}
/* LA CIFRA DEL ASESOR (frente de reglas, 2026-12-17): la
 * cláusula que le atribuye la cifra al propio Asesor
 * («dijiste que gasté 3,090», «esa cifra de 642 que me
 * acabas de dar», «el gasto de 3,120 que me diste») no
 * dice un hecho nuevo: cita la respuesta anterior para
 * pedir su explicación, y asentarla duplica en el libro
 * lo que el Asesor ya contó una vez. La atribución es la
 * forma: dijiste/dices, el «que me diste» y el «que me
 * dio» SIN persona nombrada tras el dio. Cuando una
 * persona da («que me dio mi hija»), el hecho es real y
 * la cerca no lo toca. */
const DADOR_NOMBRADO = new Set(["mi", "don", "dona", "la", "el", "una", "un", "su", "esa", "ese"]);
function esCifraDelAsesor(toks: string[]): boolean {
  for (let i = 0; i < toks.length; i++) {
    const a = toks[i], b = toks[i + 1], c = toks[i + 2], d = toks[i + 3];
    if (a === "dijiste" || a === "dices") return true;
    if (a === "me" && b === "diste") return true;
    if (a === "acabas" && b === "de" && c === "dar") return true;
    if (a === "que" && b === "me" && c === "dio" && !(d !== undefined && DADOR_NOMBRADO.has(d))) return true;
  }
  return false;
}
function esFormaPregunta(toks: string[], clauseText: string): boolean {
  /* LA PREGUNTA CON SIGNO (frente de reglas, 2026-12-17):
   * con el signo, la cerca cubre la cláusula entera menos
   * el pedido de cortesía de arriba. Las puertas que
   * asientan dentro de la pregunta marcada son las de
   * verbo (el gasto y el ingreso dichos en pasado) y la
   * del préstamo: sus cercas de «?» viven en las puertas
   * sin verbo, y la consulta marcada asentaba igual. */
  if (clauseText.includes("?") || clauseText.includes("¿")) return !esPedidoDeAnotacion(toks);
  if (esCifraDelAsesor(toks)) return true;
  if (toks.some((t) => INTERROG_TOK.has(t))) return true;
  const t0 = toks[0], t1 = toks[1];
  if (t0 === "si" || (t0 === "pero" && t1 === "si") || (t0 === "y" && t1 === "si") || (t0 === "entonces" && t1 === "si")) return true;
  if (t0 === "quien" || t0 === "quienes" || t0 === "cual" || t0 === "cuales") return true;
  if (t0 === "how" || t0 === "what" || t0 === "when" || t0 === "where" || t0 === "who" || t0 === "which") return true;
  for (let i = 0; i < toks.length; i++) {
    const a = toks[i], b = toks[i + 1];
    if (a === "quien" && (b === "me" || b === "te" || b === "le" || b === "nos")) return true;
    if (a === "cual" && (b === "es" || b === "son" || b === "sera")) return true;
    if (a === "how" && (b === "much" || b === "many")) return true;
    if (a === "quiero" && b === "saber") return true;
    if (a === "necesito" && b === "saber") return true;
    if (a === "queria" && (b === "ver" || b === "saber")) return true;
    if ((a === "me" || a === "te" || a === "le" || a === "nos") && (b === "alcanza" || b === "falta" || b === "faltan")) return true;
    /* «llego» y «alcanza» desnudos no cercan: «la remesa
     * que me llegó» es un hecho dicho, y la medida cazó
     * esas dos órdenes cayendo. La cerca es el marco
     * entero: «llego a», «me alcanza». */
    if (a === "llego" && b === "a") return true;
    if (a === "llegamos" && b === "a") return true;
    if (a === "dime" || a === "decime") return true;
  }
  return false;
}
function esReposoOCharla(toks: string[], hayMonto: boolean, places: RelatoPlace[], state: LedgerState): boolean {
  // Ni la pregunta ni la orden de anotar son la forma:
  // la pregunta se contesta o se deriva, y el «anota»
  // expreso manda su nota por su propio camino.
  if (toks.some((t) => FRAME.has(t))) return false;
  if (verbOf(toks) !== null) return false;
  if (toks.some((t) => MOVER.has(t) || PAY_TOK.has(t) || PREST_TOK.has(t))) return false;
  if (toks.some((t) => t === "mande" || t === "mando" || t === "manda" || t === "envie" || t === "envia" || t === "gire" || t === "gira" || t === "sent" || t === "send" || t === "sends" || t === "wired")) return false;
  const nombresLugar = new Set<string>();
  for (const p of places) for (const w of foldQ(p.label).split(/[^a-zñ0-9]+/)) if (w.length >= 3) nombresLugar.add(w);
  const anclaLugar = toks.some((t) => nombresLugar.has(t) || t === "guardado" || t === "guardados" || t === "guardada" || t === "guardadas" || t === "cuenta" || t === "cuentas" || t === "account" || t === "accounts" || t === "ahorros" || t === "savings");
  if (hayMonto && anclaLugar && toks.some((t) => ESTADO_TOK.has(t))) return true;
  return false;
}
function esCharlaTarjeta(toks: string[], state: LedgerState): boolean {
  // La charla de la familia: la tarjeta por tema con su
  // deuda, su límite o su costumbre de no uso, sin hecho
  // («salió», «cargo») y sin verbo de dinero. La pregunta
  // por la fuente de un gasto ya hecho trae su «salió» y
  // queda fuera: es historia, no charla.
  if (verbOf(toks) !== null) return false;
  if (toks.some((t) => MOVER.has(t) || PAY_TOK.has(t) || PREST_TOK.has(t))) return false;
  if (toks.some((t) => t === "salio" || t === "salieron" || t === "cargo" || t === "cargos")) return false;
  const nombresTarjeta = new Set<string>(["tarjeta", "tarjetas", "card", "cards", "visa", "mastercard"]);
  for (const c of cardsOf(state)) for (const w of foldQ(c.name).split(/[^a-zñ0-9]+/)) if (w.length >= 3) nombresTarjeta.add(w);
  if (!toks.some((t) => nombresTarjeta.has(t))) return false;
  const deuda = toks.some((t) => t === "debo" || t === "debe" || t === "deuda" || t === "owe" || t === "owed" || t === "balance" || t === "saldo");
  const limite = toks.some((t) => t === "limite" || t === "limit");
  const noUso = (toks.includes("nunca") || toks.includes("never")) && toks.some((t) => t === "uso" || t === "usa" || t === "usar" || t === "use" || t === "used");
  return deuda || limite || noUso;
}

/* LA PUERTA DE LA ANOTACIÓN (Movimiento 1 del frente de las
 * reglas): los verbos de anotación en cualquier persona y
 * registro, ya plegados. La puerta solo fija el LADO que la
 * cláusula nombra; jamás lo inventa: sin sustantivo de lado,
 * sin destino y sin pasar las cercas de la forma, devuelve
 * null y la cláusula sigue su camino de siempre. */
const ANOTA_HEAD = new Set(["anota", "anote", "anotame", "anotas", "anotar", "apunta", "apunte", "apuntame", "apuntas", "apuntar", "registra", "registre", "registrar", "registrame", "agrega", "agregue", "agregar", "agregame", "pon", "pone", "ponga", "poner", "ponelo", "mete", "meta", "meter", "guarda", "guarde", "guardar", "log", "logs", "add", "adds", "jot", "record", "records", "note", "notes", "enter", "enters", "save", "saves"]);
/* LAS MARCAS DE LO QUE NO ES DICTADO: la rama desnuda de la
 * puerta no dispara cuando la cláusula trae la forma del
 * cálculo o de la hipótesis («add ... and split that too»,
 * «give me each share», «if I save...»), la de la valuación
 * («is worth») o un ingreso dicho con «got» (cuyo verbo no
 * es de esta puerta). La cerca es la FORMA, no el idioma: el
 * dictado real mezcla lenguas («Log: gasolina 2,300,
 * ayer»), y la medida en pareja del 2026-12-16 cazó las dos
 * falsas del cálculo y las ganancias de valuación en la
 * misma pasada. */
const ANOTA_NO_DICTADO = new Set(["split", "divide", "divided", "share", "shares", "together", "each", "total", "if", "when", "would", "could", "worth", "got"]);
const ANOTA_GASTO = new Set(["gasto", "gastos", "expense", "expenses", "pago", "pagos", "payment", "payments", "compra", "compras", "purchase", "purchases", "egreso", "egresos"]);
const ANOTA_INGRESO = new Set(["ingreso", "ingresos", "income", "sueldo", "salario", "salary", "paycheck", "venta", "ventas", "sale", "sales", "ganancia", "ganancias", "earnings"]);
const ANOTA_AHORRO = new Set(["ahorro", "ahorros", "savings", "saving"]);
const ANOTA_APERTURA = new Set(["oye", "bueno", "hey", "please"]);
const ANOTA_PONER = new Set(["pon", "pone", "ponga", "poner", "ponelo", "ponela", "ponelos", "ponelas", "poneme", "ponle", "ponles"]);
const ANOTA_INTERROGA = new Set(["cuanto", "cuanta", "cuantos", "que", "cual", "cuales", "como", "donde", "quien", "quienes", "si"]);

function anotacionGate(toks: string[], clauseText: string, hasAmount: boolean, lang: Lang): Verb | "abono" | null {
  if (!hasAmount || clauseText.includes("?")) return null;
  /* LAS DOS CERCAS QUE LA MEDIDA EN PAREJA CAZÓ (2026-12-16):
   * la forma que FIJA una meta («una meta de 30000 para
   * junio», «meta de 500 para diciembre») es la puerta de
   * las metas, no un movimiento: la «meta» seguida de «de»
   * y monto es el tamaño del blanco, salvo que venga como
   * destino del movimiento («a la meta», «pa meta»), que es
   * el bolsillo y sigue su camino. Y la deuda DECLARADA
   * («me quedó debiendo 25», «le debo 40») tiene su casa
   * propia en la doctrina: vestida de anotación no se
   * asienta como gasto por esta puerta. */
  const iMeta = toks.indexOf("meta");
  if (iMeta >= 0 && toks[iMeta + 1] === "de" && toks[iMeta - 1] !== "a" && toks[iMeta - 1] !== "pa" && toks[iMeta - 1] !== "para" && toks[iMeta - 2] !== "a" && toks[iMeta - 2] !== "pa" && toks[iMeta - 2] !== "para") return null;
  if (toks.includes("debiendo") || toks.includes("owes") || toks.includes("owe")) return null;
  if ((toks.includes("debe") || toks.includes("deben") || toks.includes("debo")) && (toks.includes("me") || toks.includes("le") || toks.includes("te"))) return null;
  let i = 0;
  if (toks[0] === "por" && toks[1] === "favor") i = 2;
  else if (ANOTA_APERTURA.has(toks[0])) i = 1;
  const head = toks[i];
  if (!head || !ANOTA_HEAD.has(head)) return null;
  /* LA PLATA PUESTA SOBRE LA TARJETA (doctrina asentada de
   * la casa, medida del juez del 2026-12-16 sobre la fila
   * A178): el imperativo de poner con la tarjeta nombrada
   * como destino («ponelos en la Visa: los 156») es la
   * puerta del ABONO, no un gasto con tarjeta: la cláusula
   * de tarjeta lo resuelve cuando la puerta lo deja llegar
   * como pago. La tarjeta como medio («con la visa») no es
   * esta forma y sigue su camino de siempre. */
  if (ANOTA_PONER.has(head)) {
    const ci = toks.findIndex((t) => t === "tarjeta" || t === "tarjetas" || t === "card" || t === "cards" || t === "visa" || t === "mastercard" || t === "amex" || t === "discover");
    if (ci > 0 && (toks[ci - 1] === "en" || toks[ci - 1] === "a" || toks[ci - 2] === "en" || toks[ci - 2] === "a")) return "abono";
  }
  /* EL FRENTE DE LOS LIBROS (2026-12-24) · LA FUENTE GOBERNADA:
   * la marca de ingreso gobernada por «de/del/from» nombra el
   * ORIGEN del dinero, no su lado, cuando el verbo de la cláusula
   * es de APARTAR (guardar en esta puerta; save): «guarda 500 del
   * sueldo» es un apartado, un movimiento, no un ingreso. La
   * puerta cede (null) y la cláusula sigue a la puerta del mover
   * de la rama desnuda, que pregunta el lado que falte. La marca
   * sin gobierno («guarda el sueldo de 500») no es esta forma y
   * sigue su camino. */
  if ((head === "guarda" || head === "guarde" || head === "guardar" || head === "save" || head === "saves" || head === "saved")
    && toks.some((t, j) => ANOTA_INGRESO.has(t) && (toks[j - 1] === "de" || toks[j - 1] === "del" || toks[j - 1] === "from"
      || ((toks[j - 2] === "de" || toks[j - 2] === "del" || toks[j - 2] === "from") && ["la", "el", "los", "las", "the", "my", "mi", "su", "un", "una"].includes(toks[j - 1]))))) return null;
  for (const t of toks) {
    if (ANOTA_INGRESO.has(t)) return "ingreso";
    if (ANOTA_GASTO.has(t)) return "gasto";
    if (ANOTA_AHORRO.has(t)) return "mover";
  }
  if (toks.some((t) => t === "tarjeta" || t === "tarjetas" || t === "card" || t === "cards")) return "gasto";
  /* LA CERCA DEL MOVER DESNUDO (la batería de Canon la cazó
   * en el puerto, 2026-12-16): el guardado sin destino
   * («guardé 200») y los nombres del traspaso (traspaso,
   * transferencia, transfer) son de la puerta del mover por
   * la octava pieza de Canon: la forma blanca nunca los
   * asienta como gasto. Sin lado y sin destino nombrados,
   * esta puerta cede y la del mover pregunta el lado que
   * falta; con destino de ahorro nombrado, la rama del
   * destino ya corrió arriba. */
  if (head === "guarda" || head === "guarde" || head === "guardar") return null;
  if (toks.some((t) => t === "traspaso" || t === "traspasos" || t === "transferencia" || t === "transferencias" || t === "transfer" || t === "transfers")) return null;
  if (!ANOTA_INTERROGA.has(toks[0]) && !toks.some((t) => ANOTA_NO_DICTADO.has(t))) return "gasto";
  return null;
}

/* LA PETICIÓN CORTÉS DE ANOTACIÓN (Movimiento 2 del frente
 * de las reglas, compañera del primero): la orden vestida de
 * pregunta cortés, con el verbo de anotación dentro de la
 * petición y el movimiento completo («¿me anotás 52 de la
 * óptica?», «¿me permite anotar un gasto de...?», «can I
 * get 10.50 logged for lunch»). Las formas son CERRADAS y
 * ancladas al texto entero: si la frase entera es una de
 * estas peticiones, se reescribe a la anotación que pide y
 * todo el flujo de siempre la lee; cualquier otra frase
 * queda intacta. Su riesgo medido en el campo antes de
 * construir: cero filas de no-orden con estas formas. */
const PETICION_FRAMES: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
  [/^(?:oye,? |bueno,? )?¿?me (?:anotas|apuntas|registras) (.+?)\??$/i, (m) => `anota ${m[1]}`],
  [/^¿?(?:seria|sera|será) que me (?:anotas|apuntas) (.+?)\??$/i, (m) => `anota ${m[1]}`],
  [/^¿?me permite (?:anotar|apuntar|registrar) (.+?)\??$/i, (m) => `anota ${m[1]}`],
  [/^¿?(?:puedes|podes|puede) (?:anotar|apuntar|registrar) (.+?)\??$/i, (m) => `anota ${m[1]}`],
  [/^can i get (.+?) logged(?: for (.+?))?\??$/i, (m) => (m[2] ? `log ${m[1]} for ${m[2]}` : `log ${m[1]}`)],
  [/^(?:can|could) you (?:log|record|note) (.+?)\??$/i, (m) => `log ${m[1]}`],
  [/^please (?:log|record|note) (.+?)\??$/i, (m) => `log ${m[1]}`],
];

function reescribirPeticion(folded: string): string {
  const t = folded.trim();
  for (const [re, build] of PETICION_FRAMES) {
    const m = t.match(re);
    if (m) return build(m);
  }
  return folded;
}

/* LA EMISIÓN MIXTA · la composición (especie 8, 2026-12-26).
 * Parte el turno, asienta los actos por el camino entero
 * del relato y contesta la pregunta por el banco. Devuelve
 * null cuando la forma no es la mixta o alguna parte no se
 * sostiene; devuelve el silencio del relato cuando la
 * pregunta, sola, no la contesta el banco — así la cascada
 * oye el turno entero como siempre (la conversión que cita
 * la cifra de los actos es el espécimen). */
let mixtoSeq = 0;
/* LA CURA DE LOS «SÍ» (2026-12-28): EL PUENTE DEL ACTO
 * DE LA LIBRETA. El dictado que el camino de la casa no
 * leyó y la libreta sí («envié 1000 de remesa») caía en
 * la confirmación de la libreta — «¿Lo asiento?» — y su
 * «sí» contestaba «asentado» sin que nada escribiera el
 * libro: la libreta guarda la sesión, no asienta. Este
 * puente nace donde el lector de deudas ya alzó su
 * lectura: el acto leído por la libreta se vuelve
 * borrador del relato, con la moneda del libro cuando
 * el dictado no nombra otra (el acto nace «USD» por
 * defecto, sin mirar el libro), y la tarjeta de la casa
 * es la confirmación — su toque es el que asienta, y el
 * «sí» escrito asienta igual que el toque (fallo 17).
 * La devolución sin préstamo vivo que la ate no se
 * vuelve borrador: la vuelta de un gasto compartido no
 * es ingreso (fallo 10) y el libro no tiene hoy una
 * línea con esa naturaleza; el puente cede y su resto
 * queda declarado en el acta de la pieza. */
/* PIEZA LIBRO1-DICTADOS (familia 13 del acta de la casa): la
 * vía de «le di» a un pariente sin verbo de préstamo se detiene
 * en la pregunta de la ley antes de asentar. La forma limpia
 * («le di 200 a mi hermano») ya pregunta dentro del relato
 * (¿préstamo o pago?), pero con una muletilla de cabecera
 * («digame le di…») esa pregunta no nacía y el puente de la
 * libreta asentaba el «di» como préstamo «me-deben» a secas.
 * Esta cerca corre solo donde el camino de la casa no produjo
 * borradores y antes que el puente: si el acto que la libreta
 * leyó es un «dar» con persona y monto, sin verbo de préstamo
 * en la frase, la respuesta es la pregunta de la casa, con el
 * nombre que el dictado trajo. */
function darPreguntaSinVerbo(lang: Lang, raw: string): RelatoResult | null {
  const f = foldQ(raw);
  if (!/\b(le|les)\s+di\b/.test(f) && !/^\s*(digame|decime|oye|ey|hola|buenas|buenos)\b[^.]*\b(le|les)\s+di\b/.test(f)) return null;
  if (/\b(preste|prestar|presto|prestamo|prestamos|lent|loan)\b/.test(f)) return null;
  const acto = actoDelDictado(raw);
  if (!acto || acto.operacion !== "prestar" || !acto.monto) return null;
  const nombreCrudo = acto.personaNombre ?? acto.personaTexto ?? acto.persona;
  if (!nombreCrudo) return null;
  const personName = nombreCrudo.charAt(0).toUpperCase() + nombreCrudo.slice(1);
  return { kind: "ask", missing: "accion", question: L(lang, `¿Lo que le diste a ${personName} fue un préstamo o un pago? Sin saberlo no lo asiento.`, `Was what you gave ${personName} a loan or a payment? Without knowing, I won't post it.`) };
}

function intentarActoLibreta(
  state: LedgerState, lang: Lang, raw: string, today: string,
): RelatoResult | null {
  const acto = actoDelDictado(raw);
  if (!acto || !acto.monto || !(acto.monto.valor > 0)) return null;
  if (acto.operacion === "otro") return null;
  const f = foldQ(raw);
  let currency: Currency = state.settings.display;
  if (/\b(dolares|dollars|verdes|bucks)\b/.test(f)) currency = "USD";
  else if (/\b(cordobas|cords|pesos)\b/.test(f)) currency = "NIO";
  const amountMinor = Math.round(acto.monto.valor * 100);
  /* El concepto: el texto sin el verbo, sin la cifra,
   * sin la moneda y sin la persona; el resto tras una
   * preposición («de remesa», «en despensa», «por el
   * internet») o el resto entero. */
  let resto = " " + f.replace(/[¿?¡!.,;:]/g, " ") + " ";
  resto = resto.replace(/\$\s*\d[\d.,]*/g, " ").replace(/\b\d[\d.,]*\b/g, " ");
  resto = resto.replace(/\b(dolares|dollars|verdes|bucks|cordobas|cords|pesos|usd|nio)\b/g, " ");
  resto = resto.replace(/^\s*(anota|apunta|pon|registra|oye|mira|ojo|hey|fyi|note|log|porfa|ya)\b[\s:,]*/, " ");
  if (acto.personaTexto) {
    resto = resto.replace(new RegExp("\\b(a|de|para|to|from)\\s+(mi\\s+|my\\s+)?" + acto.personaTexto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "g"), " ");
    resto = resto.replace(new RegExp("\\b(mi|my)\\s+" + acto.personaTexto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "g"), " ");
  }
  resto = resto.replace(/\b(gaste|pague|compre|envie|mande|recibi|vendi|preste|deposite|saque|le di|me dio|me pago|me devolvio|me regreso|i spent|spent|i sent|sent|i got|received|sold|lent)\b/g, " ");
  resto = resto.replace(/\s+/g, " ").trim();
  const mPrep = /\b(?:de|del|en|por|para)\s+(?:la\s+|el\s+|las\s+|los\s+|the\s+)?(.+)$/.exec(resto);
  let concepto = (mPrep ? mPrep[1] : resto).trim();
  concepto = concepto.replace(/^(la|el|las|los|the)\s+/, "").trim();
  const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  let op: RelatoOp | null = null;
  let concept = cap(concepto);
  let lentId: string | undefined;
  let debtSide: "debo" | "me-deben" | undefined;
  if (acto.devolucion) {
    /* La devolución atada a un préstamo vivo baja ese
     * registro (fallo 14: el cobro de lo prestado no es
     * ingreso, es la vuelta del capital); sin préstamo
     * que la ate, el puente cede. */
    if (!acto.persona) return null;
    const live = lentOf(state).filter((l) => !l.archived && personKey(l.person) === acto.persona);
    if (live.length !== 1) return null;
    op = "ingreso";
    lentId = live[0].id;
    concept = live[0].person;
  } else if (acto.operacion === "gastar" || acto.operacion === "pagar") {
    op = "gasto";
  } else if (acto.operacion === "remesar") {
    op = "gasto";
    if (!concept) concept = lang === "en" ? "Remittance" : "Remesa";
  } else if (acto.operacion === "recibir" || acto.operacion === "vender") {
    op = "ingreso";
  } else if (acto.operacion === "prestar") {
    op = "prestamo";
    debtSide = "me-deben";
    concept = acto.personaNombre ?? (acto.personaTexto ? cap(acto.personaTexto) : concept);
  }
  if (!op || !concept) return null;
  const drafts: RelatoDraft[] = [{
    op, amountMinor, currency, concept, categoryId: "", subId: "",
    from: null, to: null, date: today, clause: raw.trim(), duplicate: null,
    ...(lentId ? { lentId } : {}), ...(debtSide ? { debtSide } : {}),
  }];
  return { kind: "drafts", drafts, echo: buildEcho(lang, drafts), figures: [], projected: null };
}

function intentarMixto(
  state: LedgerState, key: string, lang: Lang, names: Namer, raw: string, today: string,
): RelatoResult | null {
  const p = partirEmisionMixta(raw);
  if (!p.pregunta) return null;
  /* La parte es pregunta si trae su cabeza interrogativa:
   * el clasificador no oye la pregunta inglesa sin signo
   * (su ceguera en pie, la que el marco suple por su lado),
   * y la parte pegada la trae sin signo; la guarda de
   * verdad es la respuesta del banco, abajo — si no
   * contesta, la pieza cede el turno entero. */
  if (!/^\s*¿?\s*(?:cu[aá]nto|cu[aá]l|c[oó]mo|qu[eé]|cu[aá]ndo|d[oó]nde|how much|how many|what|how)\b/i.test(p.pregunta)) return null;
  const actos = parseRelato(state, key, lang, names, p.actos, today);
  if (actos.kind !== "drafts" || actos.drafts.length === 0) return null;
  const ctx = {
    ledger: state, lang, today, display: state.settings?.display ?? "USD",
    makeId: () => `mixta-${++mixtoSeq}`, now: `${today}T12:00:00.000Z`,
  } as unknown as Parameters<typeof answerBankQuestion>[5];
  const r1 = answerBankQuestion(state, key, lang, names, p.pregunta, ctx, today);
  if (r1.kind !== "answer") return { kind: "unknown", figures: [] };
  /* La respuesta con los actos ya asentados: el mismo
   * banco sobre una copia del libro con los borradores
   * como líneas. Solo con gastos e ingresos — el mover,
   * el abono y el préstamo se asientan por sus propios
   * caminos y su «con ellos» no se compone aquí. */
  let conEllos: string | null = null;
  if (actos.drafts.every((d) => d.op === "gasto" || d.op === "ingreso")) {
    try {
      const copia = structuredClone(state) as LedgerState;
      actos.drafts.forEach((d, i) => {
        const mk = d.date.slice(0, 7);
        (copia.months[mk] ??= { lines: [] }).lines.push({
          id: `mixta-${i}`, monthKey: mk, currency: d.currency, active: true, bookedOn: d.date,
          subId: d.subId ?? "", kind: d.op === "ingreso" ? "income-variable" : "expense-variable",
          amountMinor: d.amountMinor, concept: d.concept, categoryId: d.categoryId ?? "",
        } as Line);
      });
      const r2 = answerBankQuestion(copia, key, lang, names, p.pregunta, ctx, today);
      if (r2.kind === "answer" && r2.verdict !== r1.verdict) conEllos = r2.verdict;
    } catch { /* sin la segunda respuesta, la primera basta */ }
  }
  const porMoneda = new Map<string, number>();
  for (const d of actos.drafts) porMoneda.set(d.currency, (porMoneda.get(d.currency) ?? 0) + d.amountMinor);
  const sumas = [...porMoneda.entries()].map(([c, m]) => formatMoney(m, c as Currency, lang)).join(" + ");
  const conceptos = [...new Set(actos.drafts.map((d) => d.concept))].join(", ");
  const n = actos.drafts.length;
  /* Si la pregunta es por un concepto que el turno acaba
   * de dictar, el aparte nombra la suma dictada de ese
   * concepto (la forma del bien según la clave del juez). */
  const pregPlegada = p.pregunta.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const delConcepto = new Map<string, { suma: Map<string, number> }>();
  for (const d of actos.drafts) {
    const c = d.concept.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (c && pregPlegada.includes(c)) {
      const e = delConcepto.get(d.concept) ?? { suma: new Map<string, number>() };
      e.suma.set(d.currency, (e.suma.get(d.currency) ?? 0) + d.amountMinor);
      delConcepto.set(d.concept, e);
    }
  }
  const fraseConcepto = [...delConcepto.entries()].map(([concepto, e]) => {
    const s = [...e.suma.entries()].map(([c, m]) => formatMoney(m, c as Currency, lang)).join(" + ");
    return L(lang, `De lo dictado, ${s} es de ${concepto}.`, `Of what you dictated, ${s} is ${concepto}.`);
  }).join(" ");
  const aparte = L(lang,
    `Aparte, me dictaste ${n} ${n === 1 ? "movimiento" : "movimientos"} por ${sumas} (${conceptos}) que están por confirmar: no entran en esa cifra.`,
    `Separately, you dictated ${n} ${n === 1 ? "movement" : "movements"} for ${sumas} (${conceptos}) that are awaiting confirmation: they are not in that figure.`)
    + (fraseConcepto ? ` ${fraseConcepto}` : "");
  const conFrase = conEllos
    ? " " + L(lang, `Contando los que acabas de dictar: ${conEllos}`, `Counting the ones you just dictated: ${conEllos}`)
    : "";
  const eco = `${r1.verdict}${r1.note ? ` ${r1.note}` : ""}\n\n${aparte}${conFrase} ${L(lang, "¿Lo asiento así?", "Shall I post it like this?")}`;
  return { kind: "drafts", drafts: actos.drafts, echo: eco, figures: actos.figures, projected: actos.projected };
}

/* LOS LECTORES EN SOMBRA (❄️, asiento 2026-12-20): los
 * lectores de cuotas, transferencias y día de pago
 * leen la frase entera a la salida del relato y su
 * lectura queda asentada en sombraLectores, sin servir
 * nada: ninguna rama lee ese campo para asentar. El
 * cuarto lector, el de cifras, no va en esta sombra:
 * su tabla española ya sirve dentro de amountSpans. */
/* LA LECTURA DEL RESTO TRAS LA MULETILLA «NECESITO SABER»
 * (pieza conv-necesito, retomada, 2026-12-31): la cerca del
 * clasificador (ask2, classifyBankQuestionBase) libera el
 * dictado que abre con la muletilla, pero este lector no leía
 * la frase entera igual que sin ella: «necesito saber eché 14
 * de gasolina» no armaba, «necesito saber gasté 20 en el
 * súper» archivaba «Super» sin la forma del libro, y
 * «necesito saber le di 200 a mi hermano» armaba un borrador
 * saltándose la pregunta de préstamo o pago que la forma sin
 * muletilla sí hace. Cuando el turno trae la forma exacta que
 * la cerca del clasificador libera, el relato sigue con el
 * resto tras la muletilla, como si la frase viniera sin ella.
 * La cerca de aquí es la misma de allá, sobre el mismo
 * plegado (normalizeEs y repairGateTypos sobre foldQ): sin
 * signos de pregunta en el crudo, el resto con una cifra, sin
 * ninguna palabra de pregunta ni «que» o «si» al frente, y
 * con un verbo de dinero en pasado de los del relato, o la
 * cifra con su moneda nombrada, o la forma de cantidad
 * «N cosa por M». Las dos cercas deben casar siempre: lo que
 * una libera, la otra lo lee por su resto; lo que una deja
 * pregunta, la otra ni lo toca. El resto que se devuelve sale
 * del texto crudo, no del plegado: el lector recibe las
 * palabras de la persona, con sus acentos y sus erratas, y
 * las repara por sus caminos de siempre. */
function restoTrasMuletillaNecesito(raw: string): string | null {
  if (/[¿?]/.test(raw)) return null;
  const folded = normalizeEs(repairGateTypos(foldQ(raw)));
  const m = folded.match(/^necesito saber\s+(.+)$/);
  if (!m) return null;
  const resto = m[1];
  if (!/\d/.test(resto)) return null;
  if (/\b(cuanto|cuanta|cuantos|cuantas|cuando|donde|cual|cuales|quien|quienes|como|por que|para que)\b/.test(resto)) return null;
  if (/^(que|si)\b/.test(resto)) return null;
  if (!(/\b(pague|gaste|eche|compre|abone|cancele|recibi|cobre|vendi|gane|saque|preste|deposite|pagaron|di|pafue)\b/.test(resto)
    || /\b(dolares|dollar|dollars|usd|cordobas|cords|nio|pesos)\b|\$/.test(resto)
    || /^\d+\s+[a-záéíóúñ]+\s+por\s+\d/.test(resto))) return null;
  const crudo = raw.match(/^\s*necesito\s+saber\s+(.+)$/is);
  if (!crudo) return null;
  return crudo[1];
}

export function parseRelato(
  state: LedgerState, key: string, lang: Lang, names: Namer, raw: string, today: string,
  forced?: RelatoForced,
): RelatoResult {
  /* LA MULETILLA, A LA ENTRADA (pieza conv-necesito,
   * retomada): con la forma liberada por la cerca, el relato
   * entero corre sobre el resto, cercas y lectores incluidos,
   * igual que corre sobre la frase sin muletilla. Con forzado
   * (una continuación) el relato corre como siempre, con el
   * texto que le dan. */
  if (!forced) {
    const restoMuletilla = restoTrasMuletillaNecesito(raw);
    if (restoMuletilla !== null) return parseRelato(state, key, lang, names, restoMuletilla, today, forced);
  }
  /* LAS CURAS DEL ASESOR · C3, EL VETO DEL ASENTADO (2026-12-22;
   * pieza 1 de la 1.20 y marcas de la 8.0.2): la frase con marca de
   * borrar o de «cambia X a N» pide tocar lo que ya existe; jamás
   * sale como borrador nuevo (un «sí» escribiría lo contrario de lo
   * pedido). El relato se abstiene y la orden la oye. Con forzado
   * (una continuación) el relato corre como siempre. */
  /* LAS ESPECIES 15 Y 16 DEL LIBRO NUEVO (2026-12-27): LA
   * ANULACIÓN EN EL MISMO TURNO — «gasté 300 en despensa
   * no olvídalo», «spent 300 on groceries no never mind»:
   * la anulación al final del dictado lo mata entero; sin
   * esta cerca el relato asentaba el gasto anulado como si
   * la cola no existiera. La cancelación como turno suelto
   * sigue siendo de la sesión (esCancelacion, en la
   * libreta); esta cerca es solo para la que viaja pegada
   * a su dictado. */
  if (!forced && /\b(no\s+)?(olvidalo|olvida eso|forget it|never mind)\s*[.!?]*\s*$/.test(foldQ(raw))) return { kind: "unknown", figures: [] };
  /* LA ESPECIE 24 DEL LIBRO NUEVO (2026-12-27): EL
   * «RECUÉRDAME» NO SE ASIENTA — «recuérdame pagar 300 de
   * despensa el 28» salía como un gasto asentado el 28 del
   * mes pasado, con el preludio por concepto («Recuerdame
   * pagar»): el recordatorio es de la puerta del programa,
   * que corre detrás del relato en la caja y nunca lo oía.
   * El relato cede cuando el turno ABRE con el verbo de
   * recordar; el dictado con su «anota» y los demás
   * preludios no se tocan. */
  if (!forced && /^(recuerdame|recordame|acuerdame|acordame|recuerda|recorda|recordarme|acuerdate|remind)\b/.test(foldQ(raw))) return { kind: "unknown", figures: [] };
  /* LA COSTURA DEL RELATO (2026-12-29): LA PREGUNTA NO SE
   * ASIENTA NI SE LE PIDE EL MONTO. «Cuéntame qué gasté
   * hoy» caía aquí: el relato oía el verbo, tomaba el
   * preludio por concepto y preguntaba «¿De cuánto fue?»,
   * y esa pregunta se quedaba con el turno entero aunque
   * la cascada sirve la forma. El relato cede ante la
   * forma de pregunta — el preludio de contar con su
   * palabra y su verbo de lo hecho, el «qué» al frente,
   * el «tell me» y el «what did I» — sin cifra en el
   * turno: el dictado que trae su monto no se toca, y la
   * continuación forzada corre como siempre. Es la otra
   * cara de la misma costura que el clasificador oye en
   * ask2: entre los dos, la pregunta llega a su cascada. */
  if (!forced && !/\d/.test(foldQ(raw)) && (
    /\b(cuentame|contame|avisame|decime)\s+(que|cuanto|cuanta|cuantos|cuando|donde|cual|cuales|quien|como)\s+(gaste|gastado|pague|pagado|compre|ingrese|ingreso|gane|cobre|recibi|vendi|debo|tengo|hay|entro|salio|pagos|cobros|gastos|ingresos|movimientos)\b/.test(foldQ(raw))
    || /^que (gaste|pague|compre|ingrese|ingreso|gane|cobre|recibi|vendi|debo|tengo)\b/.test(foldQ(raw).replace(/^[¿¡\s]+/, ""))
    || /\btell me\b[^?]*\b(what|how much|how many|when|which|who)\s+(i|you|we|it|is|was|are|were|did|do|does)\b/.test(foldQ(raw))
    || /^what did i\b/.test(foldQ(raw).replace(/^[¿¡\s]+/, ""))
  )) return { kind: "unknown", figures: [] };
  /* LA CURA DE LOS «SÍ» (2026-12-28): LA VUELTA DEL
   * GASTO COMPARTIDO NO NACE INGRESO. «Mi roommate me
   * pagó su mitad de la renta» se leía por el bigrama
   * «me pagó» como un ingreso suelto de «Renta», y su
   * tarjeta lo asentaba como ingreso — contra el fallo
   * 10: lo devuelto de un gasto compartido es la vuelta
   * de ese gasto, nunca ingreso. El libro no tiene hoy
   * una línea atada al gasto para esta vuelta, así que
   * el relato cede la forma: ni tarjeta de ingreso ni
   * confirmación que la prometa; su resto queda
   * declarado en el acta de la pieza. La marca es la
   * parte nombrada (mitad, su parte, half, share) con
   * el pago de vuelta; el pago a secas («Juan me pagó
   * 50») no se toca. */
  if (!forced && /\b(mitad|su parte|su mitad|half|share)\b/.test(foldQ(raw))
    && /\b(me pago|me devolvio|me regreso|paid me|pays me|paid me back|gave me back)\b/.test(foldQ(raw))) return { kind: "unknown", figures: [] };
  if (!forced && marcaEditar(raw)) return { kind: "unknown", figures: [] };
  /* C6, LA CERCA DE CONFIGURAR (2026-12-22; pieza 4 de la 1.20 y ley
   * del destino de Oscar): presupuesto, budget, límite, tope o cap
   * junto a un monto no es un movimiento: nunca sale borrador de
   * gasto «Presupuesto». La orden lo oye como configuración. */
  if (!forced && marcaConfigurar(raw)) return { kind: "unknown", figures: [] };
  /* C5, LA PUERTA DEL CONTRATO 4 (2026-12-22): la frase con marca de
   * repetición («every month», «cada mes», «todos los meses») y sin
   * verbo de lo ya hecho, o con un verbo de futuro («me pagan»,
   * «pagaré», «get paid» con ancla de futuro), no es un movimiento
   * de hoy: el relato se abstiene y el programa la oye. */
  if (!forced) {
    const fz = foldQ(raw);
    const tz = tokenize(fz);
    const repite = /\b(cada|every|todos los|todas las)\s+(mes|meses|semana|semanas|quincena|quincenas|ano|anos|month|months|week|weeks|year|years)\b|\b(mensual|semanal|quincenal|monthly|weekly|biweekly)\b/.test(fz);
    const yaHecho = tz.some((t) => GASTO.has(t) || INGRESO.has(t) || MOVER.has(t));
    const futuro = tz.some((t) => PROG_FUTURO.has(t)) || (/\b(get|getting|will get)\s+paid\b/.test(fz) && /\b(next|tomorrow|on|in|friday|monday|tuesday|wednesday|thursday|saturday|sunday)\b/.test(fz));
    if ((repite && !yaHecho) || futuro) return { kind: "unknown", figures: [] };
  }
  /* C5 · C7 (2026-12-22): «mi compa me prestó 300 para la renta y se
   * los voy a pagar en dos semanas» — lo hecho (el préstamo de hoy,
   * contrato 7) se asienta; la cola en futuro es del contrato 4 y NO
   * se asienta ni se programa a ciegas: el eco lo dice. */
  if (!forced) {
    const fz = foldQ(raw);
    const cola = fz.match(/^(.*\d.*?)\s*,?\s+(?:y|and)\s+(?:se\s+l[oa]s?\s+|le\s+|les\s+|te\s+|i'?ll\s+|i\s+will\s+)?(?:voy|vamos|va|van|pay (?:it|them|him|her) back|devolver)\b.*$/);
    if (cola) {
      const cabeza = parseRelatoInterno(state, key, lang, names, cola[1], today);
      if (cabeza.kind === "drafts") {
        const aviso = L(lang, "Lo que vas a pagar después no lo programé: dímelo aparte, con su fecha.", "I didn't schedule what you'll pay later: tell me separately, with its date.");
        return { ...cabeza, echo: `${cabeza.echo}\n\n${aviso}` };
      }
    }
  }
  /* LA EMISIÓN MIXTA (especie 8 del libro nuevo, 2026-12-26):
   * el turno trae actos y una pregunta en el mismo respiro.
   * El clasificador lo manda a este camino (la forma mixta
   * no es pregunta pura para el enrutado) y aquí se parte:
   * los actos se asientan como siempre y la pregunta se
   * contesta sobre el libro asentado, con los actos
   * nombrados aparte como lo que son — borradores por
   * confirmar que no entran en la cifra — y la respuesta
   * que saldría con ellos ya asentados. Si alguna de las
   * dos partes no se sostiene, la pieza cede: la pregunta
   * que el banco no contesta sobre su parte sola devuelve
   * el silencio del relato y la cascada oye el turno entero
   * como siempre; la parte de actos sin borradores deja el
   * camino ordinario intacto. */
  if (!forced) {
    const mix = intentarMixto(state, key, lang, names, raw, today);
    if (mix) return mix;
  }
  const rInterno = parseRelatoInterno(state, key, lang, names, raw, today, forced);
  /* LA ALZA DEL LECTOR DE DEUDAS (piloto de familia,
   * Constructor 2026-12-21): donde el camino de la casa
   * no produjo borradores, el lector de deudas sirve
   * su lectura como borrador de préstamo con la forma
   * del camino propio, tras las cercas del adaptador
   * (moneda del libro, sujeto nombrado, y el sujeto
   * que es tarjeta del libro no es un préstamo). Si el
   * lector se abstiene, el resultado de la casa queda
   * intacto, con su pregunta o su silencio. */
  let r = rInterno;
  if (rInterno.kind !== "drafts") {
    try {
      const tarjetas = cardsOf(state).map((c) => foldQ(c.name));
      const servida = deudaServidaDe(raw, lang, tarjetas);
      if (servida) {
        const drafts: RelatoDraft[] = [{
          op: "prestamo", debtSide: servida.debtSide, amountMinor: servida.amountMinor,
          currency: servida.currency, concept: servida.concept, categoryId: "", subId: "",
          from: null, to: null, date: today, clause: raw.trim(), duplicate: null,
        }];
        r = { kind: "drafts", drafts, echo: buildEcho(lang, drafts), figures: [], projected: null };
      }
    } catch { /* el resultado de la casa queda como va */ }
  }
  /* LA CURA DE LOS «SÍ» (2026-12-28): donde el camino de
   * la casa y el lector de deudas no produjeron
   * borradores, el acto que la libreta leyó se vuelve
   * borrador del relato por el puente — la tarjeta es
   * la confirmación que asienta. Si el puente cede, el
   * resultado de la casa queda intacto. */
  /* PIEZA LIBRO1-DICTADOS (familia 13): antes del puente, la
   * vía de «le di» sin verbo de préstamo se detiene en su
   * pregunta; el puente no la asienta como préstamo a secas. */
  if (!forced && r.kind === "unknown") {
    const darAsk = darPreguntaSinVerbo(lang, raw);
    if (darAsk) return darAsk;
  }
  if (!forced && r.kind === "unknown") {
    try {
      const puente = intentarActoLibreta(state, lang, raw, today);
      if (puente) r = puente;
    } catch { /* el resultado de la casa queda como va */ }
  }
  /* EL COMPONEDOR EN SOMBRA (❄️, asiento 2026-12-20):
   * el componedor de lectores lee la misma frase y su
   * composición queda asentada en sombraComposicion,
   * junto a la sombra de los lectores, sin servir nada:
   * ninguna rama lee ese campo para asentar. Cada sombra
   * se computa bajo su propio try: si una falla, la otra
   * viaja igual y el resultado va como siempre. */
  let conLectores = r;
  try {
    /* Los candidatos del lector de nombres: las
     * categorías y subcategorías de la estructura, las
     * tarjetas y las personas del registro de deudas y
     * préstamos, por su nombre visible. */
    const candidatos: string[] = [];
    for (const it of state.structure.catalog) {
      candidatos.push(names.catalog(it.id));
      if (it.customName) candidatos.push(it.customName);
    }
    for (const card of cardsOf(state)) candidatos.push(card.name);
    for (const l of loansOf(state)) candidatos.push(l.lender);
    for (const l of lentOf(state)) candidatos.push(l.person);
    conLectores = { ...r, sombraLectores: sombraLectoresDe(raw, lang, today, candidatos) };
  } catch { /* el resultado va sin la sombra */ }
  try {
    return { ...conLectores, sombraComposicion: sombraComposicionDe(raw, lang, today) };
  } catch {
    return conLectores;
  }
}

function parseRelatoInterno(
  state: LedgerState, key: string, lang: Lang, names: Namer, raw: string, today: string,
  forced?: RelatoForced,
): RelatoResult {
  // EL RÓTULO CON DOS PUNTOS NO NARRA (cura de la forma, medida
  // el 2026-12-14): en las 776 manos humanas selladas los dos
  // puntos aparecen una vez y delante de un monto, nunca; la
  // forma «rótulo: monto» es una manía de los bancos. El signo
  // entre el rótulo y su monto se lee como la coma que la
  // persona habría dictado. El dos puntos tras una cifra (la
  // hora) no se toca, y parsePrograma no entra en este cambio.
  /* CORTE 4 DEL FRENTE DE LOS LIBROS (2026-12-24): el signo
   * suelto o pospuesto («$ 75», «60 $») se pega a su cifra
   * antes de tokenizar — el tokenizador no guarda el signo
   * solo y la moneda del signo se perdía, asentando en la
   * moneda corriente lo que el dictado firmó en dólares. */
  const foldedCrudo = reescribirPeticion(agentFold(state, lang, names, raw).replace(/(?<!\d):[ \t]*(?=\$?\d)/g, ", ").replace(/\$\s+(?=\d)/g, "$").replace(/(\d[\d.,]*)\s*\$(?!\d)/g, "$$$1"))
    /* LA ESPECIE 15 DEL LIBRO NUEVO (2026-12-27): LA CIFRA
     * CORREGIDA — «gasté 200 no perdón 300», «gasté 200
     * digo 300», «spent 200 no sorry 300», «spent 200 i
     * mean 300»: la cifra dicha antes de la marca y la
     * marca misma salen del dictado antes de leerlo, y
     * queda la corregida con su concepto limpio; sin esta
     * salida el dictado asentaba las dos cifras como dos
     * gastos. La marca manda solo entre cifras: un «digo»
     * que abre la frase no corrige nada. */
    .replace(/\$?\d[\d.,]*\s+(?:no perdon|no sorry|digo|i mean)\s+(?=\$?\d)/g, "");
  /* CORTE 4 · LA TASA DADA NO ES UN MONTO: la cláusula de la
   * tasa («tasa 36.70», «el cambio está a 36.70», «a 36.70 el
   * cambio») es un dato de conversión, no un movimiento — su
   * cifra se asentaba como un gasto más con «Tasa» o «Cambio»
   * por concepto (medido: «anotá tasa 36.70 y gasté 100 en
   * comida» paría dos gastos). La cláusula sale del dictado
   * antes de leerlo; la tasa no se guarda ni se asienta
   * (fallos 37 y 38: la dada se usa como tasa, jamás como
   * monto). La forma con dos montos y verbo de cambio
   * («cambié 100 a dólares») no trae esta cláusula: su «a»
   * va contra la moneda, no contra la cifra de una tasa. */
  const folded = foldedCrudo
    .replace(/\b(tasa|tipo de cambio|exchange rate)\s*(es|esta|a|:)?\s*\d[\d.,]*/g, " ")
    .replace(/\b(el cambio|el dolar|the rate)\s*(esta|es|is)?\s*a\s*\d[\d.,]*/g, " ")
    .replace(/\bcambio\s+a\s+\d[\d.,]*/g, " ")
    .replace(/\ba\s+\d[\d.,]*\s+(el cambio|el dolar|el tipo de cambio)\b/g, " ")
    .replace(/\s+/g, " ").trim();
  if (!folded.trim()) return { kind: "unknown", figures: [] };
  const places = placesOf(state, names);
  const idx = filingIndex(state, key, names);
  const foodCat = state.structure.categories.some((cat) => cat.id === "f-alimentos") ? "f-alimentos" : "";

  /* LAS CURAS DEL ASESOR · C4, EL AHORRO DESNUDO (2026-12-22, ley
   * del ahorro de Oscar, 2026-12-12): «guarda 60» a secas sella
   * ahorro con la meta faltante — imperativo, el monto pegado al
   * verbo fuerte, sin concepto de gasto. Lo mismo el reporte en
   * primera persona sin destino («ahorré 50 este mes», «saved 75
   * today»): es dinero que se queda suyo bajo un nombre que la
   * frase no dio. La salida es la pregunta del destino (la
   * consulta de meta faltante), con su continuación de siempre;
   * si la continuación trae el bolsillo, el borrador es el
   * apartado desde el saldo. Nada se asienta sin bolsillo. */
  {
    const m = folded.match(/^(?:guarda|guardame|guarde|ahorra|ahorrame|ahorre|ahore|aparta|apartame|aparte|saved|save|set aside)\s+(\$?\d+(?:[.,]\d{1,2})?)\s*(?:dolares|dollars|cordobas|pesos|usd|nio|bucks)?\s*(?:este mes|esta semana|hoy|today|this month|this week)?$/);
    if (m) {
      const toksA = tokenize(folded);
      const spansA = amountSpans(toksA, new Set<number>(), state.settings.display, lang);
      if (spansA.length === 1) {
        const destino = forced?.toText ? resolvePlace(forced.toText, places) : null;
        if (destino && destino !== "amb" && destino.kind === "bolsillo") {
          const drafts: RelatoDraft[] = [{ op: "mover", amountMinor: spansA[0].minor, currency: spansA[0].currency, concept: "", categoryId: "", subId: "", from: null, to: destino, date: today, clause: folded, duplicate: null }];
          return { kind: "drafts", drafts, echo: buildEcho(lang, drafts), figures: [], projected: null };
        }
        return askResult(lang, "destino");
      }
    }
  }

  /* LA CONTINUACIÓN DE LA ESCRITURA (2026-12-24) · DOS FORMAS
   * DEL DICTADO QUE EL ESTUDIO MIDIÓ:
   * (a) El «di» con persona (el fallo 28): «le di 100 a Alvin»
   * caía en la pregunta genérica de la acción, y «le di 100 a
   * Alvin de gasolina» asentaba gasto con concepto «Di» y sin
   * categoría. Con concepto de gasto nombrado tras la persona,
   * asienta gasto con ese concepto resuelto; sin concepto, la
   * pregunta es la específica del fallo: ¿préstamo o pago?
   * (b) El depósito con nombre propio (el fallo 25):
   * «drivenow deposit 588.90» asentaba ingreso sin preguntar,
   * con el nombre por concepto. Un nombre que no es fuente
   * conocida + «deposit» sin verbo de ingreso no es una fuente
   * inequívoca: puede ser el depósito de una plataforma o una
   * fianza, y se pregunta antes de asentar. */
  {
    const toksD = tokenize(folded);
    const spansD = amountSpans(toksD, new Set<number>(), state.settings.display, lang);
    if (spansD.length === 1) {
      /* EL SALUDO DELANTE NO CAMBIA LA FORMA (libro 3 del
       * relevo, familia del saludo, ley 28): «fijate le di
       * 100 a mi sobrino» y «a ver le di 100 a mi sobrino»
       * saltaban esta puerta porque la frase no abre con el
       * verbo de dar, y el relato asentaba el préstamo sin
       * la pregunta de acción que la forma pelada sí hace.
       * El saludo o la cortesía de apertura se consume aquí
       * solo cuando lo que sigue ES la forma de dar, y la
       * forma pasa por la misma pregunta con o sin saludo. */
      const darM = folded.match(/^(?:(?:a ver|fijate|oye|ey|buenas|bueno|hola|este|mira|mire|disculpe|perdon|una pregunta|ok|okay)\s+)?(?:le\s+|les\s+)?(di|diste|dio|doy|gave|give|given)\s+(.+)$/);
      if (darM) {
        const resto = darM[2].replace(/\$?\d+(?:[.,]\d{1,2})?\s*(dolares|dollars|cordobas|pesos|usd|nio|bucks)?/g, " ").replace(/\s+/g, " ").trim();
        const persM = resto.match(/^(?:a|to)\s+(.+?)(?:\s+(?:de|en|on|for)\s+(.+))?$/);
        if (persM) {
          const persona = persM[1].trim();
          const conceptoTxt = (persM[2] ?? "").trim();
          if (persona && !/^(el|la|los|las|the)$/.test(persona)) {
            const personName = persona.charAt(0).toUpperCase() + persona.slice(1);
            if (!conceptoTxt) {
              return { kind: "ask", missing: "accion", question: L(lang, `¿Lo que le diste a ${personName} fue un préstamo o un pago? Sin saberlo no lo asiento.`, `Was what you gave ${personName} a loan or a payment? Without knowing, I won't post it.`) };
            }
            const fil = idx.get(foldQ(conceptoTxt));
            const drafts: RelatoDraft[] = [{ op: "gasto", amountMinor: spansD[0].minor, currency: spansD[0].currency, concept: fil?.concept ?? (conceptoTxt.charAt(0).toUpperCase() + conceptoTxt.slice(1)), categoryId: fil?.categoryId ?? "", subId: fil?.subId ?? "", from: null, to: null, date: today, clause: folded, duplicate: null }];
            return { kind: "drafts", drafts, echo: buildEcho(lang, drafts), figures: [], projected: null };
          }
        }
      }
      /* LA PARTE DE LA RENTA QUE DEVUELVE EL COMPAÑERO
       * (libro 4 del relevo, ley 10 y hueco H12): «marco me
       * dio 700 de la renta» nacía como ingreso suelto con
       * el saludo o el nombre por concepto («Ey marco»),
       * aunque el libro ya guarda esa devolución con su
       * concepto («Marco rent share»). El borrador que nace
       * de este dictado es el de la devolución: un ingreso
       * con el concepto de la parte de la renta que el libro
       * ya trae para esa persona, nunca un ingreso suelto
       * con su nombre; las preguntas de ingreso lo leen
       * como reembolso, fuera de lo ganado (la otra mitad
       * de esta cura, en ask2.ts). Sin una línea de parte
       * de renta de esa persona en el libro, esta puerta
       * calla y el dictado sigue su curso de hoy. H12 queda
       * nombrado: la ley no nombra la forma del borrador;
       * esta es la forma que esta pieza deja asentada. */
      {
        const rentaM = folded.match(/^(?:(?:a ver|fijate|oye|ey|buenas|bueno|hola|este|mira|mire|disculpe|perdon|una pregunta|ok|okay)\s+)?([a-zñ]+)\s+me\s+dio\s+(.+)$/);
        if (rentaM && /\bde la (renta|retna)\b/.test(rentaM[2])) {
          const quien = rentaM[1];
          let conceptoLibro: string | null = null;
          for (const bucket of Object.values(state.months)) {
            for (const l of bucket.lines) {
              if (!l.kind.startsWith("income")) continue;
              const ck = personKey(l.concept);
              if (!/(rent share|parte de la renta|renta de)/.test(ck)) continue;
              const ctoks = ck.split(/[^a-z0-9]+/).filter(Boolean);
              if (ctoks.includes(quien) || (quien.length >= 4 && ctoks.some((t) => t.length >= 4 && distUnaLetra(t, quien)))) { conceptoLibro = l.concept; break; }
            }
            if (conceptoLibro) break;
          }
          if (conceptoLibro) {
            const drafts: RelatoDraft[] = [{ op: "ingreso", amountMinor: spansD[0].minor, currency: spansD[0].currency, concept: conceptoLibro, categoryId: "", subId: "", from: null, to: null, date: today, clause: folded, duplicate: null }];
            return { kind: "drafts", drafts, echo: buildEcho(lang, drafts), figures: [], projected: null };
          }
        }
      }
      const FUENTE_CONOCIDA_D = new Set(["sueldo", "salario", "salary", "paycheck", "ventas", "venta", "sales", "sale", "propinas", "propina", "tips", "tip", "pension", "plataforma", "platform", "nomina", "payroll"]);
      if ((toksD.includes("deposit") || toksD.includes("deposito")) && !toksD.some((t) => FUENTE_CONOCIDA_D.has(t)) && !toksD.some((t, i) => t !== "deposit" && t !== "deposito" && isVerbToken(toksD, i))) {
        return { kind: "ask", missing: "accion", question: L(lang, "¿Ese depósito fue un ingreso o un depósito en garantía? Sin saberlo no lo asiento.", "Was that deposit income or a deposit held as a guarantee? Without knowing, I won't post it.") };
      }
    }
  }

  // El verbo de cabecera («hoy pagué: luz 45, agua 30») manda sobre las
  // cláusulas que no traen el suyo.
  let inherited: Verb | null = null;
  let body = folded;
  const intro = folded.match(/^(?:hoy\s+|ayer\s+|today\s+|yesterday\s+)?([a-z]+)\s*[:\-]\s*(.+)$/);
  if (intro && ALL_VERBS.has(intro[1])) {
    inherited = verbOf([intro[1]]);
    body = intro[2];
  }

  const drafts: RelatoDraft[] = [];
  /* LA CURA V2 · LA MARCA DE LA PUERTA DESNUDA (2026-12-13): el
   * resultado cuyos borradores vienen SOLO de la puerta desnuda
   * (la frase desnuda y sus dos completaciones) lleva la marca
   * bareOnly: la caja lo cede a la cascada y solo lo asienta si
   * la cascada no tiene respuesta. */
  let bareDraftCount = 0;
  let otherDraftCount = 0;
  const figures: FiguraKind[] = [];
  let pending: Filing | null = null;
  /* LA CURA V2 (2026-12-13): la cosa pendiente guarda también su
   * señal de ingreso: «venta de la bici, 120» se completa como
   * ingreso, no como el gasto que la completación suponía. */
  let pendingIngreso = false;
  let pendingSenal = false;
  /* LA DÉCIMA PIEZA (2026-12-13): la cosa pendiente guarda el
   * armazón de su cláusula (si traía cópula o verbo): la
   * pregunta de la acción por la vía del pendiente lo respeta,
   * como la vía directa desde la novena. El determinante solo
   * NO es armazón en esta vía: el nombre de un gasto abre con
   * determinante en la orden de verdad («el arreglo del carro,
   * 150», asentado desde la quinta pieza); la frase hecha se
   * marca por su predicado, no por su artículo. */
  let pendingArmazon = false;
  /* EL TRASLADO · EL MONTO QUE VIENE DESPUÉS (2026-12-12): la
   * pregunta por el monto de una cláusula («cayó el salario,») se
   * guarda en vez de salir, por si una cláusula posterior de la
   * misma frase trae el monto («1500 netos»); si la frase termina
   * sin traerlo, la pregunta sale al final, como siempre. */
  let montoAsk: { ask: RelatoResult; toks: string[]; clause: string; verb: Verb; date: string } | null = null;
  // OLA 702: la casilla forzada por la respuesta del usuario (ver
  // parseRelatoRespuesta): una caja mutable que la primera
  // cláusula que la necesita consume y vacía.
  const forcedBox: RelatoForced | null = forced ? { ...forced } : null;
  // LA MONEDA DE LA FRASE entre cláusulas (caza 1, puerto
  // 1.3.460): la primera moneda nombrada del relato manda sobre
  // los montos sin nombre que siguen, sean de esta cláusula o de
  // las que vienen.
  let phraseCur: Currency | null = null;
  let sawPriceOrFood = false;
  // El índice del último borrador SIN ancla propia: un fragmento
  // que es solo tiempo («Hace 2 días.») cierra la narración y su
  // ancla cae sobre ese borrador, no sobre el aire.
  let lastUnanchored = -1;
  /* EL TRASLADO · LAS CERCAS DE LA FRASE (2026-12-12; diseño v2
   * de la adenda de las bandas del examen): la rama
   * desnuda y la remesa por su verbo nacieron para la orden sin
   * verbo, y la cerca completa midió que sin cercas se tragan
   * 24 preguntas de los bancos (8 en canónicas y 16 en el B1) en
   * cuatro formas que no son órdenes: la deliberación («me
   * gustaría saber…», «I'm wondering whether…», «trying to
   * figure out…»), la queja de un cargo («no reconozco este
   * cobro», «a charge I cannot identify»), la conversión (dos
   * monedas nombradas o la palabra de convertir) y la
   * distribución (varios montos atados a personas o a una marca
   * de reparto). Los hechos se calculan una vez sobre la frase
   * entera y mandan sobre las dos puertas nuevas; el camino
   * viejo de los verbos no se toca. La remesa además no corre
   * si la frase trae más de un monto: repartir no es girar. */
  const fraseToks = tokenize(folded);
  const fraseSpans = amountSpans(fraseToks, dateOf(fraseToks, today).timeToks, state.settings.display, lang);
  const deliberacion = /\b(wondering|whether|figuring|gustaria|pregunto)\b/.test(folded) || folded.includes("figure out") || folded.includes("quisiera saber") || folded.includes("i wonder") || /(^|,\s*)si\s/.test(folded)
    /* LA OCTAVA PIEZA (2026-12-13): la deliberación que abre con
     * la duda dicha («no sé si…», «not sure if…», «pensando
     * si…») no la veía el patrón del «si» (solo al inicio o tras
     * coma): entra en la cerca, y con ella la forma del nombre
     * del préstamo deja de preguntar el monto ante la duda. */
    || /\b(no se si|not sure if|pensando si)\b/.test(folded)
    /* LA DECIMOTERCERA PIEZA (2026-12-13): la deliberación se
     * reconoce por la gramática de su clase, no por la salida
     * que toque: la incertidumbre sobre la acción propia habla
     * también con «capaz que», «quién sabe si», «igual y», «me
     * parece que», «de pronto», «puede que», y en inglés con
     * «maybe», «perhaps» y los modales en pasado. (El pliegue
     * de la casa convierte «me parece» en «me aparece» al
     * reparar el dictado: la cerca oye las dos formas.) Tres piezas
     * cerraron salidas del ask:monto porque la deliberación sin
     * marcador reconocido salía por la puerta ordinaria: con la
     * clase reconocida, las salidas ya gobernadas la callan
     * entera. */
    || /\b(capaz que|quien sabe si|igual y|me parece que|me aparece que|aparece que|de pronto|puede que|maybe|perhaps|might have|may have|could have|unsure)\b/.test(folded);
  const queja = /\b(reconozco|recognize|recognise|clue)\b/.test(folded) || folded.includes("no se que") || folded.includes("cannot identify") || folded.includes("cant identify")
    /* LA TERCERA PIEZA (2026-12-13): la queja de que un total
     * está mal («ese total está mal», «the total is wrong») es
     * una queja, no una orden: entra en esta cerca. */
    || (/\btotal\b/.test(folded) && /\b(mal|wrong|incorrecto|incorrect|cuadra)\b/.test(folded));
  const ladoA = /\b(dolares|dollars|usd)\b/.test(folded);
  const ladoB = /\b(cordobas|pesos?|nio)\b/.test(folded);
  /* LA UNDÉCIMA PIEZA (2026-12-13): la conversión se reconoce
   * por su materia: la frase que nombra dos familias de moneda
   * distintas es conversión, traiga o no las frases hechas de
   * la lista ni el par dólar/córdoba de canon. Las familias son
   * las que el propio relato usa al leer los montos, y las de
   * la región de la casa. */
  const MONEDA_FAMILIAS: [string, RegExp][] = [
    ["USD", /\b(dolares|dollars|dolar|usd|bucks)\b/],
    ["NIO", /\b(cordobas|pesos?|nio)\b/],
    ["EUR", /\b(euros|eur)\b/],
    ["HNL", /\b(lempiras|hnl)\b/],
    ["GTQ", /\b(quetzales|gtq)\b/],
    ["PEN", /\b(soles|pen)\b/],
    ["BRL", /\b(reales|brl)\b/],
    ["GBP", /\b(libras|pounds|gbp)\b/],
  ];
  const familiasNombradas = MONEDA_FAMILIAS.filter(([, re]) => re.test(folded)).length;
  const conversion = (ladoA && ladoB) || familiasNombradas >= 2 || /\b(convierte|convertir|convert|conversion|equivalente|equivalent)\b/.test(folded);
  const personaFrase = fraseToks.some((t) => KIN_WORDS.has(t)) || (state.remitPeople ?? []).some((p) => fraseToks.includes(foldQ(p.name.split(" ")[0] ?? "")));
  const distribucion = fraseSpans.length >= 2 && (/\b(reparte|reparto|repartir|divid|divide|split|tocan|gets|destinados|destinado)\b/.test(folded) || personaFrase);
  /* LA CURA V2 (2026-12-13): la corrección manda sobre la frase
   * entera. La v1 cercaba la corrección por cláusula y la forma
   * «X fue N, no M» se partía en dos: la segunda cláusula, sin la
   * marca, creaba un gasto nuevo con el monto viejo. Con la marca
   * en cualquier parte de la frase, ni la rama desnuda ni la
   * remesa corren en ninguna de sus cláusulas. */
  const correccionFrase = fraseToks.some((t) => CORRECCION_MARCA.has(t))
    /* LA TERCERA PIEZA (2026-12-13): la cerca de la corrección
     * alcanza al inglés y a las formas de actualizar: «update …
     * to», «change … to», «actualiza … a», y la forma de dos
     * montos unidos por la negación («the new one, not the old»),
     * que en la v2 produjo dos gastos, uno por monto. */
    || /\b(update|updates|updated|actualiza|actualizar|actualizo)\b/.test(folded)
    /* LA QUINTA PIEZA (2026-12-13): la cerca de la corrección va
     * por PREFIJO, no por formas listadas: «actualizalo» (voseo
     * con el clítico pegado) y «updating» escapaban a la lista de
     * la v4 y la corrección salía como gasto nuevo. */
    || fraseToks.some((t) => t.startsWith("actualiz") || t.startsWith("updat"))
    || /\bchange[ds]?\b[^.]{0,40}\bto\b/.test(folded)
    || (fraseSpans.length >= 2 && fraseToks.includes("not"));
  /* LA SÉPTIMA PIEZA (2026-12-13) · LA CERCA DE INTENCIÓN: la
   * perífrasis de intención (voy a, quiero, pienso + infinitivo;
   * going to, will) dice un plan, no un hecho, y dateOf no la
   * oye (solo oye fechas): por ahí entraron dos planes del
   * examen 6, uno asentado como abono y uno como gasto. La cerca
   * cierra solo las puertas de la cura (la desnuda entera, la
   * remesa, la tarjeta de ingreso); el camino viejo de los
   * verbos y la puerta de programa no se tocan: el plan es de
   * programa o de nadie, no del relato. */
  const intencion = /\b(voy|quiero|pienso|quisiera)\s+(a\s+)?[a-zñ]{2,}(ar|er|ir)\b/.test(folded)
    || /\bgoing to\s+[a-z]+\b/.test(folded)
    || /\bwill\s+[a-z]+\b/.test(folded);
  const cercaDesnuda = deliberacion || queja || conversion || distribucion || correccionFrase || intencion;
  const cercaRemesa = deliberacion || queja || correccionFrase || intencion || fraseSpans.length !== 1;
  /* LA TERCERA PIEZA · EL PEDIDO DE VER (2026-12-13): «quiero ver
   * lo enviado en marzo», «muéstrame lo que giré» — es una
   * pregunta para la cascada y el historial, y en la v2 el relato
   * la tomaba con ask:monto. Con las dos señales (la de ver y la
   * de lo ya enviado o hecho), el relato entero se abstiene. */
  const pedidoVer = /\b(ver|muestra|muestrame|mostrar|show)\b/.test(folded) && /\b(enviad|girad|mandad|pagad|gastad|sent)\w*\b/.test(folded);
  if (pedidoVer) return { kind: "unknown", figures: [] };
  /* LA CUARTA PIEZA · LA INVERSIÓN (2026-12-13): la frase parece
   * pregunta si trae signos, una palabra de pregunta en cualquier
   * parte, o un arranque de saber, de ver o de auxiliar. Ante esa
   * forma la cura no pregunta la acción: se calla (la enmienda de
   * la casa a las bandas de la cuarta pieza). */
  const parecePregunta = raw.includes("?")
    || fraseToks.some((t) => PREGUNTA_PALABRA.has(t))
    || /^(quiero saber|quiero ver|dime|tell me|can|could|do|does|did|puedo|puedes)\b/.test(folded);
  /* LA QUINTA PIEZA (2026-12-13): la pregunta de la acción solo
   * sale en frases CORTAS. Las opiniones y los repartos dichos en
   * forma plana corren largos y en la v4 recibían la pregunta,
   * abriendo el diálogo ante lo que no era una orden; la frase
   * larga que ninguna puerta construye ahora se abstiene en
   * silencio. Las órdenes de la calle son cortas: cosa y monto. */
  const fraseCorta = fraseToks.length <= 6;
  /* LA SÉPTIMA PIEZA (2026-12-13) · LA PREGUNTA DE LA ACCIÓN
   * ESTRECHADA: el tope de 6 tokens de la quinta no bastó: una
   * consulta, una queja y una opinión cortas recibieron la
   * pregunta en el examen 6. Ahora la pregunta sale solo cuando
   * el residuo es la forma desnuda exacta: de 1 a 3 palabras de
   * concepto y nada más (sin negación, sin clíticos, sin verbo
   * de ningún conjunto, sin palabra de estado u opinión). Con
   * cualquier otra cosa en el residuo, silencio: la orden
   * desnuda verdadera que no archiva es exactamente esa forma,
   * y el costo en pide quedó pronosticado en las bandas. */
  const NEG_ACCION = new Set(["no", "not", "nunca", "never", "tampoco", "ni"]);
  const CLIT_ACCION = new Set(["me", "se", "lo", "le", "les", "nos", "te"]);
  const ESTADO_OPINION = new Set(["caro", "cara", "caros", "caras", "carisimo", "carisima", "alto", "alta", "altos", "altas", "bajo", "baja", "mucho", "mucha", "muchos", "muchas", "poco", "poca", "demasiado", "demasiada", "barato", "barata", "exagerado", "exagerada", "injusto", "injusta", "raro", "rara", "horrible", "terrible",
    /* LA OCTAVA PIEZA (2026-12-13): las palabras de queja del
     * residuo (la clase del «cargo duplicado» del examen 7: la
     * queja de residuo limpio que recibía la pregunta). */
    "duplicado", "duplicada", "duplicados", "equivocado", "equivocada", "incorrecto", "incorrecta", "erroneo", "erronea", "repetido", "repetida", "desconocido", "desconocida", "ajeno", "ajena",
    /* LA DÉCIMA PIEZA (2026-12-13): el estado en inglés y los
     * intensificadores (la opinión en inglés no tenía palabra
     * vedada y su residuo pasaba limpio). */
    "high", "expensive", "cheap", "pricey", "steep", "too", "very"]);
  /* LA NOVENA PIEZA (2026-12-13) · LA PREGUNTA MIRA LA CLÁUSULA
   * ENTERA: la estrechada de la séptima miraba el residuo, y el
   * residuo se construye tirando la evidencia de que la frase
   * era una frase hecha: el determinante que abre el sintagma y
   * la cópula que lo cierra son palabras de parada y salían
   * antes de mirar. Ahora la pregunta sale solo si la CLÁUSULA
   * entera es la forma desnuda: no abre con determinante ni
   * posesivo, no trae cópula ni verbo en ninguna parte, y el
   * residuo cumple lo de la séptima y la octava. La orden de la
   * calle no trae armazón de frase: es la cosa y el monto. */
  const DET_INI = new Set(["el", "la", "los", "las", "un", "una", "ese", "esa", "este", "esta", "eso", "the", "a", "an", "mi", "mis", "su", "sus"]);
  const COPULA = new Set(["es", "esta", "estan", "fue", "son", "era", "parece", "parecen", "is", "are", "was", "were", "seems"]);
  /* LA DUODÉCIMA PIEZA (2026-12-13): la orden nombra la cosa,
   * no la clase. La consulta de gasto por categoría trae la
   * palabra de la clase misma a la cabeza de su residuo
   * («gastos en comida…»): pregunta POR la clase, y la cascada
   * no la responde, pero tampoco es una orden desnuda. La
   * pregunta de la acción no sale con la clase a la cabeza;
   * el borrador no se toca («gasto de luz 45» se sigue
   * asentando por la forma blanca). */
  const CLASE_RESIDUO = new Set(["gasto", "gastos", "ingreso", "ingresos", "spending", "expense", "expenses", "cost", "costs"]);
  const askAccionPara = (residuo: string[], clausula: string[], armazon = false): RelatoResult | null => {
    if (armazon) return null;
    if (residuo.length < 1 || residuo.length > 3) return null;
    if (CLASE_RESIDUO.has(residuo[0])) return null;
    if (residuo.some((t, i) => NEG_ACCION.has(t) || CLIT_ACCION.has(t) || ESTADO_OPINION.has(t) || isVerbToken(residuo, i))) return null;
    if (clausula.length && DET_INI.has(clausula[0])) return null;
    if (clausula.some((t, i) => COPULA.has(t) || isVerbToken(clausula, i))) return null;
    const a = askResult(lang, "accion");
    return a.kind === "ask" ? { ...a, bareAsk: true } : a;
  };
  /* LA PUERTA DE LA ACCIÓN (tanda del traslado, 2026-12-13):
   * cuando la respuesta a la pregunta de la acción ya nombró
   * qué fue, la cláusula que preguntó se completa por la puerta
   * de ese tipo, en los dos puntos donde la pregunta nace (la
   * cosa pendiente que el monto completa y la cláusula desnuda
   * misma): gasto e ingreso por la cláusula simple con su
   * dirección forzada; el movimiento por su puerta, que
   * pregunta el lado que falta si la cláusula no lo trae; el
   * préstamo por la suya, y si la cláusula no trae su materia,
   * su pregunta legítima es la persona. Sin acción forzada,
   * esta puerta no existe y los dos puntos corren como siempre. */
  const forcedAccionOut = (ctoks: string[], ctext: string, pend: Filing | null, cdate: string, ctoksDay: ReadonlySet<number>, cdef: Currency): ClauseOut | undefined => {
    const acc = forcedBox?.accion;
    if (!acc) return undefined;
    if (acc === "gasto" || acc === "ingreso") {
      return simpleClause(ctoks, ctext, acc, cdate, ctoksDay, places, idx, lang, pend, foodCat, cdef, forcedBox) ?? undefined;
    }
    if (acc === "mover") {
      const mtoks = pend ? [...tokenize(pend.concept), ...ctoks] : ctoks;
      const mtext = pend ? `${pend.concept} ${ctext}` : ctext;
      return moverClause(mtoks, mtext, cdate, ctoksDay, places, lang, cdef, forcedBox);
    }
    const pc = prestClause(ctoks, ctext, cdate, ctoksDay, lang, cdef);
    if (pc) return pc;
    return { ask: { kind: "ask", missing: "concepto", question: L(lang, "¿A quién le prestaste? Sin el nombre no lo asiento.", "Who did you lend it to? Without the name I won't post it.") } };
  };
  /* LA DÉCIMA PIEZA (2026-12-13): el ask:monto bajo cerca no
   * sale por ninguna salida del relato, tampoco por las
   * inmediatas (la del préstamo con verbo, la de la remesa, la
   * del despacho): con cerca de frase puesta, la cláusula que
   * lo traía pasa en silencio. La diferida quedó cerrada en la
   * novena; las de la rama desnuda ya viven bajo la cerca. */
  const montoCercado = (a: { kind: string; missing?: string }): boolean => cercaDesnuda && a.kind === "ask" && a.missing === "monto";
  const partesRelato = splitClauses(body, today, lang);
  for (const part of partesRelato) {
    if (part.fresh) inherited = null; // el punto cierra la oración: su verbo no cruza
    const clause = part.text;
    // E2 · lo figurado se retira de la cláusula antes de parsear: la
    // figura se escucha (queda registrada en el resultado), no se
    // asienta como estado, no se pide como monto, no se desmiente.
    let clauseText = clause;
    const clauseFigures: FiguraKind[] = [];
    for (const f of FIGURADO_SEED) {
      const re = new RegExp(`\\b${f.phrase}\\b`);
      if (re.test(clauseText)) { clauseFigures.push(f.kind); clauseText = clauseText.replace(re, " "); }
    }
    figures.push(...clauseFigures);
    const toks = tokenize(clauseText);
    if (!toks.length) continue;
    const { date, dayTok, timeToks, future } = dateOf(toks, today);
    // EL FRAGMENTO QUE ES SOLO TIEMPO: no nombra cosa ni trae
    // verbo; su ancla (si no es de futuro) cae sobre el último
    // borrador que aún no tenía la suya, y el fragmento no deja
    // borrador fantasma ni pendiente.
    if (timeToks.size > 0 && toks.every((t, i) => timeToks.has(i) || STOP.has(t) || t === "y" || t === "and")) {
      if (!future && lastUnanchored >= 0) drafts[lastUnanchored].date = date;
      continue;
    }
    // La cláusula de FUTURO no se asienta como pasado: su casa es
    // el programa (parsePrograma la oye por su puerta); aquí se
    // deja pasar sin tocarla.
    if (future) continue;
    // LA PREGUNTA SIN SIGNO: la cláusula cuya forma es
    // pregunta o condicional no deja borrador en ninguna
    // puerta de esta vuelta; su lectura es la consulta.
    if (esFormaPregunta(toks, clauseText)) continue;
    // EL MARCO SOLO: una cláusula que es pura orden de asentar
    // («añádelos a mi cuenta») no nombra cosa ni trae monto: es el
    // marco del relato entero, y se deja pasar sin borrador y sin
    // la pregunta fantasma que pedía el monto de «anadelos cuenta».
    if (toks.every((t) => STOP.has(t) || FRAME.has(t) || FRAME_TAIL.has(t))) continue;
    const defCur = phraseCur ?? state.settings.display;
    const spans = amountSpans(toks, timeToks, defCur, lang);
    for (const s of spans) if (s.explicit) phraseCur = s.currency;
    // La cláusula cuya única «cantidad» era figurada («gasté una
    // fortuna en zapatos») no deja un monto faltante: era color.
    if (!spans.length && clauseFigures.includes("cantidad-grande")) continue;
    /* LA CURA DE LAS 12 · VÍA 1 (2026-12-14): la venta
     * dicha como ida. La cosa por sujeto con su
     * «salió» y el monto tras «en» o tras «por», y NADA
     * más en la frase, es la venta del que habla dicha
     * con la palabra de la salida, y la forma blanca la
     * asentaba gasto: es su ingreso. La misma palabra
     * dice el costo en el habla real («el recibo salió
     * en 240», «la cena salió en 960, pagada con la
     * tarjeta»), así que la puerta es la forma entera
     * y nada más que la forma: la cosa no es nombre de
     * un cargo, no hay instrumento ni participio de
     * pago, no hay pregunta, y fuera de la cosa, el
     * verbo y el monto solo quedan palabras de parada
     * o de día. El dinero y la clase tampoco son la
     * cosa. */
    if (spans.length === 1 && toks.includes("salio") && !clauseText.includes("?")
      && !/\b(pagada|pagado|pagadas|pagados|tarjeta|mastercard|visa)\b/.test(folded)
      && (toks[spans[0].start - 1] === "en" || toks[spans[0].start - 1] === "por")
      && !toks.some((t) => PAY_TOK.has(t) || PREST_TOK.has(t) || t === "pagada" || t === "pagado" || t === "pagadas" || t === "pagados" || t === "mande" || t === "mando" || t === "manda" || t === "envie" || t === "envia" || t === "gire" || t === "gira" || t === "sent" || t === "send" || t === "sends" || t === "remesa" || t === "remesas" || t === "giro" || t === "giros" || t === "envio" || t === "envios" || t === "dinero" || t === "money" || t === "recibo" || t === "recibos" || t === "factura" || t === "cuota" || t === "split")) {
      const iSalio = toks.indexOf("salio");
      const sujeto = toks.slice(0, iSalio).filter((t) => !STOP.has(t));
      const resto = toks.filter((t, i) => i !== iSalio && !(i >= spans[0].start && i < spans[0].end) && i !== spans[0].start - 1 && !sujeto.includes(t) && !STOP.has(t) && !timeToks.has(i) && i !== dayTok);
      if (sujeto.length > 0 && resto.length === 0) {
        const fVen = filingFor(sujeto.join(" "), clauseText, idx, foodCat);
        drafts.push({ op: "ingreso", amountMinor: spans[0].minor, currency: spans[0].currency, concept: fVen.concept, categoryId: fVen.categoryId, subId: fVen.subId, from: null, to: null, date, clause: clauseText, duplicate: null });
        if (timeToks.size === 0 && dayTok < 0) lastUnanchored = drafts.length - 1;
        continue;
      }
    }
    // LA GUARDA DE LOS 13: la cláusula de reposo o de
    // charla de tarjeta no deja borrador ni pregunta.
    // La charla solo cerca la frase que es solo charla
    // (una cláusula): en la frase compuesta la tarjeta
    // nombrada puede ser el medio o el destino de la
    // cláusula hermana, y cercarla rompe su asiento.
    if (!clauseText.includes("?") && (esReposoOCharla(toks, spans.length > 0, places, state) || (partesRelato.length === 1 && esCharlaTarjeta(toks, state)))) continue;
    const ownVerb = verbOf(toks);
    const precio = !ownVerb && toks.some((t) => PRECIO.has(t));
    const comida = toks.some((t) => FOOD.has(t));
    if (precio || comida) sawPriceOrFood = true;
    let verb: Verb | null = ownVerb ?? (precio || (comida && spans.length > 0) ? "gasto" : null) ?? inherited;
    // EL PRÉSTAMO corre antes que la salida sin verbo: sus formas
    // no viven en ningún conjunto de verbos del relato.
    /* LA OCTAVA PIEZA (2026-12-13): la forma del NOMBRE del
     * préstamo respeta la cerca de la frase: bajo deliberación,
     * queja, corrección, conversión o intención, esa puerta no
     * corre (en el examen 7 una deliberación que nombraba el
     * préstamo recibió su ask:monto), y el reclamo de abajo deja
     * la cláusula en silencio. La forma del verbo, la de canon,
     * no se toca. */
    const prestOut = cercaDesnuda && toks.some((t) => PREST_NOUN.has(t)) && !toks.some((t) => PREST_TOK.has(t))
      ? undefined
      : prestClause(toks, clauseText, date, timeToks, lang, defCur);
    if (prestOut !== undefined) {
      if (!prestOut) continue;
      if ("ask" in prestOut) { if (montoCercado(prestOut.ask)) continue; return prestOut.ask; }
      drafts.push(...prestOut.drafts); otherDraftCount += prestOut.drafts.length;
      if (timeToks.size === 0 && dayTok < 0 && prestOut.drafts.length) lastUnanchored = drafts.length - 1;
      continue;
    }
    /* LA SÉPTIMA PIEZA (2026-12-13): la cláusula que nombra el
     * tipo préstamo y trae un monto quedó reclamada por su
     * puerta: si la puerta se abstuvo (residuo sucio, sin
     * persona ni dirección), la cláusula pasa en silencio y
     * ninguna puerta de dinero ni la desnuda la asienta con
     * otro tipo. */
    if (spans.length === 1 && toks.some((t) => PREST_NOUN.has(t)) && !toks.some((t) => PREST_TOK.has(t)) && !toks.some((t) => PAY_TOK.has(t))) continue;
    // LA REMESA corre con el préstamo, antes de la cláusula
    // simple: su verbo también está en el conjunto del gasto y la
    // cláusula simple perdería a la persona en el archivo.
    let remOut = cercaRemesa ? undefined : remesaClause(state, toks, clauseText, date, timeToks, lang, defCur);
    /* LA QUINTA PIEZA (2026-12-13): si la remesa de ida no oyó la
     * cláusula, la oye la remesa que llega (persona + verbo de
     * llegada), con las mismas cercas de la frase. */
    if (remOut === undefined && !cercaRemesa) remOut = remesaLlegadaClause(state, toks, clauseText, date, timeToks, lang, defCur);
    if (remOut !== undefined) {
      if (!remOut) continue;
      if ("ask" in remOut) { if (montoCercado(remOut.ask)) continue; return remOut.ask; }
      drafts.push(...remOut.drafts); otherDraftCount += remOut.drafts.length;
      if (timeToks.size === 0 && dayTok < 0 && remOut.drafts.length) lastUnanchored = drafts.length - 1;
      continue;
    }
    /* FRENTE DE LAS REGLAS · MOVIMIENTO 1 (2026-12-16): LA
     * ANOTACIÓN QUE NOMBRA SU LADO. El mapa de silencios del
     * campo midió el hueco mayor de la puerta: la cláusula
     * encabezada por un verbo de anotación en cualquier
     * persona y registro («anote un gasto de 800», «registre
     * un pago de 145», «log a 50 grocery expense», «anotame
     * 450 de flete») callaba entera porque su único verbo es
     * el de anotar, que no es verbo de dinero. La puerta no
     * adivina el lado: lo lee de la cláusula misma — el
     * sustantivo de lado que la cláusula nombra (gasto,
     * ingreso), su destino de ahorro, la tarjeta nombrada —
     * y la anotación desnuda se asienta como el gasto que la
     * forma dicta, cercada por la forma contraria: sin signo
     * de pregunta, sin apertura interrogativa, sin las
     * marcas del cálculo, la hipótesis o la valuación, sin
     * la forma que fija una meta y sin la deuda declarada
     * (las cercas que la medida en pareja cazó el
     * 2026-12-16). Con el lado fijado, el flujo de
     * siempre (la cláusula de tarjeta, la cláusula simple)
     * hace el resto; el verbo fijado hereda a las cláusulas
     * hermanas como el de cabecera. */
    if (!verb) {
      const gate = anotacionGate(toks, clauseText, spans.length > 0, lang);
      if (gate === "abono") {
        // La cláusula de tarjeta pide un verbo de pago en sus
        // tokens; la forma de poner ya lo trae en su sentido,
        // así que la puerta se lo presta para la llamada y la
        // cláusula de la persona queda intacta en el borrador.
        // Si la puerta del abono no resuelve (su residuo
        // archiva a un concepto del libro), el flujo de
        // siempre decide con el gasto fijado.
        const out = cardClause(state, ["pague", ...toks], clauseText, date, timeToks, places, idx, lang, defCur);
        if (out) {
          if ("ask" in out) return out.ask;
          drafts.push(...out.drafts); otherDraftCount += out.drafts.length;
          if (timeToks.size === 0 && dayTok < 0 && out.drafts.length) lastUnanchored = drafts.length - 1;
          continue;
        }
        verb = "gasto";
        inherited = "gasto";
      } else if (gate === "mover") {
        const out = moverClause(toks, clauseText, date, timeToks, places, lang, defCur, forcedBox);
        if (out) {
          if ("ask" in out) return out.ask;
          drafts.push(...out.drafts); otherDraftCount += out.drafts.length;
          if (timeToks.size === 0 && dayTok < 0 && out.drafts.length) lastUnanchored = drafts.length - 1;
          continue;
        }
      } else if (gate) {
        verb = gate;
        inherited = gate;
      }
    }
    if (!verb) {
      /* EL TRASLADO · LA FRASE DESNUDA (2026-12-12): «taxi 12»,
       * «groceries 64», «23 en tamales para la vela» — la cláusula
       * trae la cosa y el monto y ningún verbo, y moría en silencio
       * porque el pendiente espera el precio en OTRA cláusula. Con
       * cosa y monto en la misma cláusula, el borrador se construye
       * con el verbo inferido (bareClause): gasto, salvo marca de
       * ingreso. Sin cosa o sin monto, esta rama no corre y la
       * cláusula sigue su camino de pendiente. */
      if (spans.length && !clauseFigures.length && !cercaDesnuda) {
        /* El abono en forma de nombre («abono de 200 a la tarjeta
         * Visa») no trae verbo del conjunto, pero la puerta de la
         * tarjeta se reconoce sola: corre primero, con sus cercas
         * de siempre («con la tarjeta» sigue siendo gasto). */
        const cardOut = cardClause(state, toks, clauseText, date, timeToks, places, idx, lang, defCur);
        if (cardOut !== undefined) {
          if (!cardOut) continue;
          if ("ask" in cardOut) return cardOut.ask;
          drafts.push(...cardOut.drafts); otherDraftCount += cardOut.drafts.length;
          if (timeToks.size === 0 && dayTok < 0 && cardOut.drafts.length) lastUnanchored = drafts.length - 1;
          continue;
        }
        /* LA TERCERA PIEZA · EL FONDO DE AHORRO (2026-12-13): la
         * cláusula que nombra un fondo o el ahorro como destino
         * es del mover, traiga o no su verbo: la oye la puerta del
         * mover, que construye el traspaso o pregunta el lado que
         * falta. En la v2 estas formas caían a la rama desnuda y
         * salían como gasto. */
        /* LA OCTAVA PIEZA (2026-12-13) · EL TIPO MOVER RECLAMA
         * SU CLÁUSULA DESNUDA: los nombres del traspaso y del
         * guardado (traspaso, transferencia, transfer, guardé)
         * entran por esta misma puerta del mover, como el fondo
         * y el ahorro de la tercera pieza: la puerta pregunta el
         * lado que falta o construye el traspaso, y la forma
         * blanca nunca los asienta como gasto cuando el libro
         * del usuario archiva su palabra como gasto (la lectura
         * falsa nueva del examen 7). */
        /* LA DECIMOQUINTA PIEZA (2026-12-13) · SACAR Y RETIRAR
         * CON LUGAR ENTRAN AL MOVER: «saqué 100 de emergencia»
         * no entraba a la puerta del mover y la cláusula caía
         * a la pregunta de la acción, así que la respuesta del
         * lugar no tenía puerta (una fila de destino del
         * examen 14, y la sonda propia). Con monto y un «de»
         * cuyo lugar resuelve contra el libro, la cláusula es
         * del mover y corre por su puerta, que construye el
         * traspaso o pregunta el lado que falta; sin lugar que
         * resuelva, la cláusula sigue su camino de siempre. */
        if (toks.some((t) => ["saque", "saco", "sacar", "sacas", "retire", "retiro", "retirar", "retiras", "withdrew", "withdraw"].includes(t))) {
          const joinedS = toks.join(" ");
          const capS = joinedS.match(/(?:de|del|desde|from)\s+(.+?)(?:\s+(?:a|al|hacia|para|to|into)\s+.+)?$/);
          const placeS = capS ? resolvePlace(capS[1], places) : null;
          if (placeS && placeS !== "amb") {
            const movOut = moverClause(toks, clauseText, date, timeToks, places, lang, defCur, forcedBox);
            if (movOut) {
              if ("ask" in movOut) return movOut.ask;
              drafts.push(...movOut.drafts); otherDraftCount += movOut.drafts.length;
              if (timeToks.size === 0 && dayTok < 0 && movOut.drafts.length) lastUnanchored = drafts.length - 1;
              continue;
            }
          }
        }
        if (toks.some((t) => t === "fondo" || t === "fund" || t === "ahorro" || t === "ahorros" || t === "savings"
          || t === "traspaso" || t === "traspasos" || t === "transferencia" || t === "transferencias" || t === "transfer" || t === "transfers"
          || t === "guarde" || t === "guardado" || t === "ahorre")) {
          const movOut = moverClause(toks, clauseText, date, timeToks, places, lang, defCur, forcedBox);
          if (movOut) {
            if ("ask" in movOut) return movOut.ask;
            drafts.push(...movOut.drafts); otherDraftCount += movOut.drafts.length;
            if (timeToks.size === 0 && dayTok < 0 && movOut.drafts.length) lastUnanchored = drafts.length - 1;
            continue;
          }
        }
        /* EL FRENTE DE LOS LIBROS (2026-12-24) · LA FUENTE
         * GOBERNADA EN LA RAMA DESNUDA: el verbo de APARTAR
         * (guardar, apartar, reservar; save, aside) con la fuente
         * gobernada por «de/del/from» («aparta 500 del sueldo»,
         * «guarda 500 de la venta») y el verbo de SACAR o RETIRAR
         * con el sitio de guarda gobernado («saqué 500 de la
         * cuenta», «retiré 200 del bolsillo») son MOVIMIENTO: la
         * marca de ingreso de la fuente los asentaba como ingreso
         * por la puerta de la señal, y la pregunta desnuda de la
         * acción no es su casa. La puerta del mover los oye y
         * pregunta el lado que falte, como hace con sus formas de
         * siempre. «Saqué» con fuente de GANANCIA gobernada no es
         * esta forma: dónde nace el dinero decide y queda ingreso
         * (el fallo 7 del frente), y la marca sin gobierno tampoco
         * («el sueldo de 500» sigue su camino). */
        {
          const APARTAR_T = ["guarda", "guarde", "guardar", "guardo", "aparta", "aparte", "apartar", "aparto", "reserva", "reserve", "reservar", "reservo", "save", "saves", "saved", "aside"];
          const SACAR_T = ["saca", "saque", "sacar", "saco", "sacas", "retira", "retire", "retirar", "retiro", "retiras", "toma", "tome", "tomar", "tomo", "agarra", "agarre", "agarrar", "took", "take", "withdrew", "withdraw"];
          const SITIO_G = new Set(["cuenta", "cuentas", "account", "accounts", "banco", "bancos", "bank", "banks", "bolsillo", "bolsillos", "pocket", "pockets", "caja", "cartera", "wallet", "efectivo", "cash"]);
          const gob = (set: Set<string>) => toks.some((t, j) => set.has(t) && (toks[j - 1] === "de" || toks[j - 1] === "del" || toks[j - 1] === "from"
            || ((toks[j - 2] === "de" || toks[j - 2] === "del" || toks[j - 2] === "from") && ["la", "el", "los", "las", "the", "my", "mi", "su", "un", "una"].includes(toks[j - 1]))));
          /* LA CONTINUACIÓN DE LA ESCRITURA (el resto del
           * corte 2): la deformación a una letra del verbo
           * («gyarda», «guarsa») asentaba ingreso con la
           * deformación por concepto y la fuente sin oír. En
           * esta puerta, un token a distancia de edición 1 de
           * un verbo de apartar o de sacar (largo ≥ 5) cuenta
           * como ese verbo: la puerta solo despierta con una
           * fuente o un sitio gobernado detrás, que es su
           * cerca de siempre. */
          const dl1 = (a: string, b: string): boolean => {
            if (Math.abs(a.length - b.length) > 1) return false;
            let i = 0, j = 0, edits = 0;
            while (i < a.length && j < b.length) {
              if (a[i] === b[j]) { i++; j++; continue; }
              if (++edits > 1) return false;
              if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
            }
            return edits + (a.length - i) + (b.length - j) <= 1;
          };
          const cercaDe = (t: string, set: string[]): boolean => t.length >= 5 && set.some((w) => w.length >= 5 && dl1(t, w));
          const esApartar = toks.some((t) => APARTAR_T.includes(t) || cercaDe(t, APARTAR_T)) && (gob(ANOTA_INGRESO) || gob(SITIO_G));
          const esSacar = toks.some((t) => SACAR_T.includes(t) || cercaDe(t, SACAR_T)) && gob(SITIO_G);
          if (esApartar || esSacar) {
            const movOut = moverClause(toks, clauseText, date, timeToks, places, lang, defCur, forcedBox);
            if (movOut) {
              if ("ask" in movOut) return movOut.ask;
              drafts.push(...movOut.drafts); otherDraftCount += movOut.drafts.length;
              if (timeToks.size === 0 && dayTok < 0 && movOut.drafts.length) lastUnanchored = drafts.length - 1;
              continue;
            }
          }
        }
        /* LA CURA V2 · LA SEÑAL AJENA (2026-12-13): si la cláusula
         * trae señal de remesa (verbo de envío o persona) o de
         * tarjeta y su puerta dedicada ya se abstuvo, la rama
         * desnuda no completa ni construye: suponer «gasto» sobre
         * una señal de otro tipo fue la lectura falsa de la v1.
         * La cláusula sigue a su pendiente, sin borrador. */
        const senalAjena = toks.some((t) => SEND_VERBS.has(t) || KIN_WORDS.has(t) || t === "tarjeta" || t === "visa" || t === "mastercard" || t === "amex" || t === "card"
          /* LA OCTAVA PIEZA: la señal del mover también es ajena
           * a la forma blanca, aunque su puerta se abstenga. */
          || t === "traspaso" || t === "traspasos" || t === "transferencia" || t === "transferencias" || t === "transfer" || t === "transfers"
          || t === "guarde" || t === "guardado" || t === "ahorre")
          || (state.remitPeople ?? []).some((p) => foldQ(p.name).split(/[^a-zñ]+/).some((w) => w.length >= 3 && toks.includes(w)));
        /* EL MONTO QUE COMPLETA: la cláusula que es solo el monto
         * («1500 netos» tras «cayó el salario,») completa la
         * pregunta guardada de la cláusula anterior, con la
         * maquinaria del monto forzado. Si la cláusula nombra su
         * propia cosa, no completa nada: es una frase desnuda. */
        if (montoAsk && !senalAjena) {
          const spanToks = new Set<number>();
          spans.forEach((s) => { for (let i = s.start; i < s.end; i++) spanToks.add(i); });
          const rest = toks.filter((t, i) => !spanToks.has(i) && !CUR_WORDS.has(t) && !APPROX.has(t) && !STOP.has(t));
          if (!rest.length) {
            const fb: RelatoForced = { amountMinor: spans[0].minor, currency: spans[0].currency };
            const done = simpleClause(montoAsk.toks, montoAsk.clause, montoAsk.verb, montoAsk.date, new Set(), places, idx, lang, null, foodCat, defCur, fb);
            if (done && !("ask" in done)) {
              drafts.push(...done.drafts); bareDraftCount += done.drafts.length;
              if (done.drafts.length) lastUnanchored = drafts.length - 1;
              montoAsk = null;
              continue;
            }
          }
        }
        /* LA COSA PENDIENTE QUE EL MONTO COMPLETA: «coffee and a
         * bagel, 9 dollars» — la primera cláusula dejó la cosa
         * pendiente y la segunda es solo el monto: el borrador se
         * construye con la cosa pendiente y este monto, por la
         * cláusula simple con su casilla de pendiente. */
        if (pending && !senalAjena) {
          const spanToks2 = new Set<number>();
          spans.forEach((s) => { for (let i = s.start; i < s.end; i++) spanToks2.add(i); });
          const rest2 = toks.filter((t, i) => !spanToks2.has(i) && !CUR_WORDS.has(t) && !APPROX.has(t) && !STOP.has(t));
          if (!rest2.length) {
            /* LA CUARTA PIEZA (2026-12-13): si la cosa pendiente
             * traía señal de otro tipo (un préstamo, una persona,
             * un tipo ambiguo) y ninguna puerta la construyó, el
             * monto que llega no la completa como gasto: se
             * pregunta la acción, o silencio si la frase parece
             * pregunta. */
            /* LA QUINTA PIEZA (2026-12-13): la misma regla manda
             * cuando la cosa pendiente no archiva en ninguna
             * categoría (su archivo sale vacío): el monto que
             * llega no la completa como gasto supuesto. */
            if ((pendingSenal || !pending.categoryId) && !pendingIngreso) {
              const residuoPend = tokenize(pending.concept);
              const armazonPend = pendingArmazon;
              const pendF = pending;
              pending = null; pendingSenal = false; pendingArmazon = false;
              /* LA PUERTA DE LA ACCIÓN: si la respuesta ya nombró
               * qué fue, la cosa pendiente se completa por la
               * puerta de ese tipo en vez de preguntar. */
              if (forcedBox?.accion) {
                const fo = forcedAccionOut(toks, clauseText, pendF, date, timeToks, defCur);
                if (fo) {
                  if ("ask" in fo) return fo.ask;
                  drafts.push(...fo.drafts); bareDraftCount += fo.drafts.length;
                  if (fo.drafts.length) lastUnanchored = drafts.length - 1;
                  continue;
                }
              }
              if (!parecePregunta && fraseCorta) { const aa = askAccionPara(residuoPend, residuoPend, armazonPend); if (aa) return aa; }
              continue;
            }
            const done = simpleClause(toks, clauseText, pendingIngreso || /\+ ?\d/.test(clauseText) ? "ingreso" : "gasto", date, timeToks, places, idx, lang, pending, foodCat, defCur, null);
            if (done && !("ask" in done)) {
              drafts.push(...done.drafts); bareDraftCount += done.drafts.length;
              if (done.drafts.length) lastUnanchored = drafts.length - 1;
              pending = null; pendingIngreso = false; pendingSenal = false; pendingArmazon = false;
              continue;
            }
          }
        }
        /* LA CUARTA PIEZA · LA INVERSIÓN (2026-12-13): la rama
         * desnuda ya no supone «gasto». Asienta solo por una
         * puerta con señal (la marca de ingreso o el «+») o por
         * la FORMA BLANCA entera: concepto y monto y nada más
         * (un monto, una a tres palabras de concepto, sin palabra
         * de tipo ambiguo, sin negación, sin «+», sin señal
         * ajena). Todo lo demás que trae un número y ninguna
         * puerta lo construyó entero: se pregunta la acción
         * (ask:accion, que cede el turno a la cascada en la caja),
         * y si la frase parece pregunta, silencio. Las cercas por
         * lista negra no generalizaban; esta es la regla
         * invertida que pidió el veredicto de la tercera pieza. */
        /* LA PUERTA DE LA ACCIÓN (tanda del traslado, 2026-12-13):
         * si la respuesta ya nombró qué fue, la cláusula desnuda
         * se completa por la puerta de ese tipo antes de la forma
         * blanca y de la pregunta: la acción dicha manda sobre la
         * forma, que era justo lo que la pregunta no sabía. */
        if (forcedBox?.accion && !senalAjena) {
          const fo = forcedAccionOut(toks, clauseText, null, date, timeToks, defCur);
          if (fo) {
            if ("ask" in fo) return fo.ask;
            drafts.push(...fo.drafts); bareDraftCount += fo.drafts.length;
            if (timeToks.size === 0 && dayTok < 0 && fo.drafts.length) lastUnanchored = drafts.length - 1;
            continue;
          }
        }
        const marcaIngreso = toks.some((t) => INGRESO_MARCA.has(t)) || /\+ ?\d/.test(clauseText);
        const spanToksW = new Set<number>();
        spans.forEach((s) => { for (let i = s.start; i < s.end; i++) spanToksW.add(i); });
        const restW = toks.filter((t, i) => !spanToksW.has(i) && !timeToks.has(i) && !CUR_WORDS.has(t) && !APPROX.has(t) && !STOP.has(t));
        /* LA QUINTA PIEZA · LA LISTA BLANCA SEMÁNTICA (2026-12-13):
         * la forma sola no sabe el significado del concepto:
         * «horas extra», «top-up» y «fiado» tienen forma de gasto
         * y no lo son. La rama desnuda asienta gasto solo si el
         * concepto ARCHIVA en una categoría de gasto de la
         * estructura del usuario (el índice de categorías y
         * subcategorías, o un modismo de la casa): el archivo sin
         * categoría sale con categoryId vacío y esa es la puerta.
         * La categoría de ahorro no es gasto (es el mover) y no
         * abre la puerta. El concepto que no archiva pregunta la
         * acción o se abstiene, como manda la cuarta pieza. La
         * puerta con señal (marca de ingreso o «+») no pasa por
         * esta lista: trae su tipo dicho, no supuesto. */
        const filedW = filingFor(restW.join(" "), clauseText, idx, foodCat);
        const filedWC = (comida && !filedW.categoryId && foodCat) ? { ...filedW, categoryId: foodCat } : filedW;
        const catW = filedWC.categoryId ? state.structure.categories.find((c) => c.id === filedWC.categoryId) : undefined;
        const archivaGasto = !!filedWC.categoryId && (!catW || catW.role !== "savings");
        const formaBlanca = !senalAjena && spans.length === 1 && restW.length >= 1 && restW.length <= 3
          && archivaGasto
          && !restW.some((t) => TIPO_AMBIGUO.has(t))
          && !toks.some((t) => t === "no" || t === "not" || t === "nunca")
          && !/\+/.test(clauseText);
        /* LA UNDÉCIMA PIEZA (2026-12-13): la puerta del borrador
         * desnudo mira la cláusula entera también para construir:
         * con una palabra de estado u opinión en la cláusula, el
         * borrador desnudo no se construye (la opinión cuyo
         * concepto archiva como gasto se asentaba sin preguntar;
         * las palabras de estado solo cerraban la pregunta). La
         * cláusula cae a la pregunta de la acción, que esas
         * mismas palabras ya callan, y queda el silencio. */
        if (!senalAjena && (marcaIngreso || formaBlanca) && !parecePregunta && !toks.some((t) => ESTADO_OPINION.has(t))) {
          const bare = bareClause(toks, clauseText, date, timeToks, places, idx, lang, foodCat, defCur, spans);
          if (bare) {
            if ("ask" in bare) return bare.ask;
            drafts.push(...bare.drafts); bareDraftCount += bare.drafts.length;
            if (timeToks.size === 0 && dayTok < 0 && bare.drafts.length) lastUnanchored = drafts.length - 1;
            continue;
          }
        }
        if (!parecePregunta && fraseCorta) { const aa = askAccionPara(restW, toks); if (aa) return aa; }
        continue;
      }
      // Sin verbo: la cláusula puede nombrar LA COSA que una cláusula
      // de precio completa después. Una cláusula que era solo figura
      // («quedé palmado») no nombra cosa alguna: no deja pendiente.
      if (!clauseFigures.length) {
        const f = pendingFiling(toks, clauseText, idx, foodCat);
        if (f) { pending = f; pendingIngreso = toks.some((t) => INGRESO_MARCA.has(t)); pendingSenal = toks.some((t) => TIPO_AMBIGUO.has(t) || SEND_VERBS.has(t) || KIN_WORDS.has(t)); pendingArmazon = toks.some((t, i) => COPULA.has(t) || isVerbToken(toks, i)); }
      }
      continue;
    }
    /* LA SEXTA PIEZA (2026-12-13): la puerta de la tarjeta oye
     * también la cláusula de INGRESO, por el abono con verbo de
     * entrada. La puerta se autolimita (sin tarjeta nombrada
     * devuelve undefined y manda la cláusula simple), así que el
     * ingreso sin tarjeta no cambia en nada. LA SÉPTIMA PIEZA
     * (2026-12-13): ese oído nuevo respeta las cercas de la
     * frase (deliberación, queja, corrección, conversión,
     * intención): con una cerca puesta, si la puerta de la
     * tarjeta reclama la cláusula (nombra una tarjeta), la
     * cláusula pasa en silencio en vez de caer a la cláusula
     * simple como ingreso suelto; si no la reclama, el ingreso
     * de canon sigue. El camino de gasto no se toca. */
    const cardOut = ownVerb !== "mover" && (verb === "gasto" || verb === "ingreso")
      ? cardClause(state, toks, clauseText, date, timeToks, places, idx, lang, defCur)
      : undefined;
    /* LA DECIMOQUINTA PIEZA (2026-12-13) · LA CERCA DE LA
     * TARJETA ENTERA: la cerca callaba la puerta de la tarjeta
     * solo con verbo de ingreso, y con verbo de gasto el
     * borrador de abono y el ask:tarjeta salían bajo
     * deliberación (las dos filas de la parte B del examen
     * 14). La deliberación calla ahora la puerta entera, con
     * los dos verbos; las demás cercas conservan su alcance
     * de la séptima pieza (el ingreso), porque la batería de
     * canon asienta el pago de tarjeta con sus dos montos
     * dichos bajo la cerca de conversión, y eso no se toca. */
    if (cardOut !== undefined && (deliberacion || (verb === "ingreso" && cercaDesnuda))) continue;
    const medioTok = ownVerb !== "mover" && cardOut === undefined ? medioEnClausula(state, toks) : null;
    const out = ownVerb === "mover"
      ? moverClause(toks, clauseText, date, timeToks, places, lang, defCur, forcedBox)
      : cardOut !== undefined
        ? cardOut
        : simpleClause(toks, clauseText, verb, date, medioTok && medioTok.size ? new Set([...timeToks, ...medioTok]) : timeToks, places, idx, lang, pending, foodCat, defCur, forcedBox);
    if (!out) continue;
    if ("ask" in out) {
      if (cardOut === undefined && ownVerb !== "mover" && out.ask.kind === "ask" && out.ask.missing === "monto" && verb && !montoAsk) {
        montoAsk = { ask: out.ask, toks, clause: clauseText, verb, date };
        continue;
      }
      /* LA DÉCIMA PIEZA: la salida inmediata del despacho (el
       * verbo de mover, la tarjeta que reclama la cláusula)
       * tampoco devuelve ask:monto bajo cerca. */
      if (montoCercado(out.ask)) continue;
      return out.ask;
    }
    drafts.push(...out.drafts); otherDraftCount += out.drafts.length;
    if (timeToks.size === 0 && dayTok < 0 && out.drafts.length) lastUnanchored = drafts.length - 1;
    if (out.usedPending) { pending = null; pendingIngreso = false; pendingSenal = false; pendingArmazon = false; }
    if (ownVerb) inherited = ownVerb;
  }
  /* LA NOVENA PIEZA (2026-12-13): la pregunta de monto diferida
   * no se devuelve bajo cerca de frase (deliberación, queja,
   * corrección, conversión, intención): ante la frase cercada
   * el relato se calla entero, también al final. */
  if (!drafts.length && montoAsk && !cercaDesnuda) return montoAsk.ask;
  if (!drafts.length) {
    /* LA UNDÉCIMA PIEZA (2026-12-13): la sexta salida del
     * ask:monto, la del final de la frase por la cosa pendiente
     * con señal de precio o comida, respeta la cerca como las
     * demás: con cerca puesta, silencio. Con esta quedan
     * gobernadas las seis salidas del ask:monto. */
    if (pending && sawPriceOrFood && !cercaDesnuda) {
      return {
        kind: "ask", missing: "monto",
        question: L(lang, `Me falta el monto de ${pending.concept.toLowerCase()}. ¿De cuánto fue? Sin el monto no lo asiento.`, `I'm missing the amount for ${pending.concept.toLowerCase()}. How much was it? Without the amount I won't post it.`),
      };
    }
    return { kind: "unknown", figures };
  }
  /* LA PIERNA QUE FALTA EN EL CAMBIO (textos sucios al
   * asentar, cerca 3, 2026-12-20): «cambie 100 dolares y
   * me dieron 3650 cordobas» asentaba una sola pierna —
   * el ingreso de 3.650 — y los 100 dólares se perdían
   * en silencio: dos movimientos en un respiro asentados
   * a medias. La cerca: si el relato nombra un cambio
   * (la raíz cambi-) con las dos monedas nombradas y
   * queda UN solo borrador, no se asienta: se pregunta
   * antes de que el borrador consulte siquiera el
   * registro de deudas, porque su pierna recibida no es
   * un ingreso suelto. El asiento entero del cambio,
   * con sus dos piernas, es de la línea del lector de
   * cambios; esta cerca solo le niega el silencio. El
   * «cambie» sin dinero («cambie la llanta y me dieron
   * 200 de vuelto») no trae las dos monedas y no entra. */
  {
    const toksCambio = tokenize(folded);
    const hayCambio = toksCambio.some((t) => t.startsWith("cambi"));
    const curUSD = toksCambio.some((t) => t === "dolares" || t === "dollars" || t === "usd" || t === "dolar" || t.startsWith("$"));
    const curNIO = toksCambio.some((t) => t === "cordobas" || t === "pesos");
    if (hayCambio && curUSD && curNIO && drafts.length === 1) {
      return {
        kind: "ask", missing: "accion",
        question: L(lang, "Eso es un cambio de moneda y me queda una sola pierna clara. No lo asiento a medias: ¿me confirmas el cambio para asentarlo entero, con lo que diste y lo que recibiste?", "That is a currency exchange and I can only see one leg clearly. I won't post half of it: will you confirm the exchange so I post it whole, with what you gave and what you received?"),
      };
    }
  }
  // El pago de vuelta y su espejo: con los borradores ya
  // formados, cada ingreso/gasto sin archivar consulta el
  // registro de deudas vivas antes de cerrarse.
  const settleAsk = settleDrafts(state, drafts, lang, today);
  if (settleAsk) return settleAsk.ask;
  for (const d of drafts) d.duplicate = findDuplicate(state, d);
  /* SEGUNDA EXTENSIÓN · LIBRO DE CONVERSACIONES (familia 8,
   * «El saludo o un desliz como concepto», 86 de 408 dictados):
   * la cara de cabeza de la misma enfermedad. Cuando el
   * concepto de un borrador quedó en UNA palabra que es saludo,
   * muletilla o el verbo de dinero con un desliz («Oye»,
   * «Mira», «Hola», «Ece» por «eché»), el concepto verdadero
   * vive en la cláusula: se reconstruye del residuo de la
   * cláusula (sin saludos, sin el verbo, sin la cifra, sin las
   * palabras de función) y se archiva con el índice del libro,
   * como cualquier concepto contado. Un concepto de más de una
   * palabra, o uno que no es saludo ni desliz, no se toca: el
   * concepto verdadero al frente sigue siéndolo. */
  const DESLIZ_VERBO = new Set(["ece", "ese", "esa"]);
  const idxCabeza = filingIndex(state, key, names);
  /* CUARTA EXTENSIÓN · LIBRO MEZCLADO (el medio de pago metido
   * en el concepto, mitad A): el archivo del concepto limpio se
   * busca en los dos idiomas del libro. Cuando la app corre en
   * inglés y el dictado viene en español, el índice del idioma
   * de la app no conoce la palabra dictada («cafe») y el del
   * otro idioma sí («Café»); el archivo hallado por la otra
   * lengua se nombra como lo nombra el libro en el idioma de la
   * app (la misma sub, su nombre de la app: «Coffee»). */
  const idxOtro = filingIndex(state, key, makeNamer(state.structure, lang === "es" ? "en" : "es"));
  const porSubApp = new Map<string, Filing>();
  for (const v of idxCabeza.values()) if (v.subId && !porSubApp.has(v.subId)) porSubApp.set(v.subId, v);
  /* El tercer puente: el último segmento del id de cada sub
   * («cafe» en «v.hormiga.cafe», «gasolina» en
   * «f.transporte.gasolina») es la palabra de fábrica de la
   * sub y no depende del idioma de la app ni del nombre que la
   * persona le haya puesto: el dictado que la trae casa con la
   * sub, y el concepto se nombra como lo nombra el libro. */
  const idxSegmentos = new Map<string, Filing>();
  for (const cat of state.structure.categories) {
    for (const sub of cat.subs) {
      const seg = foldQ(sub.id.split(".").pop() ?? "");
      const f = porSubApp.get(sub.id);
      if (seg.length >= 3 && f && !idxSegmentos.has(seg)) idxSegmentos.set(seg, f);
    }
  }
  const archivoConcepto = (residuo: string): Filing => {
    const f1 = fileConcept(residuo, idxCabeza);
    if (f1.categoryId) return f1;
    const fS = fileConcept(residuo, idxSegmentos);
    if (fS.categoryId) return fS;
    const f2 = fileConcept(residuo, idxOtro);
    if (f2.categoryId) return (f2.subId && porSubApp.get(f2.subId)) || f2;
    return f1;
  };
  const MEDIO_FRASE = ["en efectivo", "in cash", "con efectivo", "con tarjeta", "con la tarjeta", "con una tarjeta", "con debito", "con la debito", "con credito", "con la credito", "by card", "with card", "with the card", "with a card", "en cash", "con cash", "por transferencia", "by transfer", "con transferencia"];
  const MEDIO_PALABRA = new Set(["efectivo", "tarjeta", "debito", "credito", "cash", "card", "transferencia"]);
  const esMedioDeformado = (t: string): boolean => {
    if (t.length < 5) return false;
    for (const m of MEDIO_PALABRA) {
      if (m.length < 5) continue;
      if (t === m) return true;
      if (t.length === m.length) {
        let dif = 0;
        for (let i = 0; i < t.length; i++) if (t[i] !== m[i]) dif++;
        if (dif === 1) return true;
      } else if (Math.abs(t.length - m.length) === 1) {
        const [a, b] = t.length < m.length ? [t, m] : [m, t];
        let i = 0, j = 0, salto = false;
        while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else if (!salto) { salto = true; j++; } else break; }
        if (i >= a.length) return true;
      }
    }
    return false;
  };
  for (const d of drafts) {
    if ((d.op !== "gasto" && d.op !== "ingreso") || !d.concept) continue;
    const fc = foldQ(d.concept).trim();
    if (!fc.includes(" ") && (SALUDO_DROP.has(fc) || DESLIZ_VERBO.has(fc))) {
      const toks = tokenize(foldQ(d.clause));
      const residuo = toks.filter((t, i) => !SALUDO_DROP.has(t) && !DESLIZ_VERBO.has(t) && t !== "plus" && !STOP.has(t) && !CUR_WORDS.has(t)
        && !/^\d/.test(t) && !UNITS.has(t) && !TENS.has(t) && t !== "cien" && t !== "ciento" && t !== "mil"
        && !isVerbToken(toks, i)).join(" ");
      if (!residuo) continue;
      const f = archivoConcepto(residuo);
      d.concept = f.concept;
      if (f.categoryId && !d.categoryId) { d.categoryId = f.categoryId; d.subId = f.subId; }
      continue;
    }
    /* El medio y la cola dentro de un concepto de varias
     * palabras («Cafe efectivo», «Gasolina debito», «Cafe
     * efrctivo mijo»): la frase del medio sale entera, y las
     * palabras del medio (también con un desliz de una letra)
     * y las muletillas salen de la cola. Los conceptos
     * compuestos de la casa (con «·») no se tocan. */
    if (fc.includes("·")) continue;
    let limpio = ` ${fc} `;
    for (const fr of MEDIO_FRASE) limpio = limpio.split(` ${fr} `).join(" ");
    const partes = limpio.split(/[^a-z0-9]+/).filter(Boolean);
    while (partes.length > 1) {
      const ultima = partes[partes.length - 1];
      if (SALUDO_DROP.has(ultima) || MEDIO_PALABRA.has(ultima) || esMedioDeformado(ultima)) partes.pop();
      else break;
    }
    const limpioFinal = partes.join(" ");
    if (!limpioFinal || limpioFinal === fc) continue;
    const f = archivoConcepto(limpioFinal);
    d.concept = f.concept;
    if (f.categoryId && !d.categoryId) { d.categoryId = f.categoryId; d.subId = f.subId; }
  }
  // E2 · si el relato trajo una figura de estado («quedé palmado»), el
  // eco la responde con el número — sin desmentirla: lo que quedaría
  // del mes con esto asentado, con la misma lectura de la casa y solo
  // si todas las monedas del relato son la de vista (no se mezclan).
  let projectedLine: string | null = null;
  if (figures.includes("estado-bajo")) {
    const disp = state.settings.display;
    const fresh = drafts.filter((d) => !d.duplicate && d.op !== "mover" && d.op !== "abono" && d.op !== "prestamo");
    if (fresh.length && drafts.every((d) => d.op === "mover" || d.op === "abono" || d.op === "prestamo" || d.currency === disp)) {
      const reading = readAdvisor(state, key, lang, names, { today: new Date(`${today}T12:00:00`) });
      let projected = reading.left;
      for (const d of fresh) projected += d.op === "ingreso" ? d.amountMinor : -d.amountMinor;
      projectedLine = L(lang, `Con esto asentado, el mes te quedaría en ${formatMoney(projected, disp, lang)}.`, `With this posted, your month would be left at ${formatMoney(projected, disp, lang)}.`);
    }
  }
  /* LA CONTINUACIÓN DE LA ESCRITURA (el fallo 31, su cara de
   * asentamiento): «gasté en la cooperativa» con el préstamo de
   * la cooperativa vivo en el libro ES su pago y baja el saldo,
   * nombrado en la confirmación — no un gasto con su nombre. El
   * gasto cuyo concepto ES el nombre de un prestamista con
   * préstamo vivo se ata a ese préstamo (loanId) y su concepto
   * pasa a nombrarlo como pago. Sin préstamo vivo con ese
   * nombre, el gasto queda como está: es la otra mitad del
   * fallo, medida en el estudio. */
  for (const d of drafts) {
    if (d.op !== "gasto" || d.lentId || !d.concept) continue;
    /* PIEZA LIBRO1-DICTADOS (familia 14 del acta de la casa):
     * el amarre ya no exige la igualdad de la cadena entera. El
     * concepto se lee limpio de cortesías y saludos y casa por
     * el nombre del prestamista CONTENIDO en él («Cooperativa
     * mijo» ata a la Cooperativa); y si el concepto quedó en un
     * saludo suelto («Buenas»), el prestamista nombrado en la
     * propia cláusula del borrador es el que ata. Sin préstamo
     * vivo con ese nombre, el gasto queda como está. */
    const conceptoLimpio = foldQ(d.concept).split(/[^a-z0-9]+/).filter((w) => w && !SALUDO_DROP.has(w)).join(" ");
    /* EXTENSIÓN DEL LIBRO 3: la misma resolución por nombre
     * contenido que en settleDrafts: un segmento del concepto
     * partido por «·» trae el nombre, o el concepto es la
     * cabeza del nombre del registro. */
    const segmentosLimpios = foldQ(d.concept).split("·").map((s) => s.split(/[^a-z0-9]+/).filter((w) => w && !SALUDO_DROP.has(w)).join(" ").trim()).filter(Boolean);
    const prestamista = loansOf(state).find((ln) => {
      const lf = foldQ(ln.lender).trim();
      if (!lf || loanState(state, ln, today).left <= 0) return false;
      if (conceptoLimpio === lf) return true;
      if (` ${conceptoLimpio} `.includes(` ${lf} `)) return true;
      if (conceptoLimpio.length >= 4 && lf.startsWith(`${conceptoLimpio} `)) return true;
      if (segmentosLimpios.some((s) => s === lf || ` ${s} `.includes(` ${lf} `))) return true;
      if (!conceptoLimpio && ` ${foldQ(d.clause)} `.replace(/[^a-z0-9]+/g, " ").includes(` ${lf} `)) return true;
      return false;
    }) ?? (!conceptoLimpio ? (() => {
      /* EXTENSIÓN DEL LIBRO 3: concepto todo saludo («Ok»,
       * «Este»): la cabeza del nombre del registro en la
       * cláusula, solo si es el único prestamista vivo que
       * casa así. */
      const clausula = ` ${foldQ(d.clause).replace(/[^a-z0-9]+/g, " ")} `;
      const porCabeza = loansOf(state).filter((ln) => {
        if (ln.archived || loanState(state, ln, today).left <= 0) return false;
        const cabeza = foldQ(ln.lender).trim().split(" ")[0];
        return cabeza.length >= 4 && clausula.includes(` ${cabeza} `);
      });
      return porCabeza.length === 1 ? porCabeza[0] : undefined;
    })() : undefined);
    if (prestamista) {
      if (!d.loanId) d.loanId = prestamista.id;
      d.concept = L(lang, `Pago a ${prestamista.lender}`, `Payment to ${prestamista.lender}`);
    }
  }
  return { kind: "drafts", drafts, echo: buildEcho(lang, drafts), figures, projected: projectedLine, bareOnly: drafts.length > 0 && otherDraftCount === 0 && bareDraftCount > 0 };
}

/* ================================================================== */
/* E3 · PROGRAMAR POR RELATO Y LA VIGILANCIA                           */
/*                                                                     */
/* La segunda idea de Alvin: no solo grabar lo que pasó — programar   */
/* lo que va a pasar, para que la app lo recuerde y esté pendiente.    */
/* Las tres clases de la propuesta (§8): FIJO (monto y fecha ciertos), */
/* SOLO RECORDATORIO (lo variable — sin monto en el relato, la luz es  */
/* el caso típico: la app recuerda y el monto se confirma al llegar),  */
/* y lo NO PROGRAMADO, que la vigilancia detecta desde la historia.    */
/* parsePrograma es pura, como parseRelato: devuelve borradores en     */
/* datos y su eco; el toque que crea la programación en la app viva    */
/* es la costura de canon al integrar.                                 */
/* ================================================================== */

export type ProgramaDraft = {
  op: "gasto" | "ingreso" | "abono";
  /* EL ABONO PROGRAMADO (1.3.488): «pagaré la tarjeta mañana» no es
   * un gasto que se programa — es el abono de una tarjeta con fecha.
   * El borrador guarda la tarjeta resuelta y la costura lo asienta
   * como transferencia (la forma de payCard), nunca como gasto: el
   * gasto ya se contó cuando se compró con la tarjeta. */
  cardId?: string;
  clase: "fijo" | "recordatorio";
  amountMinor: number | null;
  currency: Currency;
  concept: string;
  categoryId: string;
  subId: string;
  cadence: "weekly" | "biweekly" | "monthly" | "yearly" | "once";
  firstDate: string;
  clause: string;
  duplicate: string | null;
};
export type ProgramaResult =
  | { kind: "schedules"; drafts: ProgramaDraft[]; echo: string }
  | { kind: "ask"; question: string; missing: "concepto" | "cuando" | "tarjeta" }
  | { kind: "unknown" };

const PROG_VERBS = new Set(["programa", "programar", "programame", "programalo", "programala", "agenda", "agendame", "agendalo", "recuerdame", "recordame", "recuerda", "apunta", "anota", "schedule", "remind",
  /* LAS CURAS DEL ASESOR · C5 (2026-12-22): el voseo y el habla de la
   * calle del recordatorio («acuérdame», «acordame», «avisame», «que
   * se me acuerde»). */
  "acuerdame", "acordame", "acuerdate", "avisame", "avisarme", "recordarme", "acuerde", "reminder"]);
const PROG_GASTO = new Set(["pagar", "pague", "paga", "pago", "gastar", "gaste", "gasta", "comprar", "compre", "compra", "pay", "paid",
  /* El futuro dicho como hecho (ola del punto y el temporizador,
   * puerto 1.3.459): «gastaré 500 el próximo mes» trae el verbo en
   * futuro y su ancla; «spend» es el presente inglés del gasto. */
  "pagare", "gastare", "comprare", "spend"]);
const PROG_INGRESO = new Set(["entra", "entran", "cobrar", "cobro", "cobre", "recibir", "recibo", "recibe", "depositan", "ingresa", "ingresan", "enters", "receive",
  /* C5 (2026-12-22): «me pagan», «me depositan», «cobraré», «recibiré»
   * son la paga que entra, nunca un gasto («el viernes me pagan 750»
   * salía gasto semanal «Pagan»). «get paid» se oye por su bigrama. */
  "pagan", "pagaran", "depositaran", "cobrare", "recibire", "llega", "llegan"]);
/** C5: los verbos de futuro dichos como hecho, que con un día suelto
 * («pagaré 50 de internet el 15») programan una sola vez. */
const PROG_FUTURO = new Set(["pagare", "gastare", "comprare", "cobrare", "recibire", "pagan", "pagaran", "depositan", "depositaran", "abonare"]);
/** Salida = todo lo que no es ingreso (el mismo criterio de ask2). */
function isOut(l: Line): boolean { return !l.kind.startsWith("income"); }
const CAD_WORDS = new Set(["cada", "mes", "meses", "semana", "semanas", "quincena", "quincenas", "ano", "anos", "dia", "dias", "todos", "todas", "los", "las", "el", "la", "de", "del", "en", "mensual", "semanal", "quincenal", "anual", "monthly", "weekly", "every", "month", "months", "week", "weeks", "on", "the", "of", "a", "al", "por"]);
const MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const WEEKDAY: Record<string, number> = { domingo: 0, sunday: 0, lunes: 1, monday: 1, martes: 2, tuesday: 2, miercoles: 3, wednesday: 3, jueves: 4, thursday: 4, viernes: 5, friday: 5, sabado: 6, saturday: 6 };

function isoOf(y: number, m: number, d: number): string {
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const dd = Math.min(Math.max(1, d), last);
  return `${y}-${String(m).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
}
function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) + days * 86400000);
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`;
}
function fmtDay(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  return L(lang, `${d} de ${MESES_ES[m - 1]}`, `${MESES_EN[m - 1]} ${d}`);
}

type CadHit = { cadence: ProgramaDraft["cadence"]; dayOfMonth: number | null; weekday: number | null; monthDay: { m: number; d: number } | null };
function cadenceOf(toks: string[]): CadHit | null {
  const text = toks.join(" ");
  let cadence: ProgramaDraft["cadence"] | null = null;
  if (/(cada|every|todos los|todas las)\s+(semana|semanas|week|weeks)\b/.test(text) || /\b(semanal|weekly)\b/.test(text)) cadence = "weekly";
  else if (/(cada|every)\s+(quincena|quincenas)\b/.test(text) || /\bquincenal\b/.test(text)) cadence = "biweekly";
  else if (/(cada|every|todos los)\s+(mes|meses|month|months)\b/.test(text) || /\b(mensual|monthly)\b/.test(text)) cadence = "monthly";
  else if (/(cada|every)\s+(ano|anos|year|years)\b/.test(text) || /\b(anual|yearly)\b/.test(text)) cadence = "yearly";
  let weekday: number | null = null;
  for (const t of toks) if (t in WEEKDAY) { weekday = WEEKDAY[t]; break; }
  /* C5 (2026-12-22; ley del día suelto de Oscar, 2026-12-12: el día
   * de la semana hereda el marco de la frase): «el viernes» a secas
   * es UNA vez, el próximo viernes; la repetición pide su marca
   * («cada viernes», «todos los viernes», «los viernes», «on
   * fridays»). Antes, todo día de semana salía semanal. */
  const plural = /\b(los|todos los|on)\s+(lunes|martes|miercoles|jueves|viernes|sabados|domingos|mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays)\b/.test(text) || /\b(mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays|sabados|domingos)\b/.test(text);
  // El plural cuenta como repetición semanal solo sin multiplicador: «every two
  // Fridays» no cabe en las cadencias de la casa y se abstiene, como antes.
  const multiplica = /\b(two|dos|2|other|otro|tres|three|3)\s+(lunes|martes|miercoles|jueves|viernes|sabados|domingos|mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays)\b/.test(text);
  if (weekday === null && !multiplica) for (const t of toks) { const sing = t.replace(/s$/, ""); if (sing in WEEKDAY && t !== sing) { weekday = WEEKDAY[sing]; break; } }
  if (weekday !== null && !cadence) cadence = plural ? "weekly" : "once";
  let dayOfMonth: number | null = null;
  const dm = /(?:el dia|el|dia)\s*(\d{1,2})\b/.exec(text);
  if (dm) dayOfMonth = Number(dm[1]);
  let monthDay: CadHit["monthDay"] = null;
  for (let i = 0; i < toks.length; i++) {
    const mi = MESES_ES.indexOf(toks[i]) >= 0 ? MESES_ES.indexOf(toks[i]) : MESES_EN.indexOf(toks[i]);
    if (mi >= 0) {
      const before = i > 0 && /^\d{1,2}$/.test(toks[i - 1]) ? Number(toks[i - 1]) : null;
      const after = i + 1 < toks.length && /^\d{1,2}$/.test(toks[i + 1]) ? Number(toks[i + 1]) : null;
      if (before !== null || after !== null) monthDay = { m: mi + 1, d: before ?? after ?? 1 };
      break;
    }
  }
  if (!cadence && !monthDay) return null;
  return { cadence: cadence ?? "once", dayOfMonth, weekday, monthDay };
}

function firstDateOf(hit: CadHit, today: string): string {
  const [y, m, d] = today.split("-").map(Number);
  if (hit.monthDay) {
    const cand = isoOf(y, hit.monthDay.m, hit.monthDay.d);
    return cand >= today ? cand : isoOf(y + 1, hit.monthDay.m, hit.monthDay.d);
  }
  if (hit.cadence === "once" && hit.weekday !== null) {
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const delta = (hit.weekday - dow + 7) % 7 || 7;
    return addDaysIso(today, delta);
  }
  if (hit.cadence === "once" && hit.dayOfMonth !== null) {
    const cand = isoOf(y, m, hit.dayOfMonth);
    return cand >= today ? cand : isoOf(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, hit.dayOfMonth);
  }
  if (hit.cadence === "weekly" && hit.weekday !== null) {
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const delta = (hit.weekday - dow + 7) % 7;
    return addDaysIso(today, delta);
  }
  if (hit.cadence === "weekly") return addDaysIso(today, 7);
  if (hit.cadence === "biweekly") return addDaysIso(today, 15);
  if (hit.cadence === "monthly" || hit.cadence === "yearly") {
    const day = hit.dayOfMonth ?? d;
    const cand = isoOf(y, m, day);
    if (hit.cadence === "monthly") return cand >= today ? cand : isoOf(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, day);
    return cand >= today ? cand : isoOf(y + 1, m, day);
  }
  return today;
}

/* LA TARJETA DE UN PROGRAMA (1.3.488): la misma resolución de
 * cardClause, en espejo — el nombre manda sobre la red, los últimos
 * 4 nombran, y «con la tarjeta» es el medio de otra compra, no lo
 * programado. Sin verbo de pago no hay abono que programar; con la
 * palabra genérica y una sola tarjeta en el libro, es esa; con
 * varias y ninguna nombrada, la cláusula pregunta cuál. */
function progCardOf(state: LedgerState, toks: string[]): { card: CreditCard } | { amb: true } | null {
  if (!toks.some((t) => PAY_TOK.has(t) || t === "pagare" || t === "abonare")) return null;
  /* LIBRO 1: el espejo de cardClause, las tarjetas propias
   * (cardsOwned), no el catálogo de pantalla de cardsOf. */
  const cards = cardsOwned(state);
  if (!cards.length) return null;
  const ti = toks.findIndex((t) => CARD_TOK.has(t));
  if (ti >= 0 && (toks[ti - 1] === "con" || toks[ti - 1] === "with" || toks[ti - 2] === "con" || toks[ti - 2] === "with")) return null;
  const byName = cards.filter((c) => {
    const nameWords = foldQ(c.name).split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    return nameWords.length > 0 && nameWords.every((w) => toks.includes(w));
  });
  if (byName.length === 1) return { card: byName[0] };
  if (byName.length > 1) return { amb: true };
  let named: CreditCard | null = null;
  let amb = false;
  for (const c of cards) {
    const hit = (c.network != null && c.network !== "" && toks.includes(c.network))
      || (c.last4 !== "" && toks.includes(c.last4));
    if (hit) { if (named && named.id !== c.id) amb = true; else named = c; }
  }
  if (amb) return { amb: true };
  if (named) return { card: named };
  if (ti >= 0) return cards.length === 1 ? { card: cards[0] } : { amb: true };
  return null;
}

/* LA CURA DE LAS 12 · VÍA 1 (2026-12-14): el tercero
 * en la puerta de programa. La puerta programaba el
 * movimiento de dinero de dos ajenos (el emisor por
 * rol o nombre como sujeto con su «le», el «they»
 * inglés con su doble objeto, el recibo inglés con
 * sujeto nombrado, la caída con receptora en dativo,
 * los fondos con dueño y su pasiva formal) porque su
 * «cuando» oía la cola de día y nadie le preguntaba
 * de quién era el movimiento. Esta oída corre por
 * cláusula dentro de parsePrograma: si el movimiento
 * de la clase es de otro, la cláusula no programa.
 * El programa del que habla (su verbo en primera
 * persona sin sujeto tercero delante, su «me» de
 * receptor) no pasa por ninguna de sus formas. */
const PAR_PROG = new Set(["hijo", "hija", "hijos", "hijas", "esposo", "esposa", "marido", "mujer", "mama", "papa", "madre", "padre", "hermano", "hermana", "hermanos", "hermanas", "sobrino", "sobrina", "sobrinos", "nieto", "nieta", "primo", "prima", "primos", "tio", "tia", "tios", "amigo", "amiga", "novio", "novia", "jefe", "jefa", "vecino", "vecina", "vecinos", "inquilino", "inquilina", "comadre", "compadre", "patron", "patrona", "empleado", "empleada", "cliente", "socio", "socia", "ahijado", "ahijada", "padrino", "madrina", "cunado", "cunada", "suegro", "suegra", "yerno", "nuera", "abuelo", "abuela", "consuegro", "consuegra", "cocinera", "cocinero", "modista", "son", "daughter", "wife", "husband", "mom", "dad", "mother", "father", "brother", "sister", "friend", "boss", "neighbor", "tenant", "landlord", "nephew", "niece", "cousin"]);
function terceroPrograma(toks: string[], state: LedgerState, lang: Lang): boolean {
  const CLASE = new Set(["remesa", "remesas", "giro", "giros", "envio", "envios", "remittance", "remittances", "fondos", "funds", "dinero", "money"]);
  const remitWords = new Set<string>();
  for (const p of state.remitPeople ?? []) for (const w of foldQ(p.name).split(/[^a-zñ]+/)) if (w.length >= 3) remitWords.add(w);
  const esActor = (t: string | undefined) => t !== undefined && (remitWords.has(t) || PAR_PROG.has(t));
  const ENVIO3 = new Set(["paso", "pasa", "pasaron", "envio", "envia", "enviaron", "giro", "gira", "giraron", "mando", "manda", "mandaron", "transfirio", "transfiere", "transfirieron", "deposito", "depositaron", "wired", "sent", "sends", "send", "curso", "cursaron", "despacho", "despacharon", "consigno", "consignaron", "emitio", "emitieron", "libro", "libraron"]);
  /* TERCERA VUELTA (2026-12-14): las lecturas del
   * juez dejaron ver que cuatro de las cinco formas
   * que quedaban no traen la palabra de la clase:
   * traen el monto con su moneda y nada más. Lo que
   * las hace de otro no es la cosa sino el SUJETO
   * explícito, y el sujeto explícito no necesita la
   * clase para mandar. La puerta deja pasar a la
   * oída las cláusulas con sujeto de tercero
   * declarado: el «su» con su rol y su «le» pegado,
   * el «they» inglés sin «me», y el recibo inglés
   * con su sujeto nombrado y su «got… from». */
  const sujetoSu = toks.some((t, i) => (t === "su" || t === "sus") && PAR_PROG.has(toks[i + 1] ?? "") && toks[i + 2] === "le" && ENVIO3.has(toks[i + 3] ?? ""));
  const sujetoThey = lang === "en" && toks.includes("they") && !toks.includes("me") && toks.some((t) => ENVIO3.has(t));
  const reciboNombrado = lang === "en" && toks.includes("got") && toks.includes("from") && toks[0] !== "i" && toks[0] !== "we";
  /* CUARTA VUELTA (2026-12-15): el banco fresco
   * trajo el recibo inglés con el posesivo por
   * sujeto y sin «from» («his cousin got the
   * wire»): el «his»/«her» con su rol a la cabeza
   * es sujeto de tercero declarado, con o sin el
   * «from» detrás. */
  const reciboPosesivo = lang === "en" && (toks[0] === "his" || toks[0] === "her") && PAR_PROG.has(toks[1] ?? "") && toks.includes("got");
  if (!toks.some((t) => CLASE.has(t)) && !(toks.includes("lo") && toks.includes("su")) && !sujetoSu && !sujetoThey && !reciboNombrado && !reciboPosesivo) return false;
  if (reciboPosesivo) return true;
  /* Las formas inglesas solo corren en inglés y las
   * del residuo solo en español: sin la lengua, el
   * «mando» español se leía como sujeto inglés
   * (cazado en la práctica de la segunda vuelta). */
  if (lang === "en" && toks.includes("they") && toks.some((t) => ENVIO3.has(t))) return true;
  /* El sujeto inglés: «he»/«she» o un nombre a la
   * cabeza con su verbo de envío pegado es otro; el
   * «i»/«we» del que habla y su «me» de receptor
   * quedan fuera, como en español. La palabra de la
   * clase a la cabeza no es sujeto: es la cosa. */
  if (lang === "en" && (toks[0] === "he" || toks[0] === "she" || (toks[0] !== "i" && toks[0] !== "we" && !STOP.has(toks[0]) && !CLASE.has(toks[0]))) && !toks.includes("me") && (ENVIO3.has(toks[1] ?? "") || ENVIO3.has(toks[2] ?? ""))) return true;
  /* El recibo inglés con sujeto nombrado: el sujeto
   * es un nombre o un «he»/«she», nunca el «i» del
   * que habla; el nombre no tiene que estar en el
   * libro para ser de otro. */
  if (lang === "en" && toks.includes("got") && toks.includes("from") && toks[0] !== "i" && toks[0] !== "we" && !STOP.has(toks[0])) return true;
  /* EL SUJETO SIN VOCABULARIO (segunda vuelta,
   * 2026-12-14): la medida del juez dejó ver que el
   * emisor de las formas reales es un nombre que ni
   * el libro ni la lista de roles conocen. La forma
   * manda sobre el vocabulario: si delante del «le»
   * con su verbo de envío queda una palabra de
   * contenido que no es día, ni cadencia, ni la clase,
   * ni la receptora antepuesta con su «a», esa palabra
   * es el sujeto, y el sujeto que no es «yo» es otro.
   * El programa del que habla no trae sujeto: «cada
   * viernes le mando», «los viernes le giro», y su
   * residuo queda vacío. */
  const iLe = toks.indexOf("le");
  if (lang === "es" && iLe > 0 && ENVIO3.has(toks[iLe + 1] ?? "") && !toks.slice(0, iLe + 1).includes("me")) {
    const DIA_MES = new Set(["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre", "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december", "cada", "hoy", "ayer", "manana", "semana", "semanal", "mes", "mensual", "quincena", "quincenal", "ano", "anual", "diario", "diaria", "dia", "dias", "el", "la", "los", "las", "un", "una", "su", "sus", "este", "esta", "ese", "esa", "a", "para", "de", "del", "al", "por", "en", "que", "lo", "puedo", "suelo", "acostumbro"]);
    const residuo = toks.slice(0, iLe).filter((t, i, a) => !DIA_MES.has(t) && !CLASE.has(t) && a[i - 1] !== "a" && a[i - 1] !== "para" && a[i - 1] !== "de" && a[i - 1] !== "to" && a[i - 1] !== "from" && t !== "yo");
    if (residuo.length > 0) return true;
  }
  if (toks.includes("le") && toks.some((t) => t === "cayo" || t === "cayeron")) {
    if (toks.some((t, i) => t === "a" && (toks[i + 1] === "ella" || toks[i + 1] === "el" || esActor(toks[i + 1])))) return true;
  }
  for (let i = 0; i < toks.length; i++) {
    if (!esActor(toks[i])) continue;
    const prev = toks[i - 1] ?? "";
    if (prev === "a" || prev === "to" || prev === "de" || prev === "para" || prev === "from" || prev === "mi" || prev === "my" || prev === "su" || prev === "his" || prev === "her") continue;
    /* Si el que habla es el receptor («diego me
     * manda»), el programa es suyo: no se consume. */
    if (toks.includes("me")) continue;
    if (toks.slice(i + 1).some((t) => ENVIO3.has(t))) return true;
  }
  if (toks.includes("se") && toks.some((t) => t === "procesaron" || t === "proceso" || t === "deposito" || t === "acredito" || t === "reflejo")) {
    /* El dueño puede venir con su posesivo de tercero
     * pegado («de su prima», «de la su prima» no; la
     * forma es «de» + «su» + rol, o «de» + artículo +
     * rol): se salta el artículo o el «su» y se lee el
     * rol. El «mi» del que habla no se salta. */
    if (toks.some((t, i) => {
      if (t !== "de" || toks[i - 1] === "mi" || toks[i - 1] === "my") return false;
      let j = i + 1;
      if (["el", "la", "los", "las"].includes(toks[j] ?? "")) j++;
      if (toks[j] === "su" || toks[j] === "sus") j++;
      return esActor(toks[j]);
    })) return true;
  }
  /* EL DUEÑO EN POSESIVO COMO SUJETO (cuarta
   * vuelta, 2026-12-15): el banco fresco trajo al
   * tercero entero en posesivo a la cabeza de la
   * frase, como dueño de la cosa («lo de su
   * abuelo», «su giro», «el dinero de su
   * consuegro»), con su verbo formal de traspaso
   * o su «quedó» detrás. Las vueltas anteriores
   * leían al dueño solo tras el verbo de la
   * pasiva; este viene delante. El «su» nunca es
   * del que habla (su posesivo es «mi»): un dueño
   * en «su» con su rol o su clase, con verbo de
   * traspaso, caída o «quedó» en la cláusula y
   * sin «me», es de otro. */
  const duenoSu = toks.some((t, i) => (t === "su" || t === "sus") && (esActor(toks[i + 1]) || CLASE.has(toks[i + 1] ?? "")));
  const verboDeLaCosa = (toks.includes("se") && toks.some((t) => t === "procesaron" || t === "proceso" || t === "deposito" || t === "acredito" || t === "reflejo")) || toks.some((t) => ENVIO3.has(t)) || toks.some((t) => t === "cayo" || t === "cayeron") || toks.includes("quedo");
  if (lang === "es" && duenoSu && verboDeLaCosa && !toks.includes("me")) return true;
  return false;
}

export function parsePrograma(
  state: LedgerState, key: string, lang: Lang, names: Namer, raw: string, today: string,
): ProgramaResult {
  const folded = agentFold(state, lang, names, raw);
  if (!folded.trim()) return { kind: "unknown" };
  /* LA CURA DE LAS 12 · VÍA 1: la frase entera de otro
   * no entra a la puerta: sin esto, su cola de
   * programa preguntaba el «cuando» de un movimiento
   * que no es del que habla. */
  if (terceroPrograma(tokenize(folded), state, lang)) return { kind: "unknown" };
  /* LA GUARDA DE LOS 13: el reposo con su cola de día
   * tampoco se programa. */
  if (!folded.includes("?") && esReposoOCharla(tokenize(folded), /\d/.test(folded), placesOf(state, names), state)) return { kind: "unknown" };
  /* EL FRENTE DE LOS LIBROS (2026-12-24): la forma del LÍMITE
   * («monthly limit of 250 on fuel», «pon un límite mensual de
   * 250 en gasolina») es de la puerta del tope de la orden — su
   * marca es marcaConfigurar, la misma que el relato respeta a
   * su entrada — y esta puerta corre ANTES que la orden en el
   * orden de la caja: sin esta cerca, la forma se volvía un
   * gasto programado. Aquí cede entera y la orden fija el tope
   * con su ley. */
  if (marcaConfigurar(raw)) return { kind: "unknown" };
  const idx = filingIndex(state, key, names);
  const foodCat = state.structure.categories.some((cat) => cat.id === "f-alimentos") ? "f-alimentos" : "";
  const hasProgVerb = tokenize(folded).some((t) => PROG_VERBS.has(t));
  const drafts: ProgramaDraft[] = [];
  let inheritedCad: CadHit | null = null;
  let ask: ProgramaResult | null = null;
  for (const part of splitClauses(folded, today, lang)) {
    const clause = part.text;
    const toks = tokenize(clause);
    if (!toks.length) continue;
    // EL FUTURO DICHO COMO HECHO (ola del punto y el temporizador):
    // «mañana pago 60 de internet», «gastaré 500 el próximo mes en
    // regalos», «en 2 días pago la luz» no traen verbo de programar
    // ni cadencia: traen un ANCLA de futuro y un verbo de dinero.
    // Son un programa de una sola vez con la fecha del ancla.
    const anchor = dateOf(toks, today);
    const futureOnce = anchor.future && toks.some((t) => PROG_GASTO.has(t) || PROG_INGRESO.has(t));
    /* EL ALZA DEL LECTOR DE PROGRAMAS (Constructor
     * 2026-12-21): donde la tabla de cadencias de la
     * casa se abstiene, el lector de programas suple el
     * ritmo que sí leyó en la cláusula, traducido por
     * el adaptador al golpe de la casa; la cadencia
     * heredada de la cláusula anterior sigue mandando
     * sobre la lectura nueva, y el golpe del lector no
     * se hereda. */
    let cad = cadenceOf(toks) ?? cadenciaServidaDe(clause, lang) ?? inheritedCad;
    if (cadenceOf(toks)) inheritedCad = cadenceOf(toks);
    const anchorDate = !cadenceOf(toks) && !inheritedCad && futureOnce ? anchor.date : null;
    if (!cad && futureOnce) cad = { cadence: "once", dayOfMonth: null, weekday: null, monthDay: null };
    /* C5 (2026-12-22, contrato 4: la orden con marca de futuro se
     * programa): el futuro dicho con un día del mes suelto («pagaré 50
     * de internet el 15») es una sola vez, el próximo día 15.
     * LA ESPECIE 24 DEL LIBRO NUEVO (2026-12-27): el verbo de
     * recordar o de programar hace la misma marca de futuro que el
     * tiempo futuro del verbo: «recuérdame pagar 300 de despensa el
     * 28» es una sola vez, el próximo día 28 — sin esto la puerta
     * preguntaba el «cuándo» de un acto cuya fecha venía dicha. */
    if (!cad && (toks.some((t) => PROG_FUTURO.has(t) || PROG_VERBS.has(t)) || tokenize(foldQ(raw)).some((t) => PROG_FUTURO.has(t)))) {
      const dm0 = /(?:el dia|el|on the)\s*(\d{1,2})(?:st|nd|rd|th)?\b/.exec(clause);
      if (dm0) cad = { cadence: "once", dayOfMonth: Number(dm0[1]), weekday: null, monthDay: null };
    }
    /* C5 · C7 (2026-12-22): el préstamo con una cola de futuro («me
     * prestó 300 … y se los voy a pagar en dos semanas») no se
     * programa como gasto: el préstamo es del contrato 7 y su pago
     * futuro, del contrato 4. La puerta del programa se abstiene. */
    if (toks.some((t) => PREST_TOK.has(t))) continue;
    const isProg = toks.some((t) => PROG_VERBS.has(t)) || cad !== null;
    if (!isProg) continue;
    /* LA CURA DE LAS 12 · VÍA 1: el movimiento de otro
     * no se programa en el libro del que habla. */
    if (terceroPrograma(toks, state, lang)) continue;
    if (!cad) { ask = { kind: "ask", missing: "cuando", question: L(lang, "¿Cada cuánto se repite, o es una sola vez? Sin eso no sé cómo programarlo.", "How often does it repeat, or is it just once? Without that I don't know how to schedule it.") }; continue; }
    // El día nombrado («el 15») no es un monto: se retira antes de leerlos.
    const dayM = /(?:el dia|el)\s*(\d{1,2})\b/.exec(clause);
    const fence = new Set<number>(anchor.timeToks);
    if (dayM) fence.add(toks.indexOf(dayM[1]));
    const spans = amountSpans(toks, fence, state.settings.display, lang);
    const op: ProgramaDraft["op"] = toks.some((t) => PROG_INGRESO.has(t)) || /\b(get|getting|gets|will get)\s+paid\b/.test(clause) ? "ingreso" : "gasto";
    const used = new Set<number>();
    spans.forEach((s) => { for (let i = s.start; i < s.end; i++) used.add(i); });
    toks.forEach((t, i) => {
      if (used.has(i)) return;
      if (PROG_VERBS.has(t) || PROG_GASTO.has(t) || PROG_INGRESO.has(t) || t === "get" || t === "getting" || t === "next" || t === "proximo" || t === "proxima" || t === "se" || t === "que" || t === "acuerde" || t === "ponelo" || t === "ponlo" || t === "para" || CAD_WORDS.has(t) || CUR_WORDS.has(t) || STOP.has(t) || t === "ll" || t === "re" || t === "ve" || (dayM && t === dayM[1]) || (cad.monthDay && (t === String(cad.monthDay.d))) || t in WEEKDAY || MESES_ES.includes(t) || MESES_EN.includes(t) || anchor.timeToks.has(i)) used.add(i);
    });
    let residual = toks.filter((_, i) => !used.has(i)).join(" ").trim();
    /* C5 (2026-12-22): «me pagan 750» sin decir qué: si el libro tiene
     * UNA sola línea de ingreso fijo (la paga), es esa; con varias o
     * ninguna, se pregunta como siempre. Lo mío, declarado. */
    if (!residual && op === "ingreso") {
      const fijos = new Map<string, string>();
      for (const mk of [key, prevKeyOf(key)]) for (const l of state.months[mk]?.lines ?? []) if (l.active && l.kind === "income-fixed") fijos.set(foldQ(l.concept), l.concept);
      if (fijos.size === 1) residual = foldQ([...fijos.values()][0]);
    }
    if (!residual) { ask = { kind: "ask", missing: "concepto", question: L(lang, "¿Qué es lo que programo? Nómbrame el pago o el ingreso y lo dejo programado.", "What am I scheduling? Name the payment or the income and I'll schedule it.") }; continue; }
    let filed = filingFor(residual, clause, idx, foodCat);
    /* C5 (2026-12-22): la remesa programada («todos los meses le mando
     * 170 a mi mamá») se ubica en la línea de remesa del libro para esa
     * persona, si existe; si no, queda como la ubica la casa. */
    if (toks.some((t) => SEND_VERBS.has(t))) {
      const kin = toks.find((t) => KIN_WORDS.has(t));
      if (kin) {
        for (const mk of [key, prevKeyOf(key)]) {
          const l = (state.months[mk]?.lines ?? []).find((x) => x.active && /remesas/.test(x.categoryId) && foldQ(x.concept).split(/[^a-z]+/).includes(kin));
          if (l) { filed = { concept: l.concept, categoryId: l.categoryId, subId: l.subId }; break; }
        }
      }
    }
    const first = spans[0];
    /* EL ABONO PROGRAMADO (1.3.488, el defecto declarado por la
     * línea del banco tras la 482): la cláusula que nombra una
     * tarjeta con verbo de pago no nace como gasto programado —
     * nace como abono de esa tarjeta, con su fecha y su cadencia.
     * El monto se oye en cualquier moneda y el borrador ya lo trae
     * en la moneda de la tarjeta (un programa es un plan: la tasa
     * del libro es la única tasa que hay, no hay estimado que
     * declarar como en el abono ya hecho). */
    const pc = progCardOf(state, toks);
    if (pc && "amb" in pc) { ask = { kind: "ask", missing: "tarjeta", question: L(lang, `¿Cuál tarjeta? Tienes ${cardsOwned(state).map((c) => c.name).join(" y ")}. Sin saber cuál no lo programo.`, `Which card? You have ${cardsOwned(state).map((c) => c.name).join(" and ")}. Without knowing which, I won't schedule it.`) }; continue; }
    if (pc && "card" in pc) {
      const card = pc.card;
      const firstDate = anchorDate ?? firstDateOf(cad, today);
      const minor = first ? (first.currency === card.currency ? first.minor : convertMinor(first.minor, first.currency, card.currency, state.settings.rateE4)) : null;
      const dupP = (state.months[key]?.lines ?? []).concat(state.months[prevKeyOf(key)]?.lines ?? [])
        .find((l) => l.cardId === card.id && (cad.cadence !== "once" ? (l.recurring && l.cadence === cad.cadence) : (l.bookedOn === firstDate && minor !== null && l.amountMinor === minor)));
      drafts.push({
        op: "abono", cardId: card.id,
        clase: first ? "fijo" : "recordatorio",
        amountMinor: minor, currency: card.currency,
        concept: card.name, categoryId: "", subId: "",
        cadence: cad.cadence, firstDate,
        clause, duplicate: dupP ? card.name : null,
      });
      continue;
    }
    const dup = (state.months[key]?.lines ?? []).concat(state.months[prevKeyOf(key)]?.lines ?? [])
      .find((l) => l.active && l.recurring && cad.cadence !== "once" && l.cadence === cad.cadence && (filed.subId ? l.subId === filed.subId : foldQ(l.concept) === foldQ(filed.concept)));
    drafts.push({
      op,
      clase: first ? "fijo" : "recordatorio",
      amountMinor: first ? first.minor : null,
      currency: first ? first.currency : state.settings.display,
      concept: filed.concept, categoryId: filed.categoryId, subId: filed.subId,
      cadence: cad.cadence, firstDate: anchorDate ?? firstDateOf(cad, today),
      clause, duplicate: dup ? dup.concept : null,
    });
  }
  if (!drafts.length) {
    if (ask) return ask;
    return hasProgVerb ? { kind: "ask", missing: "cuando", question: L(lang, "¿Cada cuánto se repite, o es una sola vez? Sin eso no sé cómo programarlo.", "How often does it repeat, or is it just once? Without that I don't know how to schedule it.") } : { kind: "unknown" };
  }
  const fresh = drafts.some((d) => !d.duplicate);
  // EL ECO SIN REPETIR (1.3.463, la misma enmienda del relato):
  // cabecera y pregunta solamente — la cadencia de cada borrador
  // vive como detalle dentro de su tarjetita (programaCadenceText).
  const echo = [
    L(lang, "Esto es lo que entendí:", "Here's what I understood:"),
    "",
    fresh ? L(lang, "¿Lo dejo programado así?", "Shall I schedule it like this?") : L(lang, "No hay nada nuevo que programar.", "There's nothing new to schedule."),
  ].join("\n");
  return { kind: "schedules", drafts, echo };
}

/* LA CADENCIA EN PALABRAS (1.3.463): el texto de la cadencia de
 * un borrador de programa, para la tarjetita de la caja — antes
 * vivía solo en la línea del eco que la 463 retiró. */
export function programaCadenceText(lang: Lang, d: ProgramaDraft): string {
  return d.cadence === "once"
    ? L(lang, `una sola vez, el ${fmtDay(d.firstDate, lang)}`, `just once, on ${fmtDay(d.firstDate, lang)}`)
    : d.cadence === "weekly"
      ? L(lang, `cada semana desde el ${fmtDay(d.firstDate, lang)}`, `every week starting ${fmtDay(d.firstDate, lang)}`)
      : d.cadence === "biweekly"
        ? L(lang, `cada quincena desde el ${fmtDay(d.firstDate, lang)}`, `every two weeks starting ${fmtDay(d.firstDate, lang)}`)
        : d.cadence === "yearly"
          ? L(lang, `cada año, el ${fmtDay(d.firstDate, lang)}`, `every year on ${fmtDay(d.firstDate, lang)}`)
          : L(lang, `cada mes, el día ${Number(d.firstDate.split("-")[2])}`, `every month on day ${Number(d.firstDate.split("-")[2])}`);
}

function prevKeyOf(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}
function keyMonthsAgo(key: string, n: number): string {
  let k = key;
  for (let i = 0; i < n; i++) k = prevKeyOf(k);
  return k;
}

/* LA VIGILANCIA — candidatas en datos, como la deriva de la Ola 33:
   lo que llega (vence en ≤7 días), lo que NO llegó (el ingreso que se
   esperaba y no se anotó) y lo que se repite sin estar programado.
   La superficie que las muestra es de canon; aquí viaja el dato con
   su frase llana ya dicha. */
export type VigilCandidate = {
  kind: "llega" | "no-llego" | "sin-programar";
  concept: string;
  amountMinor: number | null;
  currency: Currency;
  date: string;
  text: string;
  /* OLA 740 (Paquete J, fallo de Oscar 2026-12-09): la cara de la
   * pieza — su icono y su color, los de su categoría o
   * subcategoría — para que la bandeja del aviso la presente con
   * su placa, como toda pieza de la casa. Y el texto puede traer
   * «\n»: cada tramo es un bloque separado por una línea en la
   * tarjeta (la composición del Manual); quien lo dice en voz
   * (el Asesor) lo junta con espacios. */
  icon?: string;
  color?: string;
  /* La categoría madre, cuando el concepto es una subcategoría
   * (fallo de Oscar, 2026-12-09, con el mockup que trajo): la
   * bandeja la dice callada bajo el nombre — «Carro» y debajo
   * «Transporte» — para que la tarjeta se lea de un vistazo. */
  parent?: string;
  /* LA VIGILANCIA PROPONE Y CUMPLE (1.3.501): la candidata trae
   * lo que su botón necesita para escribir sin inventar — el
   * no-llego, la línea del mes pasado que lo esperaba (srcId);
   * el sin-programar, la categoría de sus líneas (catId/subId)
   * y en `date` su próxima fecha usual. */
  srcId?: string;
  catId?: string;
  subId?: string;
};

export function vigilancia(state: LedgerState, key: string, lang: Lang, today: string): VigilCandidate[] {
  const out: VigilCandidate[] = [];
  const money = (n: number, cur: Currency) => formatMoney(n, cur, lang);
  const parentFor = (categoryId: string, subId?: string) => {
    if (!subId) return undefined;
    const c = state.structure.categories.find((x) => x.id === categoryId);
    return c ? displayName(c, lang) : undefined;
  };
  // Lo que llega: la ventana de vencimientos de la casa, 7 días.
  // 1.3.496: un monto 0 es un recordatorio, no un vencimiento con
  // cifra — «vence X: $0.00» era la verruga del recordatorio (446).
  for (const d of duesWindow(state, 7, today)) {
    if (d.kind === "lent" || d.amt == null || d.amt === 0) continue;
    out.push({
      kind: "llega", concept: d.name, amountMinor: d.amt, currency: state.settings.display, date: d.on,
      text: L(lang, `El ${fmtDay(d.on, lang)} vence ${d.name}: ${money(d.amt, state.settings.display)}.`, `On ${fmtDay(d.on, lang)}, ${d.name} is due: ${money(d.amt, state.settings.display)}.`),
    });
  }
  // Lo que NO llegó: la serie de ingreso del mes pasado sin su línea
  // de este mes, pasado su día usual con dos días de gracia.
  const curLines = state.months[key]?.lines ?? [];
  const prevLines = state.months[prevKeyOf(key)]?.lines ?? [];
  const todayDay = Number(today.split("-")[2]);
  for (const l of prevLines) {
    if (!l.active || !/^income/.test(l.kind) || !l.bookedOn) continue;
    const usualDay = Number(l.bookedOn.split("-")[2]);
    if (todayDay <= usualDay + 2) continue;
    if (curLines.some((x) => x.active && x.seriesId === l.seriesId)) continue;
    const expected = isoOf(Number(key.split("-")[0]), Number(key.split("-")[1]), usualDay);
    out.push({
      kind: "no-llego", concept: l.concept, amountMinor: l.amountMinor, currency: l.currency, date: expected, srcId: l.id,
      icon: subIconFor(state.structure, l.categoryId, l.subId), color: colorForLine(state.structure, l.categoryId, l.subId), parent: parentFor(l.categoryId, l.subId),
      text: L(lang, `«${l.concept}» solía entrar el día ${usualDay} y este mes no se ha anotado.\nSe esperaban ${money(l.amountMinor, l.currency)}.`, `"${l.concept}" usually comes in on day ${usualDay} and hasn't been recorded this month.\n${money(l.amountMinor, l.currency)} were expected.`),
    });
  }
  // Lo que se repite sin estar programado: el mismo concepto de gasto
  // en al menos dos de los últimos tres meses, sin línea recurrente.
  const buckets = [key, prevKeyOf(key), keyMonthsAgo(key, 2)].filter((k) => state.months[k]);
  const byConcept = new Map<string, { concept: string; months: Set<string>; amounts: number[]; currency: Currency; scheduled: boolean; days: number[]; catId: string; subId: string }>();
  for (const k of buckets) {
    for (const l of state.months[k]?.lines ?? []) {
      if (!l.active || !isOut(l)) continue;
      const id = l.subId || foldQ(l.concept);
      const e = byConcept.get(id) ?? { concept: l.concept, months: new Set<string>(), amounts: [], currency: l.currency, scheduled: false, days: [], catId: "", subId: "" };
      e.months.add(k);
      e.amounts.push(l.amountMinor);
      if (l.bookedOn) e.days.push(Number(l.bookedOn.split("-")[2]));
      e.catId = l.categoryId; e.subId = l.subId;
      if (l.recurring || l.nextDue) e.scheduled = true;
      byConcept.set(id, e);
    }
  }
  for (const e of byConcept.values()) {
    if (e.months.size < 2 || e.scheduled || e.amounts.length < 2) continue;
    const sorted = [...e.amounts].sort((a, b) => a - b);
    const median = sorted[Math.floor((sorted.length - 1) / 2)];
    /* 1.3.501: la próxima fecha usual — el día más frecuente de
     * sus líneas, este mes si aún viene y si no el próximo — es
     * la primera fecha del programa que el botón «Programarlo»
     * asienta. Y el texto ya no promete: la promesa sin puerta
     * era intolerable (la ley de cero promesas falsas); el botón
     * de la tarjeta ES la oferta. */
    const freq = new Map<number, number>();
    for (const d of e.days) freq.set(d, (freq.get(d) ?? 0) + 1);
    const usualDay = [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? 1;
    const [ty, tm] = key.split("-").map(Number);
    const nextDate = usualDay > todayDay ? isoOf(ty, tm, usualDay) : isoOf(tm === 12 ? ty + 1 : ty, tm === 12 ? 1 : tm + 1, usualDay);
    out.push({
      kind: "sin-programar", concept: e.concept, amountMinor: median, currency: e.currency, date: nextDate, catId: e.catId, subId: e.subId,
      icon: subIconFor(state.structure, e.catId, e.subId), color: colorForLine(state.structure, e.catId, e.subId), parent: parentFor(e.catId, e.subId),
      /* OLA 740 (Paquete J, fallo de Oscar, con la foto del
       * aviso): el escrito viejo era confuso y no ayudaba —
       * jerga («mediana», que además podía salir $0), ventana vaga
       * («los últimos meses») y ningún dato accionable. El nuevo
       * dice solo lo útil: cuántas veces se pagó en la ventana
       * real (3 meses), qué día suele caer, y que no está
       * programado. La cifra del encabezado ya trae el monto; el
       * texto no lo repite. */
      text: L(lang, `Pagaste «${e.concept}» en ${e.months.size} de los últimos 3 meses, casi siempre el día ${usualDay}.\nNo está en tus pagos programados.`, `You paid "${e.concept}" in ${e.months.size} of the last 3 months, usually on day ${usualDay}.\nIt isn't in your scheduled payments.`),
    });
  }
  return out;
}
