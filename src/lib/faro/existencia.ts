/* LA CLASE DE EXISTENCIA (Constructor, 2026-12-20).
 *
 * La pregunta más simple que hay: tener o haber hecho
 * algo, sí o no, con el dato del libro. Llegó de la
 * mano de Oscar en la app viva («¿Tengo money?»,
 * «¿Tengo ingresos?», «¿He hecho gastos?»…): siete
 * preguntas, cero respuestas, porque ninguna familia
 * leía la existencia desnuda. Su veredicto es la orden:
 * no hace falta complicar la pregunta para que el
 * asesor falle.
 *
 * LA FORMA, POR PATRÓN: el turno entero es tener o
 * haber hecho más un género desnudo del libro (dinero,
 * ingresos, gastos, ahorros), en español, en inglés o
 * en la mezcla («money»). Sin cifra, sin periodo, sin
 * ciudadano, sin comparación y sin cola: cualquier
 * añadido saca el turno de la clase y la cascada sigue
 * como siempre, porque las formas ricas ya tienen casa.
 * El participio solo también trae su género (he
 * gastado, he ahorrado, he ganado), declarado en la
 * tabla de abajo.
 *
 * LA RESPUESTA, BAJO LA LEY DE RESPUESTA HONESTA: sí o
 * no desde el libro, con la cifra o el conteo que el
 * libro sostiene; cuando no hay nada, se dice que no
 * está en el libro. Nada se inventa y nada se pide: la
 * existencia no se aclara, se mira.
 *
 * QUÉ LEE CADA GÉNERO (declarado): ingresos y gastos
 * cuentan sus líneas vivas de todo el libro (sin
 * periodo nombrado, manda el libro entero) y suman en
 * la moneda de vista; ahorros en presente lee el stock
 * guardado (cuentas y fondos), y en hecho lee sus
 * líneas; dinero lee el stock guardado, que es el
 * dinero que el libro sostiene como habido. */

export type GeneroExistencia = "dinero" | "ingresos" | "gastos" | "ahorros" | "deudas";
/* La vía de la forma con tercero: «pendiente» (tengo
 * algo pendiente con, do i have anything pending
 * with) es tierra de esta clase en todo nombre; la
 * vía de la deuda («le debo algo a», «tengo alguna
 * deuda con», «do i owe … to») la contesta cobros en
 * vivo cuando el nombre resuelve, y de esta clase
 * solo queda su no para el nombre que no resuelve. */
export type FormaExistencia = { genero: GeneroExistencia; hecho: boolean; contraparte?: string; via?: "pendiente" | "debo" };

const GENERO_ES: Record<string, GeneroExistencia> = {
  money: "dinero", dinero: "dinero", plata: "dinero", fondos: "dinero", fondo: "dinero",
  ingreso: "ingresos", ingresos: "ingresos",
  gasto: "gastos", gastos: "gastos",
  ahorro: "ahorros", ahorros: "ahorros",
  deuda: "deudas", deudas: "deudas",
};
const GENERO_EN: Record<string, GeneroExistencia> = {
  money: "dinero", funds: "dinero", fund: "dinero",
  income: "ingresos", expenses: "gastos", expense: "gastos",
  savings: "ahorros", saving: "ahorros",
  debt: "deudas", debts: "deudas",
};
/* El participio trae su género cuando va solo; con
 * género nombrado manda el nombrado. «pagado» y
 * «paid» leen del lado de los gastos: son salidas. */
const PARTICIPIO_ES: Record<string, GeneroExistencia> = {
  gastado: "gastos", pagado: "gastos",
  ahorrado: "ahorros",
  ganado: "ingresos", recibido: "ingresos",
};
const PARTICIPIO_EN: Record<string, GeneroExistencia> = {
  spent: "gastos", paid: "gastos",
  saved: "ahorros",
  earned: "ingresos", received: "ingresos", made: "ingresos",
};

function limpia(raw: string): string {
  return raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿?¡!.,;:()"«»]/g, " ").replace(/\s+/g, " ").trim();
}

export function formaExistencia(raw: string): FormaExistencia | null {
  const q = limpia(raw);
  if (!q) return null;
  /* La forma con tercero nombrado va antes de la
   * cerca de palabras: su nombre la hace larga y la
   * cerca es de la forma desnuda. */
  let mc = q.match(/^tengo algo pendiente con (.+)$/);
  if (mc) return { genero: "deudas", hecho: false, contraparte: mc[1], via: "pendiente" };
  mc = q.match(/^tengo alguna deuda con (.+)$/);
  if (mc) return { genero: "deudas", hecho: false, contraparte: mc[1], via: "debo" };
  mc = q.match(/^le debo algo a (.+)$/);
  if (mc) return { genero: "deudas", hecho: false, contraparte: mc[1], via: "debo" };
  mc = q.match(/^do i owe (?:anything|something) to (.+)$/);
  if (mc) return { genero: "deudas", hecho: false, contraparte: mc[1], via: "debo" };
  mc = q.match(/^do i have anything pending with (.+)$/);
  if (mc) return { genero: "deudas", hecho: false, contraparte: mc[1], via: "pendiente" };
  /* La misma forma con «outstanding», la palabra que
   * el veredicto mismo usa: alcance de vocabulario
   * que el juez asentó al verificar el descriptor. */
  mc = q.match(/^do i have anything outstanding with (.+)$/);
  if (mc) return { genero: "deudas", hecho: false, contraparte: mc[1], via: "pendiente" };
  if (q.split(" ").length > 5) return null;
  /* LA ABSTENCIÓN DE LA DEUDA DESNUDA (fallo de Canon
   * al componer la 968, con el precedente de la 964:
   * gana la cerca viva de la casa): el sustantivo
   * deuda/deudas/debt/debts sin contraparte ya lo
   * contesta la familia deudas en vivo, y con mejor
   * veredicto (el desglose entero, no solo el total);
   * la puerta se abstiene en esas formas y conserva
   * la contraparte, el «algo pendiente» y los demás
   * géneros, que hoy son silencio. La herencia sigue
   * la misma abstención: tras esa madre, la hija hereda
   * por el marco de deudas. */
  let m = q.match(/^tengo (\w+)$/);
  if (m) { const g = GENERO_ES[m[1]]; return g && g !== "deudas" ? { genero: g, hecho: false } : null; }
  m = q.match(/^tengo alguna (\w+)$/);
  if (m) { const g = GENERO_ES[m[1]]; return g && g !== "deudas" ? { genero: g, hecho: false } : null; }
  /* Las formas con «algo», del censo del juez: lo
   * guardado lee ahorros y lo pendiente lee deudas;
   * el estado de la deuda (en dólares, vencida) queda
   * fuera: su casa es cobros, que ya lo contesta. */
  if (q === "tengo algo guardado" || q === "tengo algo ahorrado" || q === "ya tengo algo guardado" || q === "ya tengo algo ahorrado") return { genero: "ahorros", hecho: false };
  if (q === "tengo algo pendiente") return { genero: "deudas", hecho: false };
  m = q.match(/^do i have (?:any )?(\w+)$/);
  if (m) { const g = GENERO_EN[m[1]]; return g && g !== "deudas" ? { genero: g, hecho: false } : null; }
  if (q === "do i have anything saved") return { genero: "ahorros", hecho: false };
  if (q === "do i have anything pending") return { genero: "deudas", hecho: false };
  m = q.match(/^he (\w+)(?: (\w+))?$/);
  if (m) {
    const nombrado = m[2] ? GENERO_ES[m[2]] : undefined;
    if (m[1] === "hecho" || m[1] === "tenido") return nombrado ? { genero: nombrado, hecho: true } : null;
    const delParticipio = PARTICIPIO_ES[m[1]];
    if (delParticipio) return { genero: nombrado ?? delParticipio, hecho: true };
    return null;
  }
  m = q.match(/^have i (\w+)(?: (\w+))?$/);
  if (m) {
    const nombrado = m[2] ? GENERO_EN[m[2]] : undefined;
    const delParticipio = PARTICIPIO_EN[m[1]];
    if (delParticipio) return { genero: nombrado ?? delParticipio, hecho: true };
    return null;
  }
  return null;
}

export type DatosExistencia = {
  ingresos: { n: number; total: number };
  gastos: { n: number; total: number };
  ahorrosLineas: number;
  ahorrosStock: number;
  /* Las deudas vivas del libro (planes, tarjetas y
   * líneas de deuda), conteo y resto total. */
  deudas: { n: number; total: number };
  /* La forma con tercero: lo que el libro guarda con
   * ese nombre (resto y sentido), o null si el nombre
   * no guarda nada. Solo se computa cuando la forma
   * trae contraparte. La casa nombra el motor que lo
   * guardaba, para la cita exacta. */
  contraparte?: { resta: number; sentido: "debo" | "debe"; casa?: "debo" | "mideben" | "tarjetas" | "linea" } | null;
};

/* LA CITA EXACTA DE LA CLASE (ley firmada por Oscar,
 * 2026-12-20: «si vamos a citar, hay que ser
 * exactos»): la fuente verdadera de cada cifra que el
 * veredicto sirve, por género y por casa de la
 * contraparte; el no de un nombre cita las casas que
 * se buscaron. Ninguna cita genérica. */
export function fuentesExistencia(d: DatosExistencia, f: FormaExistencia): string[] {
  if (f.contraparte) {
    const cp = d.contraparte;
    if (cp) {
      if (cp.casa === "mideben") return ["cobros.mideben"];
      if (cp.casa === "tarjetas") return ["cobros.tarjetas"];
      if (cp.casa === "linea") return ["libros.lineas"];
      return ["cobros.debo"];
    }
    return ["cobros.debo", "cobros.mideben", "cobros.tarjetas"];
  }
  if (f.genero === "dinero") return ["ahorros.stock"];
  if (f.genero === "ahorros") return f.hecho ? ["ahorros.stock", "historial.stream"] : ["ahorros.stock"];
  if (f.genero === "deudas") return ["cobros.debo", "cobros.tarjetas"];
  return ["historial.stream"];
};

/* LA HERENCIA DE LA CLASE (la pierna que faltaba,
 * asentada por el juez en su pareja de exámenes,
 * fila C2316): la madre de existencia con la hija de
 * monto («le debo algo a mi jefe» → «cuanto») se
 * contesta de la madre: la cifra de esa contraparte o
 * su no con el nombre. La lista entera de deudas es
 * respuesta a otra pregunta y el silencio deja la
 * clase sin servir; la hija de monto hereda la forma
 * de la madre o no es de esta clase. */
export function esHijaDeMonto(raw: string): boolean {
  const q = limpia(raw);
  return /^(y )?(cuanto|cuanto es|cuanto le debo|cuanto debo|how much)$/.test(q);
}

export function veredictoHerencia(
  d: DatosExistencia,
  f: FormaExistencia,
  lang: "es" | "en",
  money: (minor: number) => string,
): string {
  const es = lang === "es";
  if (f.contraparte) {
    const cp = d.contraparte;
    if (cp && cp.resta > 0) return es
      ? cp.sentido === "debo" ? `A «${f.contraparte}» le debes ${money(cp.resta)}.` : `«${f.contraparte}» te debe ${money(cp.resta)}.`
      : cp.sentido === "debo" ? `You owe "${f.contraparte}" ${money(cp.resta)}.` : `"${f.contraparte}" owes you ${money(cp.resta)}.`;
    return es
      ? `No le debes nada a «${f.contraparte}»: no tienes nada pendiente con ese nombre en tu libro.`
      : `You owe "${f.contraparte}" nothing: you have nothing outstanding under that name in your book.`;
  }
  if (f.genero === "deudas") {
    return d.deudas.n > 0
      ? (es ? `Son ${money(d.deudas.total)} en total, de ${d.deudas.n} deudas.` : `${money(d.deudas.total)} in total, across ${d.deudas.n} debts.`)
      : (es ? "Nada: no tienes deudas en tu libro." : "Nothing: you have no debts in your book.");
  }
  if (f.genero === "dinero" || f.genero === "ahorros") {
    return d.ahorrosStock > 0
      ? (es ? `Son ${money(d.ahorrosStock)} guardados.` : `${money(d.ahorrosStock)} saved.`)
      : (es ? "Nada: no tienes ahorros en tu libro." : "Nothing: you have no savings in your book.");
  }
  const dato = f.genero === "ingresos" ? d.ingresos : d.gastos;
  const nombre = es ? (f.genero === "ingresos" ? "ingresos" : "gastos") : (f.genero === "ingresos" ? "income" : "expenses");
  return dato.n > 0
    ? (es ? `Son ${money(dato.total)} en total, de ${dato.n} ${nombre}.` : `${money(dato.total)} in total, across ${dato.n} ${nombre} entries.`)
    : (es ? `Nada: no tienes ${nombre} en tu libro.` : `Nothing: you have no ${nombre} in your book.`);
}

export function veredictoExistencia(
  d: DatosExistencia,
  f: FormaExistencia,
  lang: "es" | "en",
  money: (minor: number) => string,
): string {
  const es = lang === "es";
  if (f.genero === "dinero") {
    if (d.ahorrosStock > 0) return es ? `Sí. Tienes ${money(d.ahorrosStock)} guardados en tu libro.` : `Yes. You have ${money(d.ahorrosStock)} saved in your book.`;
    return es ? "No. No tienes dinero guardado en tu libro." : "No. You have no money saved in your book.";
  }
  if (f.genero === "ahorros" && !f.hecho) {
    if (d.ahorrosStock > 0) return es ? `Sí. Tienes ${money(d.ahorrosStock)} ahorrados.` : `Yes. You have ${money(d.ahorrosStock)} in savings.`;
    return es ? "No. No tienes ahorros en tu libro." : "No. You have no savings in your book.";
  }
  if (f.genero === "deudas") {
    if (f.contraparte) {
      const cp = d.contraparte;
      if (cp && cp.resta > 0) return es
        ? cp.sentido === "debo" ? `Sí. Con «${f.contraparte}» tienes ${money(cp.resta)} pendientes.` : `Sí. «${f.contraparte}» te debe ${money(cp.resta)} pendientes.`
        : cp.sentido === "debo" ? `Yes. With "${f.contraparte}" you have ${money(cp.resta)} outstanding.` : `Yes. "${f.contraparte}" owes you ${money(cp.resta)} outstanding.`;
      return es
        ? `No. No tienes nada pendiente con «${f.contraparte}» en tu libro.`
        : `No. You have nothing outstanding with "${f.contraparte}" in your book.`;
    }
    if (d.deudas.n > 0) return es
      ? `Sí. Tienes ${d.deudas.n} deudas vivas en tu libro, por ${money(d.deudas.total)} en total.`
      : `Yes. You have ${d.deudas.n} live debts in your book, ${money(d.deudas.total)} in total.`;
    return es ? "No. No tienes deudas en tu libro." : "No. You have no debts in your book.";
  }
  const dato = f.genero === "ingresos" ? d.ingresos : f.genero === "gastos" ? d.gastos : { n: d.ahorrosLineas, total: d.ahorrosStock };
  const nombre = es
    ? f.genero === "ingresos" ? "ingresos" : f.genero === "gastos" ? "gastos" : "ahorros"
    : f.genero === "ingresos" ? "income" : f.genero === "gastos" ? "expenses" : "savings";
  if (dato.n > 0) {
    const n = dato.n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return es
      ? `Sí. Tienes ${n} ${nombre} asentados en tu libro, por ${money(dato.total)} en total.`
      : `Yes. You have ${n} ${nombre} entries in your book, ${money(dato.total)} in total.`;
  }
  return es ? `No. No tienes ${nombre} asentados en tu libro.` : `No. You have no ${nombre} entries in your book.`;
}
