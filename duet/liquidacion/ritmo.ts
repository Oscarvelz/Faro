// El ritmo de abonos del libro: la D1 de las derivadas sobre los abonos de la entidad, copiada y declarada.
// Copias declaradas (ver LEEME, «Lo copiado»), sin cambios:
//   `ventanaTresMeses` de duet/derivadas/periodo.ts (rama duet/derivadas-v2, ee10f7d): la ventana por omisión de la D1;
//   `mesesCompletos` de duet/derivadas/ritmo.ts (misma rama): el toque 1 de la casa, división por meses completos.
// La regla de historial es la de `faltaHistorial` de duet/derivadas/comun.ts (misma rama), reescrita sobre esta
// lectura del libro: la ventana está cubierta si el libro empieza en su primer día o antes. Nada aquí lee el reloj.

import { finDeMes, inicioDeMes, sumarMeses } from './fechas.ts';
import type { LineaLeida } from './libro.ts';
import type { VentanaRitmo } from './tipos.ts';

/** La ventana declarada por omisión: los tres meses completos antes del mes de hoy (como la forma 6 de los contrafactuales). (Copia.) */
export function ventanaTresMeses(hoy: string): { desde: string; hasta: string } {
  return {
    desde: inicioDeMes(sumarMeses(inicioDeMes(hoy), -3)),
    hasta: finDeMes(sumarMeses(inicioDeMes(hoy), -1)),
  };
}

/**
 * Toque 1 · ley de la casa (19 dic): si la ventana es de meses completos (empieza un día 1 y termina el
 * último día de un mes, sin recorte), devuelve cuántos meses son; si no, null. (Copia.)
 */
export function mesesCompletos(desde: string, hasta: string): number | null {
  if (desde.slice(8) !== '01' || hasta !== finDeMes(hasta)) return null;
  const n = (Number(hasta.slice(0, 4)) - Number(desde.slice(0, 4))) * 12 + (Number(hasta.slice(5, 7)) - Number(desde.slice(5, 7))) + 1;
  return n >= 1 ? n : null;
}

/** La ventana del ritmo de abonos: la de la D1 por omisión, con sus meses completos (siempre 3). */
export function ventanaDelRitmo(hoy: string): VentanaRitmo {
  const { desde, hasta } = ventanaTresMeses(hoy);
  const meses = mesesCompletos(desde, hasta);
  if (meses === null) throw new Error('ventana sin meses completos'); // no debe pasar nunca: la ventana es de meses enteros
  return { desde, hasta, meses };
}

/** La primera fecha del libro (cualquier tipo, hasta hoy), o null si el libro está vacío. (Regla de la D1.) */
export function primeraFecha(lineas: readonly LineaLeida[], hoy: string): string | null {
  return lineas.reduce<string | null>((a, l) => (l.fecha <= hoy && (a === null || l.fecha < a) ? l.fecha : a), null);
}

/** ¿Cubre el libro la ventana entera? (Regla de la D1: el libro empieza en su primer día o antes.) */
export function cubreVentana(lineas: readonly LineaLeida[], hoy: string, v: VentanaRitmo): { cubre: boolean; primera: string | null } {
  const primera = primeraFecha(lineas, hoy);
  return { cubre: primera !== null && primera <= v.desde, primera };
}
