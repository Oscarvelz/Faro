// Normalización de la frase y la marca de supuesto.
// COPIA DECLARADA, sin cambios, de duet/calculadora/texto.ts (rama duet/calculadora-v1, 8c5fed1), que a su vez
// copia `normalizar` y `esSupuesto` de duet/comparaciones/texto.ts (bb9baad) y de duet/derivadas/texto.ts.
// El reparto solo usa la parte contrafactual de `esSupuesto` (ver LEEME, «Fronteras»).

/** Minúsculas, sin acentos, sin signos ¿?¡!, comillas tipográficas a rectas, espacios simples. (Copia.) */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\u2018\u2019\u00b4`]/g, "'")
    .replace(/[\u201c\u201d«»"]/g, ' ')
    .replace(/[¿?¡!;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------- supuestos · copia

const MARCA_ES = /\b(si (yo )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de haber)\b/;
const MARCA_EN = /(\bif (i|we)(?: had|'d| would have| would've)\b|^had (i|we)\b|\bwhat if i had\b)/;
const NEGATIVA_ES =
  /\b(si (yo )?no (le |les |lo |la |los |las |me |te |se |nos )?(hubiera|hubiese|hubieramos|hubiesemos|habria)|de no haber(le|lo|la)?)\b/;
const NEGATIVA_EN = /(\bif (i|we) (hadn't|had not|hadnt|didn't|did not|didnt|wouldn't have)\b|^had (i|we) not\b)/;
const CESE_ES = /\bsi (yo )?(dejo|dejara|dejase|dejaria|dejare|dejamos|dejaramos|dejasemos) de\b/;
const CESE_EN = /\bif (i|we) (stop|stopped|were to stop|quit|quitted|gave up|give up|cut out|cut back on)\b/;
const OTRO_SUPUESTO =
  /(\bsi (yo |nosotros |no )?[a-z]{2,}|\bsupon(go|gamos|iendo)\b|\b(ahorraria|tendria|gastaria|ganaria|pagaria|habria|sobraria|quedaria|podria)s?\b|\bif (i|we|you)\b|\bwhat if\b|\bsuppose\b|\bwould\b|\b(i|we)'d\b)/;

/** La frase trae un supuesto («si hubiera…», «si dejo de…», «if I had…», un condicional…). (Copia.) */
export function esSupuesto(n: string): { contrafactual: boolean; otro: boolean } {
  const contrafactual = [MARCA_ES, MARCA_EN, NEGATIVA_ES, NEGATIVA_EN, CESE_ES, CESE_EN].some((re) => re.test(n));
  return { contrafactual, otro: !contrafactual && OTRO_SUPUESTO.test(n) };
}
