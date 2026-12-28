// La ley del ritmo de la D1, copiada de duet/derivadas/ritmo.ts (rama duet/derivadas-v1, 6742472), para la forma C4.
// Copia sin cambios de `DIAS_UNIDAD` y `mesesCompletos`; solo cambian estos comentarios. Ver LEEME, «Lo copiado».
// La ley (casa, 19 dic): con ventana de meses completos, el ritmo mensual es el total ÷ meses (toque 1) y el anual,
// el mensual × 12 (toque 2); con cualquier otra ventana, la fórmula de días: total ÷ días de la ventana × días de la
// unidad (día 1, semana 7, mes 365/12, año 365).

import { finDeMes } from './fechas.ts';

export type Unidad = 'dia' | 'semana' | 'mes' | 'ano';

/** Días que vale cada unidad en la fórmula de días. (Copia.) */
export const DIAS_UNIDAD: Readonly<Record<Unidad, number>> = { dia: 1, semana: 7, mes: 365 / 12, ano: 365 };

/**
 * Si la ventana es de meses completos (empieza un día 1 y termina el último día de un mes, sin recorte),
 * devuelve cuántos meses son; si no, null. (Copia.)
 */
export function mesesCompletos(desde: string, hasta: string): number | null {
  if (desde.slice(8) !== '01' || hasta !== finDeMes(hasta)) return null;
  const n = (Number(hasta.slice(0, 4)) - Number(desde.slice(0, 4))) * 12 + (Number(hasta.slice(5, 7)) - Number(desde.slice(5, 7))) + 1;
  return n >= 1 ? n : null;
}
