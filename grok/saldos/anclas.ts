/**
 * Anclas temporales de cláusula: al inicio o al final de la frase.
 * Una sola ancla resoluble a un día concreto. El resto → rechazo.
 */

import {
  type Civil,
  domingoSemanaAnterior,
  isoDeCivil,
  parsearIso,
  resolverNombradaConAnio,
  resolverNombradaSinAnio,
  sumarDias,
  ultimoDiaAnioAnterior,
  ultimoDiaMesAnterior,
} from './calendario.ts';
import type { Idioma } from './tipos.ts';

export type ExtraccionAncla =
  | { ok: true; resto: string[]; fecha: string }
  | { ok: false; razon: 'sin-ancla' | 'rechazo' };

type MatchAncla = { n: number; resolver: (hoy: Civil) => Civil | null };

const MES_ES: Record<string, number> = {
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6,
  julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10,
  noviembre: 11, diciembre: 12,
};

const MES_EN: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
};

const DIA_SEMANA = new Set([
  'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
]);

const FUTURO = new Set([
  'manana', 'tomorrow', 'tonight', 'anoche',
  'proximo', 'proxima', 'proximos', 'proximas', 'next',
  'tendra', 'tendre', 'tendras', 'tendran', 'tendremos', 'tendria',
  'sera', 'seran', 'habra',
]);

const VAGO = new Set([
  'antes', 'previously', 'recently', 'recentemente', 'pronto', 'soon',
  'entonces', 'then', 'earlier', 'later', 'despues', 'luego',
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

/** Día 1–31 en dígitos o palabras. Devuelve `{ dia, n }` o `null`. */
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

function resolverNombrada(hoy: Civil, m: number, d: number, anio: number | null): Civil | null {
  if (anio === null) return resolverNombradaSinAnio(hoy, m, d);
  return resolverNombradaConAnio(hoy, anio, m, d);
}

function matchIsoTrasPrefijo(tokens: string[], i: number): { n: number; iso: string } | null {
  // YYYY - MM - DD  (el tokenizador parte el guion)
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

function matchNombradaEs(tokens: string[], i: number): MatchAncla | null {
  let p = i;
  if (tok(tokens, p) === 'para' && tok(tokens, p + 1) === 'el') p += 2;
  else if (tok(tokens, p) === 'al') p += 1;
  else if (tok(tokens, p) === 'el') p += 1;
  else return null;

  const iso = matchIsoTrasPrefijo(tokens, p);
  if (iso !== null) {
    const civil = parsearIso(iso.iso)!;
    return {
      n: p - i + iso.n,
      resolver: (hoy) => resolverNombradaConAnio(hoy, civil.y, civil.m, civil.d),
    };
  }

  const dia = leerDia(tokens, p, 'es');
  if (dia === null) return null;
  p += dia.n;
  if (tok(tokens, p) !== 'de') return null;
  p += 1;
  const mesTok = tok(tokens, p);
  if (mesTok === undefined || MES_ES[mesTok] === undefined) return null;
  const mes = MES_ES[mesTok]!;
  p += 1;
  let anio: number | null = null;
  if (tok(tokens, p) === 'de' && esAnio(tok(tokens, p + 1))) {
    anio = Number(tok(tokens, p + 1));
    p += 2;
  }
  const d = dia.dia;
  return {
    n: p - i,
    resolver: (hoy) => resolverNombrada(hoy, mes, d, anio),
  };
}

function matchNombradaEn(tokens: string[], i: number, exigeOn: boolean, exigeComaFinal: boolean): MatchAncla | null {
  let p = i;
  if (tok(tokens, p) === 'on') p += 1;
  else if (exigeOn) return null;

  const iso = matchIsoTrasPrefijo(tokens, p);
  if (iso !== null) {
    if (exigeOn && tok(tokens, i) !== 'on') return null;
    const civil = parsearIso(iso.iso)!;
    let n = p - i + iso.n;
    if (exigeComaFinal) {
      if (tok(tokens, i + n) !== ',') return null;
      n += 1;
    }
    return {
      n,
      resolver: (hoy) => resolverNombradaConAnio(hoy, civil.y, civil.m, civil.d),
    };
  }

  // Month D[, YYYY]
  const mesTok = tok(tokens, p);
  if (mesTok !== undefined && MES_EN[mesTok] !== undefined) {
    const mes = MES_EN[mesTok]!;
    const dia = leerDia(tokens, p + 1, 'en');
    if (dia === null) return null;
    p = p + 1 + dia.n;
    let anio: number | null = null;
    if (tok(tokens, p) === ',' && esAnio(tok(tokens, p + 1))) {
      anio = Number(tok(tokens, p + 1));
      p += 2;
    } else if (esAnio(tok(tokens, p))) {
      anio = Number(tok(tokens, p));
      p += 1;
    }
    if (exigeComaFinal) {
      if (tok(tokens, p) !== ',') return null;
      p += 1;
    }
    const d = dia.dia;
    return { n: p - i, resolver: (hoy) => resolverNombrada(hoy, mes, d, anio) };
  }

  // D Month [YYYY]
  const dia = leerDia(tokens, p, 'en');
  if (dia === null) return null;
  const mes2 = tok(tokens, p + dia.n);
  if (mes2 === undefined || MES_EN[mes2] === undefined) return null;
  p = p + dia.n + 1;
  let anio: number | null = null;
  if (tok(tokens, p) === ',' && esAnio(tok(tokens, p + 1))) {
    anio = Number(tok(tokens, p + 1));
    p += 2;
  } else if (esAnio(tok(tokens, p))) {
    anio = Number(tok(tokens, p));
    p += 1;
  }
  if (exigeComaFinal) {
    if (tok(tokens, p) !== ',') return null;
    p += 1;
  }
  const mes = MES_EN[mes2]!;
  const d = dia.dia;
  return { n: p - i, resolver: (hoy) => resolverNombrada(hoy, mes, d, anio) };
}

function matchRelativa(tokens: string[], i: number, idioma: Idioma): MatchAncla | null {
  const t0 = tok(tokens, i);
  if (t0 === undefined) return null;

  if (idioma === 'es') {
    if (t0 === 'hoy') return { n: 1, resolver: (hoy) => hoy };
    if (t0 === 'ayer') return { n: 1, resolver: (hoy) => sumarDias(hoy, -1) };
    if (t0 === 'anteayer' || t0 === 'antier') return { n: 1, resolver: (hoy) => sumarDias(hoy, -2) };
    if (t0 === 'la' && tok(tokens, i + 1) === 'semana' && tok(tokens, i + 2) === 'pasada') {
      return { n: 3, resolver: (hoy) => domingoSemanaAnterior(hoy) };
    }
    if (t0 === 'el' && tok(tokens, i + 1) === 'mes' && tok(tokens, i + 2) === 'pasado') {
      return { n: 3, resolver: (hoy) => ultimoDiaMesAnterior(hoy) };
    }
    if (t0 === 'el' && tok(tokens, i + 1) === 'ano' && tok(tokens, i + 2) === 'pasado') {
      return { n: 3, resolver: (hoy) => ultimoDiaAnioAnterior(hoy) };
    }
    if (
      t0 === 'a' && tok(tokens, i + 1) === 'fin' && tok(tokens, i + 2) === 'de' &&
      tok(tokens, i + 3) === 'mes' && tok(tokens, i + 4) === 'pasado'
    ) {
      return { n: 5, resolver: (hoy) => ultimoDiaMesAnterior(hoy) };
    }
    if (
      t0 === 'al' && tok(tokens, i + 1) === 'cierre' && tok(tokens, i + 2) === 'del' &&
      tok(tokens, i + 3) === 'mes' && tok(tokens, i + 4) === 'pasado'
    ) {
      return { n: 5, resolver: (hoy) => ultimoDiaMesAnterior(hoy) };
    }
    return null;
  }

  if (t0 === 'today') return { n: 1, resolver: (hoy) => hoy };
  if (t0 === 'yesterday') return { n: 1, resolver: (hoy) => sumarDias(hoy, -1) };
  if (
    t0 === 'the' && tok(tokens, i + 1) === 'day' && tok(tokens, i + 2) === 'before' &&
    tok(tokens, i + 3) === 'yesterday'
  ) {
    return { n: 4, resolver: (hoy) => sumarDias(hoy, -2) };
  }
  if (t0 === 'last' && tok(tokens, i + 1) === 'week') {
    return { n: 2, resolver: (hoy) => domingoSemanaAnterior(hoy) };
  }
  if (t0 === 'last' && tok(tokens, i + 1) === 'month') {
    return { n: 2, resolver: (hoy) => ultimoDiaMesAnterior(hoy) };
  }
  if (t0 === 'last' && tok(tokens, i + 1) === 'year') {
    return { n: 2, resolver: (hoy) => ultimoDiaAnioAnterior(hoy) };
  }
  return null;
}

function matchAnclaEn(tokens: string[], i: number, idioma: Idioma, alInicio: boolean): MatchAncla | null {
  const rel = matchRelativa(tokens, i, idioma);
  if (rel !== null) return rel;
  if (idioma === 'es') return matchNombradaEs(tokens, i);
  // Inglés al inicio: `on …` o `<Month> <D>,` con coma.
  if (alInicio) {
    if (tok(tokens, i) === 'on') return matchNombradaEn(tokens, i, true, false);
    return matchNombradaEn(tokens, i, false, true);
  }
  return matchNombradaEn(tokens, i, true, false);
}

function hayFuturoVagoOSemana(tokens: string[]): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (DIA_SEMANA.has(t) || FUTURO.has(t) || VAGO.has(t)) return true;
    if (t === 'will') return true;
    if (t === 'que' && tokens[i + 1] === 'viene') return true;
    if (t === 'hace' && (tokens[i + 1] === 'tiempo' || tokens[i + 1] === 'mucho')) return true;
    if (t === 'long' && tokens[i + 1] === 'ago') return true;
    if (t === 'otro' && tokens[i + 1] === 'dia') return true;
    if (t === 'other' && tokens[i + 1] === 'day') return true;
    if (t === 'pasado' && tokens[i + 1] === 'manana') return true;
  }
  return false;
}

function esMes(t: string, idioma: Idioma): boolean {
  return idioma === 'es' ? MES_ES[t] !== undefined : MES_EN[t] !== undefined;
}

function senalTemporal(tokens: string[], idioma: Idioma): boolean {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (esMes(t, idioma)) return true;
    if (idioma === 'es') {
      if (t === 'hoy' || t === 'ayer' || t === 'anteayer' || t === 'antier') return true;
      if (t === 'semana' || t === 'mes' || t === 'ano') return true;
    } else {
      if (t === 'today' || t === 'yesterday' || t === 'tomorrow') return true;
      if (t === 'week' || t === 'month' || t === 'year') return true;
      if (t === 'day' && tokens[i + 1] === 'before') return true;
    }
    if (t === '-') return true;
  }
  return false;
}

function comerComaInicial(tokens: string[]): string[] {
  if (tokens[0] === ',') return tokens.slice(1);
  return tokens;
}

function comerComaFinal(tokens: string[]): string[] {
  if (tokens.length > 0 && tokens[tokens.length - 1] === ',') return tokens.slice(0, -1);
  return tokens;
}

/**
 * Extrae como máximo un ancla de cláusula (inicio o final).
 * Dos anclas, ancla en medio, fecha inválida o futura → rechazo.
 */
export function extraerAncla(tokens: string[], idioma: Idioma, hoy: Civil): ExtraccionAncla {
  if (hayFuturoVagoOSemana(tokens)) return { ok: false, razon: 'rechazo' };

  const pref = matchAnclaEn(tokens, 0, idioma, true);
  let restoPref = pref === null ? tokens : comerComaInicial(tokens.slice(pref.n));

  let suf: MatchAncla | null = null;
  let inicioSuf = -1;
  const base = pref === null ? tokens : restoPref;
  for (let i = 1; i < base.length; i++) {
    const m = matchAnclaEn(base, i, idioma, false);
    if (m !== null && i + m.n === base.length) {
      suf = m;
      inicioSuf = i;
      break;
    }
  }

  if (pref !== null && suf !== null) return { ok: false, razon: 'rechazo' };

  if (pref !== null) {
    if (restoPref.length === 0) return { ok: false, razon: 'rechazo' };
    if (senalTemporal(restoPref, idioma)) return { ok: false, razon: 'rechazo' };
    const civil = pref.resolver(hoy);
    if (civil === null) return { ok: false, razon: 'rechazo' };
    return { ok: true, resto: restoPref, fecha: isoDeCivil(civil) };
  }

  if (suf !== null) {
    let resto = base.slice(0, inicioSuf);
    resto = comerComaFinal(resto);
    if (resto.length === 0) return { ok: false, razon: 'rechazo' };
    if (senalTemporal(resto, idioma)) return { ok: false, razon: 'rechazo' };
    const civil = suf.resolver(hoy);
    if (civil === null) return { ok: false, razon: 'rechazo' };
    return { ok: true, resto, fecha: isoDeCivil(civil) };
  }

  if (senalTemporal(tokens, idioma)) return { ok: false, razon: 'rechazo' };
  return { ok: false, razon: 'sin-ancla' };
}

/**
 * Sin `hoy` no se resuelve ninguna ancla: si la frase trae marca temporal
 * de cláusula, relativa, mes, día de semana o futuro/vago, se considera anclada.
 */
export function pareceFraseAnclada(tokens: string[], idioma: Idioma): boolean {
  if (hayFuturoVagoOSemana(tokens)) return true;
  if (senalTemporal(tokens, idioma)) return true;
  if (matchAnclaEn(tokens, 0, idioma, true) !== null) return true;
  for (let i = 1; i < tokens.length; i++) {
    const m = matchAnclaEn(tokens, i, idioma, false);
    if (m !== null && i + m.n === tokens.length) return true;
  }
  return false;
}

