// Lecturas del libro: copia de lectura, filtros, sumas y conversión con tasas dadas, signo sobre el saldo.
// Nada aquí escribe: toda función devuelve valores nuevos.
// Copias declaradas (ver LEEME, «Lo copiado»):
//   `leerLibro`, `buscarTasa`, `sumar`, `redondear`, `casaMarcas` y `monedaObjetivo`: de duet/derivadas/libro.ts
//   (rama duet/derivadas-v1, 66f5493), sin cambios.
//   `SIGNO_EN_CUENTA`, `GENERICAS`, `clave`, `cuentasDelLibro`, `cuentasQueCasan`, `deCuenta`: de
//   duet/contrafactual/libro.ts (rama duet/contrafactual-v3, 821ed9b), sin cambios.
// `sumarConSigno` y `casaCuentaPorPalabras` son nuevas.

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

/** Suma con signo: `signo(l)` da +1 o −1 por línea. Convierte solo con tasas dadas. (Nueva.) */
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

/** ¿La cuenta/destino o la nota de la línea contienen todas las marcas? Sin marcas, toda línea casa. (Copia.) */
export function casaMarcas(l: LineaLeida, marcas: readonly string[]): boolean {
  const texto = normalizar(`${l.cuenta} ${l.nota}`);
  return marcas.every((w) => contienePalabra(texto, w));
}

/** ¿La cuenta/destino de la línea (sin la nota) contiene todas las marcas como palabras enteras? (Nueva.) */
export function casaCuentaPorPalabras(l: LineaLeida, marcas: readonly string[]): boolean {
  if (marcas.length === 0) return false;
  const texto = normalizar(l.cuenta);
  return marcas.every((w) => contienePalabra(texto, w));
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

// ---------------------------------------------------------------- cuentas y signo (copia de duet/contrafactual)

/**
 * Signo de cada tipo sobre el saldo de una cuenta: entra +1, sale −1, null = el tipo no dice si entra o sale.
 * Remesa: ley de la casa (19 dic), el signo sale de la dirección; la recibida suma, la enviada resta;
 * «remesa» sin dirección no tiene signo. (Copia.)
 */
export const SIGNO_EN_CUENTA: Readonly<Record<string, 1 | -1 | null>> = {
  ingreso: 1,
  venta: 1,
  remesa_recibida: 1,
  remesa_enviada: -1,
  remesa: null,
  ahorro: 1,
  gasto: -1,
  abono: -1,
  deuda: null,
  prestamo: null,
};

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

/** Cuentas del libro que casan con el nombre dado (subcadena en cualquier sentido, sin palabras genéricas). (Copia.) */
export function cuentasQueCasan(lineas: readonly LineaLeida[], nombre: string): string[] {
  const kn = clave(nombre);
  if (!kn) return [];
  return cuentasDelLibro(lineas).filter((c) => {
    const kc = clave(c);
    return kc.includes(kn) || (kn.includes(kc) && kc.length >= 3);
  });
}

/** (Copia.) */
export function deCuenta(lineas: readonly LineaLeida[], cuenta: string): LineaLeida[] {
  const k = clave(cuenta);
  return lineas.filter((l) => clave(l.cuenta) === k);
}
