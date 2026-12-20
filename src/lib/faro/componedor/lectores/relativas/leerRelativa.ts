import { tokensDe } from './normalizar.ts';
import type { CantidadRelativa, Idioma } from './tipos.ts';

/**
 * Lee UN fragmento entero como una sola cantidad relativa:
 * una fracción dicha en palabras (`la mitad`, `un tercio`,
 * `tres cuartos`, `two thirds`) o un multiplicador entero
 * (`el doble`, `triple`). Devuelve la fracción exacta
 * reducida, o `null` si el fragmento no es una cantidad
 * relativa limpia o admite dos lecturas. Nunca extrae una
 * cantidad de dentro de una frase: `la mitad de mi
 * quincena` es una frase con base, no este fragmento.
 */
export function leerCantidadRelativa(frase: string, idioma: Idioma): CantidadRelativa | null {
  if (idioma !== 'es' && idioma !== 'en') return null;
  if (typeof frase !== 'string') return null;
  const t = tokensDe(frase);
  if (t.length === 0) return null;
  return idioma === 'es' ? leerEs(t) : leerEn(t);
}

function reducir(n: number, d: number): CantidadRelativa {
  let a = n, b = d;
  while (b !== 0) { const r = a % b; a = b; b = r; }
  return { numerador: n / a, denominador: d / a };
}

/* ---------------- español ---------------- */

// Denominadores con nombre propio (sustantivos de fracción).
const DENOM_ES: Record<string, number> = {
  tercio: 3, cuarto: 4, quinto: 5, sexto: 6, septimo: 7,
  octavo: 8, noveno: 9, decimo: 10,
};
const DENOM_ES_PLURAL: Record<string, number> = {
  tercios: 3, cuartos: 4, quintos: 5, sextos: 6, septimos: 7,
  octavos: 8, novenos: 9, decimos: 10,
};
// Ordinales de «parte»: tercera parte = 1/3.
const ORDINAL_ES: Record<string, number> = {
  tercera: 3, cuarta: 4, quinta: 5, sexta: 6, septima: 7,
  octava: 8, novena: 9, decima: 10,
};
const ORDINAL_ES_PLURAL: Record<string, number> = {
  terceras: 3, cuartas: 4, quintas: 5, sextas: 6, septimas: 7,
  octavas: 8, novenas: 9, decimas: 10,
};
const NUM_ES: Record<string, number> = {
  dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6,
  siete: 7, ocho: 8, nueve: 9,
};
const MULT_ES: Record<string, number> = {
  doble: 2, triple: 3, cuadruple: 4, quintuple: 5,
};

function leerEs(t: string[]): CantidadRelativa | null {
  // la mitad / mitad / una mitad / un medio → 1/2
  if (
    (t.length === 1 && t[0] === 'mitad') ||
    (t.length === 2 && t[1] === 'mitad' && (t[0] === 'la' || t[0] === 'una')) ||
    (t.length === 2 && t[0] === 'un' && t[1] === 'medio')
  ) return { numerador: 1, denominador: 2 };

  // multiplicadores: [el] doble / triple / cuádruple / quíntuple
  const sinArt = t.length === 2 && t[0] === 'el' ? t.slice(1) : t;
  if (sinArt.length === 1 && sinArt[0]! in MULT_ES) {
    return { numerador: MULT_ES[sinArt[0]!]!, denominador: 1 };
  }

  // ordinal + parte: [la|una] tercera parte → 1/d
  if (
    (t.length === 2 && t[1] === 'parte' && t[0]! in ORDINAL_ES) ||
    (t.length === 3 && t[2] === 'parte' && (t[0] === 'la' || t[0] === 'una') && t[1]! in ORDINAL_ES)
  ) {
    const d = ORDINAL_ES[t[t.length - 2]!]!;
    return { numerador: 1, denominador: d };
  }
  // numerador + ordinales + partes: dos terceras partes → n/d
  if (t.length === 3 && t[2] === 'partes' && t[0]! in NUM_ES && t[1]! in ORDINAL_ES_PLURAL) {
    const n = NUM_ES[t[0]!]!, d = ORDINAL_ES_PLURAL[t[1]!]!;
    return n < d ? reducir(n, d) : null;
  }

  // fracción con nombre: un tercio → 1/d; dos tercios → n/d
  if (t.length === 2) {
    if ((t[0] === 'un' || t[0] === 'una') && t[1]! in DENOM_ES) {
      return { numerador: 1, denominador: DENOM_ES[t[1]!]! };
    }
    if (t[0]! in NUM_ES && t[1]! in DENOM_ES_PLURAL) {
      const n = NUM_ES[t[0]!]!, d = DENOM_ES_PLURAL[t[1]!]!;
      return n < d ? reducir(n, d) : null;
    }
  }
  return null;
}

/* ---------------- inglés ---------------- */

const DENOM_EN: Record<string, number> = {
  third: 3, quarter: 4, fifth: 5, sixth: 6, seventh: 7,
  eighth: 8, ninth: 9, tenth: 10,
};
const DENOM_EN_PLURAL: Record<string, number> = {
  thirds: 3, quarters: 4, fifths: 5, sixths: 6, sevenths: 7,
  eighths: 8, ninths: 9, tenths: 10,
};
const NUM_EN: Record<string, number> = {
  two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9,
};
const MULT_EN: Record<string, number> = {
  double: 2, triple: 3, quadruple: 4, quintuple: 5,
};

function leerEn(t: string[]): CantidadRelativa | null {
  // half / a half / one half → 1/2
  if (
    (t.length === 1 && t[0] === 'half') ||
    (t.length === 2 && t[1] === 'half' && (t[0] === 'a' || t[0] === 'one'))
  ) return { numerador: 1, denominador: 2 };

  if (t.length === 1 && t[0]! in MULT_EN) {
    return { numerador: MULT_EN[t[0]!]!, denominador: 1 };
  }

  if (t.length === 2) {
    if ((t[0] === 'a' || t[0] === 'one') && t[1]! in DENOM_EN) {
      return { numerador: 1, denominador: DENOM_EN[t[1]!]! };
    }
    if (t[0]! in NUM_EN && t[1]! in DENOM_EN_PLURAL) {
      const n = NUM_EN[t[0]!]!, d = DENOM_EN_PLURAL[t[1]!]!;
      return n < d ? reducir(n, d) : null;
    }
  }
  return null;
}
