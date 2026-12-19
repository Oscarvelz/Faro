// Lecturas del libro: copia de lectura, filtros, sumas y conversión con tasas dadas.
// Nada aquí escribe: toda función devuelve valores nuevos.
// `leerLibro`, `buscarTasa`, `sumar` y `redondear` son copia de duet/contrafactual/libro.ts
// (rama duet/contrafactual-v3, 821ed9b); `redondear1`, `casaMarcas` y `monedaObjetivo` son nuevas.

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

/** A dos decimales. (Copia.) */
export function redondear(x: number): number {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}

/** A un decimal (porcentajes). */
export function redondear1(x: number): number {
  return Math.round((x + Number.EPSILON) * 10) / 10;
}

/** ¿La cuenta/destino o la nota de la línea contienen todas las marcas? Sin marcas, toda línea casa. */
export function casaMarcas(l: LineaLeida, marcas: readonly string[]): boolean {
  const texto = normalizar(`${l.cuenta} ${l.nota}`);
  return marcas.every((w) => contienePalabra(texto, w));
}

/**
 * La moneda en que se suma: la que pide la frase; si no, la única de las líneas; si hay varias,
 * la que más líneas trae (empate → orden alfabético). Con varias monedas, las otras necesitan su tasa dada.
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
