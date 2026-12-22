/**
 * Tipos del modelo propuesto de la frecuencia declarada · duet/modelo-frecuencias
 *
 * Propuesta en papel: la forma plana de las piezas de esta linea,
 * como modelo ejecutable de la lectura. La casa, si el censo lo
 * sostiene, lo construye en la forma real del libro (el patron
 * con su intervalo, su unidad y su ancla, en la linea programada).
 */

export type UnidadFrecuencia = 'dias' | 'semanas' | 'meses' | 'anos';

/** Una linea del libro, en la forma plana de esta linea. Las de tipo 'programa' con frecuencia son las declaraciones. */
export interface LineaLibro {
  /** En las declaraciones de frecuencia: el dia del ancla, un dia en que la cosa cae. */
  readonly fecha: string;
  readonly tipo: string;
  readonly cuenta?: string;
  /** Solo en las declaraciones: cada cuantos, un entero positivo. */
  readonly cada?: number;
  /** Solo en las declaraciones: la unidad del intervalo. */
  readonly unidad?: string;
}

/** Una cosa que se repite, con su patron declarado y sus fechas leidas. */
export interface CosaFrecuencia {
  /** El nombre que se muestra: el de la primera escritura de la identidad. */
  readonly cuenta: string;
  readonly cada: number;
  readonly unidad: UnidadFrecuencia;
  /** Los dias del patron en la ventana que se pidio, en orden. */
  readonly ocurrencias: readonly string[];
  /** La primera ocurrencia en o despues de hoy, salga o no de la ventana. */
  readonly proxima: string;
  readonly veces: number;
}

export interface Falta {
  readonly dato: 'cuenta' | 'fecha' | 'frecuencia' | 'frecuencia_duplicada';
  readonly linea?: number;
  readonly detalle: string;
}

export interface ResultadoFrecuencias {
  readonly frecuencias: readonly CosaFrecuencia[];
  readonly faltas: readonly Falta[];
  readonly conteos: {
    readonly lineasLibro: number;
    readonly cosas: number;
    readonly declaracionesAplicadas: number;
  };
}

/** Un caso del banco del lector: el libro, el hoy, la ventana y la salida esperada, fijada a mano. */
export interface CasoBanco {
  readonly id: string;
  readonly descripcion: string;
  readonly libro: readonly LineaLibro[];
  readonly hoy: string;
  readonly desde: string;
  readonly hasta: string;
  readonly esperado: ResultadoFrecuencias;
}

/** Una frase que usaria este destino: la frase, el dato del lector que consume y el caso que lo sostiene. */
export interface FraseBanco {
  readonly id: string;
  readonly es: string;
  readonly en: string;
  readonly dato: 'cada' | 'proxima' | 'veces';
  readonly casoId: string;
}
