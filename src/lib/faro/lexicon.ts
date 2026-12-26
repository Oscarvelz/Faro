/**
 * lexicon.ts — el mapa de lenguaje del Asesor (Captura Inteligente, mapa
 * §8.4; Ola 5a, 1.3.345). DATO, no código duro: las familias de sinónimos
 * viven aquí como tablas para que añadir una palabra no toque el motor.
 *
 * El usuario pregunta como habla; el motor escucha en su registro y
 * responde en el registro del usuario — sin corregirlo y sin sonar a
 * banco. Tres registros que significan lo mismo para el motor: el
 * COLOQUIAL («¿cuánto me sobra?», «¿me alcanza?»), el LLANO («¿cuánto me
 * queda?», «ahorrar») y el TÉCNICO («saldo disponible», «liquidez»).
 * Español e inglés son UNA sola familia por intención.
 *
 * Las intenciones de 5a: spend (¿puedo gastar X en Y?), free (¿cuánto
 * puedo sacar sin tocar lo apartado?), left (¿cuánto me queda — para el
 * mes o para el año?) y how (¿cómo voy?). Las familias de escenarios
 * (encadenado, pagar hoy o no, ahorro que sigue) nacen en el léxico con
 * sus palabras y reciben su motor en 5b — aquí todavía son silencio
 * honesto: parseQuestion devuelve null y la caja responde «eso todavía
 * no lo sé responder» con los chips de lo que sí sabe.
 *
 * Cero fabricación, por construcción: este módulo solo CLASIFICA la
 * pregunta y extrae sus datos (monto, moneda, concepto) con el lector de
 * frases de la casa (textparse). Ninguna cifra nace aquí: las respuestas
 * las calcula ask.ts desde la Lectura del Asesor.
 *
 * El orden de las familias es ley: free va ANTES que spend porque su
 * frase lleva la trampa («¿cuánto puedo gastar SIN TOCAR mis ahorros?»
 * es free, no spend), y left va antes que spend porque «¿cuánto me
 * queda para gastar?» pregunta la queda, no un gasto concreto.
 */
import { parsePhrase, type ParseCtx } from "./textparse.ts";
import type { Currency } from "./types.ts";

export type AskIntent = "spend" | "free" | "left" | "how" | "reach";
export type Register = "coloquial" | "llano" | "tecnico";

export type ParsedQuestion = {
  intent: AskIntent;
  register: Register;
  /** El monto preguntado, en su moneda (null = la pregunta no lo trae). */
  amountMinor: number | null;
  currency: Currency | null;
  /** El concepto del gasto, tal como lo dijo el usuario ("" si no hay). */
  concept: string;
  /** Solo para left: true cuando la pregunta es por el año. */
  year: boolean;
  /** Solo para reach: el día del mes preguntado (null = fin de mes). */
  day: number | null;
  /** Solo para reach: true cuando pregunta por su día más apretado. */
  tightest: boolean;
  /** Solo para reach (Regla de 50): el mes nombrado junto al día
   * («15 de noviembre», «November 15»), 1–12; null si no se nombró. */
  month?: number | null;
  /** Solo para reach (Regla de 50): el día de semana nombrado
   * («al viernes», «to Friday»), con la numeración de Date
   * (0 = domingo); null si no se nombró. */
  weekday?: number | null;
  /** Solo para reach (Regla de 50): la cifra-meta pelada («¿llego
   * a los $2,000?»), en la moneda de la vista; null si no hay. */
  goalMinor?: number | null;
  /** Solo para reach (Regla de 50): true cuando pregunta por su
   * día más holgado, el espejo del más apretado. */
  loosest?: boolean;
  /** Solo para spend (OLA 789): true cuando el chequeo viene
   * preguntado en negativo («¿qué no puedo hacer con 50?»):
   * la 641 enrutó la forma a spend, y esta marca manda que el
   * veredicto responda a la pregunta negada, no a su espejo
   * positivo. */
  negada?: boolean;
};

/** OLA 789: las formas del chequeo en negativo de la 641,
 * nombradas una vez: viven en la lista de patrones de spend
 * y en la marca `negada` del análisis. */
export const SPEND_NEGADA: RegExp[] = [
  /que no puedo (hacer|comprar|pagar|gastar) con (c\$|\$|\d)/,
  /what can i not (buy|do|spend|pay for|get)\b.{0,20}(c\$|\$|\d)/,
  /can i not (buy|spend|pay|get)\b.{0,20}(c\$|\$|\d)/,
  /what can'?t i (do|buy|spend|pay)\b.{0,24}(bucks|dollars|c\$|\$|\d)/,
  /can'?t i (do|buy|spend|pay)\b.{0,24}(bucks|dollars|c\$|\$|\d)/,
];

const FOLD_MAP: Record<string, string> = {
  á: "a", é: "e", í: "i", ó: "o", ú: "u", ü: "u", ñ: "n",
};
export function foldQ(s: string): string {
  return s.normalize("NFC").toLowerCase().replace(/[áéíóúüñ]/g, (c) => FOLD_MAP[c] ?? c);
}

/** Las familias de disparo, por intención, en texto plegado. Una familia
 * es una lista de patrones; basta UNO para clasificar. El orden del
 * array ES el orden de juicio (free → left → spend → how). */
export const INTENT_FAMILIES: { intent: AskIntent; patterns: RegExp[] }[] = [
  {
    intent: "free",
    patterns: [
      /sin (tocar|afectar|mover|usar).{0,24}(ahorro|apartad|guardad|reserva|fondo)/,
      /sin (meterle mano|meter mano).{0,24}ahorr/,
      /cuanto puedo (usar|gastar|puse).{0,48}sin .{0,24}ahorr/,
      /sin (tocar|afectar|mover) (mi|mis|lo|el|los|la)/,
      /cuanto puedo (sacar|retirar|gastar sin)/,
      /cuanto (tengo|hay|queda) libre/,
      /cuanto me sobra/,
      /dinero libre/,
      /libre para (gastar|sacar)/,
      /que puedo sacar/,
      /how much can i (take out|withdraw|pull out)/,
      /what can i (take out|withdraw)/,
      /how much (do i have|is) free/,
      // REGLA DE 50 DE FREE (2026-12-03): «how much free money do
      // I have?» — el adjetivo delante del sustantivo no casaba
      // con «how much do I have free» y la forma caía en silencio.
      /how much free/,
      /free money/,
      // REGLA DE 50 DE FREE (2026-12-03): la existencia negada —
      // «¿no tengo nada libre?», «don't I have anything free?» —
      // pide la misma resta con su sí o su no: la familia la
      // contesta con la cifra, no con silencio.
      /\b(nada|algo) libre\b/,
      /\b(anything|nothing) free\b/,
      /without (touching|affecting|moving|using) (my |the )?(savings|set[- ]aside|reserves)/,
      /without dipping into/,
      /how much can i (use|puse|spend).{0,48}without/,
      /what('s| is) left over/,
      /spare cash/,
      // OLA 886 (continuación 2026-12-13): la plata suelta y lo no
      // apartado son la misma resta de free con otras palabras —
      // «¿qué plata tengo suelta sin tocar el fondo?», «de lo que
      // no está apartado, ¿cuánto me queda para usar?», «how much
      // do I have loose without touching the emergency fund?».
      /(plata|dinero) suelt[oa]/,
      /loose (money|cash)/,
      /how much can i use.{0,32}without/,
      /without touching (my |the )?(emergency )?fund/,
      /de lo (que )?no (esta |hay )?apartad/,
      /lo no apartad[oa]/,
      /(what|how much).{0,24}not set aside/,
    ],
  },
  {
    // El saldo proyectado (§19.1, 1.3.365): llegar a un día con lo ya
    // comprometido. Va ANTES que left y que spend: «¿llego al día 20?»
    // no pregunta la queda del mes ni un gasto — pregunta el camino.
    intent: "reach",
    patterns: [
      /llego al dia \d{1,2}/,
      /llegare al dia \d{1,2}/,
      /llego a fin de mes/,
      // REGLA DE 50 DE REACH: «¿cómo llego…?» a secas oía
      // también el camino a pie («¿cómo llego a la casa de mi
      // hermano?») y le contestaba el fin de mes: la forma del
      // Camino es «cómo llego» CON su blanco de dinero (el fin
      // de mes o un día), no el verbo solo.
      /como llego a fin de mes/,
      /como llego al dia/,
      /dia mas apretado/,
      /cual es mi dia/,
      /el dia que mas aprieta/,
      /will i make it to (day \d{1,2}|the end)/,
      /do i make it to (day \d{1,2}|the end)/,
      /make it to day \d{1,2}/,
      // OLA 28 (Familia 2, E28-2): el verbo «reach» mismo y el
      // ordinal inglés («the 20th») — la canónica «Do I reach the
      // 20th?» no casaba con ninguna forma del camino y moría fuera,
      // cuando el motor del camino ya caminaba hasta ese día.
      /do i reach/,
      /will i reach/,
      /reach (the|day) \d{1,2}/,
      /reach the end/,
      /tightest day/,
      /how do i get to the end of the month/,
      // REGLA DE 50 DE REACH: las formas del blanco que la puerta
      // no oía — la fecha con su mes nombrado en los dos idiomas
      // («¿llego al 15 de noviembre?», «do I reach November
      // 15?»), el día pelado («¿llego al 20?»), el pasado de la
      // fecha nombrada («did I reach October 10?» — la caminata
      // declara que ya pasó), el día de semana («¿llego al
      // viernes?», «make it to Friday»), el peor día como el
      // más apretado («¿cuál es mi peor día?», «worst day») y
      // la cifra-meta pelada en español («¿llego a los
      // $2,000?»; el inglés ya entra por «will i reach»).
      /llego al (dia )?\d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/,
      /llego al (dia )?\d{1,2}\b/,
      /(do i|will i|did i) reach (january|february|march|april|may|june|july|august|september|october|november|december) \d{1,2}/,
      /did i reach/,
      /llego al (lunes|martes|miercoles|jueves|viernes|sabado|domingo)/,
      /(make it|reach) to (monday|tuesday|wednesday|thursday|friday|saturday|sunday)/,
      /peor dia|worst day|hardest day/,
      /dia mas (flojo|holgado)|loosest day|easiest day/,
      /llego a (los|las) (\$|\d)/,
      /llego a \$/,
      /llego a navidad/,
      /make it to christmas/,
      /reach christmas/,
      /llego a fin de ano/,
      /llego a (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/,
      /(make it|reach) to (january|february|march|april|may|june|july|august|september|october|november|december)/,
      // OLA 642 (examen sellado, clase de silencios de reach): el
      // Camino en las palabras de la calle — «la hago hasta el
      // 31», «llego bien al 15», «me va a dar pa llegar», «aguanto
      // el mes completo», el día más apretado con el verbo en
      // medio («¿qué día voy a andar más corto?») y el inglés de
      // la calle («make it to the 25th» con su ordinal, «stretch
      // it to the 31st», «last me to the end», «hold out», «make
      // it through the month», «shortest day»). Cada forma trae
      // su blanco (el día, el fin de mes o el día extremo): el
      // Camino sigue exigiendo blanco, como manda su guarda.
      /la hago hasta (el )?\d{1,2}\b/,
      /la hago (hasta |a )?fin de mes/,
      /llego bien al (dia )?\d{1,2}\b/,
      /llego bien a fin de mes/,
      /(me va a dar|me da) (pa|para) (llegar|llega)\b/,
      /aguanto (hasta )?(fin de mes|el mes)/,
      /aguanto el mes completo/,
      /(que|cual|q) dia\b[^?]{0,26}mas (apretado|corto)\b/,
      /make it to the \d{1,2}(st|nd|rd|th)\b/,
      /(will i|do i) get to the \d{1,2}(st|nd|rd|th)\b/,
      /get to the \d{1,2}(st|nd|rd|th) (okay|ok|fine)\b/,
      /stretch\b[^?]{0,30}to the \d{1,2}(st|nd|rd|th)\b/,
      /can i stretch\b/,
      /last me (to|until|till) the end/,
      /hold out (till|until|to) the end/,
      /hold out through the month/,
      /make it through the month/,
      /shortest day/,
      /which day\b[^?]{0,26}(shortest|tightest|lowest)\b/,
    ],
  },
  {
    intent: "left",
    patterns: [
      /cuanto me queda/,
      /cuanto queda/,
      /cuanto (tengo|hay) para (el|este|fin de) (mes|ano)/,
      /cuanto me (queda|falta) para (el|este) (mes|ano)/,
      /para fin de (mes|ano)/,
      /how much (do i have|is) left/,
      /how much (do i have )?left/,
      /left (for|until) (the|this) (month|year)/,
      /until the end of the (month|year)/,
      // REGLA DE 50 DE LEFT (2026-12-03): las formas que la
      // ronda cazó en silencio — el mes en medio («how much of
      // the month do I have left?»), el «qué» sin cuánto en los
      // dos idiomas, el «what's left?» desnudo, el sustantivo
      // («¿cuál es mi queda del mes?») y la existencia negada
      // («¿no me queda nada?» pide la queda con su sí, como su
      // gemela de free).
      /how much (?:(?!road|way).){0,24}\bleft\b/,
      /\bque me queda/,
      // OLA 731 (clase 4): la sobra con su «qué» («¿qué me
      // sobra de octubre?») y la inglesa con el mes detrás
      // («what's still left of October?») no casaban con
      // ninguna lista y callaban; son la queda del mes que
      // nombran, y la regla del mes de abajo las juzga.
      /\bque me sobra/,
      /what'?s (still )?left (of|from)/,
      /what do i have left/,
      /what'?s left\b/,
      /\bmi queda\b/,
      /(\bno me queda\b|\bnada me queda\b|nothing left|anything left)/,
    ],
  },
  {
    intent: "spend",
    patterns: [
      /puedo (gastar|comprar|compra|pagar|darme|permitirme|despilfarrar)/,
      /tengo para (gastar|comprar|compra|pagar)/,
      /(tengo|hay) (el )?(efectivo|dinero) para/,
      /me alcanza/,
      /me da para/,
      /puedo (con|gastarme)/,
      /can i (spend|buy|afford|pay|get|blow|swing)/,
      /could i (spend|buy|afford|pay|get)/,
      /\bafford\b/,
      /should i buy/,
      /do i have enough to (spend|buy|pay)/,
      /do i have (the )?(cash|money) (for|to)/,
      /(within|beyond) my means/,
      // REGLA DE 50 DE SPEND (2026-12-03): la forma técnica del
      // chequeo — «¿es viable un gasto de $100?», «is a $100 spend
      // viable?» — no casaba con ninguna forma y moría en silencio,
      // cuando el veredicto técnico del delegado ya existía.
      /(viable|viabilidad|viability|feasible|factible).{0,40}(gasto|compra|dinero|spend|purchase|money|\$|\d)/,
      /(gasto|compra|spend|purchase).{0,30}(viable|feasible|factible)/,
      // OLA 641 (clase límites del examen sellado): el chequeo en
      // negativo — «¿qué no puedo hacer con 50 dólares?», «what
      // can I not buy with $100?» — es el mismo chequeo de gasto
      // con su monto: la negación enmarca la pregunta, no la
      // cambia de familia. La cola de dinero es obligada: sin
      // monto no hay chequeo que juzgar.
      ...SPEND_NEGADA,
    ],
  },
  {
    intent: "how",
    patterns: [
      /como voy/,
      // OLA 702 (campo, Oscar 2026-12-07): «¿Cómo me va?» — la
      // pregunta del centro en su forma personal — callaba entera:
      // el oído solo traía «como voy» y «como va <el mes>». La
      // forma con «me» es la misma pregunta y entra a su lado.
      /como me va\b/,
      // ANEXO · EL PLURAL INCLUSIVO (Oscar, 2026-12-03; construido
      // en el Frente C del Escudriñio): «¿cómo estamos con las
      // finanzas?» se analiza como su forma singular — la
      // referencia es la persona que pregunta. Solo con dominio
      // detrás (con/de/en): la forma desnuda es un saludo y vive
      // en el espacio social, no en esta intención.
      /como (vamos|estamos|andamos) (con|de|en)/,
      /como va (el|mi|este) mes/,
      /como pinta (el|mi|este) mes/,
      /como va mi (dinero|plata)/,
      /como estan mis finanzas/,
      // OLA 678: «¿cómo van mis finanzas?» — el verbo «van» con el
      // mismo sujeto no estaba: la forma española callaba entera
      // mientras su gemela inglesa («how are my finances») entraba.
      // OLA 702: el dictado de Alvin escribió «mid» por «mis»
      // («Como van mid finanzas») y la forma volvía a callar: la
      // deformación del dictado entra SOLO en esta puerta, que es
      // la que la necesita — «mid» suelto sigue siendo palabra
      // inglesa y el reparador general no lo toca.
      /como van (mis|mid) finanzas/,
      /como estoy/,
      /como ando\b/,
      /como anda (el|mi) mes/,
      /que tal (voy|el mes|mi mes)/,
      /how am i( doing)?/,
      /* OLA 759 (examen sellado, clase 4, S-how-08): «so how's
       * it going for me?» callaba entero — la lista oía «how am
       * i doing» y «how's my month» pero no el «it going» con su
       * ancla «for me», que es la que lo ata al libro (el «how's
       * it going?» a secas es saludo y no entra). La lectura es la
       * misma salud del mes que sirve el español «¿cómo me va?»,
       * con la queda nombrada. */
      /how('s| is) it going for me/,
      /* OLA 734 (clase 4 del examen sellado): las formas
       * inglesas del «¿cómo voy?» que callaban — la contraída
       * («how'm i doing»), la de primera persona pegada
       * («how I'm doing», en «give me a quick read on how I'm
       * doing») y la alternativa dicha entera («am I doing
       * good or bad this month?», con su gemela española
       * «¿voy bien o voy mal?»): la pregunta es la del estado,
       * y su lectura es la de la salud del mes con la queda
       * nombrada — no el ritmo a secas, que la nombra sin
       * decirla. */
      /how'?m i( doing| going)?/,
      /how i'?m (doing|going)/,
      /(am i|are we) doing (good|well|ok|okay) or (bad|poor|worse)/,
      /(am i|are we) doing (bad|poorly) or (good|well)/,
      /voy (bien|mal) o (voy )?(bien|mal)/,
      /voy (bien|mal) o (bien|mal)/,
      // ANEXO · PLURAL INCLUSIVO: «how are we doing with my
      // finances?» reads as its singular form, like the Spanish.
      /how are we doing (with|on)/,
      /how are we (with|on)/,
      /how do i stand\b/,
      /how('s| is) (the|my|this) month/,
      /how('s| is) my money/,
      /how are (my|the) finances/,
    ],
  },
];

/** Marcas de registro: palabras que delatan cómo habla el usuario. El
 * técnico se reconoce por su jerga; el coloquial, por la suya; todo lo
 * demás es llano. */
const TECHNICAL_MARKS = [
  "saldo disponible", "flujo", "liquidez", "proyeccion", "presupuesto mensual",
  "available balance", "cash flow", "liquidity", "projection", "monthly budget",
  // REGLA DE 50 DE SPEND (2026-12-03): quien pregunta si un gasto
  // «es viable» habla el registro técnico, y el veredicto del
  // delegado para ese registro ya existe («Viable: el cierre…»).
  "viable", "feasible", "factible",
];
const COLLOQUIAL_MARKS = [
  "me sobra", "sobra", "alcanza", "feria", "lana", "plata", "billete", "cuanto hay pa",
  "bucks", "cash", "spare", "left over",
];

export function registerOf(folded: string): Register {
  if (TECHNICAL_MARKS.some((m) => folded.includes(m))) return "tecnico";
  if (COLLOQUIAL_MARKS.some((m) => folded.includes(m))) return "coloquial";
  return "llano";
}

/**
 * Clasifica la pregunta y extrae sus datos. null = ninguna familia la
 * reconoce (silencio honesto: la caja lo dice y ofrece los chips).
 * El monto y el concepto salen del lector de frases de la casa sobre la
 * MISMA pregunta: «¿puedo gastar 200 en zapatos?» lee 200 y «zapatos».
 */
export function parseQuestion(raw: string, ctx: ParseCtx): ParsedQuestion | null {
  const folded = foldQ(raw);
  let intent: AskIntent | null = null;
  for (const fam of INTENT_FAMILIES) {
    if (fam.patterns.some((p) => p.test(folded))) { intent = fam.intent; break; }
  }
  if (!intent) return null;
  // REGLA DE 50 DE SPEND (2026-12-03): el chequeo es de ESTE mes
  // — su queda es la del mes en curso. Con el horizonte puesto en
  // el mes que viene, el delegado contestaba con la queda de este
  // mes sin nombrar el cambio de mes: una cifra verdadera de otro
  // mes. La forma con horizonte futuro no es el chequeo: no se
  // clasifica y la cascada sigue (a su silencio honesto).
  if (intent === "spend" && /(mes que viene|proximo mes|mes siguiente|next month)/.test(folded)) return null;
  // REGLA DE 50 DE HOW (2026-12-03): el «cómo voy a + infinitivo»
  // no es el «¿cómo voy?» — «¿cómo voy a pagar la renta?» y su
  // gemelo «how am I going to pay the rent?» preguntan por el
  // medio de un pago futuro, y el patrón desnudo «como voy» /
  // «how am i» los servía con el titular del mes. La
  // construcción de futuro con su infinitivo veta el intento;
  // el «¿cómo voy?» a secas sigue en casa.
  if (intent === "how" && (/(como voy a \w+(ar|er|ir)\b)/.test(folded) || /how am i going to/.test(folded))) return null;
  // REGLA DE 50 DE LEFT (2026-12-03): el mismo veto para la
  // queda — «¿cuánto me quedará el mes que viene?» recibía la
  // queda de ESTE mes como si fuera la del siguiente, que no
  // tiene líneas. La forma del año sí es de la familia (es
  // proyección con el supuesto dicho); el mes que viene, no.
  if (intent === "left" && /(mes que viene|proximo mes|mes siguiente|next month)/.test(folded)) return null;
  // REGLA DE 50 DE LEFT (2026-12-03): dos vetos más de la
  // misma familia — el pasado («¿cuánto me quedaba el mes
  // pasado?» recibía la queda de ESTE mes: la queda pasada es
  // de historia o de nadie, no del delegado) y el «queda por
  // pagar» («¿cuánto me queda por pagar?» es la deuda que
  // falta pagar, no la queda del mes: recibía los $530.01).
  if (intent === "left" && /(quedaba|quedaron|el mes pasado|last month|did i have left|was left)/.test(folded)) return null;
  if (intent === "left" && /(queda por (pagar|cobrar)|quedan por (pagar|cobrar)|left to pay)/.test(folded)) return null;
  // OLA 739 (clase 4, el par total→deudas): la queda MEDIDA
  // SOBRE UNA DEUDA no es la queda del mes — "the bank thing,
  // how much do I have left on it" casaba con la queda y el
  // delegado servía los $100 del mes como si fueran lo que
  // falta del préstamo. Con el referente de deuda nombrado
  // (el banco, el préstamo), el intento left calla: la cifra
  // vive en deudas, por el nombre del prestamista.
  if (intent === "left" && /(banco|bank|prestamo|loan)/.test(folded)) return null;
  // REGLA DE 50 DE LEFT (2026-12-03): el año NOMBRADO que no es
  // el corriente — «¿cuánto me queda para el año 2027?» recibía
  // la proyección del año en curso como si fuera la de 2027.
  // La proyección de la familia es del año que corre; un año
  // con número y otro número no se calcula con este libro.
  const namedYear = folded.match(/(?:ano|year) (20\d\d|19\d\d)|(?:para|for) (20\d\d|19\d\d)\b/);
  if (intent === "left" && namedYear && Number(namedYear[1] ?? namedYear[2]) !== Number(ctx.today.slice(0, 4))) return null;
  // REGLA DE 50 DE LEFT (2026-12-03): la tercera persona no es
  // el dueño — «how much does Carlos have left in his
  // account?» casaba con la queda por la alternación ancha
  // «how much … left» y el delegado servía la queda del dueño
  // como si fuera la de Carlos. El delegado solo sirve el
  // libro de quien pregunta: el marco «does <nombre> have» y
  // su gemelo «¿cuánto le queda…?» vetan los cinco intentos.
  if (/\bdoes [a-z]+ have\b/.test(folded) || /cuanto (le|les) (queda|tiene|falta|debe)/.test(folded)) return null;
  let amountMinor: number | null = null;
  let currency: Currency | null = null;
  let concept = "";
  let spendDay: number | null = null;
  if (intent === "spend") {
    /* ENMIENDA 18 (frente de la factibilidad, 2026-12-25): el
     * día nombrado del chequeo («puedo gastar 100 el dia 20»,
     * «puedo gastar $100 el 20», «on the 20th») se lee a su
     * campo y se retira del texto ANTES de leer la frase:
     * dentro de la frase, el día se comía el monto (la forma
     * caía en need-amount) o quedaba pegado al concepto y
     * nadie lo juzgaba. Con día, el chequeo resta solo lo
     * programado que vence hasta ese día. */
    let rawSpend = raw;
    const diaSpend = /(?:el\s+dia|dia)\s*(\d{1,2})\b/.exec(folded)
      ?? /\bon the\s+(\d{1,2})(?:st|nd|rd|th)\b/.exec(folded)
      ?? /\bel\s+(\d{1,2})\s*[?.]?\s*$/.exec(folded);
    if (diaSpend) {
      const dn = Number(diaSpend[1]);
      if (dn >= 1 && dn <= 31) {
        spendDay = dn;
        rawSpend = raw.replace(/(?:el\s+d[ií]a|d[ií]a)\s*\d{1,2}\b/i, " ")
          .replace(/\bon the\s+\d{1,2}(?:st|nd|rd|th)\b/i, " ")
          .replace(/\bel\s+\d{1,2}\s*([?.])?\s*$/i, " $1");
      }
    }
    const drafts = parsePhrase(rawSpend, ctx);
    const d = drafts[0];
    if (d) {
      amountMinor = d.amountMinor;
      currency = d.currency;
      concept = d.concept;
    }
  }
  const dayMatch = intent === "reach" ? folded.match(/(?:dia|day) (\d{1,2})/) : null;
  /* REGLA DE 50 DE REACH: el blanco completo de la caminata —
   * el mes nombrado junto al día, el ordinal inglés («the
   * 20th»), el día pelado tras «llego al», el día de semana y
   * la cifra-meta pelada. Cada forma nombra su blanco sin
   * tocar las demás: el día sigue siendo un número del mes y
   * el mes y la semana viajan en sus propios campos. */
  const MONTH_NUM_R: Record<string, number> = {
    enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8,
    septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
    january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8,
    september: 9, october: 10, november: 11, december: 12,
  };
  const WEEKDAY_NUM_R: Record<string, number> = {
    domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6,
    sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6,
  };
  /* OLA 731 (clase 4, el grupo del total): LA SOBRA CON MES
   * NOMBRADO ES LA QUEDA DE ESE MES — «¿cuánto me sobra de
   * octubre?» y «what's left over from October?» caían en la
   * resta de lo libre, que es otra cifra con otra casa, y sus
   * hermanas («¿qué me sobra…?», «what's still left of…?»)
   * callaban. Si el mes nombrado es el que corre, la forma es
   * de la queda; si es otro mes, el delegado no disfraza la
   * queda de este con el nombre de otro: no se clasifica. La
   * sobra a secas («¿cuánto me sobra?») sigue en free, su casa
   * asentada (FR-05). */
  if ((intent === "free" || intent === "left") && /(me sobra|sobra de|sobraria|left over|still left)/.test(folded)) {
    const m731 = folded.match(/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)\b/);
    if (m731) {
      if (MONTH_NUM_R[m731[1]] === Number(ctx.today.slice(5, 7))) intent = "left";
      else return null;
    }
  }
  let day: number | null = dayMatch ? Math.min(31, Math.max(1, Number(dayMatch[1]))) : null;
  if (intent === "spend" && spendDay !== null) day = spendDay;
  let month: number | null = null;
  let weekday: number | null = null;
  let goalMinor: number | null = null;
  let loosest = false;
  let tightFrame = false;
  if (intent === "reach") {
    const namedEs = folded.match(/(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\b/);
    const namedEn = folded.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december) (\d{1,2})\b/);
    if (namedEs) { day = Math.min(31, Math.max(1, Number(namedEs[1]))); month = MONTH_NUM_R[namedEs[2]] ?? null; }
    else if (namedEn) { day = Math.min(31, Math.max(1, Number(namedEn[2]))); month = MONTH_NUM_R[namedEn[1]] ?? null; }
    if (month === null) {
      const bareMonth = folded.match(/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)\b/);
      if (bareMonth) month = MONTH_NUM_R[bareMonth[1]] ?? null;
    }
    if (day === null) {
      const ord = folded.match(/\b(\d{1,2})(?:st|nd|rd|th)\b/);
      if (ord) day = Math.min(31, Math.max(1, Number(ord[1])));
    }
    if (day === null) {
      const bare = folded.match(/llego al (\d{1,2})\b/);
      if (bare) day = Math.min(31, Math.max(1, Number(bare[1])));
    }
    /* OLA 642: el día pelado de las formas de la calle — «la
     * hago hasta el 31», «llego bien al 15», «aguanto hasta el
     * 28»: el número tras su verbo es el blanco de la caminata,
     * como tras «llego al». */
    if (day === null) {
      const bare642 = folded.match(/(?:llego bien al|la hago hasta(?: el)?|aguanto hasta(?: el)?) (\d{1,2})\b/);
      if (bare642) day = Math.min(31, Math.max(1, Number(bare642[1])));
    }
    const wd = folded.match(/\b(domingo|lunes|martes|miercoles|jueves|viernes|sabado|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/);
    if (wd && day === null) weekday = WEEKDAY_NUM_R[wd[1]] ?? null;
    /* Navidad es un día nombrado con fecha propia (25 de
     * diciembre): entra como mes y día para que la caminata
     * declare su horizonte cuando queda fuera. */
    if (day === null && /\b(navidad|christmas)\b/.test(folded)) { day = 25; month = 12; }
    /* El fin de año es el 31 de diciembre con otro nombre:
     * sin esta lectura, el inglés caía al fin de mes y el
     * español a silencio, cuando el blanco es el mismo día
     * fuera del horizonte y su respuesta es la declaración
     * del horizonte. */
    if (day === null && /(fin de ano|fin del ano|end of the year)/.test(folded)) { day = 31; month = 12; }
    /* El día más holgado es el espejo del más apretado: la
     * caminata lo trae como su techo y la pregunta lo nombra
     * («¿cuál es mi día más flojo?», «loosest day»). */
    if (/(dia mas (flojo|holgado)|loosest day|easiest day|dia mas tranquilo)/.test(folded)) loosest = true;
    /* El marco superlativo del día («¿cuál es mi día más
     * apreado?») es la pregunta por el día extremo aunque la
     * letra del adjetivo caiga o se cambie en el camino: el
     * único «mi día más» del Camino, fuera del más holgado,
     * es el más apretado — la batería de mutaciones lo cerca. */
    if (!loosest && /(cual es mi dia|which is my day|what'?s my day)/.test(folded) && /\b(mas|most)\b/.test(folded)) tightFrame = true;
    /* OLA 642: el día extremo en las palabras de la calle —
     * «¿qué día voy a andar más corto (de plata)?», "which day
     * will I be shortest on cash?", "the shortest day": el
     * marco es el mismo superlativo del día aunque el verbo
     * viaje en medio y el adjetivo sea el de la calle. */
    if (!loosest && /((que|cual|q) dia|which day)\b[^?]{0,26}(mas (apretado|corto)|shortest|tightest|lowest)/.test(folded)) tightFrame = true;
    if (!loosest && /\b(shortest|tightest) day\b/.test(folded)) tightFrame = true;
    if (/\$|\bdolares\b|\bdollars\b/.test(folded)) {
      const d = parsePhrase(raw, ctx)[0];
      if (d && d.amountMinor != null && d.amountMinor > 0) goalMinor = d.amountMinor;
    }
  }
  /* REGLA DE 50 DE REACH: UNA LLEGADA SIN BLANCO NO ES EL
   * CAMINO — «do I reach the moon?», «do I reach the goal?»
   * casaban el verbo y el delegado contestaba el fin de mes
   * por defecto: una pregunta distinta con acento seguro. El
   * Camino exige su blanco (un día, un mes, una semana, una
   * cifra, su día extremo) o su forma de fin de mes; sin
   * ninguno de los dos, la frase no es de esta familia. */
  if (intent === "reach" && day === null && month === null && weekday === null && goalMinor === null && !loosest && !tightFrame
    && !/apretado|aprieta|tightest|shortest|peor dia|worst day|hardest day|mas corto/.test(folded)
    && !/(fin de mes|end of the month|end of the year|fin de ano|mes completo|through the month)/.test(folded)) {
    return null;
  }
  return {
    intent,
    register: registerOf(folded),
    amountMinor,
    currency,
    concept,
    year: intent === "left" && /\bano\b|\byear\b/.test(folded),
    day,
    month,
    weekday,
    goalMinor,
    loosest,
    negada: intent === "spend" && SPEND_NEGADA.some((re) => re.test(folded)),
    tightest: intent === "reach" && (/apretado|aprieta|tightest|peor dia|worst day|hardest day/.test(folded) || tightFrame),
  };
}

/** Los chips de la caja: las preguntas que el Asesor SÍ sabe, empezando
 * por las de Oscar (mapa F8). Enseñan la función sin manual. */
export function askChips(lang: "es" | "en"): string[] {
  return lang === "en"
    ? ["Can I spend $100 on shoes?", "How much can I take out without touching my savings?", "How much do I have left for the month?", "How am I doing?"]
    : ["¿Puedo gastar $100 en zapatos?", "¿Cuánto puedo sacar sin tocar mis ahorros?", "¿Cuánto me queda para el mes?", "¿Cómo voy?"];
}
