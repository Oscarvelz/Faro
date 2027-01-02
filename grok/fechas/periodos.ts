/**
 * Periodos cerrados `{ desde, hasta }`.
 * Semanas de lunes a domingo.
 * `este mes` / `this month`, `este año` / `this year` y `esta semana` / `this week`
 * cierran en `hoy`, no al final del periodo civil.
 */

import {
  aIso,
  civil,
  lunesDeSemana,
  mesAnterior,
  mesSiguiente,
  sumarDias,
  ultimoDiaDelMes,
} from './calendario.ts';
import { mesEn, mesEs } from './nombres.ts';
import type { FechaCivil, ResultadoFecha } from './tipos.ts';

function periodo(desde: FechaCivil | null, hasta: FechaCivil | null): ResultadoFecha | null {
  if (!desde || !hasta) return null;
  return { desde: aIso(desde), hasta: aIso(hasta) };
}

function mesCompleto(anio: number, mes: number): ResultadoFecha | null {
  return periodo(civil(anio, mes, 1), ultimoDiaDelMes(anio, mes));
}

function anioCompleto(anio: number): ResultadoFecha | null {
  return periodo(civil(anio, 1, 1), civil(anio, 12, 31));
}

function semanaAnterior(hoy: FechaCivil): ResultadoFecha | null {
  const lunes = lunesDeSemana(hoy);
  if (!lunes) return null;
  const lunesPrev = sumarDias(lunes, -7);
  if (!lunesPrev) return null;
  return periodo(lunesPrev, sumarDias(lunesPrev, 6));
}

function semanaSiguiente(hoy: FechaCivil): ResultadoFecha | null {
  const lunes = lunesDeSemana(hoy);
  if (!lunes) return null;
  const lunesNext = sumarDias(lunes, 7);
  if (!lunesNext) return null;
  return periodo(lunesNext, sumarDias(lunesNext, 6));
}

function estaSemana(hoy: FechaCivil): ResultadoFecha | null {
  return periodo(lunesDeSemana(hoy), hoy);
}

export function leerPeriodoEs(texto: string, hoy: FechaCivil): ResultadoFecha | null {
  if (texto === 'el mes pasado' || texto === 'mes pasado') {
    const prev = mesAnterior(hoy.anio, hoy.mes);
    if (!prev) return null;
    return mesCompleto(prev.anio, prev.mes);
  }
  if (texto === 'este mes') {
    return periodo(civil(hoy.anio, hoy.mes, 1), hoy);
  }
  if (
    texto === 'el mes que viene' ||
    texto === 'mes que viene' ||
    texto === 'el proximo mes' ||
    texto === 'proximo mes'
  ) {
    const next = mesSiguiente(hoy.anio, hoy.mes);
    if (!next) return null;
    return mesCompleto(next.anio, next.mes);
  }

  if (texto === 'el ano pasado' || texto === 'ano pasado') {
    if (hoy.anio <= 1) return null;
    return anioCompleto(hoy.anio - 1);
  }
  if (texto === 'este ano') {
    return periodo(civil(hoy.anio, 1, 1), hoy);
  }
  if (
    texto === 'el ano que viene' ||
    texto === 'ano que viene' ||
    texto === 'el proximo ano' ||
    texto === 'proximo ano'
  ) {
    if (hoy.anio >= 9999) return null;
    return anioCompleto(hoy.anio + 1);
  }

  if (texto === 'la semana pasada' || texto === 'semana pasada') return semanaAnterior(hoy);
  if (texto === 'esta semana') return estaSemana(hoy);
  if (
    texto === 'la semana que viene' ||
    texto === 'semana que viene' ||
    texto === 'la proxima semana' ||
    texto === 'proxima semana'
  ) {
    return semanaSiguiente(hoy);
  }

  const enAnio = /^(?:en|ano) (\d{4})$/.exec(texto);
  if (enAnio) {
    const anio = Number(enAnio[1]);
    if (anio < 1 || anio > 9999) return null;
    return anioCompleto(anio);
  }

  const mesNom = /^(?:en )?([a-z]+)(?: (?:de|del) (\d{4}))?$/.exec(texto);
  if (mesNom) {
    const mes = mesEs(mesNom[1]!);
    if (mes === null) return null;
    const anio = mesNom[2] ? Number(mesNom[2]) : hoy.anio;
    return mesCompleto(anio, mes);
  }

  return null;
}

export function leerPeriodoEn(texto: string, hoy: FechaCivil): ResultadoFecha | null {
  if (texto === 'last month') {
    const prev = mesAnterior(hoy.anio, hoy.mes);
    if (!prev) return null;
    return mesCompleto(prev.anio, prev.mes);
  }
  if (texto === 'this month') {
    return periodo(civil(hoy.anio, hoy.mes, 1), hoy);
  }
  if (texto === 'next month') {
    const next = mesSiguiente(hoy.anio, hoy.mes);
    if (!next) return null;
    return mesCompleto(next.anio, next.mes);
  }

  if (texto === 'last year') {
    if (hoy.anio <= 1) return null;
    return anioCompleto(hoy.anio - 1);
  }
  if (texto === 'this year') {
    return periodo(civil(hoy.anio, 1, 1), hoy);
  }
  if (texto === 'next year') {
    if (hoy.anio >= 9999) return null;
    return anioCompleto(hoy.anio + 1);
  }

  if (texto === 'last week') return semanaAnterior(hoy);
  if (texto === 'this week') return estaSemana(hoy);
  if (texto === 'next week') return semanaSiguiente(hoy);

  const enAnio = /^in (\d{4})$/.exec(texto);
  if (enAnio) {
    const anio = Number(enAnio[1]);
    if (anio < 1 || anio > 9999) return null;
    return anioCompleto(anio);
  }

  const mesNom = /^(?:in )?([a-z]+\.?)(?: (\d{4}))?$/.exec(texto);
  if (mesNom) {
    const mes = mesEn(mesNom[1]!);
    if (mes === null) return null;
    const anio = mesNom[2] ? Number(mesNom[2]) : hoy.anio;
    return mesCompleto(anio, mes);
  }

  return null;
}
