/**
 * Fechas de inicio de un programa recurrente.
 *
 * Completa con año: determinista, no necesita `hoy`.
 * Relativa o parcial: exige `hoy` civil válido. Sin `hoy` el llamador
 * devuelve `null` y no consulta ningún reloj.
 */

import {
  type Civil,
  diaSemanaQueViene,
  isoDeCivil,
  lunesSemanaSiguiente,
  parsearIso,
  resolverNombradaConAnio,
  resolverNombradaFuturaSinAnio,
  sumarDias,
} from './calendario.ts';
import { consumirNumero } from './numeros.ts';
import type { Idioma } from './tipos.ts';

export type FechaInicio =
  | { clase: 'completa'; fecha: string; n: number }
  | { clase: 'relativa'; resolver: (hoy: Civil) => Civil | null; n: number };

const MES_ES: Record<string, number> = {
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6,
  julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10,
  noviembre: 11, diciembre: 12,
};

const MES_EN: Record<string, number> = {
  january: 1, jan: 1, february: 2, feb: 2, march: 3, mar: 3,
  april: 4, apr: 4, may: 5, june: 6, jun: 6, july: 7, jul: 7,
  august: 8, aug: 8, september: 9, sept: 9, sep: 9,
  october: 10, oct: 10, november: 11, nov: 11, december: 12, dec: 12,
};

const DIA_ES: Record<string, number> = {
  lunes: 0, martes: 1, miercoles: 2, jueves: 3, viernes: 4, sabado: 5, domingo: 6,
};

const DIA_EN: Record<string, number> = {
  monday: 0, tuesday: 1, wednesday: 2, thursday: 3,
  friday: 4, saturday: 5, sunday: 6,
};

const ORDINAL_EN = new Set(['st', 'nd', 'rd', 'th']);

function tok(tokens: string[], i: number): string | undefined {
  return tokens[i];
}

function enteroDia(tokens: string[], i: number, idioma: Idioma): { dia: number; n: number } | null {
  const num = consumirNumero(tokens, i, idioma);
  if (num === null || num.valor.scale !== 0) return null;
  const dia = Number(num.valor.scaled);
  if (!Number.isInteger(dia) || dia < 1 || dia > 31) return null;
  let extra = 0;
  if (idioma === 'en' && ORDINAL_EN.has(tok(tokens, i + num.n) ?? '')) extra = 1;
  return { dia, n: num.n + extra };
}

function anioEn(tokens: string[], i: number): { y: number; n: number } | null {
  const t = tok(tokens, i);
  if (t === undefined || !/^[0-9]{4}$/u.test(t)) return null;
  const y = Number(t);
  if (y < 1 || y > 9999) return null;
  return { y, n: 1 };
}

function isoEn(tokens: string[], i: number): { fecha: string; n: number } | null {
  if (tok(tokens, i + 1) !== '-' || tok(tokens, i + 3) !== '-') return null;
  const y = tok(tokens, i);
  const m = tok(tokens, i + 2);
  const d = tok(tokens, i + 4);
  if (y === undefined || m === undefined || d === undefined) return null;
  const iso = `${y}-${m}-${d}`;
  if (parsearIso(iso) === null) return null;
  return { fecha: iso, n: 5 };
}

function mesDe(token: string | undefined, idioma: Idioma): number | null {
  if (token === undefined) return null;
  if (idioma === 'es') return MES_ES[token] ?? null;
  return MES_EN[token] ?? null;
}

function completa(y: number, m: number, d: number, n: number): FechaInicio | null {
  const c = resolverNombradaConAnio(y, m, d);
  if (c === null) return null;
  return { clase: 'completa', fecha: isoDeCivil(c), n };
}

function parcial(m: number, d: number, n: number): FechaInicio {
  return {
    clase: 'relativa',
    n,
    resolver: (hoy) => resolverNombradaFuturaSinAnio(hoy, m, d),
  };
}

/** Lee una fecha de inicio a partir de `i` (después de la marca). */
export function leerFechaInicio(tokens: string[], i: number, idioma: Idioma): FechaInicio | 'invalida' | null {
  return idioma === 'es' ? fechaEs(tokens, i) : fechaEn(tokens, i);
}

function fechaEs(tokens: string[], i: number): FechaInicio | 'invalida' | null {
  let j = i;
  if (tok(tokens, j) === 'el' || tok(tokens, j) === 'la' || tok(tokens, j) === 'los') j += 1;

  const iso = isoEn(tokens, j);
  if (iso !== null) return { clase: 'completa', fecha: iso.fecha, n: iso.n + (j - i) };

  if (tok(tokens, j) === 'hoy') {
    return { clase: 'relativa', n: j - i + 1, resolver: (hoy) => hoy };
  }
  if (tok(tokens, j) === 'manana') {
    return { clase: 'relativa', n: j - i + 1, resolver: (hoy) => sumarDias(hoy, 1) };
  }

  // la próxima semana / la semana que viene
  if (tok(tokens, i) === 'la' || tok(tokens, j) === 'proxima' || tok(tokens, j) === 'semana') {
    let k = i;
    if (tok(tokens, k) === 'la') k += 1;
    if (tok(tokens, k) === 'proxima' && tok(tokens, k + 1) === 'semana') {
      return { clase: 'relativa', n: k + 2 - i, resolver: (hoy) => lunesSemanaSiguiente(hoy) };
    }
    if (tok(tokens, k) === 'semana' && tok(tokens, k + 1) === 'que' && tok(tokens, k + 2) === 'viene') {
      return { clase: 'relativa', n: k + 3 - i, resolver: (hoy) => lunesSemanaSiguiente(hoy) };
    }
  }

  // el próximo lunes / el lunes que viene
  {
    let k = i;
    if (tok(tokens, k) === 'el') k += 1;
    if (tok(tokens, k) === 'proximo' || tok(tokens, k) === 'proxima') {
      const dow = DIA_ES[tok(tokens, k + 1) ?? ''];
      if (dow !== undefined) {
        return {
          clase: 'relativa',
          n: k + 2 - i,
          resolver: (hoy) => diaSemanaQueViene(hoy, dow),
        };
      }
    }
    const dow = DIA_ES[tok(tokens, k) ?? ''];
    if (dow !== undefined && tok(tokens, k + 1) === 'que' && tok(tokens, k + 2) === 'viene') {
      return {
        clase: 'relativa',
        n: k + 3 - i,
        resolver: (hoy) => diaSemanaQueViene(hoy, dow),
      };
    }
  }

  const d = enteroDia(tokens, j, 'es');
  if (d !== null && tok(tokens, j + d.n) === 'de') {
    const m = mesDe(tok(tokens, j + d.n + 1), 'es');
    if (m !== null) {
      let n = d.n + 2;
      let k = j + n;
      if (tok(tokens, k) === 'de' || tok(tokens, k) === 'del') {
        const y = anioEn(tokens, k + 1);
        if (y !== null) {
          const c = completa(y.y, m, d.dia, (j - i) + n + 1 + y.n);
          return c ?? 'invalida';
        }
      }
      return parcial(m, d.dia, (j - i) + n);
    }
  }

  return null;
}

function fechaEn(tokens: string[], i: number): FechaInicio | 'invalida' | null {
  let j = i;
  if (tok(tokens, j) === 'on' || tok(tokens, j) === 'the') j += 1;

  const iso = isoEn(tokens, j);
  if (iso !== null) return { clase: 'completa', fecha: iso.fecha, n: iso.n + (j - i) };

  if (tok(tokens, j) === 'today') {
    return { clase: 'relativa', n: j - i + 1, resolver: (hoy) => hoy };
  }
  if (tok(tokens, j) === 'tomorrow') {
    return { clase: 'relativa', n: j - i + 1, resolver: (hoy) => sumarDias(hoy, 1) };
  }

  if (tok(tokens, j) === 'next') {
    if (tok(tokens, j + 1) === 'week') {
      return { clase: 'relativa', n: j - i + 2, resolver: (hoy) => lunesSemanaSiguiente(hoy) };
    }
    const dow = DIA_EN[tok(tokens, j + 1) ?? ''];
    if (dow !== undefined) {
      return {
        clase: 'relativa',
        n: j - i + 2,
        resolver: (hoy) => diaSemanaQueViene(hoy, dow),
      };
    }
  }

  // January 15[,] 2027 / January 15th, 2027
  const m1 = mesDe(tok(tokens, j), 'en');
  if (m1 !== null) {
    const d = enteroDia(tokens, j + 1, 'en');
    if (d !== null) {
      let n = 1 + d.n;
      let k = j + n;
      if (tok(tokens, k) === ',') {
        k += 1;
        n += 1;
      }
      const y = anioEn(tokens, k);
      if (y !== null) {
        const c = completa(y.y, m1, d.dia, (j - i) + n + y.n);
        return c ?? 'invalida';
      }
      return parcial(m1, d.dia, (j - i) + n);
    }
  }

  // 15 January 2027 / the 15th of January 2027
  const d2 = enteroDia(tokens, j, 'en');
  if (d2 !== null) {
    let k = j + d2.n;
    let n = d2.n;
    if (tok(tokens, k) === 'of') {
      k += 1;
      n += 1;
    }
    const m2 = mesDe(tok(tokens, k), 'en');
    if (m2 !== null) {
      k += 1;
      n += 1;
      if (tok(tokens, k) === ',') {
        k += 1;
        n += 1;
      }
      const y = anioEn(tokens, k);
      if (y !== null) {
        const c = completa(y.y, m2, d2.dia, (j - i) + n + y.n);
        return c ?? 'invalida';
      }
      return parcial(m2, d2.dia, (j - i) + n);
    }
  }

  return null;
}

export type HallazgoInicio = {
  desde: number;
  hasta: number;
  fecha: FechaInicio;
};

function marcaInicioEs(tokens: string[], i: number): number | null {
  if (tok(tokens, i) === 'desde') return 1;
  if (tok(tokens, i) === 'a' && tok(tokens, i + 1) === 'partir') {
    if (tok(tokens, i + 2) === 'de' || tok(tokens, i + 2) === 'del') return 3;
  }
  return null;
}

function marcaInicioEn(tokens: string[], i: number): number | null {
  if (tok(tokens, i) === 'starting') return 1;
  return null;
}

/**
 * Busca a lo sumo una fecha de inicio.
 * Marca sin fecha legible, fecha civil inválida o dos marcas → `null` de rechazo
 * vía `{ ok: false }`.
 */
export function buscarInicio(
  tokens: string[],
  idioma: Idioma,
): { ok: true; hallazgo: HallazgoInicio | null } | { ok: false } {
  const hallados: HallazgoInicio[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const marca = idioma === 'es' ? marcaInicioEs(tokens, i) : marcaInicioEn(tokens, i);
    if (marca === null) continue;
    const fecha = leerFechaInicio(tokens, i + marca, idioma);
    if (fecha === null || fecha === 'invalida') return { ok: false };
    hallados.push({ desde: i, hasta: i + marca + fecha.n, fecha });
  }
  if (hallados.length > 1) return { ok: false };
  return { ok: true, hallazgo: hallados[0] ?? null };
}

export function resolverInicio(fecha: FechaInicio, hoy: Civil | null): string | null {
  if (fecha.clase === 'completa') return fecha.fecha;
  if (hoy === null) return null;
  const c = fecha.resolver(hoy);
  if (c === null) return null;
  return isoDeCivil(c);
}

