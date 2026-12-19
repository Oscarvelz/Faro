// Lecturas del libro: copia de lectura, sumas y conversión con tasas dadas, las deudas del libro y sus líneas.
// Nada aquí escribe: toda función devuelve valores nuevos.
// Copias declaradas (ver LEEME, «Lo copiado»), sin cambios: `leerLibro`, `buscarTasa`, `sumar`, `sumarConSigno`,
// `redondear`, `monedaObjetivo`, `clave` y `cuentasDelLibro`, de duet/comparaciones/libro.ts (rama
// duet/comparaciones-v2, beeaff1), que a su vez las copia de duet/derivadas y duet/contrafactual.
// Nuevo: `SIGNO_DEUDA` (la regla de la forma 8 de los contrafactuales y de la C2/C3 de comparaciones, escrita como
// tabla), `entidadesDeDeuda`, `lineasDeLaEntidad`, `otrasDeLaEntidad`.

import { fechaISO } from './fechas.ts';
import { codigoMoneda, contienePalabra, normalizar } from './texto.ts';
import type { Linea, Tasa } from './tipos.ts';

export interface LineaLeida {
  readonly fecha: string;
  readonly monto: number;
  readonly moneda: string;
  readonly tipo: string;
  readonly cuenta: string;
  readonly nota: string;
}

export interface LibroLeido {
  readonly lineas: readonly LineaLeida[];
  /** Líneas que no se pudieron leer (fecha, monto o moneda inválidos); quedan fuera de toda cifra. */
  readonly descartadas: number;
}

/** Copia de lectura del libro. No toca la entrada. (Copia.) */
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
      tipo: normalizar(String(l.tipo ?? '')),
      cuenta: typeof l.cuenta === 'string' ? l.cuenta : '',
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

/** Suma con signo: `signo(l)` da +1 o −1 por línea. Convierte solo con tasas dadas. (Copia.) */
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

const GENERICAS = new Set(['cuenta', 'banco', 'bank', 'account', 'de', 'del', 'en', 'mi', 'my', 'the', 'la', 'el']);

/** (Copia.) */
export function clave(s: string): string {
  return normalizar(s)
    .split(' ')
    .filter((t) => t && !GENERICAS.has(t))
    .join(' ');
}

/** Cuentas distintas del libro, con su texto original. (Copia.) */
export function cuentasDelLibro(lineas: readonly LineaLeida[]): string[] {
  const vistas = new Map<string, string>();
  for (const l of lineas) {
    const k = clave(l.cuenta);
    if (k && !vistas.has(k)) vistas.set(k, l.cuenta);
  }
  return [...vistas.values()];
}

// ---------------------------------------------------------------- la deuda (nuevo)

/**
 * La regla de la deuda de los módulos hermanos (forma 8 de los contrafactuales, C2 «por pagar» y C3 «deuda» de
 * comparaciones), escrita como tabla: la deuda registrada suma, el abono resta. Ningún otro tipo entra.
 */
export const SIGNO_DEUDA: Readonly<Record<string, 1 | -1>> = { deuda: 1, abono: -1 };

/** Las deudas del libro: las cuentas que traen al menos una línea de tipo deuda (hasta hoy), con su texto original. */
export function entidadesDeDeuda(lineas: readonly LineaLeida[]): string[] {
  return cuentasDelLibro(lineas.filter((l) => l.tipo === 'deuda'));
}

/**
 * Las líneas de la deuda de una entidad: las de tipo deuda o abono cuya cuenta es la de la entidad, más las de tipo
 * abono de otra cuenta cuya nota nombra la entidad con todas sus palabras («abono a Carlos» desde el efectivo).
 */
export function lineasDeLaEntidad(lineas: readonly LineaLeida[], entidad: string): LineaLeida[] {
  const k = clave(entidad);
  const palabras = k.split(' ').filter(Boolean);
  return lineas.filter((l) => {
    if (!(l.tipo in SIGNO_DEUDA)) return false;
    if (clave(l.cuenta) === k) return true;
    return l.tipo === 'abono' && palabras.length > 0 && palabras.every((w) => contienePalabra(normalizar(l.nota), w));
  });
}

/** Las líneas de la cuenta de la entidad que no son deuda ni abono: no sé si suben o bajan lo que se debe. */
export function otrasDeLaEntidad(lineas: readonly LineaLeida[], entidad: string): LineaLeida[] {
  const k = clave(entidad);
  return lineas.filter((l) => clave(l.cuenta) === k && !(l.tipo in SIGNO_DEUDA));
}
