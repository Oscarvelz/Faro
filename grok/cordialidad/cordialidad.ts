/**
 * Cordialidad del Asesor: formas sociales puras.
 *
 * Recibe el texto del turno y un contexto mínimo; devuelve una
 * respuesta cálida y breve, o null si el turno no es trato puro.
 * Sin estado, sin azar, sin escrituras.
 */

import { detectarForma, familiaEfectiva, resolverIdioma } from './formas.ts';
import { indiceEntero, nombreUsable } from './normalizar.ts';
import { elegirLinea, repertorioDe, tejerNombre } from './repertorio.ts';
import type { ContextoCordial, Familia, Idioma } from './tipos.ts';

export type { ContextoCordial, Familia, Idioma } from './tipos.ts';
export { detectarForma, resolverIdioma } from './formas.ts';
export { normalizar } from './normalizar.ts';

function usaNombre(
  familia: Familia,
  ctx: ContextoCordial,
  nombre: string | null,
): nombre is string {
  if (!nombre) return false;
  if (familia === 'saludo') return ctx.primerSaludo === true;
  if (familia === 'despedida') return ctx.primeraDespedida === true;
  return false;
}

/**
 * Responde un turno de cordialidad.
 * @returns la línea social, o `null` si el resto del sistema debe atender el turno.
 */
export function responderCordialidad(texto: string, ctx: ContextoCordial): string | null {
  const forma = detectarForma(texto);
  if (!forma) return null;

  const familia = familiaEfectiva(forma, ctx.cierre === true);
  const idioma: Idioma = resolverIdioma(forma, ctx.idioma);
  const repertorio = repertorioDe(familia, idioma);
  const indice = indiceEntero(ctx.indice);
  const nombre = nombreUsable(ctx.nombre);

  if (usaNombre(familia, ctx, nombre) && repertorio.conNombre) {
    return tejerNombre(elegirLinea(repertorio.conNombre, indice), nombre);
  }
  return elegirLinea(repertorio.sinNombre, indice);
}
