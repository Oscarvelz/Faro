/* EL CONCEPTO SIN CLASE: «LOGROS»
 * (Constructor, 2026-12-20; espécimen de la mano de
 * Oscar en la app viva: «Muéstrame mis logros de este
 * año», contestada con 9 movimientos de salida por
 * $738.92 que no eran logros ni salían de su libro,
 * que está vacío).
 *
 * Las cuatro trampas del espécimen, convertidas en
 * cercas de esta pieza:
 *
 * 1. EL CONCEPTO SIN CLASE: «logros» no es una clase
 *    del libro. La pieza lo dice, y nombra lo más
 *    cercano que el libro sí guarda: metas alcanzadas,
 *    presupuestos cerrados y deudas saldadas, cada una con
 *    su cuenta del libro. Rellenar el concepto con lo
 *    primero que se encuentra queda fuera.
 * 2. LA CAPTURA POR LA COLA TEMPORAL: «de este año»
 *    acota la pregunta, no la sustituye. Aquí la cota
 *    manda donde la clase trae fecha (los presupuestos, por
 *    su cierre); las clases sin fecha legible se
 *    cuentan del libro entero y el veredicto lo dice.
 *    Ninguna ruta de movimientos del periodo recibe
 *    esta pregunta.
 * 3. LA VERDAD DEL LIBRO VACÍO: todo se computa del
 *    libro dado y de ningún otro; sobre el libro
 *    vacío, la respuesta es el vacío dicho, sin una
 *    cifra.
 * 4. LA LISTA DISFRAZADA DE VEREDICTO: la respuesta es
 *    un veredicto con cuentas, no una lista de
 *    movimientos: la pregunta no pidió lista ni total
 *    de movimientos, y no los recibe.
 *
 * LA FORMA: el turno nombra logros (o achievements)
 * como su demanda, con o sin «muéstrame», con o sin
 * cola temporal. Las preguntas que nombran la clase
 * real («metas alcanzadas», «presupuestos cerrados»,
 * «deudas saldadas») no son de esta pieza: siguen su
 * camino.
 *
 * LO QUE CUENTA CADA CLASE (declarado): metas
 * alcanzadas, los fondos de ahorro cuyo stock cubre su
 * meta (targetMinor) — sin meta declarada no hay
 * alcanzada que contar; presupuestos cerrados, los del año
 * de la cota por su fecha de cierre (sin cota, todos),
 * con su total; deudas saldadas, préstamos y
 * prestados archivados con resto cero y monto mayor
 * que cero, y tarjetas archivadas con lectura
 * conocida y saldo verdadero en cero (la última
 * lectura menos sus pagos, la lectura de cardFigures) —
 * lo no archivado con resto cero no se declara
 * saldado, porque el libro no lo distingue de lo
 * nunca usado. */

export type CotaLogros = { anio: number | null };

function limpia(raw: string): string {
  return raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿?¡!.,;:()"«»]/g, " ").replace(/\s+/g, " ").trim();
}

export function formaLogros(raw: string, hoy: string): CotaLogros | null {
  const q = limpia(raw);
  if (!/(^|\s)(logro|logros|achievement|achievements)(\s|$)/.test(q)) return null;
  if (/(cuanto|cuantos|lista|listado|detalle|movimientos)/.test(q)) return null;
  const anioActual = Number(hoy.slice(0, 4));
  /* La cola del año amarra también sin la preposición:
   * «mis logros este año» es la forma del campo (la
   * pregunta de Oscar en vivo, 2026-12-20) y la cerca
   * vieja solo oía «de este año», así que la cota
   * quedaba sin amarrar. (La forma plena del asiento,
   * 1.3.976: sucede a la enmienda local de la 971, que
   * solo amarraba «este año».) */
  if (/este ano|this year/.test(q)) return { anio: anioActual };
  if (/ano pasado|last year/.test(q)) return { anio: anioActual - 1 };
  const m = q.match(/\b(20\d{2})\b/);
  if (m) return { anio: Number(m[1]) };
  return { anio: null };
}

export type DatosLogros = {
  metasAlcanzadas: number;
  sobresCerrados: number;
  sobresTotal: number;
  deudasSaldadas: number;
  libroVacio: boolean;
};

export function veredictoLogros(d: DatosLogros, cota: CotaLogros, lang: "es" | "en", money: (minor: number) => string): string {
  const es = lang === "es";
  if (d.libroVacio) {
    return es
      ? "«Logros» no es una clase de tu libro, y tu libro está vacío: no hay metas, presupuestos ni deudas asentados todavía."
      : "\"Achievements\" is not a class in your book, and your book is empty: no goals, budgets or debts recorded yet.";
  }
  const cotaTxt = cota.anio ? (es ? ` de ${cota.anio}` : ` of ${cota.anio}`) : "";
  return es
    ? `«Logros» no es una clase de tu libro. Lo más cercano que tu libro sí guarda: presupuestos cerrados${cotaTxt}: ${d.sobresCerrados}${d.sobresCerrados > 0 ? `, por ${money(d.sobresTotal)}` : ""}; metas alcanzadas en total: ${d.metasAlcanzadas}; deudas saldadas en total: ${d.deudasSaldadas}.`
    : `"Achievements" is not a class in your book. The closest your book does keep: budgets closed${cotaTxt}: ${d.sobresCerrados}${d.sobresCerrados > 0 ? `, for ${money(d.sobresTotal)}` : ""}; goals reached in total: ${d.metasAlcanzadas}; debts paid off in total: ${d.deudasSaldadas}.`;
}
