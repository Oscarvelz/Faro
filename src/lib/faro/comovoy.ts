/* LA FAMILIA «CÓMO VOY» Y EL CONCEPTO CON SUJETO
 * (Constructor, 2026-12-20; población medida por el
 * Corredor en el acta de las trampas de «logros»: 13
 * filas vivas, las 13 contestadas con el mismo
 * veredicto genérico del conjunto, incluidas 2 con
 * sujeto nombrado que el veredicto ignora).
 *
 * LA CERCA DE LA TRAMPA 1, APLICADA A SU FAMILIA
 * VIVA: el concepto con sujeto nombrado se sirve de
 * su sujeto o se declara sin clase; el relleno
 * genérico no es respuesta. Esta puerta lee dos
 * formas y solo dos:
 *
 * - «cómo voy con <sujeto>» (y «<sujeto>, cómo voy»,
 *   y la forma inglesa): el sujeto se resuelve contra
 *   el libro (ciudadanos, tarjetas, personas,
 *   presupuestos). Si resuelve, la respuesta es la de ese
 *   sujeto, con sus cifras. Si no resuelve, se dice
 *   que no está en el libro, nombrándolo tal como se
 *   escribió, sin veredicto de conjunto.
 * - «cómo voy» con la cola temporal sola que la
 *   síntesis no lee (hoy, este mes en su forma
 *   capturada, el año): LA COLA ACOTA, NO SUSTITUYE
 *   (la cerca de forma de la trampa 2, nacida con
 *   esta pieza): la respuesta es la síntesis de ese
 *   periodo y de ningún otro.
 *
 * La forma desnuda («cómo voy») no es de esta puerta:
 * la síntesis la sirve. Las formas con cuánto, con
 * periodo nombrado que la síntesis sí lee («el mes
 * pasado») y con comparación tampoco: siguen su
 * camino. */

export type FormaComoVoy =
  | { tipo: "sujeto"; sujeto: string; escrito: string }
  | { tipo: "cola"; cola: "hoy" | "mes" | "anio" };

function limpia(raw: string): string {
  return raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿?¡!.,;:()"«»]/g, " ").replace(/\s+/g, " ").trim();
}

function sujetoLimpio(s: string): string {
  let t = s.trim();
  for (;;) {
    const m = t.match(/^(lo de|la|el|los|las|mis|mi|the|my)\s+(.+)$/);
    if (!m) return t;
    t = m[2];
  }
}

export function formaComoVoy(raw: string): FormaComoVoy | null {
  const q = limpia(raw).replace(/^y\s+/, "");
  let m = q.match(/^como voy con (.+)$/);
  if (m) return { tipo: "sujeto", sujeto: sujetoLimpio(m[1]), escrito: m[1].trim() };
  m = q.match(/^how am i doing with (.+)$/);
  if (m) return { tipo: "sujeto", sujeto: sujetoLimpio(m[1]), escrito: m[1].trim() };
  /* La cabeza con sujeto («universidad, cómo voy») no
   * acepta fragmentos de tiempo ni conectores: «y hoy
   * cómo voy» es la cola de hoy con su «y» de
   * continuación, no un sujeto (fila C1315 del campo,
   * cazada por la primera pareja de esta pieza). */
  if (q === "hoy como voy") return { tipo: "cola", cola: "hoy" };
  m = q.match(/^(.+?) como voy$/);
  if (m && !/^(como|cada|este|esta|el|la|en|de|del|al|con|por|para|que|cuando|donde|hoy|ayer|manana|semana|mes|ano)\b/.test(m[1]) && m[1].trim().length >= 3) return { tipo: "sujeto", sujeto: sujetoLimpio(m[1]), escrito: m[1].trim() };
  if (q === "como voy hoy" || q === "how am i doing today") return { tipo: "cola", cola: "hoy" };
  if (q === "como voy este mes" || q === "como voy en el ano" || q === "como voy este ano" || q === "como voy en este ano" || q === "how am i doing this year") return { tipo: "cola", cola: q.includes("ano") || q.includes("year") ? "anio" : "mes" };
  if (q === "how am i doing") return { tipo: "cola", cola: "mes" };
  return null;
}

/* LAS FRASES DESCRIPTIVAS (la costura nombrada por
 * el juez, fila B4959): un sujeto puede describir su
 * clase en vez de nombrarla («the money I send home»
 * son las Remesas que el libro sí guarda). La
 * declaración de ausencia es del NOMBRE; cuando la
 * descripción calza una clase del libro por su
 * descriptor asentado, el sujeto se resuelve a esa
 * clase. La tabla es la de los descriptores que el
 * campo trajo, no una invención: cada entrada nombra
 * la clave de la categoría que se busca por nombre. */
const DESCRIPTORES: { patron: RegExp; claves: string[] }[] = [
  { patron: /money i send (home|to my family|to family)/, claves: ["remesa", "remittance"] },
  { patron: /lo que (mando|envio) a (mi familia|mi casa|casa)/, claves: ["remesa", "remittance"] },
  { patron: /envios? a (mi familia|nicaragua)/, claves: ["remesa", "remittance"] },
  { patron: /dinero que (mando|envio)/, claves: ["remesa", "remittance"] },
];

export function clavesDescriptivas(sujeto: string): string[] {
  for (const d of DESCRIPTORES) if (d.patron.test(sujeto)) return d.claves;
  return [];
}

/* LA HERENCIA DE LA FAMILIA (la otra fila nombrada,
 * B4755): la madre con sujeto y la hija comparativa
 * («¿mandé más este año?») se contestan del sujeto de
 * la madre, comparando los dos periodos de ese
 * sujeto. Es la misma familia de hueco que la hija de
 * monto de existencia: la hija hereda el sujeto o no
 * es de esta pieza. */
export function hijaComparativa(raw: string): "anio" | "mes" | null {
  const q = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿?¡!.,;:()"«»]/g, " ").replace(/\s+/g, " ").trim();
  if (/^(mande|envie|gaste|pague|ahorre|mande mas|gaste mas) mas este ano$/.test(q) || /^(mande|envie|gaste|pague|ahorre) mas este ano$/.test(q)) return "anio";
  if (/did i (send|spend|pay|save) more this year/.test(q)) return "anio";
  if (/^(mande|envie|gaste|pague|ahorre) mas este mes$/.test(q)) return "mes";
  if (/did i (send|spend|pay|save) more this month/.test(q)) return "mes";
  return null;
}

export function veredictoComparacion(nombre: string, actual: number, anterior: number, periodo: "anio" | "mes", lang: "es" | "en", money: (minor: number) => string): string {
  const es = lang === "es";
  const p = periodo === "anio" ? (es ? "este año" : "this year") : (es ? "este mes" : "this month");
  const pa = periodo === "anio" ? (es ? "el año pasado" : "last year") : (es ? "el mes pasado" : "last month");
  if (es) {
    if (actual === anterior) return `Con «${nombre}»: ${p} van ${money(actual)}, igual que ${pa} (${money(anterior)}).`;
    return `Con «${nombre}»: ${p} van ${money(actual)} y ${pa} fueron ${money(anterior)}: ${actual > anterior ? "más" : "menos"} ${p}.`;
  }
  if (actual === anterior) return `With "${nombre}": ${p} ${money(actual)} so far, the same as ${pa} (${money(anterior)}).`;
  return `With "${nombre}": ${p} ${money(actual)} so far and ${pa} it was ${money(anterior)}: ${actual > anterior ? "more" : "less"} ${p}.`;
}

export type DatosSujeto =
  | { clase: "ciudadano"; nombre: string; rol: string; mes: number; total: number; n: number }
  | { clase: "persona"; nombre: string; resta: number; sentido: "debe" | "debo" }
  | { clase: "tarjeta"; nombre: string; resta: number }
  | { clase: "sobre"; nombre: string; porCategoria?: boolean; estado: string; total: number };

export function veredictoSujeto(d: DatosSujeto | null, escrito: string, lang: "es" | "en", money: (minor: number) => string): string {
  const es = lang === "es";
  if (!d) {
    return es
      ? `«${escrito}» no está en tu libro: no tienes nada asentado con ese nombre.`
      : `"${escrito}" is not in your book: you have nothing recorded under that name.`;
  }
  if (d.clase === "ciudadano") {
    return es
      ? `Con «${d.nombre}»: este mes van ${money(d.mes)}; en todo el libro, ${money(d.total)} en ${d.n} movimientos.`
      : `With "${d.nombre}": this month ${money(d.mes)} so far; across the whole book, ${money(d.total)} in ${d.n} entries.`;
  }
  if (d.clase === "persona") {
    return es
      ? d.sentido === "debe" ? `Con «${d.nombre}»: te debe ${money(d.resta)}.` : `Con «${d.nombre}»: le debes ${money(d.resta)}.`
      : d.sentido === "debe" ? `With "${d.nombre}": they owe you ${money(d.resta)}.` : `With "${d.nombre}": you owe them ${money(d.resta)}.`;
  }
  if (d.clase === "tarjeta") {
    return es ? `Con «${d.nombre}»: debes ${money(d.resta)}.` : `With "${d.nombre}": you owe ${money(d.resta)}.`;
  }
  /* LA ESCALERA (2026-12-20): el concepto se nombra
   * «presupuesto», y el presupuesto se nombra por su
   * categoría, la madre, o por su nombre propio si
   * aún no tiene categoría. */
  return es
    ? d.porCategoria
      ? `El presupuesto de «${d.nombre}» está ${d.estado}, con ${money(d.total)}.`
      : `El presupuesto «${d.nombre}» está ${d.estado}, con ${money(d.total)}.`
    : d.porCategoria
      ? `The budget for "${d.nombre}" is ${d.estado}, with ${money(d.total)}.`
      : `The "${d.nombre}" budget is ${d.estado}, with ${money(d.total)}.`;
}

export function veredictoCola(cola: "hoy" | "mes" | "anio", entro: number, salio: number, lang: "es" | "en", money: (minor: number) => string): string {
  const es = lang === "es";
  const queda = entro - salio;
  if (cola === "hoy") {
    if (entro === 0 && salio === 0) return es ? "Hoy no tienes movimientos asentados." : "You have no entries recorded today.";
    return es ? `Hoy: entraron ${money(entro)} y salieron ${money(salio)}.` : `Today: ${money(entro)} came in and ${money(salio)} went out.`;
  }
  const nombre = cola === "mes" ? (es ? "Este mes" : "This month") : (es ? "En el año" : "This year");
  return es
    ? `${nombre}: entraron ${money(entro)}, salieron ${money(salio)} y te quedan ${money(queda)}.`
    : `${nombre}: ${money(entro)} came in, ${money(salio)} went out and you have ${money(queda)} left.`;
}
