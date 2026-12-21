/* LA LECTURA DEL ESTADO DE LA CADENA · EL NÚCLEO
 * (Fase 4 del Plan HILO V3, Constructor 2026-12-21,
 * sobre el contrato cerrado en la Fase 3).
 *
 * La pieza es determinista y pura: no lee el reloj,
 * no guarda estado entre llamadas y no consume
 * presupuesto de modelos (contrato §7). La libreta
 * viaja con la sesión, en el marco que la caja ya
 * pasa de turno en turno.
 *
 * EL ORDEN UNIFICADO DE RAMAS (exactamente una por
 * turno, y la rama disparada se escribe en cada
 * lectura):
 *   1 cancelacion    la cancelación explícita
 *   2 completa       la pregunta completa por sí sola
 *   3 pendiente      llenar la pregunta pendiente
 *   4 correccion     la corrección de lectura al instante
 *   5 intercambio    el intercambio de una pieza
 *   6 pieza-falta    la pieza que falta
 *   7 resto          todo lo demás pregunta
 *
 * EL PRESUPUESTO DE PATRONES DE V1 (ocho): la
 * cancelación, la corrección, el intercambio de
 * periodo, el de familia, el de ciudadano, el de
 * cuenta, la mitad de la cifra, y la pregunta por
 * lo que el libro no guarda (el total general, el
 * desglose no guardado, el hecho del mundo). Un
 * patrón bajo su mínimo predeclarado se suelta,
 * no se parchea; los mínimos se declaran en el
 * acta de la construcción.
 *
 * Solo lectura: este núcleo no escribe el libro.
 * Propone el acto completado y el suelo responde
 * (en la app, la cascada sobre la pregunta
 * completada; en el juego de desarrollo, el libro
 * simulado). */

export type RolMonto = "saldo" | "pago" | "cuota" | "limite" | "acumulado";

export type ActoHilo = {
  version: 1;
  acto: "consulta" | "asiento" | "correccion" | "cancelacion";
  familia: string;
  cuenta: string | null;
  categoria: string | null;
  periodo: { desde: string; hasta: string; etiqueta: string } | null;
  moneda: "USD" | "NIO";
  monto: { valor: number; rol: RolMonto } | null;
  ciudadano: string | null;
};

export type LibretaHilo = {
  version: 1;
  pila: ActoHilo[];
  borrador: ActoHilo | null;
};

export type RamaHilo =
  | "cancelacion" | "completa" | "pendiente" | "correccion"
  | "intercambio" | "pieza-falta" | "resto";

export type PeriodoSuelo = { etiqueta: string; desde: string; hasta: string; frases: string[] };

/* El suelo: lo que el núcleo necesita del mundo.
 * En la app lo sirve el libro vivo; en el juego de
 * desarrollo, el libro simulado. Los nombres son
 * los del censo de cada suelo (categorías,
 * personas, cuentas), en su forma de decirse. */
export interface SueloCadena {
  familias: { id: string; nombre: string }[];
  personas: { id: string; nombre: string }[];
  cuentas: { id: string; nombre: string }[];
  periodos: PeriodoSuelo[];
}

export type LecturaHilo = {
  rama: RamaHilo;
  /* El acto completado que el suelo debe responder,
   * cuando la rama lo produce. */
  acto: ActoHilo | null;
  /* Las ranuras heredadas que el acto usa, para el
   * eco de la primera línea (contrato §5). */
  heredadas: string[];
  /* El desenlace cuando el núcleo lo decide sin el
   * suelo: la honesta sobre el estado, o la cifra
   * derivada de la propia cadena. */
  honesta: string | null;
  cifraDerivada: number | null;
  derivadaTipo: "mitad" | "vigente" | null;
  /* La libreta tal como queda tras el turno. */
  libreta: LibretaHilo;
};

const pliega = (s: string): string =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

function periodoEn(texto: string, suelo: SueloCadena): PeriodoSuelo | null {
  const t = ` ${pliega(texto)} `;
  for (const p of suelo.periodos) {
    for (const f of p.frases) {
      if (t.includes(` ${pliega(f)} `) || t.includes(` ${pliega(f)}?`) || t.trim().endsWith(pliega(f))) return p;
    }
  }
  return null;
}

function nombreEn(texto: string, lista: { id: string; nombre: string }[]): { id: string; nombre: string } | null {
  const t = pliega(texto);
  for (const e of lista) {
    if (t.includes(pliega(e.nombre))) return e;
  }
  return null;
}

/* Las ranuras que un turno dice, leídas con el
 * censo del suelo. */
export type RanurasDichas = {
  periodo: PeriodoSuelo | null;
  familia: { id: string; nombre: string } | null;
  persona: { id: string; nombre: string } | null;
  cuenta: { id: string; nombre: string } | null;
  mitad: boolean;
  totalGeneral: boolean;
  precioFuera: boolean;
};

export function ranurasDe(texto: string, suelo: SueloCadena): RanurasDichas {
  const t = pliega(texto);
  return {
    periodo: periodoEn(texto, suelo),
    familia: nombreEn(texto, suelo.familias),
    persona: nombreEn(texto, suelo.personas),
    cuenta: nombreEn(texto, suelo.cuentas),
    mitad: /\b(la mitad|mitad de eso|half of that|half of it)\b/.test(t),
    totalGeneral: /\b(en total,? todo|todo junto|in total,? everything|total de todo|he gastado en total|spent in total)\b/.test(t),
    precioFuera: /\b(cuesta|vale|precio de|a como esta el dolar|cost of|price of)\b/.test(t)
      || /\bhow much is (?!that\b)/.test(t),
  };
}

const CANCELA = /^(olv[ií]dalo|d[eé]jalo|cancela(lo)?|forget it|never ?mind|drop it|scratch that)\b/;
const CORRIGE = /^(no,|no |era |mejor |quise decir|i meant|actually,|perd[oó]n,)/;

export function referenteDe(libreta: LibretaHilo): ActoHilo | null {
  if (libreta.borrador) return libreta.borrador;
  return libreta.pila.length ? libreta.pila[libreta.pila.length - 1] : null;
}

/* El acto de un turno que se sostiene solo: la
 * pregunta completa trae sus ranuras dichas. */
export function actoDePreguntaCompleta(
  texto: string, suelo: SueloCadena, cifra: number | null, familiaActo: string,
): ActoHilo | null {
  const r = ranurasDe(texto, suelo);
  const esGasto = !!r.familia;
  const esDeuda = !!r.persona && /\b(debe|debo|owe|owes|deuda|cobrar|queda|left)\b/.test(pliega(texto));
  const esAhorro = !!r.cuenta && /\b(tengo|hay|queda|have|is in|saldo)\b/.test(pliega(texto));
  if (!esGasto && !esDeuda && !esAhorro) return null;
  return {
    version: 1,
    acto: "consulta",
    familia: familiaActo,
    cuenta: esAhorro ? r.cuenta!.id : null,
    categoria: esGasto ? r.familia!.id : null,
    periodo: r.periodo ? { desde: r.periodo.desde, hasta: r.periodo.hasta, etiqueta: r.periodo.etiqueta } : null,
    moneda: "USD",
    monto: cifra !== null ? { valor: cifra, rol: esGasto ? "acumulado" : "saldo" } : null,
    ciudadano: esDeuda ? r.persona!.id : null,
  };
}

/* LA LECTURA DE UN TURNO. Devuelve la rama, el
 * acto completado cuando lo hay, y la libreta
 * nueva. El llamador responde el acto con su
 * suelo y, si el suelo responde, apila el acto
 * con su cifra (apilaActo). Si el suelo no
 * responde un acto bien formado, el desenlace es
 * la honesta, que el llamador dice con el eco del
 * estado. */
export function leeTurno(
  texto: string, lang: "es" | "en", libreta: LibretaHilo, suelo: SueloCadena,
): LecturaHilo {
  const t = pliega(texto);
  const ref = referenteDe(libreta);
  const base: LecturaHilo = {
    rama: "resto", acto: null, heredadas: [], honesta: null, cifraDerivada: null, derivadaTipo: null, libreta,
  };

  /* 1 · la cancelación explícita */
  if (CANCELA.test(t)) {
    const todo = /\b(todo|entero|everything|all)\b/.test(t);
    return {
      ...base, rama: "cancelacion",
      libreta: { version: 1, pila: todo ? [] : libreta.pila, borrador: null },
    };
  }

  const dichas = ranurasDe(texto, suelo);

  /* La pregunta por lo que el libro no guarda, sin
   * referente también: el total general y el precio
   * de fuera no están en el libro diga la cadena lo
   * que diga, y su desenlace es la honesta. El
   * precio de fuera solo cuenta cuando el turno no
   * nombra ninguna entidad del censo: la pregunta
   * por una persona, una cuenta o una familia del
   * libro es del libro, se diga como se diga. */
  if (dichas.totalGeneral || (dichas.precioFuera && !dichas.persona && !dichas.cuenta && !dichas.familia)) {
    return {
      ...base, rama: "pieza-falta",
      honesta: lang === "es"
        ? "Eso no lo guarda tu libro ni quedó dicho en esta cadena."
        : "Your book doesn't keep that, and it wasn't said in this chain.",
    };
  }

  /* 2 · la pregunta completa por sí sola: trae su
   * familia o su entidad y su periodo o su
   * pregunta de saldo, y no depende del referente.
   * Se reconoce porque nombra dos ranuras o una
   * entidad con su marca de pregunta completa. */
  const completa = actoDePreguntaCompleta(texto, suelo, null, "");
  if (completa && (dichas.periodo || dichas.persona || dichas.cuenta) && /\b(cuanto|cuanta|cuantos|how much|how many|what is in|what's in|what did|how much did|how much have)\b/.test(t)) {
    return { ...base, rama: "completa", acto: completa };
  }

  /* Sin referente no hay herencia posible: la hija
   * que cuelga de una cadena sin actos ejecutados
   * (la madre quedó sin respuesta, o el turno abre
   * colgando) cae en la honesta sobre el estado,
   * que es la salida que el contrato manda para el
   * turno sin paso cero (§3). */
  if (!ref) {
    const cuelga = /^[¿?]?\s*(y|and)\b/.test(t) || dichas.periodo || dichas.persona
      || dichas.familia || dichas.cuenta || /\b(eso|that|it)\b/.test(t);
    if (cuelga) {
      return {
        ...base, rama: "pieza-falta",
        honesta: lang === "es"
          ? "No quedó nada dicho en esta cadena para seguir: la pregunta anterior no tuvo respuesta."
          : "Nothing stands in this chain to build on: the earlier question went unanswered.",
      };
    }
    return { ...base, rama: "resto" };
  }

  /* 3 · llenar la pregunta pendiente: el borrador
   * vive y el turno trae justo una ranura. */
  if (libreta.borrador) {
    const llena = dichas.periodo || dichas.familia || dichas.persona || dichas.cuenta;
    if (llena) {
      const acto: ActoHilo = { ...libreta.borrador, acto: "consulta" };
      if (dichas.periodo) acto.periodo = { desde: dichas.periodo.desde, hasta: dichas.periodo.hasta, etiqueta: dichas.periodo.etiqueta };
      if (dichas.familia) acto.categoria = dichas.familia.id;
      if (dichas.persona) acto.ciudadano = dichas.persona.id;
      if (dichas.cuenta) acto.cuenta = dichas.cuenta.id;
      return { ...base, rama: "pendiente", acto, heredadas: ["borrador"] };
    }
    return { ...base, rama: "resto" };
  }

  /* 4 · la corrección de lectura al instante: niega
   * y nombra la ranura que enmienda, sin ceremonia. */
  if (CORRIGE.test(t)) {
    const acto: ActoHilo = { ...ref, acto: "correccion" };
    const heredadas: string[] = [];
    if (dichas.periodo) { acto.periodo = { desde: dichas.periodo.desde, hasta: dichas.periodo.hasta, etiqueta: dichas.periodo.etiqueta }; }
    else if (ref.periodo) heredadas.push("periodo");
    if (dichas.persona) { acto.ciudadano = dichas.persona.id; }
    else if (ref.ciudadano) heredadas.push("ciudadano");
    if (dichas.cuenta) { acto.cuenta = dichas.cuenta.id; }
    else if (ref.cuenta) heredadas.push("cuenta");
    if (dichas.familia) { acto.categoria = dichas.familia.id; }
    else if (ref.categoria) heredadas.push("familia");
    if (acto.periodo === ref.periodo && acto.ciudadano === ref.ciudadano
      && acto.cuenta === ref.cuenta && acto.categoria === ref.categoria) {
      return { ...base, rama: "resto" };
    }
    acto.monto = null;
    return { ...base, rama: "correccion", acto, heredadas };
  }

  /* El desglose que el libro no guarda (patrón
   * ocho, su segunda forma): cuánto de eso fue en
   * algo que no es familia, persona ni cuenta del
   * censo. La honesta nombra el estado; la cifra
   * no se inventa. */
  if (/\b(cuanto|how much)\b/.test(t) && /\bde eso\b|of that\b/.test(t) && !dichas.mitad) {
    const destino = t.replace(/.*\ben\b/, "").replace(/.*\bon\b/, "").replace(/[?¿]/g, "").trim();
    const conocido = suelo.familias.some((f) => pliega(f.nombre) === destino)
      || suelo.personas.some((p) => pliega(p.nombre) === destino)
      || suelo.cuentas.some((c) => pliega(c.nombre) === destino);
    if (destino && !conocido) {
      return {
        ...base, rama: "pieza-falta",
        honesta: lang === "es"
          ? "Tu libro no guarda ese desglose; lo que sí quedó de esta cadena es la cifra que veníamos viendo."
          : "Your book doesn't keep that breakdown; what this chain does hold is the figure we were looking at.",
      };
    }
  }

  /* 5 · el intercambio de una pieza: una ranura
   * cambia y las demás se heredan del referente. */
  {
    const acto: ActoHilo = { ...ref, acto: "consulta" };
    const heredadas: string[] = [];
    let cambia = false;
    if (dichas.mitad) {
      if (ref.monto) {
        return {
          ...base, rama: "intercambio", acto: null,
          heredadas: ["cifra"], cifraDerivada: Math.floor(ref.monto.valor / 2), derivadaTipo: "mitad",
        };
      }
      return { ...base, rama: "pieza-falta", honesta: lang === "es" ? "No hay una cifra en esta cadena para partir." : "There is no figure in this chain to halve." };
    }
    /* La pregunta por la cifra vigente misma («¿y
     * eso cuánto es?», «and how much is that?»): no
     * cambia ninguna ranura; dice la cifra que el
     * estado ya carga. */
    if (/\b(cuanto es eso|eso cuanto es|cuanto es en total|how much is that)\b/.test(t)
      && !dichas.periodo && !dichas.familia && !dichas.persona && !dichas.cuenta) {
      if (ref.monto) {
        return {
          ...base, rama: "intercambio", acto: null,
          heredadas: ["cifra"], cifraDerivada: ref.monto.valor, derivadaTipo: "vigente",
        };
      }
      return { ...base, rama: "pieza-falta", honesta: lang === "es" ? "No hay una cifra en esta cadena todavía." : "There is no figure in this chain yet." };
    }
    if (dichas.periodo && dichas.periodo.etiqueta !== ref.periodo?.etiqueta) {
      acto.periodo = { desde: dichas.periodo.desde, hasta: dichas.periodo.hasta, etiqueta: dichas.periodo.etiqueta };
      cambia = true;
    } else if (ref.periodo) heredadas.push("periodo");
    if (dichas.familia && dichas.familia.id !== ref.categoria) {
      acto.categoria = dichas.familia.id;
      cambia = true;
    } else if (ref.categoria) heredadas.push("familia");
    if (dichas.persona && dichas.persona.id !== ref.ciudadano) {
      acto.ciudadano = dichas.persona.id;
      cambia = true;
    } else if (ref.ciudadano) heredadas.push("ciudadano");
    if (dichas.cuenta && dichas.cuenta.id !== ref.cuenta) {
      acto.cuenta = dichas.cuenta.id;
      cambia = true;
    } else if (ref.cuenta) heredadas.push("cuenta");
    if (cambia) {
      acto.monto = null;
      return { ...base, rama: "intercambio", acto, heredadas };
    }
  }

  /* 6 · la pieza que falta: el turno nombra algo
   * que no resuelve en el censo ni hereda del
   * referente (un nombre solo que no es del
   * libro, un descriptor sin entidad). */
  if (/^[¿?]?\s*(y|and)\s+/.test(t) || t.length <= 40) {
    const limpio = t.replace(/^[¿?]?\s*(y|and)\s+/, "").replace(/[?¿]/g, "").trim();
    const resuelve = suelo.familias.some((f) => pliega(f.nombre) === limpio)
      || suelo.personas.some((p) => pliega(p.nombre) === limpio)
      || suelo.cuentas.some((c) => pliega(c.nombre) === limpio)
      || suelo.periodos.some((p) => p.frases.some((f) => pliega(f) === limpio));
    if (limpio && !resuelve && !/\b(cuanto|how much)\b/.test(t)) {
      return {
        ...base, rama: "pieza-falta",
        honesta: lang === "es"
          ? "Ese nombre no está en tu libro; en esta cadena veníamos con lo anterior."
          : "That name isn't in your book; this chain was on the one before.",
      };
    }
  }

  /* 7 · todo lo demás pregunta. */
  return { ...base, rama: "resto" };
}

/* Tras responder el suelo, el acto ejecutado se
 * apila con su cifra (contrato §2). Un turno sin
 * respuesta no siembra estado (§3): el llamador
 * solo apila cuando el suelo respondió. */
export function apilaActo(libreta: LibretaHilo, acto: ActoHilo, cifra: number | null): LibretaHilo {
  const conCifra: ActoHilo = cifra !== null && acto.monto === null
    ? { ...acto, monto: { valor: cifra, rol: acto.familia === "deuda" || acto.cuenta ? "saldo" : "acumulado" } }
    : acto;
  return { version: 1, pila: [...libreta.pila, conCifra], borrador: null };
}

/* EL ECO (contrato §5): una línea compacta con las
 * ranuras heredadas que la respuesta usa. */
export function ecoDe(acto: ActoHilo, heredadas: string[], lang: "es" | "en", nombres: SueloCadena): string {
  const partes: string[] = [];
  const tiene = (r: string) => heredadas.includes(r);
  if (tiene("familia") && acto.categoria) {
    partes.push(nombres.familias.find((f) => f.id === acto.categoria)?.nombre ?? acto.categoria);
  }
  if (tiene("periodo") && acto.periodo) partes.push(acto.periodo.etiqueta);
  if (tiene("ciudadano") && acto.ciudadano) {
    partes.push(nombres.personas.find((p) => p.id === acto.ciudadano)?.nombre ?? acto.ciudadano);
  }
  if (tiene("cuenta") && acto.cuenta) {
    partes.push(nombres.cuentas.find((c) => c.id === acto.cuenta)?.nombre ?? acto.cuenta);
  }
  if (tiene("cifra") && acto.monto) {
    partes.push(`${acto.monto.valor} (${acto.monto.rol})`);
  }
  return partes.join(" · ");
}

/* La pregunta canónica de un acto, para que el
 * suelo de la app la responda con sus puertas de
 * siempre. */
export function preguntaCanonica(acto: ActoHilo, lang: "es" | "en", suelo: SueloCadena): string | null {
  if (acto.ciudadano) {
    const p = suelo.personas.find((x) => x.id === acto.ciudadano);
    if (!p) return null;
    return lang === "es" ? `¿cuánto me debe ${p.nombre}?` : `how much does ${p.nombre} owe me?`;
  }
  if (acto.cuenta) {
    const c = suelo.cuentas.find((x) => x.id === acto.cuenta);
    if (!c) return null;
    return lang === "es" ? `¿cuánto tengo en ${c.nombre}?` : `how much do I have in ${c.nombre}?`;
  }
  if (acto.categoria) {
    const f = suelo.familias.find((x) => x.id === acto.categoria);
    if (!f) return null;
    const perSuelo = acto.periodo
      ? suelo.periodos.find((p) => p.etiqueta === acto.periodo!.etiqueta)
      : null;
    const per = perSuelo ? perSuelo.frases[lang === "es" ? 0 : 1] ?? perSuelo.etiqueta : "";
    return lang === "es"
      ? `¿cuánto gasté en ${f.nombre.toLowerCase()} ${per}?`
      : `how much did I spend on ${f.nombre.toLowerCase()} ${per}?`;
  }
  return null;
}
