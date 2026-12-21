import type { FalloSembrado } from './tipos.ts';

/**
 * Aplica un fallo sembrado sobre el contenido de su archivo.
 * El ancla debe aparecer exactamente una vez: si no aparece
 * o aparece dos, el fallo no se aplica y se devuelve `null`,
 * para que un mutante mal sembrado nunca se cuente como
 * escape ni como caza.
 */
export function aplicarFallo(contenido: string, fallo: FalloSembrado): string | null {
  const primera = contenido.indexOf(fallo.buscar);
  if (primera === -1) return null;
  if (contenido.indexOf(fallo.buscar, primera + 1) !== -1) return null;
  return contenido.slice(0, primera) + fallo.reemplazar + contenido.slice(primera + fallo.buscar.length);
}
