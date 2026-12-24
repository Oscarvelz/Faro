/* LA LIBRETA · EL ESTADO DE SESIÓN DEL HILO (Fase 4, Plan
 * HILO v3, contrato de la Fase 3). Una sola representación
 * intermedia para todo el eje: el Acto v1. La libreta son
 * dos ranuras de esa forma — la pila de actos ejecutados y
 * el borrador pendiente — más la pregunta pendiente de la
 * clase partida. Solo lectura: este módulo nunca escribe el
 * libro; el asentamiento vive en la ruta de la casa y aquí
 * solo se lee lo que la sesión ya asentó.
 *
 * Reglas que viven aquí (del orden de la Fase 4):
 *  - ningún monto se hereda si operación y entidad no
 *    coinciden;
 *  - un turno solo es transparente cuando el borrador
 *    pendiente está vacío;
 *  - la libreta no hereda a través de un turno con contenido
 *    que quedó sin respuesta;
 *  - una sola ley de edad: la pieza muere por pregunta
 *    completa nueva, por tiempo (frontera de sesión de 30
 *    minutos sin turno) o por cierre de sesión. */

export interface ActoV1 {
  version: 1;
  operacion: "prestar" | "remesar" | "gastar" | "recibir" | "vender" | "pagar" | "otro";
  familia: string;
  cuenta?: string;
  categoria?: string;
  periodo?: { dia: string };
  moneda: "USD" | "NIO";
  monto?: { valor: number; rol: "saldo" | "pago" | "cuota" | "limite" | "acumulado" | "principal" };
  persona?: string;
  personaTexto?: string;
  devolucion?: boolean;
  texto: string;
}

export interface SesionHilo {
  version: 1;
  actos: ActoV1[];
  borrador: ActoV1 | null;
  preguntaPendiente: string | null;
  ultimoTurnoEn: string | null;
}

export function sesionVacia(): SesionHilo {
  return { version: 1, actos: [], borrador: null, preguntaPendiente: null, ultimoTurnoEn: null };
}

const FRONTERA_MIN = 30;

function plegar(t: string): string {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[¿?¡!.,;:]/g, " ").replace(/\s+/g, " ").trim();
}

const DIAS_SEMANA = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "hoy", "today", "ayer", "yesterday"];

function diaEn(f: string): string | undefined {
  for (const d of DIAS_SEMANA) if (new RegExp(`\\b${d}\\b`).test(f)) return d;
  return undefined;
}

function montoEn(f: string): number | undefined {
  /* Cerca del Corredor (cierre de la Fase 4): ningún número
   * de día o de fecha se lee como monto del acto. Se
   * retiran las formas de fecha antes de buscar la cifra:
   * «el dia 15», «day 3», «on the 5th», «el 15 de
   * noviembre». */
  const sinFecha = f
    .replace(/\b(el dia|dia|day|on the|the)\s+\d{1,2}(st|nd|rd|th)?\b/g, " ")
    .replace(/\b\d{1,2}\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/g, " ");
  const m = sinFecha.match(/\$?\s*(\d[\d.,]*)\s*(dolares|dollars|pesos)?/);
  if (!m) return undefined;
  const v = Number(m[1].replace(/,/g, ""));
  return Number.isFinite(v) && v > 0 ? v : undefined;
}

const PERSONAS_CLAVE: Record<string, string> = {
  hermano: "hermano", hermana: "hermana", mama: "mama", madre: "mama", papa: "padre", padre: "padre",
  primo: "primo", prima: "prima", cunado: "cunado", cunada: "cunada", sobrino: "sobrino", sobrina: "sobrina",
  abuela: "abuela", abuelo: "abuelo", companero: "companero", amigo: "amigo", amiga: "amiga", hijo: "hijo", hija: "hija",
  brother: "hermano", sister: "hermana", mom: "mama", cousin: "primo",
};

function personaEn(f: string): { clave: string; texto: string } | undefined {
  /* El sujeto posesivo que abre el dictado: «mi hermano me
   * devolvio…» nombra a la persona sin preposición. */
  const sujeto = f.match(/^(?:oye\s+)?(?:mi|my)\s+([a-z]+)\b/);
  if (sujeto && PERSONAS_CLAVE[sujeto[1]]) return { clave: PERSONAS_CLAVE[sujeto[1]], texto: sujeto[1] };
  /* El posesivo en cualquier parte: «lent my sister 800»
   * nombra a la persona sin preposición ni apertura. */
  const posesivo = f.match(/\b(?:mi|my)\s+([a-z]+)\b/);
  if (posesivo && PERSONAS_CLAVE[posesivo[1]]) return { clave: PERSONAS_CLAVE[posesivo[1]], texto: posesivo[1] };
  const m = f.match(/\b(?:a|de|para|to|from)\s+(?:mi\s+|my\s+)?([a-z]+)(?:\s+([a-z]+))?/);
  if (!m) return undefined;
  const clave = PERSONAS_CLAVE[m[1]];
  if (!clave) return undefined;
  const texto = m[2] && !DIAS_SEMANA.includes(m[2]) && !/^(el|la|los|las|on|in|at|the|a|an|from|to|of)$/.test(m[2]) ? `${m[1]} ${m[2]}` : m[1];
  return { clave, texto };
}

/* El dictado se lee en Acto v1 o no se lee: las formas son
 * las del dictado asentado (pasado, con su cifra o su
 * concepto), nunca preguntas. */
export function actoDelDictado(raw: string): ActoV1 | null {
  const f = plegar(raw);
  if (/\?/.test(raw) || /^(cuanto|cuando|cual|como|hay|tengo|puedo|what|how|when|which|did|do|is|are)\b/.test(f)) return null;
  /* Una pregunta no se vuelve acto por llevar el verbo en
   * pasado: «on the 5000 loan how much have i paid so far»
   * trae «paid» y es pregunta entera (espécimen C2429 del
   * cierre del Corredor). Y un fragmento de pregunta
   * («el dia 15 en q gaste», C3580) tampoco es dictado. */
  if (/\b(how much|how many|cuanto|cuanta|cuantos|cuando|cual|en q|en que)\b/.test(f)) return null;
  const monto = montoEn(f);
  const dia = diaEn(f);
  const persona = personaEn(f);
  const base: ActoV1 = { version: 1, operacion: "otro", familia: "historia", moneda: /\bpesos\b/.test(f) ? "NIO" : "USD", texto: raw.trim() };
  if (dia) base.periodo = { dia };
  if (persona) { base.persona = persona.clave; base.personaTexto = persona.texto; }

  if (/\b(le preste|preste|le di|le preste|i lent|lent)\b/.test(f) && monto) {
    return { ...base, operacion: "prestar", familia: "deudas", monto: { valor: monto, rol: "principal" } };
  }
  if (/\b(me devolvio|me regreso|me pago|paid me back|gave me back)\b/.test(f) && monto) {
    return { ...base, operacion: "recibir", familia: "deudas", monto: { valor: monto, rol: "pago" }, devolucion: true };
  }
  if (/\b(le mande|mande|envie|le envie|i sent|sent)\b/.test(f) && monto) {
    return { ...base, operacion: "remesar", familia: "historia", monto: { valor: monto, rol: "pago" } };
  }
  if (/\b(recibi|me llego|me dieron|me depositaron|i got|i received|received)\b/.test(f) && monto) {
    return { ...base, operacion: "recibir", familia: "historia", monto: { valor: monto, rol: "pago" } };
  }
  if (/\b(vendi|sold)\b/.test(f) && monto) {
    return { ...base, operacion: "vender", familia: "historia", monto: { valor: monto, rol: "pago" } };
  }
  if (/\b(gaste|gasté|i spent|spent)\b/.test(f)) {
    return { ...base, operacion: "gastar", familia: "historia", ...(monto ? { monto: { valor: monto, rol: "pago" as const } } : {}) };
  }
  if (/\b(pague|pagué|i paid|paid)\b/.test(f)) {
    return { ...base, operacion: "pagar", familia: "historia", ...(monto ? { monto: { valor: monto, rol: "pago" as const } } : {}) };
  }
  return null;
}

/* ¿El turno es una pregunta completa por sí sola? Lleva su
 * forma interrogativa y su objeto; no arranca con los
 * marcadores de continuación ni es un fragmento corto. */
const MARCA_CONTINUACION = /^(y|and|pero|but|also|tambien|entonces|then)\b/;
export function esPreguntaCompleta(raw: string): boolean {
  const f = plegar(raw);
  if (MARCA_CONTINUACION.test(f)) return false;
  if (actoDelDictado(raw)) return false;
  const palabras = f.split(" ").filter(Boolean).length;
  if (palabras < 3) return false;
  return /^(cuanto|cuantos|cuando|cual|cuales|como|cuanta|que|hay|tengo|puedo|debo|what|how|when|which|who|did|do|does|is|are|can)\b/.test(f) || /\?$/.test(raw.trim());
}

export function esFragmento(raw: string): boolean {
  const f = plegar(raw);
  if (actoDelDictado(raw)) return false;
  if (esPreguntaCompleta(raw)) return false;
  const palabras = f.split(" ").filter(Boolean).length;
  return palabras <= 6;
}

export function esCancelacion(raw: string): boolean {
  return /\b(olvidalo|olvida eso|forget it|never mind|cancel|cancela|dejalo)\b/.test(plegar(raw));
}

/* Aplicar un turno a la sesión: la ley de edad, la
 * promoción del borrador (el acto dictado se asienta en la
 * pila cuando la persona sigue adelante: para leer, el acto
 * está; escribir el libro sigue siendo de la casa) y la
 * pregunta pendiente que se guarda o se completa. */
/* La ley de edad se aplica TAMBIÉN al preguntar, antes de
 * que el motor lea la sesión: la muerte por tiempo no puede
 * esperar a aplicarTurno (que corre tras la respuesta),
 * porque la primera pregunta tras un silencio largo se
 * serviría del acto una vez con la sesión aún no cruzada.
 * Orden del cableado: alPreguntar antes de preguntar,
 * aplicarTurno después de responder. */
export function alPreguntar(s: SesionHilo, ahoraIso: string): SesionHilo {
  if (!s.ultimoTurnoEn) return s;
  const gap = (Date.parse(ahoraIso) - Date.parse(s.ultimoTurnoEn)) / 60000;
  return Number.isFinite(gap) && gap > FRONTERA_MIN ? sesionVacia() : s;
}

export function aplicarTurno(s: SesionHilo, raw: string, ahoraIso: string, opts?: { respondido?: boolean }): SesionHilo {
  const out: SesionHilo = { version: 1, actos: [...s.actos], borrador: s.borrador, preguntaPendiente: s.preguntaPendiente, ultimoTurnoEn: ahoraIso };
  if (s.ultimoTurnoEn) {
    const gap = (Date.parse(ahoraIso) - Date.parse(s.ultimoTurnoEn)) / 60000;
    if (Number.isFinite(gap) && gap > FRONTERA_MIN) return aplicarTurno(sesionVacia(), raw, ahoraIso, opts);
  }
  if (esCancelacion(raw)) { out.borrador = null; out.preguntaPendiente = null; return out; }
  const acto = actoDelDictado(raw);
  if (acto) {
    if (out.borrador) out.actos.push(out.borrador);
    out.borrador = acto;
    out.preguntaPendiente = null;
    return out;
  }
  /* Todo turno que no es acto promueve el borrador a la
   * pila: la persona siguió adelante y el acto queda como
   * referente de lectura de la cadena. */
  if (out.borrador) { out.actos.push(out.borrador); out.borrador = null; }
  if (out.preguntaPendiente) {
    /* La cola llegó: la pendiente se completa y se suelta. */
    out.preguntaPendiente = null;
    return out;
  }
  /* La pendiente solo nace de un fragmento que quedó SIN
   * respuesta: un fragmento que la cascada respondió era
   * una pregunta servida, no una pregunta partida. */
  if (esFragmento(raw) && opts?.respondido === false) out.preguntaPendiente = raw.trim();
  return out;
}

/* El referente por defecto: el acto más reciente cuya
 * operación y entidad casan con la pregunta. Si la pregunta
 * nombra persona, manda la persona; si no, el último acto
 * con la ranura que la pregunta pide. */
export function actoReferente(s: SesionHilo, preguntaRaw: string): ActoV1 | null {
  const f = plegar(preguntaRaw);
  /* El borrador cuenta como el acto más reciente: la
   * pregunta llega antes de que el turno siguiente lo
   * promueva a la pila. */
  const pila = [...s.actos, ...(s.borrador ? [s.borrador] : [])].reverse();
  const persona = personaEn(f);
  if (persona) {
    const de = pila.find((a) => a.persona === persona.clave);
    if (de) return de;
  }
  if (/\b(devolvio|devolvieron|devuelto|regreso|paid back|falta|faltan|queda|quedan)\b/.test(f)) {
    return pila.find((a) => a.operacion === "prestar") ?? null;
  }
  return pila[0] ?? null;
}

function dinero(v: number): string {
  return `$${v.toLocaleString("en-US")}`;
}

function ecoDe(acto: ActoV1, lang: "es" | "en"): string {
  const dia = acto.periodo?.dia ? (lang === "es" ? ` del ${acto.periodo.dia}` : ` from ${acto.periodo.dia}`) : "";
  const persona = acto.personaTexto ? (lang === "es" ? ` a tu ${acto.personaTexto}` : ` to your ${acto.personaTexto}`) : "";
  const op = lang === "es"
    ? { prestar: "Del préstamo", remesar: "Del envío", gastar: "Del gasto", recibir: "De lo recibido", vender: "De la venta", pagar: "Del pago", otro: "Del turno" }[acto.operacion]
    : { prestar: "From the loan", remesar: "From the remittance", gastar: "From the expense", recibir: "From what you received", vender: "From the sale", pagar: "From the payment", otro: "From that turn" }[acto.operacion];
  return `${op}${persona}${dia}`;
}

/* Responder sobre el acto: solo las ranuras que el acto (y
 * la pila, para las devoluciones) trae de verdad. Lo que no
 * está, no se sirve: la función devuelve null y la cadena
 * sigue su curso. El eco va en la primera línea, en texto
 * plano, como manda el contrato. */
export function responderDelActo(s: SesionHilo, preguntaRaw: string, lang: "es" | "en"): { verdict: string; familia: string } | null {
  const f = plegar(preguntaRaw);
  const acto = actoReferente(s, preguntaRaw);
  if (!acto) return null;
  const eco = ecoDe(acto, lang);
  const es = lang === "es";
  /* El pronombre inglés sigue a la persona del acto
   * (defecto nombrado en el cierre del Corredor sobre
   * C4931: «lent my sister 800» recibía «he»). */
  const pron = acto.persona && ["hermana", "mama", "prima", "cunada", "sobrina", "abuela", "amiga", "hija"].includes(acto.persona) ? "she" : "he";
  /* Las devoluciones se suman de la pila, del mismo
   * referente: actos de devolución de la misma persona. */
  if (/\b(devolvio|devolvieron|devuelto|regreso|paid back)\b/.test(f) && acto.operacion === "prestar" && acto.monto) {
    const devs = [...s.actos, ...(s.borrador ? [s.borrador] : [])].filter((a) => a.devolucion && a.persona === acto.persona);
    const total = devs.reduce((acc, a) => acc + (a.monto?.valor ?? 0), 0);
    if (/\b(todo|todos|all|everything|completo)\b/.test(f) || /\bya\b/.test(f)) {
      const falta = acto.monto.valor - total;
      if (falta <= 0) return { familia: "deudas", verdict: es ? `${eco}: te devolvió todo, ${dinero(acto.monto.valor)}.` : `${eco}: ${pron} paid it all back, ${dinero(acto.monto.valor)}.` };
      if (total === 0) return { familia: "deudas", verdict: es ? `${eco}: todavía no te ha devuelto nada; el préstamo fue de ${dinero(acto.monto.valor)}.` : `${eco}: ${pron} has not paid anything back yet; the loan was ${dinero(acto.monto.valor)}.` };
      return { familia: "deudas", verdict: es ? `${eco}: todavía no todo; te ha devuelto ${dinero(total)} de ${dinero(acto.monto.valor)}.` : `${eco}: not all yet; ${pron} has paid back ${dinero(total)} of ${dinero(acto.monto.valor)}.` };
    }
    return { familia: "deudas", verdict: total === 0
      ? (es ? `${eco}: todavía no te ha devuelto nada; el préstamo fue de ${dinero(acto.monto.valor)}.` : `${eco}: ${pron} has not paid anything back yet; the loan was ${dinero(acto.monto.valor)}.`)
      : (es ? `${eco}: te ha devuelto ${dinero(total)} de ${dinero(acto.monto.valor)}.` : `${eco}: ${pron} has paid back ${dinero(total)} of ${dinero(acto.monto.valor)}.`) };
  }
  if (/\b(cuando|when)\b/.test(f) && acto.periodo?.dia) {
    return { familia: acto.familia, verdict: es ? `${eco}: fue el ${acto.periodo.dia}.` : `${eco}: it was on ${acto.periodo.dia}.` };
  }
  /* Cercas del cierre del Corredor (Fase 4). El saldo
   * previo («cuánto me quedaba antes de eso», «how much
   * did i have before that») nunca se sirve: la libreta
   * no lleva saldo corrido. */
  if (/\b(antes de|before that|before this|quedaba antes|tenia antes|did i have before)\b/.test(f)) return null;
  /* El resto debido: ningún monto de pago se sirve como
   * resto. Solo se sirve cuando el resto se puede
   * computar de los actos: un préstamo dictado del mismo
   * referente menos sus devoluciones y pagos dictados.
   * Sin el total del préstamo en el acto, la pieza cede
   * y la falta honesta de la base responde. */
  if (/\b(todavia|aun|still|owe|owed|owing|debo|debe|quedan|falta|faltan|left|remaining)\b/.test(f) || /\bcuanto queda\b/.test(f)) {
    const pila = [...s.actos, ...(s.borrador ? [s.borrador] : [])];
    const prestamo = acto.persona ? pila.find((a) => a.operacion === "prestar" && a.persona === acto.persona && a.monto) : undefined;
    if (!prestamo?.monto) return null;
    const pagado = pila.filter((a) => (a.devolucion || a.operacion === "pagar") && a.persona === acto.persona).reduce((acc, a) => acc + (a.monto?.valor ?? 0), 0);
    const resto = prestamo.monto.valor - pagado;
    if (resto < 0) return null;
    const ecoP = ecoDe(prestamo, lang);
    return { familia: "deudas", verdict: es ? `${ecoP}: todavía debe ${dinero(resto)} de ${dinero(prestamo.monto.valor)}.` : `${ecoP}: ${dinero(resto)} is still owed of ${dinero(prestamo.monto.valor)}.` };
  }
  if (/\b(cuanto|cuanta|how much)\b/.test(f) && acto.monto) {
    /* La conversión de moneda no se inventa: si la
     * pregunta pide otra moneda que la del acto, se sirve
     * el monto con su moneda nombrada y se dice que el
     * cambio no se tiene (parciales C4229 y C4596). */
    const pidePesos = /\b(pesos|cordobas|nio)\b/.test(f);
    const pideDolares = /\b(dolares|dollars|usd)\b/.test(f);
    if (pidePesos && acto.moneda === "USD") return { familia: acto.familia, verdict: es ? `${eco}: fueron ${dinero(acto.monto.valor)} dólares; el cambio a pesos no lo tengo.` : `${eco}: it was ${dinero(acto.monto.valor)} dollars; I don't have the exchange to pesos.` };
    if (pideDolares && acto.moneda !== "USD") return { familia: acto.familia, verdict: es ? `${eco}: fueron ${acto.monto.valor} pesos; el cambio a dólares no lo tengo.` : `${eco}: it was ${acto.monto.valor} pesos; I don't have the exchange to dollars.` };
    return { familia: acto.familia, verdict: es ? `${eco}: fueron ${dinero(acto.monto.valor)}.` : `${eco}: it was ${dinero(acto.monto.valor)}.` };
  }
  return null;
}

/* La pregunta partida: el fragmento guardado y su cola se
 * juntan en la pregunta completa que se pregunta de nuevo,
 * por sí sola. */
export function completarPregunta(fragmento: string, cola: string): string {
  const f = fragmento.trim().replace(/[?¿]+$/, "");
  const c = cola.trim();
  return `${f} ${c}`.replace(/\s+/g, " ").trim();
}
