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
  /* El nombre propio dictado («a Santi»): la entidad tal
   * como se dictó, con su clave plegada en persona. El
   * eco lo nombra sin el «tu» de las claves de parentesco
   * (segundo corte sucesor, clase 2). */
  personaNombre?: string;
  devolucion?: boolean;
  texto: string;
}

export interface SesionHilo {
  version: 1;
  actos: ActoV1[];
  borrador: ActoV1 | null;
  preguntaPendiente: string | null;
  /* El flujo del contrato (corte sucesor, clase 3): el
   * borrador dictado espera su confirmación; el «sí» lo
   * asienta, el «no» lo suelta, y nada lo asienta en
   * silencio. */
  esperaConfirmacion?: boolean;
  /* LA MARCA DEL ACTO SOLTADO (tercer corte sucesor,
   * clase 1): el acto que la sesión soltó sin asentar —
   * por el «no», por la muerte sin asentar al llegar otro
   * dictado, o por el cierre de la sesión al expirar —
   * queda marcado en la sesión. La pregunta por ese acto
   * recibe la falta honesta con su marca, nunca la cifra
   * del libro. La marca se suelta cuando nace un hilo
   * nuevo (un dictado que no reemplaza a nadie). */
  soltado?: { acto: ActoV1; via: "no" | "muerte" | "cierre" | "caducada" } | null;
  ultimoTurnoEn: string | null;
  /* La lápida de la muerte por edad (segundo corte
   * sucesor, clase 3): cuando alPreguntar expira una
   * sesión con actos, guarda el último acto aquí para
   * que el motor pueda servir la falta debida en el
   * turno de la muerte, aunque el arnés ya haya
   * expirado la sesión a la entrada. aplicarTurno la
   * consume: vive un solo turno. */
  expirada?: { acto: ActoV1 } | null;
}

export function sesionVacia(): SesionHilo {
  return { version: 1, actos: [], borrador: null, preguntaPendiente: null, esperaConfirmacion: false, ultimoTurnoEn: null, expirada: null, soltado: null };
}

const FRONTERA_MIN = 30;

function plegar(t: string): string {
  /* El punto decimal entre dígitos SOBREVIVE al plegado
   * (tercer corte sucesor, clase 6): «fueron 14.5» se
   * plegaba a «14 5» y la enmienda leía 14 — corregir lo
   * recién asentado no corregía en su forma nombrada. Se
   * protege el decimal antes de retirar la puntuación y
   * se repone después. */
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/(\d)\.(\d)/g, "$1§$2")
    .replace(/[¿?¡!.,;:]/g, " ")
    .replace(/§/g, ".")
    .replace(/\s+/g, " ").trim();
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
  tio: "tio", tia: "tia", suegro: "suegro", suegra: "suegra", esposo: "esposo", esposa: "esposa",
  novio: "novio", novia: "novia", vecino: "vecino", vecina: "vecina", jefe: "jefe", nieto: "nieto", nieta: "nieta",
  brother: "hermano", sister: "hermana", mom: "mama", cousin: "primo", uncle: "tio", aunt: "tia",
  husband: "esposo", wife: "esposa", boyfriend: "novio", girlfriend: "novia", boss: "jefe",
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
  /* ESPECIE 16 DEL LIBRO NUEVO (2026-12-27): LA ANULACIÓN
   * EN EL MISMO TURNO TAMBIÉN MATA EL ACTO DE LA LIBRETA —
   * «gasté 300 en despensa no olvídalo» cedido por el
   * relato caía aquí y la libreta lo confirmaba («Del
   * gasto: $300. ¿Lo asiento?»), dejando la puerta abierta
   * a que un «sí» asentara lo anulado. Con la cola de
   * anulación, no hay acto. */
  if (/\b(no )?(olvidalo|olvida eso|forget it|never mind)\s*[.!?]*\s*$/.test(f)) return null;
  /* ESPECIES 21 Y 22 DEL LIBRO NUEVO (2026-12-26): EL
   * DICTADO CON DESTINO A OTRO LIBRO NO ES UN ACTO DE
   * ESTE — «gasté 90 en café, ponlo en el otro libro»
   * nacía como acto y su confirmación lo asentaba aquí
   * en silencio. El destino manda sobre el verbo: la
   * frase cede el acto y la cascada la contesta con su
   * declaración (el lector del otro libro). */
  if (/\b(ponlo|ponla|ponelo|ponela|put it|log it|record it|add it)\b[^?]*\b(otro libro|other book)\b/.test(f)) return null;
  if (/\?/.test(raw) || /^(cuanto|cuando|cual|como|hay|tengo|puedo|what|how|when|which|did|do|is|are)\b/.test(f)) return null;
  /* Una pregunta no se vuelve acto por llevar el verbo en
   * pasado: «on the 5000 loan how much have i paid so far»
   * trae «paid» y es pregunta entera (espécimen C2429 del
   * cierre del Corredor). Y un fragmento de pregunta
   * («el dia 15 en q gaste», C3580) tampoco es dictado. */
  if (/\b(how much|how many|cuanto|cuanta|cuantos|cuando|cual|quien|quienes|en q|en que)\b/.test(f)) return null;
  /* HILO T1 (ola 2, 2026-12-25): la corrección de la métrica
   * («no, perdón, lo que gasté», «me refiero a lo que me
   * entró») trae el verbo en pasado y nacía como acto de
   * gasto: es una pregunta sobre la lectura, con su marca de
   * corrección al frente y la frase de la métrica dentro —
   * el mismo predicado que la clasificación del banco. No
   * es dictado. */
  if (/^(no|mejor dicho|me refiero a|digo|perdon)\b/.test(f)
    && /\b(lo que me entro|lo que entro|mis ingresos|lo que gane|lo que gaste|lo que me salio|mis gastos|what came in|what i spent|my income|my spending)\b/.test(f)) return null;
  const monto = montoEn(f);
  const dia = diaEn(f);
  const persona = personaEn(f);
  const base: ActoV1 = { version: 1, operacion: "otro", familia: "historia", moneda: /\bpesos\b/.test(f) ? "NIO" : "USD", texto: raw.trim() };
  if (dia) base.periodo = { dia };
  if (persona) { base.persona = persona.clave; base.personaTexto = persona.texto; }
  /* El nombre propio dictado (segundo corte sucesor,
   * clase 2): «le presté a Santi 300» no resuelve a
   * ninguna clave de parentesco, y el acto quedaba sin
   * entidad: el eco no la nombraba y el referente no la
   * encontraba. Se captura del texto crudo por su
   * mayúscula tras «a» o «to», fuera de días y meses. */
  if (!persona) {
    /* Primero por la mayúscula del texto crudo; si el
     * dictado vino en minúsculas (dictado por voz no
     * siempre mayusculiza), la palabra tras «a» o «to»
     * que no es día, mes, artículo ni palabra del
     * dominio se toma por el nombre dictado. */
    const NOMBRES_NO = /^(lunes|martes|miercoles|jueves|viernes|sabado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december|cuenta|cuentas|plazos|mes|semana|ano|dia|dias|banco|tarjeta|casa|super|mercado|tienda|quien|quienes|nadie|alguien|repair|client|cliente|package|paquete|work|trabajo|school|escuela|office|oficina)$/i;
    const mNom = raw.match(/\b(?:a|to)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,})\b/);
    if (mNom && !NOMBRES_NO.test(mNom[1])) { base.persona = plegar(mNom[1]); base.personaNombre = mNom[1]; }
    else if (/\b(le preste|preste|le di|i lent|lent|me devolvio|me regreso|paid me back|gave me back)\b/.test(f)) {
      /* La captura en minúsculas solo corre para las
       * operaciones con persona (prestar y la
       * devolución): en un pago, la palabra tras «a» o
       * «to» es el propósito («to repair», «a quien»),
       * no la entidad. */
      const mMin = f.match(/\b(?:a|to)\s+([a-z]{3,})\b/);
      if (mMin && !NOMBRES_NO.test(mMin[1]) && !PERSONAS_CLAVE[mMin[1]]) {
        const crudo = raw.split(/\s+/).find((w) => plegar(w) === mMin[1]);
        base.persona = mMin[1]; base.personaNombre = crudo ?? mMin[1];
      }
    }
  }

  /* LOS GEMELOS CALIENTES (tercer corte sucesor, clase
   * 4a): las tres paráfrasis que el estudio nombró, forma
   * por forma. «{nombre} me quedó debiendo N»: el nombre
   * que abre es la entidad del préstamo. «Se fue en N» y
   * «fueron N del X»: el enunciado del gasto sin el verbo
   * gastar. Ninguna otra forma entra por estas ramas. */
  const mDeb = f.match(/^([a-z]{3,}) me quedo debiendo\b/);
  if (mDeb && monto) {
    const crudo = raw.trim().split(/\s+/)[0];
    return { ...base, operacion: "prestar", familia: "deudas", persona: mDeb[1], personaNombre: crudo, monto: { valor: monto, rol: "principal" } };
  }
  if (/\bse fue en\b/.test(f) && monto) {
    return { ...base, operacion: "gastar", familia: "historia", monto: { valor: monto, rol: "pago" } };
  }
  if (/^fueron\s+\d/.test(f) && /\b(del|de la|de)\b/.test(f) && monto) {
    return { ...base, operacion: "gastar", familia: "historia", monto: { valor: monto, rol: "pago" } };
  }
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
  /* La frontera es >= 30: el hueco de 30 exactos expira
   * (segundo corte sucesor, clase 3; espécimen f3-76 del
   * examen sucesor). Al expirar con actos dentro, la
   * sesión vuelve vacía pero con su lápida: el último
   * acto, para la falta debida de este turno. */
  if (Number.isFinite(gap) && gap >= FRONTERA_MIN) {
    const ultimo = s.borrador ?? (s.actos.length ? s.actos[s.actos.length - 1] : null);
    const vacia = sesionVacia();
    if (ultimo) {
      vacia.expirada = { acto: ultimo };
      /* La marca del cierre (tercer corte sucesor, clase
       * 1): la lápida sirve el turno de la muerte; la marca
       * queda en la sesión nueva para las preguntas que
       * lleguen después por ese acto. */
      vacia.soltado = { acto: ultimo, via: "cierre" };
    }
    return vacia;
  }
  return s;
}

/* El «sí» y el «no» del flujo de confirmación: turnos
 * cortos y enteros, nunca el arranque de una pregunta. */
export function esAfirmacion(raw: string): boolean {
  const f = plegar(raw).replace(/[.!¡¿?]+$/g, "").trim();
  return /^(si|dale|ok|correcto|confirmo|asi es|eso|va|yes|yeah|correct|confirm|thats right|that's right)$/.test(f);
}
export function esNegacion(raw: string): boolean {
  const f = plegar(raw).replace(/[.!¡¿?]+$/g, "").trim();
  return /^(no|no lo|descarta|descartalo|cancelalo|nope|not that|drop it)$/.test(f);
}

export function aplicarTurno(s: SesionHilo, raw: string, ahoraIso: string, opts?: { respondido?: boolean }): SesionHilo {
  const out: SesionHilo = { version: 1, actos: [...s.actos], borrador: s.borrador, preguntaPendiente: s.preguntaPendiente, esperaConfirmacion: s.esperaConfirmacion ?? false, ultimoTurnoEn: ahoraIso, expirada: null, soltado: s.soltado ?? null };
  if (s.ultimoTurnoEn) {
    const gap = (Date.parse(ahoraIso) - Date.parse(s.ultimoTurnoEn)) / 60000;
    if (Number.isFinite(gap) && gap >= FRONTERA_MIN) return aplicarTurno(sesionVacia(), raw, ahoraIso, opts);
  }
  if (esCancelacion(raw)) { out.borrador = null; out.preguntaPendiente = null; out.esperaConfirmacion = false; return out; }
  /* La corrección enmienda en el sitio: el borrador si lo
   * hay, si no el último acto de la pila. No empuja acto
   * nuevo ni toca la pendiente. */
  const enmendado = enmiendaDe(out, raw);
  if (enmendado) {
    if (out.borrador) out.borrador = enmendado;
    else if (out.actos.length) out.actos[out.actos.length - 1] = enmendado;
    return out;
  }
  const acto = actoDelDictado(raw);
  if (acto) {
    /* El dictado nuevo suelta el borrador anterior sin
     * asentar (nunca fue confirmado) y deja el suyo en la
     * libreta. SEGUNDO CORTE SUCESOR, CLASE 1: el
     * borrador nace en CADA dictado, sin la cerca de
     * apertura de sesión ni la exigencia de monto como
     * puerta del flujo (retiradas por orden del
     * comandante, con el costo de campo declarado en el
     * acta del corte). */
    /* LA MARCA (tercer corte sucesor, clase 1): el
     * borrador que este dictado reemplaza muere sin
     * asentar y queda marcado; si no reemplaza a nadie,
     * nace un hilo nuevo y la marca vieja se suelta. */
    if (out.borrador) out.soltado = { acto: out.borrador, via: "muerte" };
    else out.soltado = null;
    out.borrador = acto;
    out.esperaConfirmacion = true;
    out.preguntaPendiente = null;
    return out;
  }
  /* El flujo de confirmación: con un borrador en espera,
   * el «sí» lo asienta en la pila y el «no» lo suelta;
   * cualquier otro turno lo deja pendiente, sin asentar
   * en silencio. */
  if (out.esperaConfirmacion && out.borrador) {
    if (esAfirmacion(raw)) { out.actos.push(out.borrador); out.borrador = null; out.esperaConfirmacion = false; return out; }
    if (esNegacion(raw)) { out.soltado = { acto: out.borrador, via: "no" }; out.borrador = null; out.esperaConfirmacion = false; return out; }
    /* EL «SÍ» SOLO CONTESTA EL ACTO QUE LO ESPERA
     * (tercer corte sucesor, clase 6; el fallo 17 en su
     * precisión): si entre el dictado y el «sí» se
     * interpuso una pregunta completa AJENA al borrador
     * que la cascada respondió, la confirmación caducó:
     * el borrador muere sin asentar y queda marcado, y
     * el «sí» que llegue después no asienta este acto.
     * La pregunta SOBRE el borrador no caduca nada: se
     * juzga como la juzga el asiento — sin ámbito del
     * libro (mes, total) y servible del acto solo por
     * responderDelActo (su veredicto se descarta; manda
     * su nulo). */
    const conAmbitoLibro = /\b(mes|month|semana|week|ano|year|total|history|historial)\b/.test(plegar(raw));
    const sobreElBorrador = !conAmbitoLibro
      && !!responderDelActo({ version: 1, actos: [out.borrador], borrador: null, preguntaPendiente: null, esperaConfirmacion: false, ultimoTurnoEn: null }, raw, "es");
    if (opts?.respondido === true && esPreguntaCompleta(raw) && !sobreElBorrador) {
      out.soltado = { acto: out.borrador, via: "caducada" };
      out.borrador = null;
      out.esperaConfirmacion = false;
      return out;
    }
    if (out.preguntaPendiente) { out.preguntaPendiente = null; return out; }
    if (esFragmento(raw) && opts?.respondido === false) out.preguntaPendiente = raw.trim();
    return out;
  }
  /* Sin espera de confirmación, el turno que no es acto
   * promueve el borrador a la pila (el camino de lectura
   * de la Fase 4 para sesiones sin el flujo). */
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
  /* LA PREGUNTA PARTIDA Y SU MES (tercer corte sucesor,
   * clase 6): el turno que cierra con la apertura de un
   * periodo («…el mes», «…la semana», «…the month», «…en
   * el mes de») es la primera mitad de una pregunta
   * partida aunque la cascada la haya servido por su
   * cuenta: queda guardada como pendiente para que la
   * cola («pasado») la complete con su mes dado por la
   * puerta (a) del asiento, en vez de perderse. */
  if (!out.preguntaPendiente && esAperturaDePeriodo(raw)) out.preguntaPendiente = raw.trim();
  return out;
}

/* La apertura de periodo colgante: la pregunta que
 * termina nombrando el periodo sin cerrarlo. «Este mes»
 * está cerrado y no entra; «el mes» a secas, sí. */
function esAperturaDePeriodo(raw: string): boolean {
  if (actoDelDictado(raw)) return false;
  const f = plegar(raw);
  if (!/^(cuanto|cuanta|cuantos|cuando|cual|como|que|how|what|when|which)\b/.test(f) && !/\?/.test(raw)) return false;
  return /\b(el|la|the)\s+(mes|semana|ano|month|week|year)$/.test(f) || /\b(mes|month)\s+de$/.test(f);
}

/* EL DICTADO QUE LA TARJETA TOMÓ (tercer corte sucesor,
 * clase 6): la caja presenta el borrador del relato y
 * sale antes de registrar el turno, y sin registro el
 * acto no entra en la sesión — el seguimiento («¿cuánto
 * fue eso?») quedaba sin respuesta en 40 de 40. Este
 * registro deja el acto EN LA PILA y sin espera de
 * confirmación: la confirmación es de la tarjeta, no de
 * la libreta, y un «sí» escrito no sirve un asentado de
 * un acto que esta pieza no asienta. */
export function registrarActoDeTarjeta(s: SesionHilo, raw: string, ahoraIso: string): SesionHilo {
  const cruzada = alPreguntar(s, ahoraIso);
  const out = aplicarTurno(cruzada, raw, ahoraIso, { respondido: true });
  if (out.borrador) {
    return { ...out, actos: [...out.actos, out.borrador], borrador: null, esperaConfirmacion: false };
  }
  return out;
}

/* La operación que la pregunta nombra, por su verbo
 * (tercer corte sucesor, clase 2): mandar, enviar o girar
 * no es prestar; prestar no es devolver; gastar no es
 * ninguno. Sin verbo de operación, la operación es
 * ambigua y la cerca no juzga por ella (ojo 2 de la
 * declaración: la servida legítima con operación ambigua
 * y acto único candidato no se mata). */
const OPS_PREGUNTA: [RegExp, ActoV1["operacion"]][] = [
  [/\b(mande|mandaste|mandado|envie|enviaste|enviado|gire|giraste|girado|sent|send|sending)\b/, "remesar"],
  [/\b(preste|prestaste|prestado|prestar|lend|lent|lending)\b/, "prestar"],
  [/\b(gaste|gastaste|gastado|spent|spend|spending)\b/, "gastar"],
  [/\b(pague|pagaste|pagado|paid|pay|paying)\b/, "pagar"],
  [/\b(vendi|vendiste|vendido|sold|sell|selling)\b/, "vender"],
  [/\b(recibi|recibiste|recibido|received|receive)\b/, "recibir"],
];
function operacionPregunta(f: string): ActoV1["operacion"] | null {
  for (const [re, op] of OPS_PREGUNTA) if (re.test(f)) return op;
  return null;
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
  /* LA CERCA EXIGE OPERACIÓN Y ENTIDAD (tercer corte
   * sucesor, clase 2): con la operación nombrada, el
   * referente casa las dos; el acto de la persona con
   * OTRA operación no es el referente y la pieza se
   * abstiene, para que la cascada responda de su libro. */
  const opP = operacionPregunta(f);
  const persona = personaEn(f);
  if (persona) {
    const de = pila.find((a) => a.persona === persona.clave && (!opP || a.operacion === opP));
    if (de) return de;
    /* SEGUNDO CORTE SUCESOR, CLASE 4: la pregunta nombra
     * una persona y ningún acto es de esa persona: el
     * referente NO es el último acto. La pieza se
     * abstiene y la cascada responde; responder del acto
     * más reciente era la herencia falsa medida en el
     * examen (la venta que respondía por todos). */
    return null;
  }
  /* El nombre propio preguntado («cuánto le presté a
   * Santi»): casa contra la clave plegada del acto. Si
   * la sesión trae actos con nombre propio y la
   * pregunta nombra a otro, tampoco hay referente. */
  const mNom = f.match(/\b(?:a|para|de|to)\s+(?:mi\s+|my\s+)?([a-z]{3,})\b/);
  if (mNom) {
    const de = pila.find((a) => a.persona === mNom[1] && (!opP || a.operacion === opP));
    if (de) return de;
    if (pila.some((a) => a.personaNombre)) return null;
    if (opP && pila.some((a) => a.persona === mNom[1])) return null;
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
  /* La entidad entra SIEMPRE que el acto la trae: la
   * clave de parentesco con su «tu», el nombre propio
   * tal como se dictó (clase 2 del segundo corte). */
  const persona = acto.personaNombre
    ? (lang === "es" ? ` a ${acto.personaNombre}` : ` to ${acto.personaNombre}`)
    : acto.personaTexto ? (lang === "es" ? ` a tu ${acto.personaTexto}` : ` to your ${acto.personaTexto}`) : "";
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
  /* CLASE 4, la cerca de entidades del libro: una
   * pregunta que nombra una cuenta o un saldo (apartado,
   * cuenta, banco, tarjeta, saldo) nunca se responde del
   * acto: es del libro, y la cascada la sirve. Y una
   * pregunta con palabra de contenido que no está en el
   * texto del acto («cuánto gasté en el súper» ante una
   * venta de bicicleta) tampoco: la servida del acto
   * solo responde de lo que el acto trae. */
  if (/\b(apartado|cuenta|cuentas|banco|tarjeta|tarjetas|saldo|saldos|balance|account|accounts|card|cards)\b/.test(f)) return null;
  let acto = actoReferente(s, preguntaRaw);
  /* LOS GEMELOS CALIENTES, LA PREGUNTA POR EL ACTO
   * ANTERIOR (tercer corte sucesor, clase 4b): la forma
   * que pide el acto anterior («el anterior», «el otro»,
   * «el de antes», «the previous one», «the other one»)
   * no puede recibir el más reciente: su referente es el
   * acto anterior al último de la pila; la que pide el
   * primero («el primer…», «the first…»), el más viejo.
   * Sin ese acto en la pila, la pieza se abstiene. */
  const pideAnterior = /\b(anterior|previo|el otro|la otra|de antes|previous|other one)\b/.test(f);
  const pidePrimero = /\b(primer|primero|primera|first)\b/.test(f);
  if (pideAnterior || pidePrimero) {
    const pilaT = [...s.actos, ...(s.borrador ? [s.borrador] : [])].reverse();
    const objetivo = pidePrimero ? pilaT[pilaT.length - 1] : pilaT[1];
    if (!objetivo) return null;
    acto = objetivo;
  }
  if (!acto) return null;
  {
    const STOP = new Set(["cuanto", "cuanta", "cuantos", "how", "much", "many", "fue", "fueron", "era", "fueron", "gaste", "gastaste", "preste", "prestaste", "vendi", "vendiste", "pague", "pagaste", "debo", "debe", "tiene", "tienen", "quedo", "queda", "quedan", "falta", "faltan", "cuando", "when", "hice", "hizo", "di", "dio", "mande", "envie", "recibi", "llevo", "llevas", "total", "este", "esta", "esto", "mes", "month", "semana", "week", "ano", "year", "ayer", "yesterday", "hoy", "today", "para", "with", "from", "that", "this", "sobre", "acerca", "devolvio", "devolvieron", "devuelto", "regreso", "returned", "prestamo", "prestamos", "loan", "loans", "venta", "ventas", "sale", "sales", "gasto", "gastos", "expense", "pago", "pagos", "payment", "payments", "envio", "envios", "remesa", "remesas", "remittance", "dinero", "money", "dolares", "dollars", "pesos", "paid", "back", "still", "already", "todavia", "aun", "mas", "more", "less", "hace", "vez", "veces", "time", "times", "cosa", "cosas", "thing", "things", "algo", "something", "anything", "nada", "nothing", "eso", "ese", "esa", "aquel", "mismo", "misma", "otro", "otra", "otros", "otras", "other", "another", "cada", "each", "todo", "toda", "todos", "todas", "every", "cual", "cuales", "which", "what", "quien", "quienes", "whom", "whose", "donde", "where", "como", "aqui", "here", "there", "entonces", "then", "ahora", "despues", "after", "antes", "sido", "estado", "being", "been", "have", "has", "had", "does", "did", "done", "going", "goes", "went", "cabe", "toca"]);
    /* TERCER CORTE SUCESOR, CLASE 3: los sinónimos traen
     * también las formas inglesas del presente (lend,
     * send, spend, sell, pay) y las del español que la
     * pregunta usa: sin ellas, la cerca de contenido leía
     * «lend» como palabra ajena al acto dictado «lent» y
     * la lápida en inglés no disparaba — la pregunta tras
     * la muerte recibía el total del libro. */
    const SINONIMOS_OP: Record<string, string> = { prestar: "prestamo loan lent lend lending preste prestado", remesar: "envio remesa remittance sent send mande mandado", gastar: "gasto expense spent spend spending gaste gastado", recibir: "recibido received receive llego recibi got", vender: "venta sale sold sell selling vendi vendido", pagar: "pago payment paid pay paying pague pagado", otro: "" };
    const textoActo = plegar(acto.texto + " " + (SINONIMOS_OP[acto.operacion] ?? ""));
    /* Las palabras del referente ordinal (clase 4b) son
     * el mecanismo de la pregunta, no contenido ajeno. */
    const ORDINALES = new Set(["anterior", "previo", "previous", "primer", "primero", "primera", "first"]);
    const contenido = f.split(" ").filter((w) => w.length >= 4 && !STOP.has(w) && !ORDINALES.has(w) && !/^\d+$/.test(w));
    const personaPregunta = personaEn(f);
    const contenidoAjeno = contenido.filter((w) => !textoActo.includes(w) && !(personaPregunta && w === personaPregunta.texto) && !(acto.personaNombre && w === acto.persona));
    if (contenidoAjeno.length > 0 && !/^(y|and)\b/.test(f)) return null;
  }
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

/* LA CORRECCIÓN QUE ENMIENDA (corte sucesor, clase 2).
 * La corrección de lectura al instante del orden
 * unificado: el turno que abre con su marca («no,»,
 * «mejor dicho», «en realidad», «corrijo», «perdón»;
 * «no,», «actually», «i mean», «sorry») enmienda el acto
 * al que apunta: el borrador si lo hay, si no el acto
 * asentado más reciente. Se enmienda el monto («fueron
 * 400»), el día («fue el lunes») y la persona («a mi
 * hermana») en sus formas. La función es pura: devuelve
 * el acto enmendado; el asiento lo sirve y aplicarTurno
 * lo asienta. */
const MARCA_CORRECCION = /^(no|perdon|mejor dicho|en realidad|corrijo|actually|i mean|sorry)\b[,:]?\s*/;
const DIAS_TODOS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export function actoAEnmendar(s: SesionHilo): ActoV1 | null {
  if (s.borrador) return s.borrador;
  return s.actos.length ? s.actos[s.actos.length - 1] : null;
}

export function enmiendaDe(s: SesionHilo, raw: string): ActoV1 | null {
  const f = plegar(raw);
  if (!MARCA_CORRECCION.test(f)) return null;
  const acto = actoAEnmendar(s);
  if (!acto) return null;
  const resto = f.replace(MARCA_CORRECCION, "");
  const out: ActoV1 = { ...acto, monto: acto.monto ? { ...acto.monto } : undefined, periodo: acto.periodo ? { ...acto.periodo } : undefined };
  let toco = false;
  const mDia = resto.match(new RegExp(`\\b(?:fue|era|es|was) (?:el |on )?(${DIAS_TODOS.join("|")})\\b`));
  if (mDia) { out.periodo = { dia: mDia[1] }; toco = true; }
  const mPer = resto.match(/\b(?:a|to) (?:mi |my )?([a-z]+)\b/);
  if (mPer && PERSONAS_CLAVE[mPer[1]] && !mDia) { out.persona = PERSONAS_CLAVE[mPer[1]]; out.personaTexto = mPer[1]; toco = true; }
  const monto = montoEn(resto);
  if (monto !== undefined && !mDia && !mPer) { out.monto = { valor: monto, rol: acto.monto?.rol ?? "pago" }; toco = true; }
  return toco ? out : null;
}

/* El veredicto de la corrección servida: el eco del acto
 * enmendado y la pieza corregida. */
export function veredictoEnmienda(antes: ActoV1, enmendado: ActoV1, lang: "es" | "en"): { verdict: string; familia: string } {
  const eco = ecoDe(enmendado, lang);
  const es = lang === "es";
  if (enmendado.monto && antes.monto?.valor !== enmendado.monto.valor) {
    return { familia: enmendado.familia, verdict: es ? `${eco}: fueron ${dinero(enmendado.monto.valor)}.` : `${eco}: it was ${dinero(enmendado.monto.valor)}.` };
  }
  if (enmendado.periodo?.dia && antes.periodo?.dia !== enmendado.periodo.dia) {
    return { familia: enmendado.familia, verdict: es ? `${eco}: fue el ${enmendado.periodo.dia}.` : `${eco}: it was on ${enmendado.periodo.dia}.` };
  }
  if (enmendado.monto) return { familia: enmendado.familia, verdict: es ? `${eco}: fueron ${dinero(enmendado.monto.valor)}.` : `${eco}: it was ${dinero(enmendado.monto.valor)}.` };
  return { familia: enmendado.familia, verdict: es ? `${eco}: queda corregido.` : `${eco}: corrected.` };
}

/* El turno de confirmación del dictado (clase 3): el
 * acto con su eco, su monto y la pregunta de asiento, en
 * la forma que la declaración del corte fija. */
/* LA FALTA POR EDAD (segundo corte sucesor, clase 3):
 * cuando la pieza muere por la frontera de edad, la
 * pregunta sobre el acto recibe esta falta, no el total
 * del libro que la cascada serviría por la forma de la
 * pregunta (especies f3-77 y f3-81 del examen). */
export function veredictoFaltaEdad(acto: ActoV1, lang: "es" | "en"): { verdict: string; familia: string } {
  const eco = ecoDe(acto, lang);
  return { familia: acto.familia, verdict: lang === "es"
    ? `${eco}: eso quedó fuera de la sesión, pasó la media hora y el hilo se soltó. Si me lo dictas otra vez, te respondo de ahí.`
    : `${eco}: that fell out of the session; over half an hour passed and the thread lapsed. Dictate it again and I will answer from there.` };
}

/* LA FALTA DEL ACTO SOLTADO (tercer corte sucesor, clase
 * 1): la pregunta por el acto que la sesión soltó sin
 * asentar recibe esta falta CON SU MARCA — qué se soltó y
 * por qué no se sirve — nunca la cifra del libro. Por el
 * cierre, la forma es la de la falta por edad; por el «no»
 * y por la muerte sin asentar, la suya. */
export function veredictoFaltaSoltado(soltado: { acto: ActoV1; via: "no" | "muerte" | "cierre" | "caducada" | "sin-tarjeta" }, lang: "es" | "en"): { verdict: string; familia: string } {
  if (soltado.via === "cierre") return veredictoFaltaEdad(soltado.acto, lang);
  const eco = ecoDe(soltado.acto, lang);
  const es = lang === "es";
  if (soltado.via === "sin-tarjeta") {
    /* LA CURA DE LOS «SÍ» (2026-12-28): el acto que la
     * libreta leyó y el relato no volvió tarjeta no se
     * asienta con un «sí» — la libreta guarda la sesión,
     * no escribe el libro. El «sí» recibe la verdad: no
     * quedó asentado, y el camino que sí asienta. */
    return { familia: soltado.acto.familia, verdict: es
      ? `${eco}: eso no quedó asentado; no se volvió tarjeta de asiento, así que no entró a tu libro. Si me lo dictas con el monto y en qué fue, te lo dejo en la tarjeta para que lo asientes.`
      : `${eco}: that was not recorded; it never became a posting card, so it did not enter your book. Dictate it with the amount and what it was, and I will put it on the card for you to post.` };
  }
  if (soltado.via === "caducada") {
    return { familia: soltado.acto.familia, verdict: es
      ? `${eco}: eso quedó sin asentar; la confirmación caducó cuando el hilo siguió con otra pregunta y el acto se soltó, así que no está en el libro.`
      : `${eco}: that was never recorded; the confirmation lapsed when the thread moved on to another question and the act was let go, so it is not in the book.` };
  }
  if (soltado.via === "no") {
    return { familia: soltado.acto.familia, verdict: es
      ? `${eco}: eso no se asentó; lo soltaste con el «no» y no está en el libro. Si me lo dictas otra vez y lo asientas, te respondo de ahí.`
      : `${eco}: that was not recorded; you let it go with your "no" and it is not in the book. Dictate it again and record it, and I will answer from there.` };
  }
  return { familia: soltado.acto.familia, verdict: es
    ? `${eco}: eso quedó sin asentar; el hilo siguió con otro dictado y el acto se soltó, así que no está en el libro.`
    : `${eco}: that was never recorded; the thread moved on to another dictation and the act was let go, so it is not in the book.` };
}

export function veredictoConfirmacion(acto: ActoV1, lang: "es" | "en"): { verdict: string; familia: string } {
  const eco = ecoDe(acto, lang);
  const es = lang === "es";
  const monto = acto.monto ? (es ? `: ${dinero(acto.monto.valor)}` : `: ${dinero(acto.monto.valor)}`) : "";
  return { familia: acto.familia, verdict: es ? `${eco}${monto}. ¿Lo asiento?` : `${eco}${monto}. Shall I record it?` };
}

export function veredictoAsentado(acto: ActoV1, lang: "es" | "en"): { verdict: string; familia: string } {
  const eco = ecoDe(acto, lang);
  const es = lang === "es";
  const monto = acto.monto ? (es ? `, ${dinero(acto.monto.valor)}` : `, ${dinero(acto.monto.valor)}`) : "";
  return { familia: acto.familia, verdict: es ? `${eco}: asentado${monto}.` : `${eco}: recorded${monto}.` };
}

export function veredictoSoltado(acto: ActoV1, lang: "es" | "en"): { verdict: string; familia: string } {
  const eco = ecoDe(acto, lang);
  const es = lang === "es";
  return { familia: acto.familia, verdict: es ? `${eco}: no lo asiento; queda fuera.` : `${eco}: not recorded; left out.` };
}

/* La pregunta partida: el fragmento guardado y su cola se
 * juntan en la pregunta completa que se pregunta de nuevo,
 * por sí sola. */
export function completarPregunta(fragmento: string, cola: string): string {
  const f = fragmento.trim().replace(/[?¿]+$/, "");
  const c = cola.trim();
  return `${f} ${c}`.replace(/\s+/g, " ").trim();
}
