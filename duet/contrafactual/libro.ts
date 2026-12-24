// Lecturas del libro: filtros por tipo, periodo y cuenta, sumas y conversión
// con tasas dadas. Nada aquí escribe: toda función devuelve valores nuevos.

import { fechaISO } from './fechas.ts';
import { codigoMoneda, normalizar } from './frase.ts';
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
  /** Líneas que no se pudieron leer (fecha o monto inválidos); quedan fuera de toda cifra. */
  readonly descartadas: number;
}

/** Copia de lectura del libro. No toca la entrada. */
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

export function enRango(l: LineaLeida, desde: string, hasta: string): boolean {
  return l.fecha >= desde && l.fecha <= hasta;
}

/** 'préstamo' normalizado queda 'prestamo'. */
export function deTipo(lineas: readonly LineaLeida[], tipo: string): LineaLeida[] {
  const t = normalizar(tipo);
  return lineas.filter((l) => l.tipo === t);
}

export interface Suma {
  /** null si alguna línea no se pudo convertir. */
  readonly total: number | null;
  readonly lineas: number;
  /** Pares de moneda sin tasa, p. ej. 'NIO→USD'. */
  readonly sinTasa: readonly string[];
}

/** Busca la tasa exacta de → a. Nunca invierte una tasa ni encadena dos. */
export function buscarTasa(tasas: readonly Tasa[] | undefined, de: string, a: string): number | null {
  if (de === a) return 1;
  for (const t of tasas ?? []) {
    if (codigoMoneda(t.de) === de && codigoMoneda(t.a) === a && Number.isFinite(t.tasa) && t.tasa > 0) {
      return t.tasa;
    }
  }
  return null;
}

/** Suma las líneas en la moneda `destino`, convirtiendo solo con tasas dadas. */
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

export function redondear(x: number): number {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}

/**
 * Signo de cada tipo sobre el saldo de una cuenta (ver LEEME): entra +1, sale −1,
 * null = el tipo no dice si entra o sale. Remesa: ley de la casa (19 dic), el signo sale
 * de la dirección; la recibida suma, la enviada resta; «remesa» sin dirección no tiene signo.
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

function clave(s: string): string {
  return normalizar(s)
    .split(' ')
    .filter((t) => t && !GENERICAS.has(t))
    .join(' ');
}

/** Cuentas distintas del libro, con su texto original. */
export function cuentasDelLibro(lineas: readonly LineaLeida[]): string[] {
  const vistas = new Map<string, string>();
  for (const l of lineas) {
    const k = clave(l.cuenta);
    if (k && !vistas.has(k)) vistas.set(k, l.cuenta);
  }
  return [...vistas.values()];
}

/** Cuentas del libro que casan con el nombre dado (subcadena en cualquier sentido, sin palabras genéricas). */
export function cuentasQueCasan(lineas: readonly LineaLeida[], nombre: string): string[] {
  const kn = clave(nombre);
  if (!kn) return [];
  return cuentasDelLibro(lineas).filter((c) => {
    const kc = clave(c);
    return kc.includes(kn) || (kn.includes(kc) && kc.length >= 3);
  });
}

/** Cuentas del libro cuyo nombre aparece tal cual dentro de la frase normalizada. */
export function cuentasMencionadas(lineas: readonly LineaLeida[], fraseNormalizada: string): string[] {
  return cuentasDelLibro(lineas).filter((c) => {
    const kc = clave(c);
    return kc.length >= 3 && new RegExp(`\\b${kc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(fraseNormalizada);
  });
}

/** ¿Es esta línea de esa cuenta? */
export function esDeCuenta(l: LineaLeida, cuenta: string): boolean {
  return clave(l.cuenta) === clave(cuenta);
}

export function deCuenta(lineas: readonly LineaLeida[], cuenta: string): LineaLeida[] {
  const k = clave(cuenta);
  return lineas.filter((l) => clave(l.cuenta) === k);
}
