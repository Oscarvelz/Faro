/**
 * Plazos de una meta: mes nombrado, fecha nombrada, relativas futuras y pasadas.
 * El consumo no resuelve el día: eso exige `hoy`. Sin `hoy` el llamador
 * rechaza cualquier ancla.
 */

import {
  type Civil,
  compararCivil,
  domingoSemanaAnterior,
  domingoSemanaSiguiente,
  isoDeCivil,
  mesAnterior,
  mesSiguiente,
  parsearIso,
  resolverMesConAnio,
  resolverMesFuturoSinAnio,
  resolverNombradaConAnio,
  resolverNombradaFuturaSinAnio,
  sumarDias,
  ultimoDiaDelMes,
} from './calendario.ts';
import type { Idioma } from './tipos.ts';

export type PlazoPendiente = {
  n: number;
  resolver: (hoy: Civil) => Civil | null;
};

const MES_ES: Record<string, number> = {
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6,
  julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10,
  noviembre: 11, diciembre: 12,
};

const MES_EN: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
};

const MES_CUALQUIERA = new Set([...Object.keys(MES_ES), ...Object.keys(MES_EN)]);

const DIA_SEMANA = new Set([
  'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
]);

const RELATIVAS_ANCLA = new Set([
  'manana', 'tomorrow', 'ayer', 'yesterday', 'hoy', 'today',
  'anoche', 'tonight', 'anteayer', 'antier',
]);

const ORDINAL_EN = new Set(['st', 'nd', 'rd', 'th']);

const DIA_HABLADO_ES: Record<string, number> = {
  primero: 1, primer: 1, uno: 1, un: 1, dos: 2, tres: 3, cuatro: 4,
  cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10,
  once: 11, doce: 12, trece: 13, catorce: 14, quince: 15,
  dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
  veinte: 20, veintiuno: 21, veintiun: 21, veintidos: 22, veintitres: 23,
  veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27,
  veintiocho: 28, veintinueve: 29, treinta: 30,
};

const DIA_HABLADO_EN: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14,
  fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30,
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7,
  eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13,
  fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18,
  nineteenth: 19, twentieth: 20, thirtieth: 30,
};

function tok(tokens: string[], i: number): string | undefined {
  return tokens[i];
}

function esAnio(t: string | undefined): boolean {
  return t !== undefined && /^[0-9]{4}$/u.test(t);
}

function leerDiaDigitos(t: string | undefined): number | null {
  if (t === undefined || !/^[0-9]{1,2}$/u.test(t)) return null;
  const n = Number(t);
  if (n < 1 || n > 31) return null;
  return n;
}

function ordinalEsperado(d: number): string {
  const n = d % 100;
  if (n >= 11 && n <= 13) return 'th';
  switch (d % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

function consumirOrdinalEn(tokens: string[], i: number, dia: number): number {
  const t = tok(tokens, i);
  if (t !== undefined && ORDINAL_EN.has(t) && t === ordinalEsperado(dia)) return 1;
  return 0;
}

function leerDia(tokens: string[], i: number, idioma: Idioma): { dia: number; n: number } | null {
  const t = tok(tokens, i);
  if (t === undefined) return null;

  const dig = leerDiaDigitos(t);
  if (dig !== null) {
    let n = 1;
    if (idioma === 'en') n += consumirOrdinalEn(tokens, i + 1, dig);
    return { dia: dig, n };
  }

  if (idioma === 'es') {
    if (t === 'treinta' && tok(tokens, i + 1) === 'y') {
      const u = tok(tokens, i + 2);
      if (u === 'uno' || u === 'un') return { dia: 31, n: 3 };
    }
    const d = DIA_HABLADO_ES[t];
    if (d !== undefined) return { dia: d, n: 1 };
    return null;
  }

  if (t === 'twenty' || t === 'thirty') {
    const u = tok(tokens, i + 1);
    const base = t === 'twenty' ? 20 : 30;
    if (u !== undefined && DIA_HABLADO_EN[u] !== undefined && DIA_HABLADO_EN[u]! >= 1 && DIA_HABLADO_EN[u]! <= 9) {
      const dia = base + DIA_HABLADO_EN[u]!;
      if (dia > 31) return null;
      let n = 2;
      n += consumirOrdinalEn(tokens, i + 2, dia);
      return { dia, n };
    }
  }
  if (t === 'twentieth' || t === 'thirtieth') {
    return { dia: t === 'twentieth' ? 20 : 30, n: 1 };
  }
  if (t === 'twenty' && tok(tokens, i + 1) === 'first') return { dia: 21, n: 2 };
  if (t === 'twenty' && tok(tokens, i + 1) === 'second') return { dia: 22, n: 2 };
  if (t === 'twenty' && tok(tokens, i + 1) === 'third') return { dia: 23, n: 2 };
  if (t === 'thirty' && tok(tokens, i + 1) === 'first') return { dia: 31, n: 2 };
  const spoken = DIA_HABLADO_EN[t];
  if (spoken !== undefined) return { dia: spoken, n: 1 };
  return null;
}

function mesesDe(idioma: Idioma): Record<string, number> {
  return idioma === 'es' ? MES_ES : MES_EN;
}

function matchIso(tokens: string[], i: number): { n: number; iso: string } | null {
  if (
    esAnio(tok(tokens, i)) &&
    tok(tokens, i + 1) === '-' &&
    tok(tokens, i + 2) !== undefined &&
    /^[0-9]{2}$/u.test(tok(tokens, i + 2)!) &&
    tok(tokens, i + 3) === '-' &&
    tok(tokens, i + 4) !== undefined &&
    /^[0-9]{2}$/u.test(tok(tokens, i + 4)!)
  ) {
    const iso = `${tok(tokens, i)}-${tok(tokens, i + 2)}-${tok(tokens, i + 4)}`;
    if (parsearIso(iso) === null) return null;
    return { n: 5, iso };
  }
  return null;
}

function plazoNombrado(m: number, d: number, anio: number | null): (hoy: Civil) => Civil | null {
  return (hoy) => {
    if (anio === null) return resolverNombradaFuturaSinAnio(hoy, m, d);
    return resolverNombradaConAnio(anio, m, d);
  };
}

function plazoMes(m: number, anio: number | null): (hoy: Civil) => Civil | null {
  return (hoy) => {
    if (anio === null) return resolverMesFuturoSinAnio(hoy, m);
    return resolverMesConAnio(anio, m);
  };
}

function comerAnioEs(tokens: string[], i: number): { anio: number | null; n: number } {
  if ((tok(tokens, i) === 'de' || tok(tokens, i) === 'del') && esAnio(tok(tokens, i + 1))) {
    return { anio: Number(tok(tokens, i + 1)), n: 2 };
  }
  return { anio: null, n: 0 };
}

function comerAnioEn(tokens: string[], i: number): { anio: number | null; n: number } {
  let p = i;
  if (tok(tokens, p) === ',') p += 1;
  if (esAnio(tok(tokens, p))) return { anio: Number(tok(tokens, p)), n: p - i + 1 };
  return { anio: null, n: 0 };
}

/** Cuerpo de fecha/mes/relativa, sin el prefijo `para`/`by`/`antes del`/`el`. */
function consumirCuerpoPlazo(tokens: string[], i: number, idioma: Idioma): PlazoPendiente | null {
  const start = i;
  let p = i;
  const meses = mesesDe(idioma);

  const iso = matchIso(tokens, p);
  if (iso !== null) {
    const civil = parsearIso(iso.iso)!;
    return {
      n: iso.n,
      resolver: () => civil,
    };
  }

  if (idioma === 'es') {
    if (tok(tokens, p) === 'manana') {
      return { n: 1, resolver: (hoy) => sumarDias(hoy, 1) };
    }
    if (tok(tokens, p) === 'hoy') {
      return { n: 1, resolver: (hoy) => hoy };
    }
    if (tok(tokens, p) === 'ayer') {
      return { n: 1, resolver: (hoy) => sumarDias(hoy, -1) };
    }
    if (tok(tokens, p) === 'fin' && tok(tokens, p + 1) === 'de' && tok(tokens, p + 2) === 'mes') {
      return { n: 3, resolver: (hoy) => ultimoDiaDelMes(hoy.y, hoy.m) };
    }
    if (tok(tokens, p) === 'fin' && tok(tokens, p + 1) === 'de' && (tok(tokens, p + 2) === 'ano' || tok(tokens, p + 2) === 'año')) {
      return { n: 3, resolver: (hoy) => ({ y: hoy.y, m: 12, d: 31 }) };
    }
    if (tok(tokens, p) === 'este' && tok(tokens, p + 1) === 'mes') {
      return { n: 2, resolver: (hoy) => ultimoDiaDelMes(hoy.y, hoy.m) };
    }
    if (tok(tokens, p) === 'este' && tok(tokens, p + 1) === 'ano') {
      return { n: 2, resolver: (hoy) => ({ y: hoy.y, m: 12, d: 31 }) };
    }

    // el mes que viene / el proximo mes / el mes pasado
    let q = p;
    if (tok(tokens, q) === 'el') q += 1;
    if (tok(tokens, q) === 'mes' && tok(tokens, q + 1) === 'que' && tok(tokens, q + 2) === 'viene') {
      return {
        n: q + 3 - start,
        resolver: (hoy) => {
          const sig = mesSiguiente(hoy.y, hoy.m);
          return sig === null ? null : ultimoDiaDelMes(sig.y, sig.m);
        },
      };
    }
    if (tok(tokens, q) === 'proximo' && tok(tokens, q + 1) === 'mes') {
      return {
        n: q + 2 - start,
        resolver: (hoy) => {
          const sig = mesSiguiente(hoy.y, hoy.m);
          return sig === null ? null : ultimoDiaDelMes(sig.y, sig.m);
        },
      };
    }
    if (tok(tokens, q) === 'mes' && tok(tokens, q + 1) === 'pasado') {
      return {
        n: q + 2 - start,
        resolver: (hoy) => {
          const ant = mesAnterior(hoy.y, hoy.m);
          return ant === null ? null : ultimoDiaDelMes(ant.y, ant.m);
        },
      };
    }
    if (tok(tokens, q) === 'ano' && tok(tokens, q + 1) === 'que' && tok(tokens, q + 2) === 'viene') {
      return { n: q + 3 - start, resolver: (hoy) => ({ y: hoy.y + 1, m: 12, d: 31 }) };
    }
    if (tok(tokens, q) === 'proximo' && tok(tokens, q + 1) === 'ano') {
      return { n: q + 2 - start, resolver: (hoy) => ({ y: hoy.y + 1, m: 12, d: 31 }) };
    }
    if (tok(tokens, q) === 'ano' && tok(tokens, q + 1) === 'pasado') {
      return { n: q + 2 - start, resolver: (hoy) => ({ y: hoy.y - 1, m: 12, d: 31 }) };
    }

    q = p;
    if (tok(tokens, q) === 'la') q += 1;
    if (tok(tokens, q) === 'proxima' && tok(tokens, q + 1) === 'semana') {
      return { n: q + 2 - start, resolver: (hoy) => domingoSemanaSiguiente(hoy) };
    }
    if (tok(tokens, q) === 'semana' && tok(tokens, q + 1) === 'que' && tok(tokens, q + 2) === 'viene') {
      return { n: q + 3 - start, resolver: (hoy) => domingoSemanaSiguiente(hoy) };
    }
    if (tok(tokens, q) === 'semana' && tok(tokens, q + 1) === 'pasada') {
      return { n: q + 2 - start, resolver: (hoy) => domingoSemanaAnterior(hoy) };
    }

    // fecha nombrada: [el] <D> de <mes> [de YYYY]
    q = p;
    if (tok(tokens, q) === 'el') q += 1;
    const dia = leerDia(tokens, q, 'es');
    if (dia !== null && tok(tokens, q + dia.n) === 'de') {
      const mesTok = tok(tokens, q + dia.n + 1);
      if (mesTok !== undefined && meses[mesTok] !== undefined) {
        const mes = meses[mesTok]!;
        const tras = q + dia.n + 2;
        const anio = comerAnioEs(tokens, tras);
        return { n: tras + anio.n - start, resolver: plazoNombrado(mes, dia.dia, anio.anio) };
      }
    }

    // mes nombrado: [el] diciembre [de YYYY]
    q = p;
    if (tok(tokens, q) === 'el') q += 1;
    const mesTok = tok(tokens, q);
    if (mesTok !== undefined && meses[mesTok] !== undefined) {
      const mes = meses[mesTok]!;
      const anio = comerAnioEs(tokens, q + 1);
      return { n: q + 1 + anio.n - start, resolver: plazoMes(mes, anio.anio) };
    }

    return null;
  }

  // English
  if (tok(tokens, p) === 'tomorrow') {
    return { n: 1, resolver: (hoy) => sumarDias(hoy, 1) };
  }
  if (tok(tokens, p) === 'today') {
    return { n: 1, resolver: (hoy) => hoy };
  }
  if (tok(tokens, p) === 'yesterday') {
    return { n: 1, resolver: (hoy) => sumarDias(hoy, -1) };
  }
  if (tok(tokens, p) === 'next' && tok(tokens, p + 1) === 'month') {
    return {
      n: 2,
      resolver: (hoy) => {
        const sig = mesSiguiente(hoy.y, hoy.m);
        return sig === null ? null : ultimoDiaDelMes(sig.y, sig.m);
      },
    };
  }
  if (tok(tokens, p) === 'next' && tok(tokens, p + 1) === 'year') {
    return { n: 2, resolver: (hoy) => ({ y: hoy.y + 1, m: 12, d: 31 }) };
  }
  if (tok(tokens, p) === 'next' && tok(tokens, p + 1) === 'week') {
    return { n: 2, resolver: (hoy) => domingoSemanaSiguiente(hoy) };
  }
  if (tok(tokens, p) === 'last' && tok(tokens, p + 1) === 'month') {
    return {
      n: 2,
      resolver: (hoy) => {
        const ant = mesAnterior(hoy.y, hoy.m);
        return ant === null ? null : ultimoDiaDelMes(ant.y, ant.m);
      },
    };
  }
  if (tok(tokens, p) === 'last' && tok(tokens, p + 1) === 'year') {
    return { n: 2, resolver: (hoy) => ({ y: hoy.y - 1, m: 12, d: 31 }) };
  }
  if (tok(tokens, p) === 'last' && tok(tokens, p + 1) === 'week') {
    return { n: 2, resolver: (hoy) => domingoSemanaAnterior(hoy) };
  }

  let q = p;
  if (tok(tokens, q) === 'the') q += 1;
  if (tok(tokens, q) === 'end' && tok(tokens, q + 1) === 'of' && tok(tokens, q + 2) === 'the' && tok(tokens, q + 3) === 'month') {
    return { n: q + 4 - start, resolver: (hoy) => ultimoDiaDelMes(hoy.y, hoy.m) };
  }
  if (tok(tokens, q) === 'end' && tok(tokens, q + 1) === 'of' && tok(tokens, q + 2) === 'the' && tok(tokens, q + 3) === 'year') {
    return { n: q + 4 - start, resolver: (hoy) => ({ y: hoy.y, m: 12, d: 31 }) };
  }
  if (tok(tokens, p) === 'this' && tok(tokens, p + 1) === 'month') {
    return { n: 2, resolver: (hoy) => ultimoDiaDelMes(hoy.y, hoy.m) };
  }
  if (tok(tokens, p) === 'this' && tok(tokens, p + 1) === 'year') {
    return { n: 2, resolver: (hoy) => ({ y: hoy.y, m: 12, d: 31 }) };
  }

  // March 15[, YYYY] / March 15th
  const mesEn = tok(tokens, p);
  if (mesEn !== undefined && meses[mesEn] !== undefined) {
    const mes = meses[mesEn]!;
    const dia = leerDia(tokens, p + 1, 'en');
    if (dia !== null) {
      const tras = p + 1 + dia.n;
      const anio = comerAnioEn(tokens, tras);
      return { n: tras + anio.n - start, resolver: plazoNombrado(mes, dia.dia, anio.anio) };
    }
    const anio = comerAnioEn(tokens, p + 1);
    return { n: 1 + anio.n, resolver: plazoMes(mes, anio.anio) };
  }

  // 15 March [YYYY]
  const diaEn = leerDia(tokens, p, 'en');
  if (diaEn !== null) {
    const mesTok = tok(tokens, p + diaEn.n);
    if (mesTok !== undefined && meses[mesTok] !== undefined) {
      const mes = meses[mesTok]!;
      const tras = p + diaEn.n + 1;
      const anio = comerAnioEn(tokens, tras);
      return { n: tras + anio.n - start, resolver: plazoNombrado(mes, diaEn.dia, anio.anio) };
    }
  }

  return null;
}

function saltarComa(tokens: string[], i: number): number {
  return tok(tokens, i) === ',' ? i + 1 : i;
}

/**
 * Consume un plazo con prefijo de meta.
 * `es`: `para …`, `antes del …`, `antes de …`, o `el …` si es claramente fecha.
 * `en`: `by …`.
 */
export function consumirPlazo(
  tokens: string[],
  i: number,
  idioma: Idioma,
  opciones: { permitirElSinPara?: boolean } = {},
): PlazoPendiente | null {
  const start = i;
  let p = i;
  if (tok(tokens, p) === ',') p += 1;

  if (idioma === 'es') {
    if (tok(tokens, p) === 'para') {
      p += 1;
    } else if (tok(tokens, p) === 'antes' && (tok(tokens, p + 1) === 'del' || tok(tokens, p + 1) === 'de')) {
      p += 2;
    } else if (opciones.permitirElSinPara && tok(tokens, p) === 'el') {
      // `el` se queda: el cuerpo puede necesitarlo (`el 15 de marzo`, `el mes que viene`).
    } else {
      return null;
    }
    const cuerpo = consumirCuerpoPlazo(tokens, p, 'es');
    if (cuerpo === null) return null;
    return { n: p + cuerpo.n - start, resolver: cuerpo.resolver };
  }

  if (tok(tokens, p) !== 'by') return null;
  p += 1;
  const cuerpo = consumirCuerpoPlazo(tokens, p, 'en');
  if (cuerpo === null) return null;
  let n = p + cuerpo.n - start;
  const tras = start + n;
  if (tok(tokens, tras) === ',') n += 1;
  return { n, resolver: cuerpo.resolver };
}

export function pareceInicioDePlazo(tokens: string[], i: number, idioma: Idioma): boolean {
  return consumirPlazo(tokens, i, idioma, { permitirElSinPara: true }) !== null;
}

/**
 * ¿La frase trae un ancla de plazo? Se usa para cortar sin `hoy`.
 * Incluye meses, relativas, días de semana y fechas ISO, aunque el prefijo falte.
 */
export function hayAnclaDePlazo(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (MES_CUALQUIERA.has(t) || RELATIVAS_ANCLA.has(t) || DIA_SEMANA.has(t)) return true;
    if (t === 'by' || t === 'antes') return true;
    if (matchIso(tokens, i) !== null) return true;
    if (t === 'fin' && tokens[i + 1] === 'de' && (tokens[i + 2] === 'mes' || tokens[i + 2] === 'ano')) return true;
    if (t === 'end' && tokens[i + 1] === 'of') return true;
    if ((t === 'next' || t === 'last' || t === 'this') && (tokens[i + 1] === 'month' || tokens[i + 1] === 'year' || tokens[i + 1] === 'week')) {
      return true;
    }
    if ((t === 'proximo' || t === 'proxima' || t === 'pasado' || t === 'pasada' || t === 'este') &&
      (tokens[i + 1] === 'mes' || tokens[i + 1] === 'ano' || tokens[i + 1] === 'semana' || t === 'este')) {
      if (t === 'este' && (tokens[i + 1] === 'mes' || tokens[i + 1] === 'ano')) return true;
      if (t !== 'este') return true;
    }
    if (t === 'mes' && tokens[i + 1] === 'que' && tokens[i + 2] === 'viene') return true;
    if (t === 'ano' && tokens[i + 1] === 'que' && tokens[i + 2] === 'viene') return true;
    if (t === 'semana' && tokens[i + 1] === 'que' && tokens[i + 2] === 'viene') return true;
    if (t === 'mes' && tokens[i + 1] === 'pasado') return true;
    if (t === 'semana' && tokens[i + 1] === 'pasada') return true;
    if (t === 'ano' && tokens[i + 1] === 'pasado') return true;
  }
  return false;
}

export function resolverPlazoVivo(plazo: PlazoPendiente, hoy: Civil): string | null {
  const civil = plazo.resolver(hoy);
  if (civil === null) return null;
  if (compararCivil(civil, hoy) < 0) return null;
  return isoDeCivil(civil);
}

export { saltarComa };
