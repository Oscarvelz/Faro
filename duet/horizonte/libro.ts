// Lecturas del libro: copia de lectura, cuentas, signo sobre el saldo, sumas y conversión con tasas dadas.
// Nada aquí escribe: toda función devuelve valores nuevos.
// Copias declaradas (ver LEEME, «Lo copiado»):
//   `buscarTasa`, `sumar`, `redondear` y `monedaObjetivo`: de duet/derivadas/libro.ts (rama duet/derivadas-v2, ee10f7d), sin cambios.
//   `leerLibro`: de la misma, con un cambio declarado: lee también el campo `hacia`.
//   `GENERICAS`, `clave`: de duet/comparaciones/libro.ts (rama duet/comparaciones-v2, beeaff1), sin cambios.
//   `cuentasDelLibro`, `deCuenta`: de la misma, con un cambio declarado: miran también `hacia`.
//   `sumarConSigno`: de la misma, sin cambios.
// `SIGNO_H1` y `signoEnCuenta` son de este módulo (la tabla de signos de la nota de la casa del 19 dic).

import { fechaISO } from './fechas.ts';
import { codigoMoneda, normalizar } from './texto.ts';
import type { Linea, Tasa } from './tipos.ts';

export interface LineaLeida {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta: string;
  /** Cuenta de entrada de un movimiento entre cuentas; vacío en las demás líneas. */
  readonly hacia: string;
  readonly nota: string;
}

export interface LibroLeido {
  readonly lineas: readonly LineaLeida[];
  /** Líneas que no se pudieron leer (fecha, monto o moneda inválidos); quedan fuera de toda cifra. */
  readonly descartadas: number;
}

/** Copia de lectura del libro. No toca la entrada. (Copia, más el campo `hacia`.) */
export function leerLibro(libro: readonly Linea[]): LibroLeido {
  const lineas: LineaLeida[] = [];
  let descartadas = 0;
  for (const l of libro) {
    const fecha = fechaISO(l?.fecha);
    const monto = typeof l?.monto === 'number' ? l.monto : NaN;
    if (!fecha || !Number.isFinite(monto) || typeof l.moneda !== 'string' || l.moneda.trim() === '') {
      descartadas++;
      continue;
    }
    lineas.push({
      fecha,
      monto: Math.abs(monto),
      moneda: codigoMoneda(l.moneda),
      tipo: normalizar(String(l.tipo ?? '')).replace(/\s+/g, '_'),
      cuenta: typeof l.cuenta === 'string' ? l.cuenta : '',
      hacia: typeof l.hacia === 'string' ? l.hacia : '',
      nota: typeof l.nota === 'string' ? l.nota : '',
    });
  }
  return { lineas, descartadas };
}

export interface Suma {
  /** null si alguna línea no se pudo convertir. */
  readonly total: number | null;
  readonly lineas: number;
  /** Pares de moneda sin tasa, p. ej. 'NIO→USD'. */
  readonly sinTasa: readonly string[];
}

/** Busca la tasa exacta de → a. Nunca invierte una tasa ni encadena dos. (Copia.) */
export function buscarTasa(tasas: readonly Tasa[] | undefined, de: string, a: string): number | null {
  if (de === a) return 1;
  for (const t of tasas ?? []) {
    if (codigoMoneda(t.de) === de && codigoMoneda(t.a) === a && Number.isFinite(t.tasa) && t.tasa > 0) {
      return t.tasa;
    }
  }
  return null;
}

/** Suma las líneas en la moneda `destino`, convirtiendo solo con tasas dadas. (Copia.) */
export function sumar(lineas: readonly LineaLeida[], destino: string, tasas: readonly Tasa[] | undefined): Suma {
  let total = 0;
  const sinTasa = new Set<string>();
  for (const l of lineas) {
    const t = buscarTasa(tasas, l.moneda, destino);
    if (t === null) {
      sinTasa.add(`${l.moneda}→${destino}`);
      continue;
    }
    total += l.monto * t;
  }
  return { total: sinTasa.size ? null : redondear(total), lineas: lineas.length, sinTasa: [...sinTasa] };
}

/** A dos decimales. (Copia.) */
export function redondear(x: number): number {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}

/**
 * La moneda en que se suma: la que pide la frase; si no, la única de las líneas; si hay varias,
 * la que más líneas trae (empate → orden alfabético). Con varias monedas, las otras necesitan su tasa dada. (Copia.)
 */
export function monedaObjetivo(lineas: readonly LineaLeida[], deLaFrase: string | null): { moneda: string; porque: 'frase' | 'unica' | 'mayoritaria' } | null {
  if (deLaFrase) return { moneda: deLaFrase, porque: 'frase' };
  if (lineas.length === 0) return null;
  const cuenta = new Map<string, number>();
  for (const l of lineas) cuenta.set(l.moneda, (cuenta.get(l.moneda) ?? 0) + 1);
  if (cuenta.size === 1) return { moneda: lineas[0].moneda, porque: 'unica' };
  const moneda = [...cuenta.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  return { moneda, porque: 'mayoritaria' };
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

/** Cuentas distintas del libro (de `cuenta` y de `hacia`), con su texto original. (Copia, más `hacia`.) */
export function cuentasDelLibro(lineas: readonly LineaLeida[]): string[] {
  const vistas = new Map<string, string>();
  for (const l of lineas) {
    for (const c of [l.cuenta, l.hacia]) {
      const k = clave(c);
      if (k && !vistas.has(k)) vistas.set(k, c);
    }
  }
  return [...vistas.values()];
}

/** Las líneas de una cuenta: las suyas y los movimientos que entran a ella. (Copia, más `hacia`.) */
export function deCuenta(lineas: readonly LineaLeida[], cuenta: string): LineaLeida[] {
  const k = clave(cuenta);
  return lineas.filter((l) => clave(l.cuenta) === k || (l.hacia !== '' && clave(l.hacia) === k));
}

// ---------------------------------------------------------------- signo sobre el saldo

/**
 * La tabla de signos de esta forma (nota de la casa del 19 dic): ingreso, ahorro y mover de entrada suman; gasto, abono,
 * remesa y mover de salida restan. Añadidos declarados en el LEEME:
 *   remesa_recibida suma y remesa_enviada resta (ley de la casa del 19 dic: el signo de la remesa sale de su dirección);
 *   'transferencia' se lee como 'mover' (es el nombre de esa acción en los contratos).
 * 'fuera' = no es saldo de una cuenta de dinero (deuda y compra a crédito, nota de la casa): la línea no entra.
 * Un tipo que no está aquí (venta, préstamo, cualquier otro) no tiene signo dicho por la casa: se nombra como faltante.
 */
export const SIGNO_H1: Readonly<Record<string, 1 | -1 | 'mover' | 'fuera'>> = {
  ingreso: 1,
  ahorro: 1,
  remesa_recibida: 1,
  gasto: -1,
  abono: -1,
  remesa: -1,
  remesa_enviada: -1,
  mover: 'mover',
  transferencia: 'mover',
  deuda: 'fuera',
  compra_credito: 'fuera',
  compra_a_credito: 'fuera',
};

/**
 * El signo de una línea sobre el saldo de la cuenta `k` (su clave): +1, −1, 'fuera' (no entra), o null (tipo sin signo
 * dicho). Un movimiento entre cuentas resta en la cuenta de salida (`cuenta`) y suma en la de entrada (`hacia`).
 */
export function signoEnCuenta(l: LineaLeida, k: string): 1 | -1 | 'fuera' | null {
  const s = SIGNO_H1[l.tipo];
  if (s === undefined) return null;
  if (s !== 'mover') return s;
  if (clave(l.cuenta) === k) return -1;
  if (l.hacia !== '' && clave(l.hacia) === k) return 1;
  return null;
}

/** Suma con signo: `signo(l)` da +1 o −1 por línea. Convierte solo con tasas dadas. (Copia de duet/comparaciones/libro.ts.) */
export function sumarConSigno(
  lineas: readonly LineaLeida[],
  signo: (l: LineaLeida) => 1 | -1,
  destino: string,
  tasas: readonly Tasa[] | undefined,
): Suma {
  const mas = sumar(lineas.filter((l) => signo(l) === 1), destino, tasas);
  const menos = sumar(lineas.filter((l) => signo(l) === -1), destino, tasas);
  const sinTasa = [...new Set([...mas.sinTasa, ...menos.sinTasa])];
  return {
    total: mas.total === null || menos.total === null ? null : redondear(mas.total - menos.total),
    lineas: lineas.length,
    sinTasa,
  };
}
