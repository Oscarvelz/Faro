/**
 * Lector de fechas dictadas.
 *
 * Recibe un fragmento y `{ hoy, idioma }`. Si el fragmento entero es una
 * fecha o un periodo limpio, devuelve `{ fecha }` o `{ desde, hasta }`.
 * Si hay duda, basura, cruce de lengua o dos lecturas, devuelve `null`.
 */

import { aIso, civil, parsearIso } from './calendario.ts';
import { leerDiaNombradoEs, mesEn, mesEs, ordinalInglesValido } from './nombres.ts';
import { normalizarFragmento } from './normalizar.ts';
import { leerNumerica } from './numericas.ts';
import { leerPeriodoEn, leerPeriodoEs } from './periodos.ts';
import { leerRelativaEn, leerRelativaEs } from './relativas.ts';
import type { FechaCivil, Idioma, OpcionesLeerFecha, ResultadoFecha } from './tipos.ts';

export type { Idioma, OpcionesLeerFecha, ResultadoFecha } from './tipos.ts';

function esIdioma(x: unknown): x is Idioma {
  return x === 'es' || x === 'en';
}

function unDia(anio: number, mes: number, dia: number): ResultadoFecha | null {
  const f = civil(anio, mes, dia);
  if (!f) return null;
  return { fecha: aIso(f) };
}

function leerNombradaEs(texto: string, hoy: FechaCivil): ResultadoFecha | null {
  const m =
    /^(?:el )?(\d{1,2}|[a-z]+(?: y [a-z]+)?) de ([a-z]+)(?: (?:de|del) (\d{4}))?$/.exec(texto);
  if (!m) return null;
  const dia = leerDiaNombradoEs(m[1]!);
  const mes = mesEs(m[2]!);
  if (dia === null || mes === null) return null;
  const anio = m[3] ? Number(m[3]) : hoy.anio;
  return unDia(anio, mes, dia);
}

function leerNombradaEn(texto: string, hoy: FechaCivil): ResultadoFecha | null {
  const mesDia =
    /^([a-z]+\.?) (\d{1,2})(st|nd|rd|th)?(?:,? ?(\d{4}))?$/.exec(texto);
  if (mesDia) {
    const mes = mesEn(mesDia[1]!);
    const dia = Number(mesDia[2]);
    if (mes === null || !ordinalInglesValido(dia, mesDia[3])) return null;
    const anio = mesDia[4] ? Number(mesDia[4]) : hoy.anio;
    return unDia(anio, mes, dia);
  }

  const diaMes =
    /^(?:the )?(\d{1,2})(st|nd|rd|th)?(?: of)? ([a-z]+\.?)(?:,? ?(\d{4}))?$/.exec(texto);
  if (diaMes) {
    const dia = Number(diaMes[1]);
    const mes = mesEn(diaMes[3]!);
    if (mes === null || !ordinalInglesValido(dia, diaMes[2])) return null;
    if (texto.startsWith('the ') && !/\bof\b/.test(texto)) return null;
    const anio = diaMes[4] ? Number(diaMes[4]) : hoy.anio;
    return unDia(anio, mes, dia);
  }

  return null;
}

function leerSegunIdioma(texto: string, idioma: Idioma, hoy: FechaCivil): ResultadoFecha | null {
  if (idioma === 'es') {
    return (
      leerNombradaEs(texto, hoy) ??
      leerRelativaEs(texto, hoy) ??
      leerPeriodoEs(texto, hoy)
    );
  }
  return (
    leerNombradaEn(texto, hoy) ??
    leerRelativaEn(texto, hoy) ??
    leerPeriodoEn(texto, hoy)
  );
}

export function leerFecha(
  fragmento: string,
  opciones: OpcionesLeerFecha,
): ResultadoFecha | null {
  if (typeof fragmento !== 'string' || opciones == null || typeof opciones !== 'object') {
    return null;
  }
  if (!esIdioma(opciones.idioma)) return null;
  if (typeof opciones.hoy !== 'string') return null;

  const hoy = parsearIso(opciones.hoy);
  if (!hoy) return null;

  const texto = normalizarFragmento(fragmento);
  if (texto.length === 0) return null;

  const numerica = leerNumerica(texto, opciones.idioma, hoy);
  if (numerica.ok) return numerica.valor;
  if (numerica.reconocida) return null;

  return leerSegunIdioma(texto, opciones.idioma, hoy);
}
