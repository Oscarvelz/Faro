// Lectura del libro y ley de signos.
// Nada aquí escribe: toda función devuelve valores nuevos.
// Copias declaradas (ver LEEME, «Lo copiado»), de duet/horizonte/libro.ts (rama duet/horizonte-v1, b8a2a10), sin cambios:
//   `GENERICAS`, `clave` (la clave de una cuenta), `SIGNO_H1`, `TIPOS_POR_DIRECCION`, `DIRECCION` y `direccionDeLinea`
//   (la ley de signos de la casa del 19 dic, con el TOQUE de signos).
// `LineaLeida` y `leerLinea` son nuevos: leen además `monedaHacia`, `tasas` e `id`, y nombran la causa de una línea
// ilegible en lugar de solo contarla.

import { aCentavos } from './centavos.ts';
import { fechaISO } from './fechas.ts';
import { codigoMoneda, normalizar } from './texto.ts';
import type { Linea, Tasa } from './tipos.ts';

export interface LineaLeida {
  /** Posición en el libro, desde 0. */
  readonly indice: number;
  readonly id: string | null;
  readonly fecha: string;
  /** Monto en centavos, sin signo. */
  readonly centavos: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta: string;
  readonly hacia: string;
  /** Moneda de entrada de un traspaso; la misma que `moneda` si la línea no la da. */
  readonly monedaHacia: string;
  readonly tasas: readonly Tasa[];
  readonly nota: string;
}

/** Lee una línea; si no se puede, devuelve la causa (en palabras) para nombrarla como falta. */
export function leerLinea(l: Linea, indice: number): LineaLeida | { readonly ilegible: string } {
  const fecha = fechaISO(l?.fecha);
  if (!fecha) return { ilegible: 'fecha inválida' };
  if (typeof l.monto !== 'number' || !Number.isFinite(l.monto)) return { ilegible: 'monto inválido' };
  const centavos = aCentavos(Math.abs(l.monto));
  if (centavos === null) return { ilegible: 'monto con más de dos decimales' };
  if (typeof l.moneda !== 'string' || l.moneda.trim() === '') return { ilegible: 'sin moneda' };
  const moneda = codigoMoneda(l.moneda);
  const monedaHacia =
    typeof l.monedaHacia === 'string' && l.monedaHacia.trim() !== '' ? codigoMoneda(l.monedaHacia) : moneda;
  const tasas: Tasa[] = [];
  if (Array.isArray(l.tasas)) {
    for (const t of l.tasas) {
      if (t && typeof t.de === 'string' && typeof t.a === 'string' && typeof t.tasa === 'number') {
        tasas.push({ de: codigoMoneda(t.de), a: codigoMoneda(t.a), tasa: t.tasa });
      }
    }
  }
  return {
    indice,
    id: typeof l.id === 'string' && l.id !== '' ? l.id : null,
    fecha,
    centavos,
    moneda,
    tipo: normalizar(String(l.tipo ?? '')).replace(/\s+/g, '_'),
    cuenta: typeof l.cuenta === 'string' ? l.cuenta : '',
    hacia: typeof l.hacia === 'string' ? l.hacia : '',
    monedaHacia,
    tasas,
    nota: typeof l.nota === 'string' ? l.nota : '',
  };
}

// ---------------------------------------------------------------- cuentas

const GENERICAS = new Set(['cuenta', 'banco', 'bank', 'account', 'de', 'del', 'en', 'mi', 'my', 'the', 'la', 'el']);

/** (Copia.) */
export function clave(s: string): string {
  return normalizar(s)
    .split(' ')
    .filter((t) => t && !GENERICAS.has(t))
    .join(' ');
}

// ---------------------------------------------------------------- signo sobre el saldo

/**
 * La ley de signos de esta forma (TOQUE de signos, ley de la casa del 19 dic, sobre la nota del encargo):
 *   suman: ingreso, ahorro, venta, remesa recibida, préstamo recibido, mover de entrada;
 *   restan: gasto, abono, remesa enviada, préstamo dado, mover de salida;
 *   no entran: deuda y compra a crédito (no son saldo de una cuenta de dinero);
 *   préstamo, remesa y mover firman POR DIRECCIÓN, leída de la propia línea; sin dirección, la línea no tiene signo
 *   y se nombra como faltante («la dirección no se adivina»).
 * 'transferencia' se lee como 'mover' (es el nombre de esa acción en los contratos).
 * Un tipo que no está aquí no tiene signo dicho por la casa: se nombra como faltante.
 */
export const SIGNO_H1: Readonly<Record<string, 1 | -1 | 'remesa' | 'prestamo' | 'mover' | 'fuera'>> = {
  ingreso: 1,
  ahorro: 1,
  venta: 1,
  remesa_recibida: 1,
  gasto: -1,
  abono: -1,
  remesa_enviada: -1,
  remesa: 'remesa',
  prestamo: 'prestamo',
  mover: 'mover',
  transferencia: 'mover',
  deuda: 'fuera',
  compra_credito: 'fuera',
  compra_a_credito: 'fuera',
};

/** Los tipos que firman por dirección (TOQUE, leyes 1, 2 y 5 de la casa, 19 dic). */
export const TIPOS_POR_DIRECCION = new Set(['remesa', 'prestamo', 'mover', 'transferencia']);

/**
 * Las palabras de dirección, en los dos idiomas, sobre el texto normalizado de la línea (su tipo y su nota). Declaradas
 * en el LEEME. Si la línea trae palabras de las dos direcciones, no hay dirección: falta el signo.
 */
export const DIRECCION = {
  prestamo: {
    entra: /\b(me prestaron|nos prestaron|me presto|nos presto|recibi (un |el )?prestamo|prestamo recibido|pedi prestado|i borrowed|we borrowed|a loan i took|loan i took|i took (out )?a loan|took out a loan|loan received)\b/,
    sale: /\b(preste|prestamo dado|di (un |el )?prestamo|di prestado|i lent|we lent|lent to|i loaned|loaned to|loan given|gave a loan)\b/,
  },
  remesa: {
    entra: /\b(recibida|recibido|recibi|me enviaron|nos enviaron|me mandaron|nos mandaron|me envio|me mando|me llego|received|sent me|sent us|i got|we got|incoming)\b/,
    sale: /\b(enviada|enviado|envie|enviamos|mandada|mandado|mande|mandamos|i sent|we sent|sent to|outgoing)\b/,
  },
  mover: {
    entra: /\b(entrada|recibi|me pasaron|llego de|entro de|received|moved in|transfer in|incoming)\b/,
    sale: /\b(salida|envie|mande|pase a|movi a|transferi a|i sent|sent to|moved to|transfer out|outgoing)\b/,
  },
} as const;

/** La dirección que dicen las palabras de la línea: +1 entra, −1 sale, null si no dicen ninguna o dicen las dos. */
export function direccionDeLinea(l: LineaLeida, tabla: { readonly entra: RegExp; readonly sale: RegExp }): 1 | -1 | null {
  const texto = normalizar(`${l.tipo.replace(/_/g, ' ')} ${l.nota}`);
  const entra = tabla.entra.test(texto);
  const sale = tabla.sale.test(texto);
  if (entra === sale) return null;
  return entra ? 1 : -1;
}
