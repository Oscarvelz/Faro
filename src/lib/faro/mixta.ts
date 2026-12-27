/* LA EMISIÓN MIXTA · la pregunta que se traga los actos
 * (especie 8 del libro nuevo de Claude, medida por el
 * Corredor: 320 turnos, 0 bien en la base). El turno trae
 * actos asentables y una pregunta en el mismo respiro
 * («Gasté 230 en despensa y gasté 95 en gasolina. ¿cuánto
 * llevo gastado este mes?»): el clasificador oía la
 * pregunta y el relato nunca corría — la cascada servía la
 * factibilidad sobre una cifra de los actos — o el relato
 * asentaba los actos y la pregunta moría.
 *
 * Este módulo parte la emisión en sus dos partes y dice
 * si la forma es la mixta. No contesta nada: el relato
 * asienta los actos de la parte de los actos y el banco
 * contesta la parte de la pregunta (relato.ts compone).
 * El detector es estrecho a propósito: la pregunta no
 * trae cifra propia (si la trae, la pregunta es suya —
 * la factibilidad y la conversión quedan en su camino),
 * los actos traen cifra y verbo de lo ya hecho, y los
 * actos no traen otra pregunta dentro. */

const CABEZA = /(?:^|[.;]\s*|,\s*|\s+y\s+|\s+and\s+)(¿?\s*(?:cu[aá]nto|cu[aá]l|c[oó]mo|qu[eé]|cu[aá]ndo|d[oó]nde|how much|how many|what|how)\b[^.;?]*\??)/i;

/** Parte la emisión en la parte de los actos y la parte
 * de la pregunta. Sin pregunta hallada, pregunta es null
 * y actos es el turno entero. */
export function partirEmisionMixta(q: string): { actos: string; pregunta: string | null } {
  const conMarcas = q.match(/¿[^?]*\?/) ?? q.match(/(?:^|[.;]\s*)(?:how much|how many|what|how|cu[aá]nto|cu[aá]l|c[oó]mo|qu[eé])\b[^?]*\?/i);
  if (conMarcas) {
    const pregunta = conMarcas[0].replace(/^[.;,\s]+/, "");
    const actos = q.replace(pregunta, " ").replace(/\s+/g, " ").replace(/^[\s,;.]+|[\s,;.]+$/g, "").trim();
    return { actos, pregunta };
  }
  const m = q.match(CABEZA);
  if (m) {
    const pregunta = m[1].trim();
    const actos = q.replace(m[0], " ").replace(/\s+/g, " ").replace(/[.;]\s*$/, "").replace(/^\s*(y|and)\s+/i, "").replace(/\s+(y|and)\s*$/i, "").trim();
    return { actos, pregunta };
  }
  return { actos: q, pregunta: null };
}

const plegar = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** La forma mixta: actos con cifra y verbo de lo hecho,
 * y una pregunta sin cifra propia ni otra pregunta en
 * los actos. */
export function esEmisionMixta(q: string): boolean {
  /* El condicional no es un acto hecho: «si gasto 30 en
   * golosinas y 50 en comida, ¿cuánto me queda?» es la
   * pregunta hipotética del banco, con su familia. */
  if (/^\s*(si|if)\b/i.test(q)) return false;
  const p = partirEmisionMixta(q);
  if (!p.pregunta) return false;
  if (/^\s*(si|if)\b/i.test(p.actos)) return false;
  const preg = plegar(p.pregunta), act = plegar(p.actos);
  if (/\d|\$|c\$|us\$/.test(preg)) return false;
  /* La conversión («¿cuánto es en dólares?») cita la cifra
   * de los actos y es del conversor, no de esta forma. */
  if (/\b(cuanto es|how much is)\b/.test(preg) && /\b(dolares|dollars|cordobas|euros|pesos|nio|usd)\b/.test(preg)) return false;
  if (/\b(cuanto|cuanta|cuantos|cual|cuales|como|que|cuando|donde|how much|how many|what|how)\b/.test(act)) return false;
  if (!/\d/.test(act)) return false;
  if (!/\b(gast\w*|pag\w*|recib\w*|cobr\w*|vend\w*|compr\w*|ingres\w*|prest\w*|spent|paid|received|bought|earned)\b/.test(act)) return false;
  return true;
}
