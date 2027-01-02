import { claveNivel1, claveNivel2 } from './normalizar.ts';
import type { ResultadoNombre } from './tipos.ts';

const AUSENTE: ResultadoNombre = { estado: 'ausente', valor: null };

type Hallazgo = { valor: string; indice: number };

function recoger(
  candidatos: readonly string[],
  clave: string,
  claveDe: (candidato: string) => string | null,
): Hallazgo[] {
  const hallados: Hallazgo[] = [];
  for (let indice = 0; indice < candidatos.length; indice += 1) {
    const valor = candidatos[indice]!;
    if (claveDe(valor) === clave) hallados.push({ valor, indice });
  }
  return hallados;
}

function decidir(hallados: readonly Hallazgo[]): ResultadoNombre {
  if (hallados.length === 1) {
    const unico = hallados[0]!;
    return { estado: 'resuelto', valor: unico.valor, indice: unico.indice };
  }
  if (hallados.length >= 2) {
    return {
      estado: 'ambiguo',
      valor: null,
      coincidencias: hallados.map((h) => h.valor),
    };
  }
  return AUSENTE;
}

/**
 * Casa `texto` contra `candidatos` y distingue ausencia de ambigüedad.
 *
 * Nivel 1: igualdad de la forma normalizada con genéricos intactos.
 * Nivel 2: solo si el nivel 1 no halló nada; igualdad del núcleo propio
 * tras quitar genéricos estructurales de borde.
 *
 * Dos o más aciertos, incluidos duplicados exactos, son `ambiguo`.
 * El resolvedor no adivina si dos entradas homónimas son la misma entidad.
 */
export function resolverNombreDetallado(
  texto: string,
  candidatos: readonly string[],
): ResultadoNombre {
  const nivel1 = claveNivel1(texto);
  if (nivel1 === null) return AUSENTE;

  const halladosNivel1 = recoger(candidatos, nivel1, claveNivel1);
  if (halladosNivel1.length > 0) return decidir(halladosNivel1);

  const nivel2 = claveNivel2(texto);
  if (nivel2 === null) return AUSENTE;

  const halladosNivel2 = recoger(candidatos, nivel2, claveNivel2);
  return decidir(halladosNivel2);
}

/**
 * Boca simple: el candidato original que casa, o `null`.
 * Delega en `resolverNombreDetallado` y devuelve `resultado.valor`.
 */
export function resolverNombre(
  texto: string,
  candidatos: readonly string[],
): string | null {
  return resolverNombreDetallado(texto, candidatos).valor;
}
