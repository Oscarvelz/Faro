import { tokensDe } from './normalizar.ts';
import type { Correccion, Idioma } from './tipos.ts';

/**
 * Lee UN fragmento entero como un acto de corrección sobre
 * lo recién dicho: una retractación de la acción anterior
 * (`olvida eso`, `no lo anotes`, `quita lo de la gasolina`,
 * `scratch that`) o una sustitución del dato (`mejor dicho
 * 200`, `eran 200 dólares`, `make that 200`). Devuelve el
 * acto, o `null` si el fragmento no es una corrección
 * limpia: un hecho, una negación del hecho sin marca de
 * corrección, una pregunta o dos actos en un respiro no son
 * este fragmento. Nunca adivina el blanco de la corrección
 * más allá de lo que la forma nombra.
 */
export function leerCorreccion(frase: string, idioma: Idioma): Correccion | null {
  if (idioma !== 'es' && idioma !== 'en') return null;
  if (typeof frase !== 'string') return null;
  let t = tokensDe(frase);
  if (t.length === 0) return null;
  // La cortesía que abre el fragmento («perdón, …», «sorry, …»)
  // no carga la corrección ni la bloquea: se aparta y lo que
  // sigue se lee por su propia marca. Sola, o seguida de algo
  // que no es corrección, el fragmento sigue siendo `null`.
  const cortesia = idioma === 'es' ? 'perdon' : 'sorry';
  if (t[0] === cortesia) {
    t = t.slice(1);
    if (t.length === 0) return null;
  }
  return idioma === 'es' ? leerEs(t) : leerEn(t);
}

function esFrase(t: string[], forma: string[]): boolean {
  return t.length === forma.length && forma.every((w, k) => t[k] === w);
}

function empiezaCon(t: string[], marca: string[]): boolean {
  return t.length > marca.length && marca.every((w, k) => t[k] === w);
}

/* ---------------- español ---------------- */

// Retractación total: la frase entera es la forma.
const RETRACTA_ES: string[][] = [
  ['olvida', 'eso'], ['olvidalo'], ['olvida', 'lo', 'anterior'], ['olvida', 'lo', 'ultimo'],
  ['borra', 'eso'], ['borralo'], ['borra', 'lo', 'ultimo'],
  ['cancela', 'eso'], ['cancelalo'], ['cancela', 'lo', 'ultimo'],
  ['anula', 'eso'], ['descarta', 'eso'], ['descartalo'], ['quita', 'eso'], ['tacha', 'eso'], ['tachalo'],
  ['eso', 'no'], ['eso', 'no', 'paso'], ['eso', 'no', 'va'],
  ['no', 'lo', 'anotes'], ['no', 'lo', 'registres'], ['no', 'lo', 'guardes'], ['no', 'lo', 'cuentes'],
  ['me', 'equivoque'], ['fue', 'un', 'error'], ['error', 'mio'],
];

// Verbos de retractación que aceptan parte nombrada: «quita lo de la gasolina».
const VERBO_PARTE_ES = new Set(['olvida', 'borra', 'cancela', 'anula', 'descarta', 'quita', 'tacha']);

// Marcas de sustitución: la carga es lo que sigue. Los verbos
// de ser en pasado lejano («fue», «fueron») no entran sueltos:
// abren hechos («fue a la tienda») tantas veces como
// correcciones. Con «no» delante sí: el «no» ancla la corrección.
const SUSTITUYE_ES: string[][] = [
  ['mejor', 'dicho'], ['quiero', 'decir'], ['en', 'realidad'],
  ['no', 'eran'], ['no', 'era'], ['no', 'fueron'], ['no', 'fue'], ['no', 'es'],
  ['corrijo'], ['correccion'],
  ['eran'], ['era'],
];

function leerEs(t: string[]): Correccion | null {
  for (const forma of RETRACTA_ES) {
    if (esFrase(t, forma)) return { tipo: 'retractacion', objetivo: null };
  }

  // Parte nombrada: verbo + «lo de» / «lo del» + objetivo.
  if (t.length >= 4 && VERBO_PARTE_ES.has(t[0]!) && t[1] === 'lo' && (t[2] === 'de' || t[2] === 'del')) {
    return { tipo: 'retractacion', objetivo: t.slice(3).join(' ') };
  }

  for (const marca of SUSTITUYE_ES) {
    if (empiezaCon(t, marca)) {
      return { tipo: 'sustitucion', nuevo: t.slice(marca.length).join(' ') };
    }
  }
  return null;
}

/* ---------------- inglés ---------------- */

const RETRACTA_EN: string[][] = [
  ['forget', 'that'], ['forget', 'it'], ['scratch', 'that'], ['scratch', 'it'],
  ['never', 'mind'], ['cancel', 'that'], ['delete', 'that'], ['erase', 'that'],
  ['dont', 'record', 'that'], ['do', 'not', 'record', 'that'],
  ['that', 'did', 'not', 'happen'], ['that', 'was', 'wrong'],
  ['my', 'mistake'], ['i', 'made', 'a', 'mistake'], ['that', 'was', 'a', 'mistake'],
];

const VERBO_PARTE_EN = new Set(['forget', 'delete', 'cancel', 'erase', 'scratch']);

// «it was» / «that was» sueltos tampoco entran: abren hechos
// («it was a gift») tantas veces como correcciones. Con «no»
// delante sí. Las cortesías («perdón», «sorry») no cargan la
// corrección por sí solas y quedan fuera del censo.
const SUSTITUYE_EN: string[][] = [
  ['i', 'mean'], ['make', 'that'], ['make', 'it'],
  ['no', 'it', 'was'],
  ['correction'], ['actually'],
];

function leerEn(t: string[]): Correccion | null {
  for (const forma of RETRACTA_EN) {
    if (esFrase(t, forma)) return { tipo: 'retractacion', objetivo: null };
  }

  // Parte nombrada: verbo + «the» + objetivo (que no sea that/it).
  if (t.length >= 3 && VERBO_PARTE_EN.has(t[0]!) && t[1] === 'the') {
    const objetivo = t.slice(2).join(' ');
    if (objetivo !== 'that' && objetivo !== 'it') {
      return { tipo: 'retractacion', objetivo };
    }
  }

  for (const marca of SUSTITUYE_EN) {
    if (empiezaCon(t, marca)) {
      return { tipo: 'sustitucion', nuevo: t.slice(marca.length).join(' ') };
    }
  }
  return null;
}
