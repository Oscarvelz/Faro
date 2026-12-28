// La ley del ritmo, copiada de duet/derivadas/ritmo.ts (rama duet/derivadas-v2, ee10f7d) y declarada en el LEEME.
// Copia sin cambios: `DIAS_UNIDAD` y `mesesCompletos`. Nuevo: `VENTANA_DIAS` y `ventanaDelRitmo`.
//
// La ley (casa, 19 dic): con ventana de meses completos, el ritmo mensual es el total ÷ meses y el anual el mensual × 12;
// cualquier otra ventana, o cualquier otra unidad, va por la fórmula de días (total ÷ días de la ventana × días de la
// unidad; mes = 365/12, año = 365). Esta forma entrega un ritmo por día: va siempre por la fórmula de días, con
// días de la unidad = 1. La ventana de 30 días puede coincidir con un mes completo (hoy = día 30 de un mes de 30 días):
// aun así el ritmo diario es el neto ÷ 30, porque la división por meses solo da ritmos mensuales y anuales.

import { finDeMes, sumarDias } from './fechas.ts';
import type { Ventana } from './tipos.ts';

/** (Copia.) Días que vale cada unidad en la fórmula de días. */
export const DIAS_UNIDAD: Readonly<Record<'dia' | 'semana' | 'mes' | 'ano', number>> = { dia: 1, semana: 7, mes: 365 / 12, ano: 365 };

/** (Copia.) Si la ventana es de meses completos (empieza un día 1 y termina el último día de un mes), cuántos; si no, null. */
export function mesesCompletos(desde: string, hasta: string): number | null {
  if (desde.slice(8) !== '01' || hasta !== finDeMes(hasta)) return null;
  const n = (Number(hasta.slice(0, 4)) - Number(desde.slice(0, 4))) * 12 + (Number(hasta.slice(5, 7)) - Number(desde.slice(5, 7))) + 1;
  return n >= 1 ? n : null;
}

/** La ventana de la nota de la casa: 30 días corridos hasta hoy, hoy dentro. */
export const VENTANA_DIAS = 30;

export function ventanaDelRitmo(hoy: string): Ventana {
  return { desde: sumarDias(hoy, -(VENTANA_DIAS - 1)), hasta: hoy, dias: VENTANA_DIAS };
}
