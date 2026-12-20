/**
 * Relativas de día, semanas como 7 días, y días de semana con ancla.
 * `en dos semanas` es un solo día (`hoy + 14`), no un rango.
 */

import {
  aIso,
  diaSemanaPasado,
  diaSemanaQueViene,
  esteDiaSemana,
  sumarDias,
} from './calendario.ts';
import { DIAS_SEMANA_EN, DIAS_SEMANA_ES, leerCantidadEn, leerCantidadEs } from './nombres.ts';
import type { FechaCivil, ResultadoFecha } from './tipos.ts';

function unDia(f: FechaCivil | null): ResultadoFecha | null {
  if (!f) return null;
  return { fecha: aIso(f) };
}

function desplazar(hoy: FechaCivil, dias: number): ResultadoFecha | null {
  return unDia(sumarDias(hoy, dias));
}

export function leerRelativaEs(texto: string, hoy: FechaCivil): ResultadoFecha | null {
  if (texto === 'hoy') return unDia(hoy);
  if (texto === 'ayer') return desplazar(hoy, -1);
  if (texto === 'anteayer' || texto === 'antier') return desplazar(hoy, -2);
  if (texto === 'manana') return desplazar(hoy, 1);
  if (texto === 'pasado manana') return desplazar(hoy, 2);

  const haceDia = /^hace (.+) dias?$/.exec(texto);
  if (haceDia) {
    const n = leerCantidadEs(haceDia[1]!);
    if (n === null) return null;
    if (haceDia[1] === 'un' || haceDia[1] === 'uno' || haceDia[1] === '1') {
      if (!/hace (?:un|uno|1) dia$/.test(texto) && n === 1) return null;
    } else if (!/hace .+ dias$/.test(texto)) return null;
    return desplazar(hoy, -n);
  }

  const haceSemana = /^hace (.+) semanas?$/.exec(texto);
  if (haceSemana) {
    const n = leerCantidadEs(haceSemana[1]!);
    if (n === null) return null;
    if (n === 1) {
      if (!/^hace (?:una|1) semana$/.test(texto)) return null;
    } else if (!/^hace .+ semanas$/.test(texto)) return null;
    return desplazar(hoy, -7 * n);
  }

  const enDia = /^en (.+) dias?$/.exec(texto);
  if (enDia) {
    const n = leerCantidadEs(enDia[1]!);
    if (n === null) return null;
    if (n === 1) {
      if (!/^en (?:un|uno|1) dia$/.test(texto)) return null;
    } else if (!/^en .+ dias$/.test(texto)) return null;
    return desplazar(hoy, n);
  }

  const enSemana = /^en (.+) semanas?$/.exec(texto);
  if (enSemana) {
    const n = leerCantidadEs(enSemana[1]!);
    if (n === null) return null;
    if (n === 1) {
      if (!/^en (?:una|1) semana$/.test(texto)) return null;
    } else if (!/^en .+ semanas$/.test(texto)) return null;
    return desplazar(hoy, 7 * n);
  }

  return leerDiaSemanaEs(texto, hoy);
}

export function leerRelativaEn(texto: string, hoy: FechaCivil): ResultadoFecha | null {
  if (texto === 'today') return unDia(hoy);
  if (texto === 'yesterday') return desplazar(hoy, -1);
  if (texto === 'the day before yesterday') return desplazar(hoy, -2);
  if (texto === 'tomorrow') return desplazar(hoy, 1);
  if (texto === 'the day after tomorrow') return desplazar(hoy, 2);

  const agoDay = /^(?:a|one|\d{1,3}|[a-z]+(?:[ -][a-z]+)?) days? ago$/.exec(texto);
  if (agoDay) {
    const m = /^(a|one|\d{1,3}|[a-z]+(?:[ -][a-z]+)?) (day|days) ago$/.exec(texto);
    if (!m) return null;
    const n = leerCantidadEn(m[1]!);
    if (n === null) return null;
    if (n === 1 && m[2] !== 'day') return null;
    if (n !== 1 && m[2] !== 'days') return null;
    return desplazar(hoy, -n);
  }

  const agoWeek = /^(a|one|\d{1,3}|[a-z]+(?:[ -][a-z]+)?) (week|weeks) ago$/.exec(texto);
  if (agoWeek) {
    const n = leerCantidadEn(agoWeek[1]!);
    if (n === null) return null;
    if (n === 1 && agoWeek[2] !== 'week') return null;
    if (n !== 1 && agoWeek[2] !== 'weeks') return null;
    return desplazar(hoy, -7 * n);
  }

  const inDay = /^in (a|one|\d{1,3}|[a-z]+(?:[ -][a-z]+)?) (day|days)$/.exec(texto);
  if (inDay) {
    const n = leerCantidadEn(inDay[1]!);
    if (n === null) return null;
    if (n === 1 && inDay[2] !== 'day') return null;
    if (n !== 1 && inDay[2] !== 'days') return null;
    return desplazar(hoy, n);
  }

  const inWeek = /^in (a|one|\d{1,3}|[a-z]+(?:[ -][a-z]+)?) (week|weeks)$/.exec(texto);
  if (inWeek) {
    const n = leerCantidadEn(inWeek[1]!);
    if (n === null) return null;
    if (n === 1 && inWeek[2] !== 'week') return null;
    if (n !== 1 && inWeek[2] !== 'weeks') return null;
    return desplazar(hoy, 7 * n);
  }

  return leerDiaSemanaEn(texto, hoy);
}

function leerDiaSemanaEs(texto: string, hoy: FechaCivil): ResultadoFecha | null {
  const pasado = /^(?:el )?([a-z]+) pasado$/.exec(texto);
  if (pasado) {
    const dow = DIAS_SEMANA_ES[pasado[1]!];
    if (dow === undefined) return null;
    return unDia(diaSemanaPasado(hoy, dow));
  }

  const viene = /^(?:el )?([a-z]+) que viene$/.exec(texto);
  if (viene) {
    const dow = DIAS_SEMANA_ES[viene[1]!];
    if (dow === undefined) return null;
    return unDia(diaSemanaQueViene(hoy, dow));
  }

  const proximo = /^(?:el )?proximo ([a-z]+)$/.exec(texto);
  if (proximo) {
    const dow = DIAS_SEMANA_ES[proximo[1]!];
    if (dow === undefined) return null;
    return unDia(diaSemanaQueViene(hoy, dow));
  }

  const este = /^este ([a-z]+)$/.exec(texto);
  if (este) {
    const dow = DIAS_SEMANA_ES[este[1]!];
    if (dow === undefined) return null;
    return unDia(esteDiaSemana(hoy, dow));
  }

  return null;
}

function leerDiaSemanaEn(texto: string, hoy: FechaCivil): ResultadoFecha | null {
  const last = /^(?:on )?last ([a-z]+)$/.exec(texto);
  if (last) {
    const dow = DIAS_SEMANA_EN[last[1]!];
    if (dow === undefined) return null;
    return unDia(diaSemanaPasado(hoy, dow));
  }

  const next = /^(?:on )?next ([a-z]+)$/.exec(texto);
  if (next) {
    const dow = DIAS_SEMANA_EN[next[1]!];
    if (dow === undefined) return null;
    return unDia(diaSemanaQueViene(hoy, dow));
  }

  const ths = /^(?:on )?this ([a-z]+)$/.exec(texto);
  if (ths) {
    const dow = DIAS_SEMANA_EN[ths[1]!];
    if (dow === undefined) return null;
    return unDia(esteDiaSemana(hoy, dow));
  }

  return null;
}
