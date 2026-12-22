/**
 * Tipos del modelo propuesto del registro de tasas · duet/modelo-cambio
 *
 * Propuesta en papel: la forma plana de las piezas de esta linea,
 * como modelo ejecutable de la lectura. La casa, si el censo lo
 * sostiene, lo construye en la forma real del libro (el registro de
 * lecturas con la disciplina del ajuste: dia, fuente y la manual
 * que la publica nunca pisa).
 */

/** Una linea del libro, en la forma plana de esta linea. Las de tipo 'tasa' son las lecturas del registro. */
export interface LineaLibro {
  readonly fecha: string;
  /** Solo en las lecturas de tasa: la moneda de la que se sale. */
  readonly de?: string;
  /** Solo en las lecturas de tasa: la moneda a la que se llega. */
  readonly a?: string;
  /** Solo en las lecturas de tasa: la tasa tal como se declaro (1 de = tasa a). */
  readonly tasa?: number;
  /** El origen de la lectura: la manual manda sobre la publica al leerse la vigente de su dia. */
  readonly origen?: 'manual' | 'publica' | 'operacion';
  readonly tipo: string;
}

export interface LecturaTasa {
  readonly fecha: string;
  readonly tasa: number;
  readonly origen: 'manual' | 'publica' | 'operacion';
}

export interface ResultadoTasas {
  readonly de: string;
  readonly a: string;
  /** La ultima lectura del par en o antes de hoy, o null si el par no tiene lecturas. */
  readonly vigente: LecturaTasa | null;
  /** Las lecturas del par hasta hoy, en su orden. */
  readonly serie: readonly LecturaTasa[];
  /** La primera y la ultima de la serie y su diferencia; null con menos de dos lecturas. */
  readonly variacion: { readonly desde: number; readonly hasta: number; readonly diferencia: number } | null;
  readonly faltas: readonly Falta[];
  readonly conteos: { readonly lineasLibro: number; readonly lecturasAplicadas: number };
}

export interface Falta {
  readonly dato: 'par' | 'fecha' | 'tasa' | 'tasa_duplicada';
  readonly linea?: number;
  readonly detalle: string;
}

/** Un caso del banco del lector: el libro, el par que se pide y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
  readonly de: string;
  readonly a: string;
  readonly esperado: ResultadoTasas;
}

/** Una frase que usaria este destino: la frase, el dato del lector que consume y el caso que lo sostiene. */
export interface FraseBanco {
  readonly id: string;
  readonly es: string;
  readonly en: string;
  readonly dato: 'vigente' | 'serie' | 'variacion';
  readonly casoId: string;
}
